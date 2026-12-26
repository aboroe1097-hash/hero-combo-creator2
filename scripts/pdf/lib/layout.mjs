// Infographic layout for the community PDF exports.
//
// The sheets are made to be shared: screenshotted, posted in alliance chat and
// read on a phone. So they follow the site's dark Frost & Flame identity
// (css/_tokens.css) edge to edge, show the data as shapes (portraits, colour
// bands, bars, cards) and keep words to labels. Everything is HTML rendered to
// a vector PDF by Chromium, so text stays selectable and searchable.
//
// Size rules learned the hard way: Chromium writes every CSS gradient as a
// shading pattern (~30 KB here), every overflow-clipped rounded box as a clip
// path, and re-encodes PNG/WebP at full size inside each PDF. So fills are
// solid (the masthead rule is three colour blocks), repeated boxes are never
// clipped, and images are small baseline JPEGs.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDF_DISPLAY_STACK, PDF_FONT_STACK, pdfFontFaceCss } from './fonts.mjs';
import { iconDataUrl } from './icons.mjs';
import { portraitDataUrl } from './portraits.mjs';

const REPO_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

// Site tokens (dark surface).
const BG = '#0b1220';
const CARD = '#121b2d';
const CARD_2 = '#172238';
const LINE = '#24314b';
const TEXT = '#eaf0fb';
const MUTED = '#8fa0bd';
const CYAN = '#7dd3fc';
const VIOLET = '#a78bfa';
const FIRE = '#fb923c';
const GOLD = '#f5c451';
const GREEN = '#4ade80';
const RED = '#f87171';

// Troop colours on the dark surface: archers green, footmen red, cavalry blue,
// all-troop gold, as the site's troop chips.
const TROOP_COLORS = Object.freeze({
  archer: GREEN,
  archers: GREEN,
  ranger: GREEN,
  footman: RED,
  footmen: RED,
  dreadnaught: RED,
  cavalry: '#60a5fa',
  'lofty cavalry': '#60a5fa',
  all: GOLD,
});

export const TONES = Object.freeze({
  cyan: CYAN,
  violet: VIOLET,
  fire: FIRE,
  gold: GOLD,
  green: GREEN,
  red: RED,
  blue: '#60a5fa',
  muted: MUTED,
});

export function troopColor(name) {
  return TROOP_COLORS[String(name || '').toLowerCase()] || MUTED;
}

function readAssetDataUrl(relativePath, mime) {
  try {
    const bytes = fs.readFileSync(path.join(REPO_ROOT, relativePath));
    return `data:${mime};base64,${bytes.toString('base64')}`;
  } catch {
    return '';
  }
}

let cachedLogo = null;
function crestDataUrl() {
  // A 96 px baseline JPEG of images/logo.png: Chromium embeds JPEG as-is, where
  // a WebP or PNG crest is re-encoded as a ~29 KiB raw image per PDF.
  if (cachedLogo === null) {
    cachedLogo = readAssetDataUrl('scripts/pdf/assets/crest-96.jpg', 'image/jpeg');
  }
  return cachedLogo;
}

/** A game icon (scripts/pdf/lib/icons.mjs) or '' when it is not vendored. */
export function icon(id, className = 'ic') {
  const src = iconDataUrl(id);
  return src ? `<img class="${className}" src="${src}" alt="">` : '';
}

/** Medal icons: CM (Courage Medal) and WB (War Badge). */
export function medalIcon(code, className = 'mi') {
  return icon({ CM: 'cm', WB: 'wb' }[code] || '', className);
}

/**
 * A drawn item token for things the site has no icon for yet: a coloured
 * medallion with a two-letter mark, so a cost line still reads as a picture.
 */
export function token(mark, color = GOLD, className = 'tk') {
  return `<span class="${className}" style="--c:${TONES[color] || color}">${escapeHtml(mark)}</span>`;
}

