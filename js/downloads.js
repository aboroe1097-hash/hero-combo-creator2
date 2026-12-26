// PDFs and sharing page. Reads the manifest that scripts/pdf/build.mjs writes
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
import {
  formatBytes,
  groupExports,
  matchesQuery,
  PDF_BUILDERS,
  SHARE_TOOLS,
  shareDocument,
} from './downloads-model.js';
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
  setText('#downloadsShareNote', copy.shareNote);
  document.querySelectorAll('[data-view-to]').forEach((link) => {
    link.textContent = copy.views[link.dataset.viewTo];
  });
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

const ICON_GET = 'M12 4v11m0 0-4-4m4 4 4-4M5 20h14';
const ICON_OPEN = 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5';
const ICON_SHARE = 'M12 15V4m0 0L8 8m4-4 4 4M6 12v7a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-7';

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

async function sendDocument(entry, button, copy) {
  try {
    if ((await shareDocument(entry)) !== 'copied') return;
    button.dataset.tip = copy.copied;
    setTimeout(() => delete button.dataset.tip, 1800);
  } catch (error) {
    if (error?.name !== 'AbortError') console.warn('[downloads] share failed', error);
  }
}

function card(entry, group, copy) {
  const article = make('article', 'download-card');
  article.id = `doc-${entry.id}`;
  article.dataset.exportId = entry.id;
  article.dataset.group = group.key;
  const href = `downloads/${entry.filename}`;
  const size = formatBytes(entry.bytes);

  const page = make('a', 'download-card__page');
  Object.assign(page, { href, target: '_blank', rel: 'noopener', tabIndex: -1 });
  page.setAttribute('aria-hidden', 'true');
  const picture = make('img');
  Object.assign(picture, { alt: '', width: 331, height: 468, loading: 'lazy', decoding: 'async' });
  picture.src = `downloads/thumbs/${entry.id}.jpg`;
  page.append(picture);

  const text = make('div', 'download-card__text');
  text.append(make('h3', 'download-card__title', entry.title));
  if (entry.subtitle) text.append(make('p', 'download-card__desc', entry.subtitle));
  const pages = Number(entry.pages);
  text.append(
    make(
      'p',
      'download-card__facts',
      [pages && fill(pages === 1 ? copy.pagesOne : copy.pagesMany, { n: pages }), size]
        .filter(Boolean)
        .join(' · ')
    )
  );

  const actions = make('div', 'download-card__actions');
  const download = make('a', 'downloads-btn downloads-btn--soft');
  download.href = href;
  download.setAttribute('download', '');
  download.setAttribute('aria-label', fill(copy.downloadAria, { title: entry.title, size }));
  download.append(icon(ICON_GET, 'downloads-btn__icon'), make('span', '', copy.download));
  const open = make('a', 'downloads-btn downloads-btn--ghost downloads-btn--icon');
  open.append(icon(ICON_OPEN, 'downloads-btn__icon'));
  open.title = copy.open;
  Object.assign(open, { href, target: '_blank', rel: 'noopener' });
  open.setAttribute('aria-label', fill(copy.openAria, { title: entry.title }));
  const share = make('button', 'downloads-btn downloads-btn--ghost downloads-btn--icon');
  share.type = 'button';
  share.setAttribute('aria-label', fill(copy.shareAria, { title: entry.title }));
  share.title = copy.share;
  share.append(icon(ICON_SHARE, 'downloads-btn__icon'));
  share.addEventListener('click', () => sendDocument(entry, share, copy));
  const more = make('span', 'download-card__more');
  more.append(open, share);
  actions.append(download, more);
  article.append(page, text, actions);
  return article;
}

/** One row per builder or tool: what it is, what it gives, and the way there. */
function toolRow({ href, title, body, ways, path }) {
  const row = make('a', 'downloads-tool');
  row.href = href;
  if (path) row.append(icon(path, 'downloads-tool__icon'));
  const text = make('span', 'downloads-tool__text');
  text.append(make('strong', '', title));
  if (body) text.append(make('small', '', body));
  row.append(text);
  if (ways) {
    const list = make('span', 'downloads-tool__ways');
    ways.forEach((way) => list.append(make('i', '', way)));
    row.append(list);
  }
  const arrow = make('em');
  arrow.setAttribute('aria-hidden', 'true');
  row.append(arrow);
  return row;
}

function renderTools(copy) {
  document
    .getElementById('downloadsBuild')
    ?.replaceChildren(
      ...PDF_BUILDERS.map(({ key, href, icon: path }) =>
        toolRow({ href, path, ...copy.builders[key] })
      )
    );
  document
    .getElementById('downloadsShare')
    ?.replaceChildren(
      ...SHARE_TOOLS.map(({ key, href, ways }) =>
        toolRow({ href, title: copy.tools[key], ways: ways.map((way) => copy.ways[way]) })
      )
    );
}

const VIEWS = ['ready', 'build', 'share'];

/** Ready-made, Build your own, Share a plan. ?view= makes each one linkable. */
function showView(name, { push = false } = {}) {
  const view = VIEWS.includes(name) ? name : 'ready';
  document.querySelectorAll('section[data-view]').forEach((section) => {
    section.hidden = section.dataset.view !== view;
  });
  document.querySelectorAll('[data-view-to]').forEach((link) => {
    if (link.dataset.viewTo === view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (!push) return;
  const params = new URLSearchParams(location.search);
  if (view === 'ready') params.delete('view');
  else params.set('view', view);
  const search = params.toString();
  history.pushState(null, '', `${location.pathname}${search ? `?${search}` : ''}`);
}

function bindViews() {
  const current = () => new URLSearchParams(location.search).get('view') || 'ready';
  document.querySelector('.downloads-views')?.addEventListener('click', (event) => {
    const link = event.target.closest('[data-view-to]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    showView(link.dataset.viewTo, { push: true });
  });
  window.addEventListener('popstate', () => showView(current()));
  showView(current());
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
  // Each category is a short titled group, in the order of the chips.
  let shown = 0;
  groups.forEach((group) => {
    if (state.category !== 'all' && group.key !== state.category) return;
    const label = copy.groups[group.key] || '';
    const entries = group.entries.filter((entry) => matchesQuery(entry, state.query, label));
    if (!entries.length) return;
    shown += entries.length;
    const section = make('section', 'downloads-group');
    const heading = make('h2', 'downloads-group__title', label);
    const list = make('ul', 'downloads-grid');
    entries.forEach((entry) => {
      const item = make('li');
      item.append(card(entry, group, copy));
      list.append(item);
    });
    section.append(heading, list);
    root.append(section);
  });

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
  renderTools(copy);
  bindViews();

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
