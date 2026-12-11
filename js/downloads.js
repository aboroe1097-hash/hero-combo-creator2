// Community downloads hub. Reads the manifest that scripts/pdf/build.mjs writes
// next to the PDFs, so the page can never advertise a file that did not ship.
//
// Flow: one search box and a row of category chips narrow the list; every card
// has one obvious Download button (with its size) and an Open button for
// reading in the browser. The query and category live in the URL (?q=, ?cat=)
// so a filtered view can be shared, and #<document-id> jumps to one document.

import { mountToolShell } from './tool-shell.js';
import {
  loadDownloadsCopy,
  normalizeDownloadsLocale,
  preferredDownloadsLocale,
} from './i18n/downloads-copy.js';
import downloadsCopyLocalesUrl from './i18n/downloads-copy-locales.json?url';
import { formatBytes, groupExports, matchesQuery } from './downloads-model.js';
import '../css/standalone-footer-v14.css';
import '../css/tool-shell.css';

const MANIFEST_URL = 'downloads/downloads.json';
const SVG_NS = 'http://www.w3.org/2000/svg';

// The page has no language switcher, so the locale comes from the stored site
// preference or the browser. Arabic drives the RTL layout; the Korean locale ID
// stays `kr` internally and is written to the document as `ko`.
function applyPageLanguage(locale) {
  document.documentElement.setAttribute('lang', locale === 'kr' ? 'ko' : locale);
  document.documentElement.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
}

function setText(selector, text) {
  const node = document.querySelector(selector);
  if (node && text) node.textContent = text;
}

// Static page chrome the entry owns. The PDFs and their manifest titles stay
// English, so only the surrounding hub copy is translated.
function applyStaticCopy(copy) {
  document.title = `${copy.title} | VTS 1097`;
  setText('.downloads-skip-link', copy.skip);
  setText('.downloads-header h1', copy.title);
  setText('.downloads-intro', copy.intro);
  setText('.downloads-note summary strong', copy.noteStrong);
  setText('.downloads-note-summary', copy.noteSummary);
  setText('.downloads-note-body', copy.noteBody);
  setText('#downloadsSearchLabel', copy.searchLabel);
  setText('.downloads-custom-title', copy.customTitle);
  setText('.downloads-custom-body', copy.customBody);
  setText('[data-downloads-custom-link]', copy.customLink);
  const search = document.getElementById('downloadsSearch');
  if (search && copy.searchPlaceholder) search.placeholder = copy.searchPlaceholder;
  document.getElementById('downloadsFilters')?.setAttribute('aria-label', copy.filterLabel);
}

function formatDate(iso, locale) {
  const parsed = new Date(iso || '');
  if (Number.isNaN(parsed.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(locale === 'kr' ? 'ko' : locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(parsed);
  } catch {
    return parsed.toISOString().slice(0, 10);
  }
}

function fill(template, values) {
  return String(template || '').replace(/\{(\w+)\}/g, (match, key) =>
    key in values ? String(values[key]) : match
  );
}

function icon(path, className) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('class', className);
  const shape = document.createElementNS(SVG_NS, 'path');
  shape.setAttribute('d', path);
  svg.appendChild(shape);
  return svg;
}

function card(entry, group, copy) {
  const article = document.createElement('article');
  article.className = 'download-card';
  article.id = `doc-${entry.id}`;
  article.dataset.exportId = entry.id;
  article.dataset.group = group.key;

  const eyebrow = document.createElement('p');
  eyebrow.className = 'download-card__eyebrow';
  eyebrow.append(icon(group.icon, 'download-card__icon'), copy.groups[group.key] || '');
  article.appendChild(eyebrow);

  const title = document.createElement('h3');
  title.className = 'download-card__title';
  title.textContent = entry.title;
  article.appendChild(title);

  if (entry.subtitle) {
    const desc = document.createElement('p');
    desc.className = 'download-card__desc';
    desc.textContent = entry.subtitle;
    article.appendChild(desc);
  }

  // Two facts read at a glance; the PDF itself carries the full detail.
  const facts = (entry.meta || []).slice(0, 2);
  if (facts.length) {
    const list = document.createElement('ul');
    list.className = 'download-card__facts';
    facts.forEach((item) => {
      const fact = document.createElement('li');
      const value = document.createElement('b');
      value.textContent = item.value;
      fact.append(value, ` ${item.label}`);
      list.appendChild(fact);
    });
    article.appendChild(list);
  }

  const size = formatBytes(entry.bytes);
  const actions = document.createElement('div');
  actions.className = 'download-card__actions';

  const download = document.createElement('a');
  download.className = 'downloads-btn downloads-btn--primary';
  download.href = `downloads/${entry.filename}`;
  download.setAttribute('download', '');
  download.setAttribute('aria-label', fill(copy.downloadAria, { title: entry.title, size }));
  download.append(icon('M12 4v11m0 0-4-4m4 4 4-4M5 20h14', 'downloads-btn__icon'));
  const label = document.createElement('span');
  label.textContent = copy.download;
  const sizeTag = document.createElement('span');
  sizeTag.className = 'downloads-btn__size';
  sizeTag.textContent = `PDF · ${size}`;
  download.append(label, sizeTag);

  const open = document.createElement('a');
  open.className = 'downloads-btn downloads-btn--ghost';
  open.href = `downloads/${entry.filename}`;
  open.target = '_blank';
  open.rel = 'noopener';
  open.setAttribute('aria-label', fill(copy.openAria, { title: entry.title }));
  open.textContent = copy.open;

  actions.append(download, open);
  article.appendChild(actions);
  return article;
}

function readUrlState() {
  const params = new URLSearchParams(location.search);
  return { query: params.get('q') || '', category: params.get('cat') || 'all' };
}

function writeUrlState({ query, category }) {
  const params = new URLSearchParams(location.search);
  if (query) params.set('q', query);
  else params.delete('q');
  if (category && category !== 'all') params.set('cat', category);
  else params.delete('cat');
  const search = params.toString();
  try {
    history.replaceState(
      null,
      '',
      `${location.pathname}${search ? `?${search}` : ''}${location.hash}`
    );
  } catch {
    // Sandboxed frames can refuse history updates; filtering still works.
  }
}

function renderFilters(container, groups, state, copy, total, onChange) {
  container.replaceChildren();
  const chips = [
    { key: 'all', count: total },
    ...groups.map((g) => ({ key: g.key, count: g.entries.length })),
  ];
  chips.forEach(({ key, count }) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'downloads-chip';
    chip.dataset.category = key;
    chip.setAttribute('aria-pressed', String(state.category === key));
    const name = document.createElement('span');
    name.textContent = key === 'all' ? copy.all : copy.groups[key] || key;
    const badge = document.createElement('span');
    badge.className = 'downloads-chip__count';
    badge.textContent = String(count);
    chip.append(name, badge);
    chip.addEventListener('click', () => onChange({ category: key }));
    container.appendChild(chip);
  });
}