/** Icon (or token) plus a bold quantity: the building block of a cost line. */
export function qty({ iconId, mark, color, value, title }) {
  const picture = (iconId && icon(iconId)) || token(mark || '?', color);
  return `<span class="qty"${title ? ` title="${escapeHtml(title)}"` : ''}>${picture}<b>${escapeHtml(
    typeof value === 'number' ? shortNumber(value) : value
  )}</b></span>`;
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

export function formatNumber(value) {
  if (value === null || value === undefined || value === '') return '—';
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return escapeHtml(value);
  return numeric.toLocaleString('en-US');
}

/** 1,073,920 -> 1.07M, 51,200 -> 51.2K, 913,130 -> 913K: three significant figures. */
export function shortNumber(value) {
  if (value === null || value === undefined || value === '') return '—';
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return escapeHtml(value);
  const abs = Math.abs(numeric);
  const scale = (divisor, suffix) => {
    const scaled = numeric / divisor;
    const digits = Math.abs(scaled) >= 100 ? 0 : Math.abs(scaled) >= 10 ? 1 : 2;
    return `${Number(scaled.toFixed(digits))}${suffix}`;
  };
  if (abs >= 1e9) return scale(1e9, 'B');
  if (abs >= 1e6) return scale(1e6, 'M');
  if (abs >= 1e4) return scale(1e3, 'K');
  return numeric.toLocaleString('en-US');
}

export function formatDuration(seconds) {
  const total = Number(seconds);
  if (!Number.isFinite(total) || total <= 0) return '—';
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const parts = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes && !days) parts.push(`${minutes}m`);
  return parts.length ? parts.join(' ') : `${total}s`;
}

// Text for a CSS `content` string: the page margin boxes print it as is.
function cssString(value) {
  return `"${String(value ?? '')
    .replace(/["\\\\]/g, '\\\\$&')
    .replace(/[<>\n\r]/g, ' ')}"`;
}

