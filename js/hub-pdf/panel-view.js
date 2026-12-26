// js/hub-pdf/panel-view.js
// The "PDFs" panel markup, kept apart from the DOM plumbing so it can be read
// and tested on its own. The panel shows the hub's own scope choices, the two
// settings that matter (detail and theme) and the two downloads — nothing about
// paper, orientation, printing or source notes exists here.

import { formatBytes } from '../downloads-model.js';
import { escapeHtml, interpolate } from './document.js';

export const PANEL_SETTINGS = Object.freeze({ detail: 'summary', theme: 'dark' });

// The filename reads best scope-first: seasons, then troop, then access.
// Field name -> the word a reader expects in a file name.
const SLUG_LABELS = Object.freeze({ troop: 'troops' });

const SLUG_FIELDS = Object.freeze([
  'seasons',
  'troop',
  'access',
  'season',
  'dataset',
  'sector',
  'class',
  'family',
]);

function fieldId(hub, name) {
  return `hubPdf-${hub}-${name}`;
}

function optionsHtml(options, value) {
  return options
    .map(
      (option) =>
        `<option value="${escapeHtml(option.value)}"${String(option.value) === String(value) ? ' selected' : ''}>${escapeHtml(option.label)}</option>`
    )
    .join('');
}

// A short list of short choices reads and taps better as one row of
// segmented buttons than as a full-width dropdown; long lists stay dropdowns.
const SEGMENT_MAX_OPTIONS = 6;
const SEGMENT_MAX_LABEL = 18;

function usesSegments(options) {
  return (
    options.length > 1 &&
    options.length <= SEGMENT_MAX_OPTIONS &&
    options.every((option) => String(option.label).length <= SEGMENT_MAX_LABEL)
  );
}

/** One radio-button row. `attr` is data-field (scope) or data-setting. */
function segmentsHtml({ id, name, attr, options, value }) {
  // Five or more longer names run as pills over two lines instead of a tight strip.
  const wrap = options.length > 4 && options.map((option) => option.label).join('').length > 24;
  return `<div class="hub-pdf-segments${wrap ? ' hub-pdf-segments--wrap' : ''}" id="${id}-options">${options
    .map(
      (option) =>
        `<label class="hub-pdf-seg"><input type="radio" name="${name}" value="${escapeHtml(option.value)}" ${attr}="${name}"${String(option.value) === String(value) ? ' checked' : ''}><span>${escapeHtml(option.label)}</span></label>`
    )
    .join('')}</div>`;
}

/** A labelled row of the form card: label on the left, control on the right. */
function row({ id, label, control, group = '', field = '', extra = '' }) {
  const role = group ? ` role="${group}" aria-labelledby="${id}-label"` : '';
  const data = field ? ` data-field="${field}"` : '';
  const labelHtml = group
    ? `<span class="hub-pdf-row-label" id="${id}-label">${label}</span>`
    : `<label class="hub-pdf-row-label" for="${id}">${label}</label>`;
  return `<div class="hub-pdf-row"${role}${data}><div class="hub-pdf-row-head">${labelHtml}${extra}</div><div class="hub-pdf-row-control">${control}</div></div>`;
}

function renderField(field, state) {
  const { hub, choices, copy } = state;
  if (field.type === 'text') return `<p class="hub-pdf-note">${escapeHtml(field.label)}</p>`;
  const id = fieldId(hub, field.name || field.fromName);
  if (field.type === 'select') {
    const options = field.options || [];
    if (usesSegments(options)) {
      return row({
        id,
        label: escapeHtml(field.label),
        group: 'radiogroup',
        field: field.name,
        control: segmentsHtml({
          id,
          name: field.name,
          attr: 'data-field',
          options,
          value: choices[field.name],
        }),
      });
    }
    return row({
      id,
      label: escapeHtml(field.label),
      control: `<select id="${id}" name="${field.name}" data-field="${field.name}">${optionsHtml(options, choices[field.name])}</select>`,
    });
  }
  if (field.type === 'toggle') {
    return `<div class="hub-pdf-row hub-pdf-row--toggle"><div class="hub-pdf-row-control"><label class="hub-pdf-toggle"><input type="checkbox" name="${field.name}" data-field="${field.name}"${choices[field.name] ? ' checked' : ''}><span>${escapeHtml(field.label)}</span></label></div></div>`;
  }
  if (field.type === 'checks') {
    const selected = new Set((choices[field.name] || []).map(String));
    const bulk = field.bulk
      ? `<span class="hub-pdf-bulk"><button type="button" data-bulk="${field.name}" data-bulk-value="all">${escapeHtml(copy.selectAll)}</button><button type="button" data-bulk="${field.name}" data-bulk-value="none">${escapeHtml(copy.clearAll)}</button></span>`
      : '';
    const chips = `<div class="hub-pdf-chips">${field.options
      .map(
        (option) =>
          `<label class="hub-pdf-chip"><input type="checkbox" name="${field.name}" value="${escapeHtml(option.value)}"${selected.has(String(option.value)) && !option.disabled ? ' checked' : ''}${option.disabled ? ' disabled' : ''}><span>${escapeHtml(option.label)}</span></label>`
      )
      .join('')}</div>`;
    return row({
      id,
      label: escapeHtml(field.label),
      group: 'group',
      field: field.name,
      extra: bulk,
      control: chips,
    });
  }
  if (field.type === 'range') {
    const from = choices[field.fromName] ?? field.min;
    const to = choices[field.toName] ?? field.max;
    const input = (name, value, label) =>
      `<label><span>${escapeHtml(label)}</span><input type="number" inputmode="numeric" name="${name}" data-field="${name}" min="${field.min}" max="${field.max}" value="${escapeHtml(value)}"></label>`;
    return row({
      id,
      label: escapeHtml(field.label),
      group: 'group',
      control: `<div class="hub-pdf-range">${input(field.fromName, from, copy.from)}${input(field.toName, to, copy.to)}</div>`,
    });
  }
  return '';
}

