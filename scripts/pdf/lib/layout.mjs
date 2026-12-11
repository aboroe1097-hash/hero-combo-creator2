// Print-focused HTML layout for the community PDF exports.
//
// Everything here renders to vector text in Chromium, so the same markup that
// looks right on screen produces selectable, searchable PDF content. Charts are
// CSS-width bars rather than canvas: no dependency, crisp at any zoom, and they
// inherit the table's text metrics.
//
// The look follows the site's Frost & Flame identity (css/_tokens.css): a dark
// header card carrying the VTS 1097 crest, Sora headings, a cyan-violet-fire rule,
// navy table heads with gold labels, and print-safe (darkened) accents on the
// white page so the sheets still print well on an office printer.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDF_DISPLAY_STACK, PDF_FONT_STACK, pdfFontFaceCss } from './fonts.mjs';

const REPO_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

// Site tokens: --ff-surface, --ff-cyan, --ff-fire, --ff-gold.
const NAVY = '#101827';
const CYAN = '#7dd3fc';
const FIRE = '#fb923c';
const GOLD = '#f5c451';
// Print-safe accents for text and fills on white paper (AA on #fff).
const ACCENT = '#0e7490';
const ACCENT_SOFT = '#ecfeff';
const FIRE_INK = '#c2410c';
const GOLD_INK = '#92600a';
const INK = '#0b1324';
const MUTED = '#56657d';
const RULE = '#dbe3ee';
const ZEBRA = '#f5f8fc';
const GRADIENT = `linear-gradient(90deg, ${CYAN}, #a78bfa 55%, ${FIRE})`;
// Solid fills: Chromium writes every CSS gradient as its own shading object,
// which roughly doubled the PDFs; only the masthead keeps the site gradient.
const BAR_FILL = '#0e7490';