function styles({ title, brand, site }) {
  return `
${pdfFontFaceCss()}
/* One margin for every sheet: 10 mm at the sides and top, 14 mm at the bottom,
   where the running title, the page number and the site print. The page
   background fills the margins, so the dark sheet still runs edge to edge. */
@page {
  size: A4;
  margin: 10mm 10mm 14mm;
  background: ${BG};
  @bottom-left { content: ${cssString(title)}; font: 600 6.6pt ${PDF_FONT_STACK}; color: ${TEXT}; vertical-align: top; padding-top: 4mm; white-space: nowrap; }
  @bottom-center { content: ${cssString(`${brand}  ·  ${site}`)}; font: 400 6.6pt ${PDF_FONT_STACK}; color: ${MUTED}; vertical-align: top; padding-top: 4mm; white-space: nowrap; }
  @bottom-right { content: counter(page) " / " counter(pages); font: 600 6.6pt ${PDF_FONT_STACK}; color: ${TEXT}; vertical-align: top; padding-top: 4mm; }
}
:root { color-scheme: dark; }
* { box-sizing: border-box; }
html {
  background: ${BG};
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
html, body { margin: 0; padding: 0; }
body {
  font-family: ${PDF_FONT_STACK};
  font-size: 8pt;
  line-height: 1.35;
  color: ${TEXT};
}
.sheet { padding: 0 .3mm; }
/* Masthead: crest, title and the key numbers in one band. */
.masthead {
  position: relative; display: flex; align-items: center; gap: 4mm;
  background: ${CARD}; border: .5pt solid ${LINE}; border-radius: 3.2mm;
  padding: 4mm 4mm 4.6mm; margin: 0 0 5mm;
}
.rule { position: absolute; left: 4mm; right: 4mm; bottom: 0; height: .9mm; display: flex; }
.rule i { flex: 1 1 0; }
.crest { width: 13mm; height: 13mm; border-radius: 50%; flex: none; }
.mast-text { flex: 1 1 auto; min-width: 0; }
.eyebrow {
  font-family: ${PDF_DISPLAY_STACK}; font-size: 6.6pt; font-weight: 700; letter-spacing: .18em;
  text-transform: uppercase; color: ${GOLD}; margin: 0 0 .8mm;
}
h1 {
  font-family: ${PDF_DISPLAY_STACK}; font-size: 17pt; line-height: 1.1; font-weight: 700;
  margin: 0; color: #ffffff;
}
.subtitle { font-size: 7.6pt; color: ${MUTED}; margin: 1.2mm 0 0; }
.mast-brand { font-size: 6.4pt; color: ${MUTED}; margin-top: 1.2mm; }
.mast-brand b { color: ${CYAN}; font-weight: 600; }
.meta { display: flex; flex-wrap: wrap; gap: 1.2mm; margin-top: 1.8mm; }
.meta span {
  white-space: nowrap; font-size: 6.6pt; color: ${MUTED}; padding: .5mm 2.2mm;
  border: .5pt solid ${LINE}; border-radius: 10mm; background: ${CARD_2};
}
.meta b { color: #ffffff; font-weight: 600; }
.mast-stats { display: flex; flex: none; gap: 0; align-self: stretch; align-items: center; }
.mast-stat { padding: 0 3.2mm; text-align: center; border-left: .5pt solid ${LINE}; }
.mast-stat:first-child { border-left: none; }
.mast-stat b {
  display: block; font-family: ${PDF_DISPLAY_STACK}; font-size: 15pt; line-height: 1.05; font-weight: 700;
  color: var(--tone, #ffffff); font-variant-numeric: tabular-nums;
}
.mast-stat small { display: block; font-size: 5.8pt; letter-spacing: .1em; text-transform: uppercase; color: ${MUTED}; font-weight: 600; margin-top: .6mm; }

h2 {
  font-family: ${PDF_DISPLAY_STACK}; font-size: 9.5pt; font-weight: 700; color: #ffffff;
  margin: 5mm 0 2.4mm; padding: 0 0 0 2.6mm; position: relative; break-after: avoid;
  letter-spacing: .01em;
}
h2::before {
  content: ''; position: absolute; left: 0; top: .7mm; bottom: .7mm; width: .9mm;
  border-radius: 1mm; background: ${FIRE};
}
section:first-child > h2, .cols h2 { margin-top: 0; }
.cols { display: grid; gap: 4mm; align-items: start; margin: 0; }
.cols > section { min-width: 0; }
h3 {
  font-family: ${PDF_DISPLAY_STACK}; font-size: 8pt; font-weight: 700; margin: 2.4mm 0 1.2mm;
  color: ${TEXT}; break-after: avoid;
}
p { margin: 0 0 2mm; }
section { break-inside: auto; }
section.keep { break-inside: avoid; }
.muted { color: ${MUTED}; }
.gap { color: ${FIRE}; font-style: italic; font-weight: 400; }
.pagebreak { break-before: page; }
.avoid { break-inside: avoid; }

/* Stat pills: one big number each, a colour cap and a two-word label. */
.kpis { display: flex; gap: 2mm; margin: 0 0 3.6mm; }
.kpi {
  flex: 1 1 0; position: relative; background: ${CARD}; border-left: .9mm solid var(--tone, ${CYAN});
  border: .5pt solid ${LINE}; border-radius: 2.4mm; padding: 2.2mm 2.8mm 2mm; break-inside: avoid;
}
.kpi-value {
  font-family: ${PDF_DISPLAY_STACK}; font-size: 14pt; font-weight: 700; line-height: 1.1;
  font-variant-numeric: tabular-nums; color: #ffffff;
}
.kpi-label { font-size: 6.2pt; text-transform: uppercase; letter-spacing: .1em; color: ${MUTED}; font-weight: 600; margin-top: .4mm; }
.kpi-hint { font-size: 6.2pt; color: ${MUTED}; }

/* Legend: shapes explained once, so the sheet itself needs no words. */
.legend { display: flex; flex-wrap: wrap; gap: 1.4mm 4mm; align-items: center; margin: 0 0 3mm; font-size: 6.8pt; color: ${MUTED}; }
.legend span { display: inline-flex; align-items: center; gap: 1.3mm; white-space: nowrap; }
.sw { display: inline-block; width: 3mm; height: 3mm; border-radius: .8mm; border: .7mm solid var(--c, ${MUTED}); }
.sw.fill { background: var(--c); border: none; }

.chip {
  display: inline-block; padding: .2mm 1.7mm; border-radius: 10mm; font-size: 6.6pt;
  font-weight: 600; line-height: 1.5; white-space: nowrap; border: .4pt solid ${LINE}; color: ${TEXT};
}
.chip.gold { color: ${GOLD}; border-color: #6b5a24; background: #2a2412; }
.chip.cyan { color: ${CYAN}; border-color: #1f4b61; background: #0f2633; }
.chip.violet { color: ${VIOLET}; border-color: #46387a; background: #1d1836; }
.chip.fire { color: ${FIRE}; border-color: #6b3a1c; background: #2a170c; }
.chip.plain { color: ${MUTED}; border-color: transparent; padding-left: 0; padding-right: 0; font-weight: 500; }
.dot { display: inline-block; width: 1.8mm; height: 1.8mm; border-radius: 50%; margin-right: 1.2mm; vertical-align: .1mm; }

/* Hero tiles: portrait framed in its troop colour, a gold coin for paid
   heroes and a violet gem when a skin exists. */
.heroes { display: flex; flex-wrap: wrap; gap: 1.4mm; }
.groups { display: flex; flex-wrap: wrap; gap: 2mm; margin: 0 0 3mm; }
.group { background: ${CARD}; border: .5pt solid ${LINE}; border-radius: 2.4mm; padding: 1.6mm 1.8mm 1.8mm; break-inside: avoid; border-top: .8mm solid var(--tone, ${CYAN}); }
.group-head { display: flex; align-items: baseline; gap: 1.4mm; margin: 0 0 1.2mm; }
.group-head b { font-family: ${PDF_DISPLAY_STACK}; font-size: 8.5pt; color: #ffffff; }
.group-head small { font-size: 6pt; color: ${MUTED}; }
.hero { width: var(--tile, 13mm); break-inside: avoid; }
/* Square, unclipped frames: a rounded clip per tile costs ~1 KB each in the PDF. */
.pf {
  position: relative; width: var(--tile, 13mm); height: var(--tile, 13mm);
  border: .6mm solid var(--troop, ${MUTED}); background: ${CARD_2};
}
.pf img { display: block; width: 100%; height: 100%; }
.pf .ini {
  display: flex; width: 100%; height: 100%; align-items: center; justify-content: center; text-align: center;
  font-weight: 600; font-size: 5pt; line-height: 1.15; color: ${TEXT}; padding: .6mm;
}
.coin {
  position: absolute; top: .4mm; right: .4mm; width: 3.2mm; height: 3.2mm; border-radius: 50%;
  background: ${GOLD}; color: #3a2a00; font-size: 5.6pt; font-weight: 700; line-height: 3.2mm;
  text-align: center; border: .3mm solid #fff3c4;
}
.gem {
  position: absolute; bottom: .6mm; left: .6mm; width: 2.4mm; height: 2.4mm; transform: rotate(45deg);
  background: ${VIOLET}; border: .3mm solid #ede9fe;
}
.gem.soft { background: ${BG}; border: .4mm solid ${VIOLET}; }
.hn {
  font-size: 5.4pt; line-height: 1.2; margin-top: .6mm; text-align: center; color: ${TEXT};
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}

/* Bands: a coloured label column (a season, a tower, a tier) and its content. */
.band {
  display: flex; align-items: stretch; gap: 2.4mm; margin: 0 0 1.4mm; break-inside: avoid;
  background: ${CARD}; border: .5pt solid ${LINE}; border-radius: 2.4mm; padding: 1.4mm;
}
.band-label {
  flex: none; width: 13mm; border-radius: 1.6mm; background: ${CARD_2}; display: flex;
  flex-direction: column; align-items: center; justify-content: center; text-align: center;
  border-top: .8mm solid var(--tone, ${CYAN});
}
.band-label b { font-family: ${PDF_DISPLAY_STACK}; font-size: 11pt; line-height: 1.05; color: #ffffff; }
.band-label small { font-size: 5.8pt; color: ${MUTED}; }
.band-body { flex: 1 1 auto; min-width: 0; }

/* Stacked share bar with its counts printed inside. */
.stack { display: flex; height: 5.2mm; margin: 0 0 1.2mm; }
.stack div {
  display: flex; align-items: center; justify-content: center; font-size: 6.4pt; font-weight: 700;
  color: #0b1220; white-space: nowrap; overflow: hidden;
}

/* Card grids. */
.cards { display: grid; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); gap: 2mm; margin: 0 0 3mm; }
.card {
  background: ${CARD}; border: .5pt solid ${LINE}; border-radius: 2.4mm; padding: 2.4mm 2.6mm;
  break-inside: avoid; position: relative;
}
.card.cap { border-top: .8mm solid var(--tone, ${CYAN}); }
.card h4 {
  font-family: ${PDF_DISPLAY_STACK}; font-size: 8pt; font-weight: 700; margin: 0 0 1.2mm; color: #ffffff;
}
.big { font-family: ${PDF_DISPLAY_STACK}; font-size: 13pt; font-weight: 700; color: #ffffff; line-height: 1.1; font-variant-numeric: tabular-nums; }
.lbl { font-size: 6.2pt; text-transform: uppercase; letter-spacing: .09em; color: ${MUTED}; font-weight: 600; }
.mi { width: 3.4mm; height: 3.4mm; vertical-align: -.8mm; border-radius: 50%; }
.ic { width: 5.6mm; height: 5.6mm; border-radius: 1.2mm; vertical-align: middle; flex: none; }
.ic.lg { width: 9mm; height: 9mm; border-radius: 1.8mm; }
.ic.sm { width: 4mm; height: 4mm; border-radius: .9mm; }
.tk {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  width: 5.6mm; height: 5.6mm; border-radius: 50%; background: #0b1220; border: .5mm solid var(--c);
  color: var(--c); font-family: ${PDF_DISPLAY_STACK}; font-size: 5.6pt; font-weight: 700; vertical-align: middle;
}
.qty { display: inline-flex; align-items: center; gap: 1mm; margin: 0 2.4mm 1mm 0; white-space: nowrap; }
.qty b { font-family: ${PDF_DISPLAY_STACK}; font-size: 9pt; color: #ffffff; font-variant-numeric: tabular-nums; }

/* Tables: dark, tight and numeric-first. */
table { width: 100%; border-collapse: collapse; font-size: 7.4pt; margin: 0 0 2mm; background: ${CARD}; }
table.fixed { table-layout: fixed; }
/* Many columns: narrower gutters and headers that wrap keep them on the page. */
table.dense { font-size: 7pt; }
table.dense th { padding-left: 1mm; padding-right: 1mm; font-size: 5.8pt; letter-spacing: .02em; }
table.dense td { padding: .75mm 1mm; }
td .qty { margin-bottom: 0; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
th, td { padding: .9mm 2mm; text-align: left; vertical-align: middle; }
td { border-bottom: .4pt solid ${LINE}; }
th {
  background: ${CARD_2}; color: ${GOLD}; font-size: 6.1pt; font-weight: 600;
  text-transform: uppercase; letter-spacing: .08em; padding-top: 1.4mm; padding-bottom: 1.4mm;
}
th.num, td.num { text-align: right; font-variant-numeric: tabular-nums; }
tbody tr:nth-child(even) { background: #141f33; }
tbody td:first-child { font-weight: 600; color: #ffffff; }
tfoot td {
  font-family: ${PDF_DISPLAY_STACK}; font-weight: 700; background: #0f2633;
  border-top: .8pt solid ${CYAN}; border-bottom: none; color: ${CYAN};
}
td.muted { color: ${MUTED}; font-weight: 400; }
td.gap { color: ${FIRE}; font-style: italic; font-weight: 400; }
.subgroup td {
  background: ${CARD_2}; font-family: ${PDF_DISPLAY_STACK}; font-weight: 700; color: ${CYAN};
  font-size: 6.8pt; letter-spacing: .06em; text-transform: uppercase;
}

/* Bars. */
.bars { margin: 0 0 3mm; padding: 2.4mm 3mm 1.4mm; background: ${CARD}; border: .5pt solid ${LINE}; border-radius: 2.4mm; }
.bar-row { display: flex; align-items: center; gap: 2.4mm; margin: 0 0 1.1mm; break-inside: avoid; }
.bar-label { width: 34mm; font-size: 7pt; font-weight: 600; text-align: right; flex: none; color: ${TEXT}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bar-track { flex: 1 1 auto; background: #1b2740; height: 3.2mm; }
.bar-fill { height: 100%; background: ${CYAN}; }
.bar-value { width: 16mm; font-size: 7pt; font-weight: 700; font-variant-numeric: tabular-nums; flex: none; color: #ffffff; }

/* One-line notes. */
.callout {
  display: flex; gap: 2mm; align-items: baseline; background: #2a2412; border: .5pt solid #6b5a24;
  border-radius: 2mm; padding: 1.6mm 2.6mm; margin: 0 0 2.6mm; font-size: 7pt; color: #f3e7c0; break-inside: avoid;
}
.callout.info { background: #0f2633; border-color: #1f4b61; color: #cdeefc; }
.callout strong { font-family: ${PDF_DISPLAY_STACK}; white-space: nowrap; color: ${GOLD}; }
.callout.info strong { color: ${CYAN}; }
.note { font-size: 6.4pt; color: ${MUTED}; margin: .8mm 0 2.6mm; }
.sources {
  margin-top: 2mm;
  font-size: 6.4pt; color: ${MUTED}; break-inside: avoid;
}
.sources h2 { display: inline; margin: 0 1.6mm 0 0; padding: 0; font-size: 6.4pt; color: ${TEXT}; }
.sources h2::before { display: none; }
.sources ul { display: inline; margin: 0; padding: 0; list-style: none; }
.sources li { display: inline; }
.sources li + li::before { content: ' · '; }
`;
}