/** Detail and theme, as two short button rows beside the page picture. */
function renderSettings(state) {
  const { hub, settings, copy } = state;
  const setting = (name, label, options) => {
    const id = fieldId(hub, name);
    return `<div class="hub-pdf-setting" role="radiogroup" aria-labelledby="${id}-label"><span class="hub-pdf-setting-label" id="${id}-label">${escapeHtml(label)}</span>${segmentsHtml({ id, name, attr: 'data-setting', options, value: settings[name] })}</div>`;
  };
  return `<div class="hub-pdf-settings">${setting('detail', copy.detail, [
    { value: 'summary', label: copy.detailSummary },
    { value: 'full', label: copy.detailFull },
  ])}${setting('theme', copy.theme, [
    { value: 'dark', label: copy.themeDark },
    { value: 'light', label: copy.themeLight },
  ])}</div>`;
}

// "roc-heroes-by-season.pdf" -> "heroes-by-season", the downloads page anchor.
const DOC_IDS = Object.freeze({ 'eden-honor-building-costs': 'eden-honor-buildings' });

function quickDocId(file) {
  const id = String(file)
    .replace(/^roc-/u, '')
    .replace(/\.pdf$/u, '');
  return DOC_IDS[id] || id;
}

const ICON_GET =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg>';
const ICON_OPEN =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
const ICON_SHARE =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 15V4m0 0L8 8m4-4 4 4M6 12v7a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-7"/></svg>';

/** The hub's ready-made files: page one as a picture, the name, Download and Open. */
function renderQuick(state) {
  const { def, copy, hub } = state;
  const items = (def.quick || [])
    .map(([file, label]) => {
      const id = quickDocId(file);
      // The build's own list has the full title, what is inside, pages and size.
      const entry = (state.documents || []).find((item) => item.id === id) || {};
      const title = entry.title || label;
      const href = `downloads/${escapeHtml(file)}`;
      const facts = [
        entry.pages &&
          interpolate(entry.pages === 1 ? copy.pagesOne : copy.pagesMany, { n: entry.pages }),
        entry.bytes && formatBytes(entry.bytes),
      ].filter(Boolean);
      return `<li class="hub-pdf-doc"><a class="hub-pdf-doc-page" href="${href}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="downloads/thumbs/${escapeHtml(id)}.jpg" alt="" width="331" height="468" loading="lazy" decoding="async"></a><div class="hub-pdf-doc-text"><h3>${escapeHtml(title)}</h3>${entry.subtitle ? `<p>${escapeHtml(entry.subtitle)}</p>` : ''}${facts.length ? `<p class="hub-pdf-doc-facts">${escapeHtml(facts.join(' · '))}</p>` : ''}</div><div class="hub-pdf-doc-go"><a class="hub-pdf-btn hub-pdf-btn--soft" href="${href}" download aria-label="${escapeHtml(`${copy.downloadPdf}: ${title}`)}">${ICON_GET}${escapeHtml(copy.download)}</a><span><a class="hub-pdf-btn hub-pdf-btn--icon" href="${href}" target="_blank" rel="noopener" title="${escapeHtml(copy.open)}" aria-label="${escapeHtml(`${copy.open}: ${title}`)}">${ICON_OPEN}</a><button type="button" class="hub-pdf-btn hub-pdf-btn--icon" data-share-doc="${escapeHtml(id)}" data-file="${escapeHtml(file)}" title="${escapeHtml(copy.shareFile)}" aria-label="${escapeHtml(`${copy.shareFile}: ${title}`)}">${ICON_SHARE}</button></span></div></li>`;
    })
    .join('');
  return `<section class="hub-pdf-quick" aria-label="${escapeHtml(copy.quickTitle)}" id="${fieldId(hub, 'quick')}"><ul>${items}</ul><a class="hub-pdf-quick-all" href="downloads.html">${escapeHtml(copy.quickAll)}</a></section>`;
}

/**
 * The scope as cards: the choices every sheet uses first, then one card per part
 * of the document. A part's title is its own on/off switch, and its choices show
 * only while it is on, so nothing on screen is ever without effect.
 */
