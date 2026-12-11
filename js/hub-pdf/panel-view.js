// js/hub-pdf/panel-view.js
// The "PDFs" panel markup, kept apart from the DOM plumbing so it can be read
// and tested on its own. The panel shows the hub's own scope choices, the two
// settings that matter (detail and theme) and the two downloads — nothing about
// paper, orientation, printing or source notes exists here.

import { escapeHtml } from './document.js';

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
  return `<div class="hub-pdf-segments" id="${id}-options">${options
    .map(
      (option) =>
        `<label class="hub-pdf-seg"><input type="radio" name="${name}" value="${escapeHtml(option.value)}" ${attr}="${name}"${String(option.value) === String(value) ? ' checked' : ''}><span>${escapeHtml(option.label)}</span></label>`
    )
    .join('')}</div>`;
}

/** A labelled row of the form card: label on the left, control on the right. */
function row({ id, label, control, group = '', field = '' }) {
  const role = group ? ` role="${group}" aria-labelledby="${id}-label"` : '';
  const data = field ? ` data-field="${field}"` : '';
  const labelHtml = group
    ? `<span class="hub-pdf-row-label" id="${id}-label">${label}</span>`
    : `<label class="hub-pdf-row-label" for="${id}">${label}</label>`;
  return `<div class="hub-pdf-row"${role}${data}>${labelHtml}<div class="hub-pdf-row-control">${control}</div></div>`;
}

function renderField(field, state) {
  const { hub, choices, copy } = state;
  if (field.type === 'heading')
    return `<h3 class="hub-pdf-subhead">${escapeHtml(field.label)}</h3>`;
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
    return `<div class="hub-pdf-row hub-pdf-row--toggle"><span class="hub-pdf-row-label" aria-hidden="true"></span><div class="hub-pdf-row-control"><label class="hub-pdf-toggle"><input type="checkbox" name="${field.name}" data-field="${field.name}"${choices[field.name] ? ' checked' : ''}><span>${escapeHtml(field.label)}</span></label></div></div>`;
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
      control: `${chips}${bulk}`,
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

/** Detail and theme, as two short button rows in the "Your PDF" card. */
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
function quickDocId(file) {
  return String(file)
    .replace(/^roc-/u, '')
    .replace(/\.pdf$/u, '');
}

function renderQuick(state) {
  const { def, copy } = state;
  const items = (def.quick || [])
    .map(
      ([file, label]) =>
        `<li class="hub-pdf-quick-item"><a class="hub-pdf-quick-link" href="downloads.html#doc-${escapeHtml(quickDocId(file))}">${escapeHtml(label)}</a><a class="hub-pdf-quick-get" href="downloads/${escapeHtml(file)}" download aria-label="${escapeHtml(`${copy.downloadPdf}: ${label}`)}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg></a></li>`
    )
    .join('');
  if (!items) return '';
  return `<section class="hub-pdf-quick" aria-labelledby="${fieldId(state.hub, 'quick')}"><h3 id="${fieldId(state.hub, 'quick')}">${escapeHtml(copy.quickTitle)}</h3><ul>${items}</ul><a class="hub-pdf-quick-all" href="downloads.html">${escapeHtml(copy.quickAll)} →</a></section>`;
}

/**
 * What the current choices put in the document, one line per scope field, so
 * the reader sees the result next to the Download button instead of scrolling
 * back through the form. Pure: (fields, choices, copy) -> [{ label, value }].
 */
export function summaryItems(fields, choices, copy) {
  const items = [];
  const included = [];
  for (const field of fields || []) {
    if (field.type === 'checks') {
      const options = (field.options || []).filter((option) => !option.disabled);
      const selected = new Set((choices[field.name] || []).map(String));
      const picked = options.filter((option) => selected.has(String(option.value)));
      let value;
      if (!picked.length) value = copy.summaryNone;
      else if (picked.length === options.length) value = copy.summaryAll;
      else if (picked.length <= 3) value = picked.map((option) => option.label).join(', ');
      else value = `${picked.length} / ${options.length}`;
      items.push({ label: field.label, value });
    } else if (field.type === 'select') {
      const option = (field.options || []).find(
        (entry) => String(entry.value) === String(choices[field.name])
      );
      if (option) items.push({ label: field.label, value: option.label });
    } else if (field.type === 'range') {
      const from = choices[field.fromName] ?? field.min;
      const to = choices[field.toName] ?? field.max;
      items.push({ label: field.label, value: `${from}–${to}` });
    } else if (field.type === 'toggle' && choices[field.name]) {
      included.push(field.label);
    }
  }
  if (included.length) items.push({ label: copy.summaryIncludes, value: included.join(', ') });
  return items;
}

export function renderSummaryHtml(state) {
  const items = summaryItems(state.fields, state.choices, state.copy);
  return items
    .map(
      (item) =>
        `<div class="hub-pdf-summary-row"><dt>${escapeHtml(item.label)}</dt><dd>${escapeHtml(item.value)}</dd></div>`
    )
    .join('');
}

/**
 * The panel markup: the hub's scope form on the left, and a sticky "Your PDF"
 * card on the right with the live summary, the two settings and the downloads.
 * The whole panel is one form so every control reports through one listener.
 */
export function renderPanelHtml(state) {
  const { copy, def, hub } = state;
  const fields = def.form(copy, state.choices, state.ctx);
  const scope = fields.map((field) => renderField(field, state)).join('');
  return `<form class="hub-pdf hub-pdf-form" data-hub="${escapeHtml(hub)}"><div class="hub-pdf-main"><div class="hub-pdf-head"><h2>${escapeHtml(copy.panelTitle)}</h2></div><div class="hub-pdf-scope">${scope}</div></div><aside class="hub-pdf-side"><section class="hub-pdf-card" aria-labelledby="${fieldId(hub, 'summary')}"><h3 id="${fieldId(hub, 'summary')}" class="hub-pdf-card-title">${escapeHtml(copy.summaryTitle)}</h3><dl class="hub-pdf-summary" aria-live="polite">${renderSummaryHtml(state)}</dl>${renderSettings(state)}<div class="hub-pdf-actions"><button type="button" class="hub-pdf-btn hub-pdf-btn--primary" data-download="pdf">${escapeHtml(copy.downloadPdf)}</button><button type="button" class="hub-pdf-btn" data-download="png">${escapeHtml(copy.downloadImage)}</button></div><p class="hub-pdf-status" role="status" aria-live="polite"></p></section>${renderQuick(state)}</aside></form>`;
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