export function kpis(items) {
  if (!items.length) return '';
  const cards = items
    .map(
      (
        item
      ) => `<div class="kpi"${item.tone ? ` style="--tone:${TONES[item.tone] || item.tone}"` : ''}>
      <div class="kpi-value">${item.raw ? item.value : escapeHtml(item.short ? shortNumber(item.value) : formatNumber(item.value))}</div>
      <div class="kpi-label">${escapeHtml(item.label)}</div>
      ${item.hint ? `<div class="kpi-hint">${escapeHtml(item.hint)}</div>` : ''}
    </div>`
    )
    .join('');
  return `<div class="kpis">${cards}</div>`;
}

/** A small pill. Tones: gold, cyan, violet, fire, plain. */
export function chip(text, tone = 'plain') {
  return `<span class="chip ${escapeHtml(tone)}">${escapeHtml(text)}</span>`;
}

/** A troop name with its colour dot. */
export function troop(name) {
  const color = TROOP_COLORS[String(name || '').toLowerCase()];
  if (!color) return escapeHtml(name || '—');
  return `<span class="dot" style="background:${color}"></span>${escapeHtml(name)}`;
}

/**
 * Legend entries: { label, color, kind } where kind is 'ring' (a troop frame),
 * 'fill' (a colour block), 'coin' or 'gem'.
 */