let cachedLogo = null;
function crestDataUrl() {
  if (cachedLogo !== null) return cachedLogo;
  try {
    // A 96 px baseline JPEG of images/logo.png: Chromium embeds JPEG as-is,
    // where a WebP or PNG crest is re-encoded as a ~29 KiB raw image per PDF.
    const bytes = fs.readFileSync(path.join(REPO_ROOT, 'scripts', 'pdf', 'assets', 'crest-96.jpg'));
    cachedLogo = `data:image/jpeg;base64,${bytes.toString('base64')}`;
  } catch {
    cachedLogo = '';
  }
  return cachedLogo;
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

function styles() {
  return `
${pdfFontFaceCss()}
:root { color-scheme: light; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
code { font-family: inherit; font-size: .95em; }
body {
  font-family: ${PDF_FONT_STACK};
  font-size: 9.2pt;
  line-height: 1.45;
  color: ${INK};
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

/* Header card: the site's dark surface with the crest, on page one only. */
.masthead {
  position: relative; overflow: hidden;
  background: ${NAVY};
  border-radius: 4mm; padding: 6mm 7mm 5.5mm; margin: 0 0 6mm; color: #eef4ff;
}
.masthead::after {
  content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 1.1mm;
  background: ${GRADIENT};
}
.mast-top { display: flex; align-items: center; gap: 3.2mm; margin: 0 0 5mm; }
.crest { width: 12mm; height: 12mm; border-radius: 50%; flex: none; }
.mast-brand { font-family: ${PDF_DISPLAY_STACK}; font-size: 9pt; font-weight: 700; letter-spacing: .01em; }
.mast-sub { font-size: 7.4pt; color: #9fb0cc; }
.mast-sub b { color: ${GOLD}; font-weight: 600; }
.eyebrow {
  font-family: ${PDF_DISPLAY_STACK}; font-size: 7.6pt; font-weight: 700; letter-spacing: .16em;
  text-transform: uppercase; color: ${GOLD}; margin: 0 0 1.6mm;
}
h1 {
  font-family: ${PDF_DISPLAY_STACK}; font-size: 20pt; line-height: 1.15; font-weight: 700;
  margin: 0 0 2.2mm; color: #ffffff;
}
.subtitle { font-size: 9.4pt; color: #c8d4e8; margin: 0; max-width: 160mm; }
.meta { display: flex; flex-wrap: wrap; gap: 1.6mm; margin: 4mm 0 0; }
.meta span {
  white-space: nowrap; font-size: 7.6pt; color: #c8d4e8; padding: .8mm 2.4mm;
  border: .5pt solid rgba(159,176,204,.35); border-radius: 10mm; background: rgba(255,255,255,.05);
}
.meta b { color: #ffffff; font-weight: 600; }

h2 {
  font-family: ${PDF_DISPLAY_STACK}; font-size: 11.5pt; font-weight: 700; color: ${INK};
  margin: 7mm 0 2.6mm; padding: 0 0 0 3mm; position: relative; break-after: avoid;
}
h2::before {
  content: ''; position: absolute; left: 0; top: .9mm; bottom: .9mm; width: 1.1mm;
  border-radius: 1mm; background: ${FIRE};
}
h3 {
  font-family: ${PDF_DISPLAY_STACK}; font-size: 9.6pt; font-weight: 700; margin: 4mm 0 1.6mm;
  color: #1e293b; break-after: avoid;
}
p { margin: 0 0 2.5mm; }
section { break-inside: auto; }
section.keep { break-inside: avoid; }

table { width: 100%; border-collapse: collapse; font-size: 8.4pt; margin: 0 0 2mm; }
table.fixed { table-layout: fixed; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
th, td { padding: 1.2mm 2.4mm; text-align: left; vertical-align: middle; }
td { border-bottom: .4pt solid ${RULE}; }
th {
  background: ${NAVY}; color: ${GOLD}; font-family: ${PDF_FONT_STACK}; font-size: 6.9pt;
  font-weight: 600; text-transform: uppercase; letter-spacing: .09em; padding-top: 1.8mm; padding-bottom: 1.8mm;
}
th.num, td.num { text-align: right; font-variant-numeric: tabular-nums; }
tbody tr:nth-child(even) { background: ${ZEBRA}; }
tbody td:first-child { font-weight: 600; }
tfoot td {
  font-family: ${PDF_DISPLAY_STACK}; font-weight: 700; background: ${ACCENT_SOFT};
  border-top: .9pt solid ${ACCENT}; border-bottom: none; color: ${INK};
}
td.muted, .muted { color: ${MUTED}; font-weight: 400; }
td.gap { color: ${FIRE_INK}; font-style: italic; font-weight: 400; }
.gap { color: ${FIRE_INK}; font-style: italic; font-weight: 400; }
.subgroup td {
  background: #e9eef6; font-family: ${PDF_DISPLAY_STACK}; font-weight: 700; color: ${INK};
  font-size: 7.6pt; letter-spacing: .04em; text-transform: uppercase;
}

.chip {
  display: inline-block; padding: .3mm 2mm; border-radius: 10mm; font-size: 7.4pt;
  font-weight: 600; line-height: 1.5; white-space: nowrap;
}
.chip.gold { background: #fdf3d7; color: ${GOLD_INK}; border: .4pt solid #eacb7a; }
.chip.cyan { background: ${ACCENT_SOFT}; color: ${ACCENT}; border: .4pt solid #a5e3ee; }
.chip.plain { color: ${MUTED}; font-weight: 500; padding-left: 0; padding-right: 0; }
.dot { display: inline-block; width: 1.8mm; height: 1.8mm; border-radius: 50%; margin-right: 1.4mm; vertical-align: .1mm; }

.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(28mm, 1fr)); gap: 2.6mm; margin: 0 0 5mm; }
.kpi {
  position: relative; overflow: hidden; border: .5pt solid ${RULE}; border-radius: 2.4mm;
  padding: 3mm 3.2mm 2.6mm; background: #ffffff; break-inside: avoid;
}
.kpi::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: .9mm; background: ${ACCENT}; }
.kpi-label { font-size: 6.8pt; text-transform: uppercase; letter-spacing: .1em; color: ${MUTED}; font-weight: 600; }
.kpi-value {
  font-family: ${PDF_DISPLAY_STACK}; font-size: 15pt; font-weight: 700; line-height: 1.25;
  font-variant-numeric: tabular-nums; color: ${INK};
}
.kpi-hint { font-size: 7pt; color: ${MUTED}; }

.bars { margin: 0 0 4mm; padding: 3mm 3.5mm 1.6mm; border: .5pt solid ${RULE}; border-radius: 2.4mm; }
.bar-row { display: flex; align-items: center; gap: 3mm; margin: 0 0 1.4mm; break-inside: avoid; }
.bar-label { width: 38mm; font-size: 8pt; font-weight: 600; text-align: right; flex: none; }
.bar-track { flex: 1 1 auto; background: #eef2f7; height: 3.8mm; border-radius: 2mm; overflow: hidden; }
.bar-fill { height: 100%; border-radius: 2mm; background: ${BAR_FILL}; }
.bar-value {
  width: 22mm; font-size: 8pt; font-weight: 600; font-variant-numeric: tabular-nums; flex: none; color: ${INK};
}

.callout {
  border: .5pt solid #eacb7a; border-left: 1.2mm solid ${GOLD}; background: #fffaeb; border-radius: 2mm;
  padding: 2.6mm 3.2mm; margin: 0 0 3mm; font-size: 8.4pt; break-inside: avoid;
}
.callout.info { border-color: #a5e3ee; border-left-color: ${ACCENT}; background: ${ACCENT_SOFT}; }
.callout strong { display: block; margin-bottom: .8mm; font-family: ${PDF_DISPLAY_STACK}; }
.note { font-size: 7.4pt; color: ${MUTED}; margin: 1.4mm 0 4mm; }
.sources {
  margin-top: 8mm; padding: 3mm 3.5mm; border-radius: 2.4mm; background: #f3f6fa; break-inside: avoid;
}
.sources h2 { margin: 0 0 1.4mm; font-size: 9pt; }
.sources ul { margin: 0; padding-left: 4mm; font-size: 7.8pt; color: #475569; }
.sources li { margin-bottom: .6mm; }
.pagebreak { break-before: page; }
.avoid { break-inside: avoid; }
`;
}

export function kpis(items) {
  if (!items.length) return '';
  const cards = items
    .map(
      (item) => `<div class="kpi">
      <div class="kpi-label">${escapeHtml(item.label)}</div>
      <div class="kpi-value">${item.raw ? item.value : formatNumber(item.value)}</div>
      ${item.hint ? `<div class="kpi-hint">${escapeHtml(item.hint)}</div>` : ''}
    </div>`
    )
    .join('');
  return `<div class="kpis">${cards}</div>`;
}

/** A small pill for table cells. Tones: gold (paid, premium), cyan, plain. */
export function chip(text, tone = 'plain') {
  return `<span class="chip ${escapeHtml(tone)}">${escapeHtml(text)}</span>`;
}

// Troop colours mirror the hub sheets (js/hub-pdf/canvas-doc.js, light theme).
const TROOP_COLORS = Object.freeze({
  archer: '#1f7a45',
  archers: '#1f7a45',
  footman: '#a8412c',
  footmen: '#a8412c',
  cavalry: '#1f6ea8',
  all: '#8a6d10',
});

/** A troop name with its colour dot, as on the site. */
export function troop(name) {
  const color = TROOP_COLORS[String(name || '').toLowerCase()];
  if (!color) return escapeHtml(name || '—');
  return `<span class="dot" style="background:${color}"></span>${escapeHtml(name)}`;
}

// columns: [{ label, align?, render?, className? }]
// rows: array of arrays (raw values) or objects for custom render
// widths: optional column widths (e.g. ['34%', '16%']) that fix the layout, so
// repeated tables of the same shape line up from section to section.
export function table({ columns, rows, footer, caption, widths }) {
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
              ? '<span class="gap">not supplied</span>'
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
                ? '<span class="gap">not supplied</span>'
                : escapeHtml(typeof cell === 'number' ? formatNumber(cell) : cell)
            }</td>`
        )
        .join('')}</tr></tfoot>`
    : '';
  const captionHtml = caption ? `<div class="note">${escapeHtml(caption)}</div>` : '';
  return `<table class="${widths ? 'fixed' : ''}">${colgroup}<thead><tr>${head}</tr></thead><tbody>${body}</tbody>${footerRow}</table>${captionHtml}`;
}