function renderList(root, status, groups, state, copy, total) {
  root.replaceChildren();
  // One continuous grid in category order: the chips already separate the
  // categories, and each card names its own, so no single-card rows are left
  // half empty.
  const list = document.createElement('ul');
  list.className = 'downloads-grid';
  let shown = 0;
  groups.forEach((group) => {
    if (state.category !== 'all' && group.key !== state.category) return;
    const label = copy.groups[group.key] || '';
    group.entries
      .filter((entry) => matchesQuery(entry, state.query, label))
      .forEach((entry) => {
        shown += 1;
        const item = document.createElement('li');
        item.appendChild(card(entry, group, copy));
        list.appendChild(item);
      });
  });
  if (shown) root.appendChild(list);

  status.replaceChildren();
  status.hidden = false;
  if (!shown) {
    status.classList.add('downloads-status--empty');
    const message = document.createElement('span');
    message.textContent = state.query
      ? fill(copy.noMatches, { query: state.query })
      : copy.noMatchesCategory;
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'downloads-btn downloads-btn--ghost';
    reset.dataset.downloadsReset = '';
    reset.textContent = copy.showAll;
    status.append(message, reset);
    return;
  }
  status.classList.remove('downloads-status--empty');
  if (state.query || state.category !== 'all') {
    status.textContent = fill(copy.showing, { count: shown, total });
  } else {
    status.hidden = true;
  }
}

async function init() {
  const locale = normalizeDownloadsLocale(
    new URLSearchParams(location.search).get('lang') || preferredDownloadsLocale()
  );
  const copy = await loadDownloadsCopy(locale, downloadsCopyLocalesUrl);
  applyPageLanguage(locale);
  applyStaticCopy(copy);

  const root = document.getElementById('downloadsGroups');
  const status = document.getElementById('downloadsStatus');
  const stats = document.getElementById('downloadsStats');
  const filters = document.getElementById('downloadsFilters');
  const search = document.getElementById('downloadsSearch');
  if (!root || !status) return;
  status.textContent = copy.loading;

  let manifest;
  try {
    const response = await fetch(MANIFEST_URL, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    manifest = await response.json();
    if (!Array.isArray(manifest.exports) || !manifest.exports.length) throw new Error('empty');
  } catch {
    status.textContent = copy.error;
    status.setAttribute('role', 'alert');
    return;
  }

  const exports = manifest.exports;
  const groups = groupExports(exports);
  const total = exports.length;
  const state = readUrlState();
  if (!groups.some((group) => group.key === state.category)) state.category = 'all';
  if (search) search.value = state.query;

  const update = (patch = {}) => {
    Object.assign(state, patch);
    writeUrlState(state);
    renderFilters(filters, groups, state, copy, total, update);
    renderList(root, status, groups, state, copy, total);
  };
  update();

  search?.addEventListener('input', () => update({ query: search.value.trim() }));
  status.addEventListener('click', (event) => {
    if (!event.target.closest('[data-downloads-reset]')) return;
    if (search) search.value = '';
    update({ query: '', category: 'all' });
    search?.focus();
  });
  // "/" jumps to search, as on most document hubs, unless the user is typing.
  document.addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
    event.preventDefault();
    search?.focus();
  });

  if (stats) {
    const totalBytes = exports.reduce((sum, entry) => sum + (Number(entry.bytes) || 0), 0);
    stats.textContent = fill(copy.summary, {
      count: total,
      size: formatBytes(totalBytes),
      date: formatDate(manifest.generatedAt, locale),
    });
    stats.hidden = false;
  }

  // #<document-id> (or #doc-<id>) scrolls to and highlights one document.
  const wanted = decodeURIComponent(location.hash.replace(/^#(doc-)?/u, ''));
  const target = wanted && document.getElementById(`doc-${wanted}`);
  if (target) {
    target.classList.add('download-card--target');
    target.scrollIntoView({ block: 'center' });
  }
}

init();

// Shared site chrome: the same footer (and, where the page has no header of
// its own, the branded bar with Back to tools) on every standalone tool page.
mountToolShell({ bar: true });