export function legend(items) {
  const mark = (item) => {
    if (item.kind === 'coin')
      return '<i class="coin" style="position:static;display:inline-block">$</i>';
    if (item.kind === 'gem')
      return '<i class="gem" style="position:static;display:inline-block"></i>';
    if (item.kind === 'gem-soft')
      return '<i class="gem soft" style="position:static;display:inline-block"></i>';
    if (item.kind === 'icon') return item.html;
    return `<i class="sw${item.kind === 'fill' ? ' fill' : ''}" style="--c:${item.color}"></i>`;
  };
  return `<div class="legend">${items
    .map((item) => `<span>${mark(item)}${escapeHtml(item.label)}</span>`)
    .join('')}</div>`;
}

/** A hero portrait tile. `hero`: { name, troop, paid, skin, label } */
export function heroTile(hero, { size, showName = false } = {}) {
  const src = portraitDataUrl(hero.name);
  const style = [`--troop:${troopColor(hero.troop)}`, size ? `--tile:${size}` : '']
    .filter(Boolean)
    .join(';');
  // Without a portrait the tile prints the name, the one case a word is needed.
  const face = src
    ? `<img src="${src}" alt="${escapeHtml(hero.name)}">`
    : `<span class="ini">${escapeHtml(hero.name)}</span>`;
  return `<div class="hero" style="${style}"><div class="pf">${face}${
    hero.paid ? '<i class="coin">$</i>' : ''
  }${hero.skin ? '<i class="gem"></i>' : hero.skinSoft ? '<i class="gem soft"></i>' : ''}</div>${
    showName ? `<div class="hn">${escapeHtml(hero.label ?? hero.name)}</div>` : ''
  }</div>`;
}