// Simple horizontal bar chart. `items`: [{ label, value, display? }]
export function bars({ items, formatter = formatNumber, color = null }) {
  const max = Math.max(...items.map((item) => Number(item.value) || 0), 1);
  const rows = items
    .map((item) => {
      const value = Number(item.value) || 0;
      const width = Math.max((value / max) * 100, value > 0 ? 1 : 0);
      const display = item.display ?? formatter(value);
      const fill = color ? `;background:${color}` : '';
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
    <strong>${escapeHtml(title)}</strong>${escapeHtml(body)}
  </div>`;
}

// `keep: true` holds a short section (heading, table and note) on one page
// instead of splitting it with a lone header row at the bottom of a page.
export function section(title, inner, { keep = false } = {}) {
  return `<section${keep ? ' class="keep"' : ''}><h2>${escapeHtml(title)}</h2>${inner}</section>`;
}

// Assembles the full document. `sections` is an array of HTML strings.
export function renderDocument({ branding, eyebrow, title, subtitle, meta = [], sections }) {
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
<style>${styles()}</style></head>
<body>
<header class="masthead">
  <div class="mast-top">
    ${crest ? `<img class="crest" src="${crest}" alt="">` : ''}
    <div>
      <div class="mast-brand">${escapeHtml(branding.displayName)}</div>
      <div class="mast-sub"><b>v${escapeHtml(branding.appVersion)}</b> · ${escapeHtml(branding.siteUrl)}</div>
    </div>
  </div>
  ${eyebrow ? `<div class="eyebrow">${escapeHtml(eyebrow)}</div>` : ''}
  <h1>${escapeHtml(title)}</h1>
  ${subtitle ? `<p class="subtitle">${escapeHtml(subtitle)}</p>` : ''}
  ${metaHtml}
</header>
${sections.join('\n')}
<div class="sources">
  <h2>About this data</h2>
  <ul>
    <li>Generated ${escapeHtml(generatedDate)} from the ${escapeHtml(branding.siteName)} dataset${
      datasetNote ? ` (${datasetNote})` : ''
    }.</li>
    <li>Community data may change with game updates. Verify against the live game before committing resources.</li>
  </ul>
</div>
</body></html>`;
}

export const PALETTE = Object.freeze({
  accent: ACCENT,
  accentSoft: ACCENT_SOFT,
  ink: INK,
  muted: MUTED,
  rule: RULE,
  fire: FIRE_INK,
  gold: GOLD_INK,
});