function renderScope(state, fields) {
  const { choices } = state;
  const include = fields.find((field) => field.type === 'checks' && field.name === 'include');
  const owned = new Set(
    fields.filter((f) => f.type === 'heading' && f.include).map((f) => f.include)
  );
  const cards = [{ body: [] }];
  for (const field of fields) {
    if (field.type === 'heading') cards.push({ head: field, body: [] });
    else if (field === include && owned.size) continue;
    else cards.at(-1).body.push(renderField(field, state));
  }
  const on = new Set((choices.include || []).map(String));
  return cards
    .filter((card) => card.head || card.body.length)
    .map(({ head, body }) => {
      const inner = body.length ? `<div class="hub-pdf-part-body">${body.join('')}</div>` : '';
      if (!head) return `<section class="hub-pdf-part">${inner}</section>`;
      if (!head.include) {
        return `<section class="hub-pdf-part"><h3 class="hub-pdf-part-title">${escapeHtml(head.label)}</h3>${inner}</section>`;
      }
      const option = include?.options.find((entry) => entry.value === head.include);
      const off = option?.disabled;
      return `<section class="hub-pdf-part hub-pdf-part--switch${off ? ' is-unavailable' : ''}" aria-label="${escapeHtml(head.label)}"><label class="hub-pdf-switch"><span>${escapeHtml(head.label)}</span><input type="checkbox" role="switch" name="include" value="${escapeHtml(head.include)}"${on.has(head.include) && !off ? ' checked' : ''}${off ? ' disabled' : ''}><i aria-hidden="true"></i></label>${inner}</section>`;
    })
    .join('');
}

/**
 * The panel markup: Build your own or Ready-made. Building shows page one of the
 * document with its page count, the two settings, the scope cards, and one bar
 * with the downloads that stays in reach. The whole panel is one form so every
 * control reports through one listener.
 */
export function renderPanelHtml(state) {
  const { copy, def, hub, view = 'build', share = false } = state;
  const fields = def.form(copy, state.choices, state.ctx);
  const tab = (name, label) =>
    `<button type="button" data-view-to="${name}" aria-pressed="${view === name}">${escapeHtml(label)}</button>`;
  const views = def.quick?.length
    ? `<div class="hub-pdf-views" role="group" aria-label="${escapeHtml(copy.panelTitle)}">${tab('build', copy.viewBuild)}${tab('ready', copy.viewReady)}</div>`
    : '';
  const head = `<header class="hub-pdf-head"><div><h2>${escapeHtml(copy.panelTitle)}</h2><p>${escapeHtml(view === 'ready' ? copy.readyIntro : copy.panelIntro)}</p></div>${views}</header>`;
  const open = `<form class="hub-pdf hub-pdf-form" data-hub="${escapeHtml(hub)}" data-view="${view}">${head}`;
  if (view === 'ready') return `${open}${renderQuick(state)}</form>`;
  return `${open}<aside class="hub-pdf-side"><section class="hub-pdf-card" aria-label="${escapeHtml(copy.summaryTitle)}"><div class="hub-pdf-preview"></div><div class="hub-pdf-card-text"><h3 class="hub-pdf-card-title">${escapeHtml(copy.summaryTitle)}</h3><p class="hub-pdf-pages" aria-live="polite"></p>${renderSettings(state)}</div></section><div class="hub-pdf-bar"><div class="hub-pdf-actions"><button type="button" class="hub-pdf-btn hub-pdf-btn--primary" data-download="pdf">${ICON_GET}${escapeHtml(copy.downloadPdf)}</button><button type="button" class="hub-pdf-btn" data-download="png" aria-label="${escapeHtml(copy.downloadImage)}">${escapeHtml(copy.imageShort)}</button>${
    share
      ? `<button type="button" class="hub-pdf-btn hub-pdf-btn--icon" data-share aria-label="${escapeHtml(copy.shareFile)}">${ICON_SHARE}</button>`
      : ''
  }</div><p class="hub-pdf-status" role="status" aria-live="polite"></p></div></aside><div class="hub-pdf-scope">${renderScope(state, fields)}</div></form>`;
}

function slugPart(value) {
  return (
    String(value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'all'
  );
}

/** roc-<hub>-<scope>-<theme>.<ext>, with the scope taken from the choices. */
export function sheetFileName(state, format) {
  const { hub, choices, settings, fields } = state;
  const parts = [];
  for (const name of SLUG_FIELDS) {
    const field = (fields || []).find((entry) => entry.name === name);
    if (!field) continue;
    const value = choices[name];
    if (field.type === 'checks') {
      if (!Array.isArray(value) || !value.length) continue;
      const options = (field.options || []).filter((option) => !option.disabled);
      parts.push(value.length >= options.length ? `all-${name}` : value.join('-'));
    } else if (field.type === 'select') {
      const text = String(value ?? '');
      if (!text || /^\d+$/.test(text)) continue;
      // "All troops" reads better than a bare "all" in a filename.
      parts.push(text === 'all' ? `all-${SLUG_LABELS[name] || name}` : text);
    }
    // Two scope words are enough: the sheet title carries the same pair.
    if (parts.length >= 2) break;
  }
  const slug = (parts.length ? parts : ['all']).map(slugPart).join('-');
  return `roc-${hub}-${slug}-${settings.theme}.${format}`;
}