export function heroGrid(heroes, options = {}) {
  return `<div class="heroes">${heroes.map((hero) => heroTile(hero, options)).join('')}</div>`;
}

/** A labelled band: { label, sub, tone, body (html) }. */
export function band({ label, sub = '', tone = 'cyan', body }) {
  return `<div class="band"><div class="band-label" style="--tone:${TONES[tone] || tone}"><b>${escapeHtml(
    label
  )}</b>${sub ? `<small>${escapeHtml(sub)}</small>` : ''}</div><div class="band-body">${body}</div></div>`;
}

/** Compact labelled groups that flow side by side: [{ label, sub, tone, body }]. */
export function groups(items) {
  return `<div class="groups">${items
    .map(
      (item) =>
        `<div class="group" style="--tone:${TONES[item.tone] || item.tone || CYAN}"><div class="group-head"><b>${escapeHtml(
          item.label
        )}</b>${item.sub ? `<small>${escapeHtml(item.sub)}</small>` : ''}</div>${item.body}</div>`
    )
    .join('')}</div>`;
}

/** A stacked share bar. items: [{ label, value, color }] — counts print inside. */
export function stack(items) {
  const total = items.reduce((sum, item) => sum + (Number(item.value) || 0), 0) || 1;
  return `<div class="stack">${items
    .filter((item) => Number(item.value) > 0)
    .map(
      (item) =>
        `<div style="width:${((item.value / total) * 100).toFixed(2)}%;background:${
          TONES[item.color] || item.color
        }">${escapeHtml(item.label)}</div>`
    )
    .join('')}</div>`;
}

/** A grid of cards; `items` are HTML strings. */
export function cards(items, { cols = 3 } = {}) {
  return `<div class="cards" style="--cols:${cols}">${items.join('')}</div>`;
}

// columns: [{ label, align?, render?, className? }]
// rows: array of arrays (raw values) or objects for custom render
// widths: optional column widths (e.g. ['34%', '16%']) that fix the layout, so
// repeated tables of the same shape line up from section to section.
export function table({ columns, rows, footer, caption, widths, dense = false }) {
  const alignOf = (column) => (column.align === 'left' ? '' : 'num');
  const head = columns.map((c) => `<th class="${alignOf(c)}">${escapeHtml(c.label)}</th>`).join('');
  const colgroup = widths
    ? `<colgroup>${widths.map((width) => `<col style="width:${escapeHtml(width)}">`).join('')}</colgroup>`
    : '';
  const body = rows
    .map((row) => {
      if (row && row.__subgroup) {
        return `<tr class="subgroup"><td colspan="${columns.length}">${escapeHtml(
          row.__subgroup
        )}</td></tr>`;
      }
      const cells = columns
        .map((column, index) => {
          const value = Array.isArray(row) ? row[index] : row[column.key];
          if (column.render) {
            return `<td class="${column.className ?? alignOf(column)}">${column.render(value, row)}</td>`;
          }
          const isNumeric = column.align !== 'left' && typeof value === 'number';
          return `<td class="${alignOf(column)}">${
            value === null || value === undefined
              ? '<span class="gap">n/a</span>'
              : escapeHtml(isNumeric ? formatNumber(value) : value)
          }</td>`;
        })
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');
  const footerRow = footer
    ? `<tfoot><tr>${footer
        .map(
          (cell, index) =>
            `<td class="${index === 0 ? '' : alignOf(columns[index] || {})}">${
              cell === null || cell === undefined
                ? '<span class="gap">n/a</span>'
                : escapeHtml(typeof cell === 'number' ? formatNumber(cell) : cell)
            }</td>`
        )
        .join('')}</tr></tfoot>`
    : '';
  const captionHtml = caption ? `<div class="note">${escapeHtml(caption)}</div>` : '';
  return `<table class="${[widths && 'fixed', dense && 'dense'].filter(Boolean).join(' ')}">${colgroup}<thead><tr>${head}</tr></thead><tbody>${body}</tbody>${footerRow}</table>${captionHtml}`;
}

// Horizontal bar chart. `items`: [{ label, value, display?, color? }]
export function bars({ items, formatter = shortNumber, color = null }) {
  const max = Math.max(...items.map((item) => Number(item.value) || 0), 1);
  const rows = items
    .map((item) => {
      const value = Number(item.value) || 0;
      const width = Math.max((value / max) * 100, value > 0 ? 1 : 0);
      const display = item.display ?? formatter(value);
      const fillColor = item.color || color;
      const fill = fillColor ? `;background:${TONES[fillColor] || fillColor}` : '';
      return `<div class="bar-row">
      <div class="bar-label">${escapeHtml(item.label)}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${width.toFixed(2)}%${fill}"></div></div>
      <div class="bar-value">${escapeHtml(display)}</div>
    </div>`;
    })
    .join('');
  return `<div class="bars">${rows}</div>`;
}

export function callout({ title, body, tone = 'warn' }) {
  return `<div class="callout ${tone === 'info' ? 'info' : ''}">
    <strong>${escapeHtml(title)}</strong><span>${escapeHtml(body)}</span>
  </div>`;
}

// `keep: true` holds a short section (heading, table and note) on one page
// instead of splitting it with a lone header row at the bottom of a page.
export function section(title, inner, { keep = false } = {}) {
  return `<section${keep ? ' class="keep"' : ''}><h2>${escapeHtml(title)}</h2>${inner}</section>`;
}

/** Two or more sections side by side. `widths` are grid tracks, e.g. '3fr 2fr'. */
export function columns(items, { widths } = {}) {
  return `<div class="cols" style="grid-template-columns:${widths || `repeat(${items.length}, minmax(0, 1fr))`}">${items.join('')}</div>`;
}

// Assembles the full document. `sections` is an array of HTML strings.
// `stats`: up to five headline numbers shown in the masthead: [{ label, value, tone?, short? }]
export function renderDocument({
  branding,
  eyebrow,
  title,
  subtitle,
  meta = [],
  stats = [],
  sections,
}) {
  const statsHtml = stats.length
    ? `<div class="mast-stats">${stats
        .map(
          (stat) =>
            `<div class="mast-stat"${stat.tone ? ` style="--tone:${TONES[stat.tone] || stat.tone}"` : ''}><b>${escapeHtml(
              stat.raw
                ? stat.value
                : stat.short
                  ? shortNumber(stat.value)
                  : formatNumber(stat.value)
            )}</b><small>${escapeHtml(stat.label)}</small></div>`
        )
        .join('')}</div>`
    : '';
  const metaHtml = meta.length
    ? `<div class="meta">${meta
        .map((entry) => `<span>${escapeHtml(entry.label)} <b>${escapeHtml(entry.value)}</b></span>`)
        .join('')}</div>`
    : '';
  const generatedDate = branding.generatedAt.slice(0, 10);
  const datasetNote = [
    branding.datasetRevision ? `revision ${escapeHtml(branding.datasetRevision)}` : '',
    branding.verificationStatus ? escapeHtml(branding.verificationStatus) : '',
  ]
    .filter(Boolean)
    .join(', ');
  const crest = crestDataUrl();
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<style>${styles({ title, brand: `${branding.displayName} v${branding.appVersion}`, site: String(branding.siteUrl).replace(/^https?:\/\//, '') })}</style></head>
<body>
<main class="sheet">
<header class="masthead">
  ${crest ? `<img class="crest" src="${crest}" alt="">` : ''}
  <div class="mast-text">
    ${eyebrow ? `<div class="eyebrow">${escapeHtml(eyebrow)}</div>` : ''}
    <h1>${escapeHtml(title)}</h1>
    ${subtitle ? `<p class="subtitle">${escapeHtml(subtitle)}</p>` : ''}
    ${metaHtml}
  </div>
  ${statsHtml}
  <div class="rule"><i style="background:${CYAN}"></i><i style="background:${VIOLET}"></i><i style="background:${FIRE}"></i></div>
</header>
${sections.join('\n')}
<div class="sources">
  <h2>About this data</h2>
  <ul>
    <li>Generated ${escapeHtml(generatedDate)} from the ${escapeHtml(branding.siteName)} dataset${
      datasetNote ? ` (${datasetNote})` : ''
    }.</li>
    <li>Game updates can change values; check in game before spending.</li>
  </ul>
</div>
</main>
</body></html>`;
}

export const PALETTE = Object.freeze({
  bg: BG,
  card: CARD,
  line: LINE,
  text: TEXT,
  muted: MUTED,
  cyan: CYAN,
  violet: VIOLET,
  fire: FIRE,
  gold: GOLD,
});
