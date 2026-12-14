// js/royal-institute.js
// Royal Institute, its own sub-tab in the Research & Towers hub: the Royal Tech books from the
// community sheet (js/royal-institute-data.js) with a level stepper per node,
// per-section and per-book totals, and the sheet's own notes and credit.
// Progress stays in this browser (localStorage); it is not part of account sync.

import {
  ROYAL_INSTITUTE_BOOKS,
  ROYAL_INSTITUTE_PROGRESS_KEY,
  ROYAL_INSTITUTE_SOURCE,
  calculateRoyalInstituteTotals,
  calculateSssUnlock,
  getRoyalInstituteBook,
  getRoyalInstituteNode,
  getRoyalInstituteNodes,
  getSssUnlockTargets,
  normalizeRoyalInstituteProgress,
  parseRoyalInstituteProgress,
} from './royal-institute-data.js';
import { resolveRoyalInstituteLocale, royalInstituteText } from './i18n/royal-institute.js';
import { formatLocaleNumber } from './locale-format.js';
import { currentLanguage } from './state.js';
import { escapeHtml } from './utils.js';
import { swapPanel } from './fx/view-swap.js';
import '../css/royal-institute-v16.css';

const BOOK_KEY = 'vts_royal_institute_book_v1';
const SECTION_KEY = 'vts_royal_institute_section_v1';

let host = null;
let levels = {};
let bookId = ROYAL_INSTITUTE_BOOKS[0].id;
// The section shown per book (a section id), so a long book can be
// read one section at a time.
let sectionView = {};
// The node open in each section's map (not saved; it starts on the next node to level).
let selectedNode = {};
let bound = false;

function locale() {
  return resolveRoyalInstituteLocale(currentLanguage);
}

function t(key, values = {}) {
  return royalInstituteText(key, values, locale());
}

function fmt(value) {
  return formatLocaleNumber(value, locale(), { maximumFractionDigits: 0 });
}

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Without storage the panel still works for this visit.
  }
}

function load() {
  levels = parseRoyalInstituteProgress(readStorage(ROYAL_INSTITUTE_PROGRESS_KEY));
  bookId = getRoyalInstituteBook(readStorage(BOOK_KEY)).id;
  try {
    const stored = JSON.parse(readStorage(SECTION_KEY) || '{}');
    sectionView = stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  } catch {
    sectionView = {};
  }
}

function shownSection(book) {
  const wanted = sectionView[book.id];
  return book.sections.some((section) => section.id === wanted) ? wanted : book.sections[0].id;
}

function save() {
  levels = normalizeRoyalInstituteProgress(levels);
  writeStorage(ROYAL_INSTITUTE_PROGRESS_KEY, JSON.stringify(levels));
}

function levelOf(node) {
  return Math.max(0, Math.min(node.maxLevel, Number(levels[node.id]) || 0));
}

function setLevel(nodeId, value) {
  const node = getRoyalInstituteNode(nodeId);
  if (!node) return;
  const level = Math.max(0, Math.min(node.maxLevel, Math.trunc(Number(value)) || 0));
  levels = { ...levels, [nodeId]: level };
  save();
}

function setMany(nodes, toMax) {
  const next = { ...levels };
  nodes.forEach((node) => {
    next[node.id] = toMax ? node.maxLevel : 0;
  });
  levels = next;
  save();
}

/** Raises each node on the SSS unlock path to its needed level, never lowering one. */
function setSssPath(section) {
  const targets = getSssUnlockTargets(section);
  if (!targets) return;
  const next = { ...levels };
  Object.entries(targets).forEach(([id, target]) => {
    next[id] = Math.max(Number(next[id]) || 0, target);
  });
  levels = next;
  save();
}

function unitOf(book) {
  return book.currency ? ` ${book.currency}` : '';
}

/** One card per troop type that has an SSS unlock node, above the sections. */
function sssBoardMarkup(book) {
  const troops = book.sections.filter((section) => getSssUnlockTargets(section));
  if (!troops.length) return '';
  const unit = unitOf(book);
  const cards = troops
    .map((section) => {
      const unlock = calculateSssUnlock(section, levels);
      const percent = unlock.total > 0 ? ((unlock.total - unlock.left) / unlock.total) * 100 : 0;
      const title = sectionTitle(section);
      return `<li class="ri-sss-card${unlock.done ? ' is-done' : ''}">
        <div class="ri-sss-card-head"><strong>${escapeHtml(title)}</strong><span>${Math.round(percent)}%</span></div>
        ${progressBar(percent, `${t('sssTitle')}: ${title}`)}
        <p>${escapeHtml(unlock.done ? t('sssDone') : t('sssCost', { total: `${fmt(unlock.total)}${unit}`, left: `${fmt(unlock.left)}${unit}` }))}</p>
        <button type="button" data-ri-action="sss-path" data-ri-section="${escapeHtml(section.id)}" ${unlock.done ? 'disabled' : ''}>${escapeHtml(t('sssSet'))}</button>
      </li>`;
    })
    .join('');
  return `<section class="ri-sss" aria-labelledby="riSssTitle">
    <header><h4 id="riSssTitle">${escapeHtml(t('sssTitle'))}</h4><p>${escapeHtml(t('sssHint'))}</p></header>
    <ul class="ri-sss-cards">${cards}</ul>
    <p class="ri-tip">${escapeHtml(t('sssRows'))}</p>
  </section>`;
}

function sectionTitle(section) {
  return section.sheetLabel || t('section', { n: section.section });
}

function progressBar(percent, label) {
  const value = Math.round(percent * 10) / 10;
  return `<div class="ri-meter" role="progressbar" aria-label="${escapeHtml(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}"><span style="width:${value}%"></span></div>`;
}

// Small line icons for the node discs, picked from the node's own words so a
// heart reads as HP, crossed swords as Might or damage, and so on.
const GLYPHS = Object.freeze({
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  swords: 'M5 4l9 9M4 5l1-1 3 0 0 3M19 4l-9 9M20 5l-1-1-3 0 0 3M8 15l-3 3M16 15l3 3',
  shield: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z',
  hourglass: 'M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9',
  crown: 'M4 18h16M5 15 4 7l4.5 3.5L12 5l3.5 5.5L20 7l-1 8z',
  coin: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM9 10h6M9 14h6',
  star: 'M12 4l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.3 7 19l1.2-5.6L4 9.6 9.6 9z',
});

function glyphFor(node) {
  const text = `${node.name} ${node.buff}`.toLowerCase();
  if (/sss|level cap|lvl cap|unlock/.test(text)) return 'crown';
  if (/\bhp\b|health/.test(text)) return 'heart';
  if (/resist|defen|protect|damage taken/.test(text)) return 'shield';
  if (/speed|research|time/.test(text)) return 'hourglass';
  if (/cost|food|lumber|marble|iron|gold|saving/.test(text)) return 'coin';
  if (/might|damage|attack|crit|strike/.test(text)) return 'swords';
  return 'star';
}

function glyph(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${GLYPHS[name]}"/></svg>`;
}

// Map layout: three columns, read top to bottom in a snake so each node sits
// next to the one after it; the middle column drops half a step for a
// constellation look. Links follow the sheet's node order, because the sheet
// doesn't record the game's own links.
const ROW_HEIGHT = 92;
const PAD = 56;

function mapLayout(nodes) {
  const rows = Math.ceil(nodes.length / 3);
  const height = PAD * 2 + Math.max(0, rows - 1) * ROW_HEIGHT + ROW_HEIGHT / 2;
  const points = nodes.map((entry, index) => {
    const row = Math.floor(index / 3);
    let col = index % 3;
    if (row % 2 === 1) col = 2 - col;
    const x = [16, 50, 84][col];
    const y = PAD + row * ROW_HEIGHT + (col === 1 ? ROW_HEIGHT / 2 : 0);
    return { x, y: (y / height) * 100 };
  });
  return { height, points };
}

function selectedNodeOf(section) {
  const wanted = selectedNode[section.id];
  const found = section.nodes.find((entry) => entry.id === wanted);
  return (
    found || section.nodes.find((entry) => levelOf(entry) < entry.maxLevel) || section.nodes[0]
  );
}

function mapNode(node, point, sssTarget, selected) {
  const level = levelOf(node);
  const maxed = level >= node.maxLevel;
  const sssShort = Boolean(sssTarget) && level < sssTarget;
  const milestone = node.maxLevel === 1;
  const state = maxed ? ' is-maxed' : level > 0 ? ' is-progress' : '';
  const label = `${node.number}. ${node.name}: ${t('levelOf', { current: level, max: node.maxLevel })}`;
  return `<button type="button" class="ri-map-node${milestone ? ' is-milestone' : ''}${state}${sssTarget ? ' is-sss' : ''}${sssShort ? ' is-sss-short' : ''}${selected ? ' is-selected' : ''}" style="--x:${point.x}%;--y:${point.y}%;--fill:${Math.round((level / node.maxLevel) * 100)}%" data-ri-action="select-node" data-ri-node="${escapeHtml(node.id)}" aria-pressed="${selected}" aria-label="${escapeHtml(label)}" title="${escapeHtml(node.name)}">
    <span class="ri-map-disc">${glyph(glyphFor(node))}</span>
    <span class="ri-map-level" translate="no" aria-hidden="true">${level}/${node.maxLevel}</span>
  </button>`;
}

function nodeDetail(node, sssTarget) {
  const level = levelOf(node);
  const sssShort = Boolean(sssTarget) && level < sssTarget;
  const maxed = level >= node.maxLevel;
  const next = node.costs[level] || 0;
  const left = node.costs.slice(level).reduce((sum, cost) => sum + cost, 0);
  const label = t('levelOf', { current: level, max: node.maxLevel });
  const sssBadge = sssTarget
    ? `<em class="ri-sss-badge${sssShort ? '' : ' is-met'}">${sssShort ? '' : '✓ '}${escapeHtml(t('sssNeed', { level: sssTarget }))}</em>`
    : '';
  return `<article class="ri-node${maxed ? ' is-maxed' : level > 0 ? ' is-progress' : ''}${sssShort ? ' is-sss-short' : ''}" aria-live="polite">
    <span class="ri-node-number" translate="no">${node.number}</span>
    <span class="ri-node-text"><strong>${escapeHtml(node.name)}</strong><small>${escapeHtml(node.buff)}</small>${sssBadge}</span>
    <span class="ri-node-stepper" role="group" aria-label="${escapeHtml(`${node.name}: ${label}`)}">
      <button type="button" data-ri-action="step" data-ri-node="${escapeHtml(node.id)}" data-ri-step="-1" aria-label="${escapeHtml(t('decrease', { name: node.name }))}" ${level === 0 ? 'disabled' : ''}>−</button>
      <input type="number" min="0" max="${node.maxLevel}" value="${level}" inputmode="numeric" data-ri-level="${escapeHtml(node.id)}" aria-label="${escapeHtml(label)}" />
      <span class="ri-node-max" translate="no">/${node.maxLevel}</span>
      <button type="button" data-ri-action="step" data-ri-node="${escapeHtml(node.id)}" data-ri-step="1" aria-label="${escapeHtml(t('increase', { name: node.name }))}" ${maxed ? 'disabled' : ''}>+</button>
    </span>
    <span class="ri-node-cost">${
      maxed
        ? `<b>${escapeHtml(t('maxed'))}</b>`
        : `<b>${escapeHtml(t('nextCost', { cost: fmt(next) }))}</b><small>${escapeHtml(t('toMax', { cost: fmt(left) }))}</small>`
    }</span>
  </article>`;
}

function sectionMarkup(section) {
  const targets = getSssUnlockTargets(section) || {};
  const totals = calculateRoyalInstituteTotals(section.nodes, levels);
  const title = sectionTitle(section);
  const { height, points } = mapLayout(section.nodes);
  const selected = selectedNodeOf(section);
  const links = points
    .slice(1)
    .map((point, index) => {
      const from = points[index];
      const lit = levelOf(section.nodes[index]) > 0 && levelOf(section.nodes[index + 1]) > 0;
      return `<line class="${lit ? 'is-lit' : ''}" x1="${from.x}" y1="${from.y}" x2="${point.x}" y2="${point.y}" />`;
    })
    .join('');
  return `<section class="ri-section" aria-label="${escapeHtml(title)}">
    <header class="ri-section-head">
      <div>
        <h4>${escapeHtml(title)}</h4>
        <p>${escapeHtml(t('nodesMaxed', { maxed: totals.maxed, total: totals.nodes }))} · ${escapeHtml(t('toMax', { cost: fmt(totals.remaining) }))}</p>
      </div>
      <div class="ri-section-actions">
        <button type="button" data-ri-action="max-section" data-ri-section="${escapeHtml(section.id)}">${escapeHtml(t('maxSection'))}</button>
        <button type="button" data-ri-action="reset-section" data-ri-section="${escapeHtml(section.id)}">${escapeHtml(t('resetSection'))}</button>
      </div>
    </header>
    ${progressBar(totals.percent, title)}
    <div class="ri-map" role="group" aria-label="${escapeHtml(t('graphLabel', { name: title }))}" style="--ri-map-height:${height}px">
      <svg class="ri-map-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${links}</svg>
      ${section.nodes.map((node, index) => mapNode(node, points[index], targets[node.id], node.id === selected.id)).join('')}
    </div>
    <p class="ri-tip">${escapeHtml(t('graphHint'))}</p>
    ${nodeDetail(selected, targets[selected.id])}
  </section>`;
}

function bookCard(entry, active) {
  const entryTotals = calculateRoyalInstituteTotals(getRoyalInstituteNodes(entry), levels);
  const percent = Math.round(entryTotals.percent * 10) / 10;
  return `<button type="button" class="ri-book-tab${active ? ' is-active' : ''}" data-ri-action="book" data-ri-book="${escapeHtml(entry.id)}" aria-pressed="${active}">
    <span class="ri-book-emblem" aria-hidden="true">${glyph(entry.id === 'glorious-gala' ? 'crown' : 'swords')}</span>
    <span class="ri-book-name" translate="no">${escapeHtml(entry.name)}</span>
    <span class="ri-book-meta">${escapeHtml(t('bookTotal', { total: `${fmt(entryTotals.remaining)}${unitOf(entry)}` }))}</span>
    <span class="ri-book-bar" aria-hidden="true"><span style="width:${percent}%"></span></span>
    <small>${Math.round(percent)}%</small>
  </button>`;
}

/** The book's sections as cards around the orb, like the game's Royal Tech screen. */
function orreryMarkup(book, shown) {
  const count = book.sections.length;
  const cards = book.sections
    .map((section, index) => {
      const percent = calculateRoyalInstituteTotals(section.nodes, levels).percent;
      // Cards sit on a circle starting top-left, clockwise.
      const angle = ((index / count) * 360 - 135) * (Math.PI / 180);
      const x = 50 + Math.cos(angle) * 36;
      const y = 50 + Math.sin(angle) * 34;
      const active = shown === section.id;
      const icon = glyphFor({
        name: sectionTitle(section),
        buff: section.nodes.map((n) => n.buff).join(' '),
      });
      return `<button type="button" class="ri-orbit-card${active ? ' is-active' : ''}" style="--x:${x.toFixed(1)}%;--y:${y.toFixed(1)}%" data-ri-action="show-section" data-ri-section="${escapeHtml(section.id)}" aria-pressed="${active}">
        <span class="ri-orbit-icon" aria-hidden="true">${glyph(icon)}</span>
        <span class="ri-orbit-name">${escapeHtml(sectionTitle(section))}</span>
        <small>${Math.round(percent)}%</small>
      </button>`;
    })
    .join('');
  return `<nav class="ri-orrery ri-section-nav" aria-label="${escapeHtml(t('sectionsLabel'))}">
    <span class="ri-ring ri-ring-outer" aria-hidden="true"></span>
    <span class="ri-ring ri-ring-inner" aria-hidden="true"></span>
    <span class="ri-orb" aria-hidden="true"></span>
    ${cards}
  </nav>`;
}

function render() {
  if (!host) return;
  const book = getRoyalInstituteBook(bookId);
  const totals = calculateRoyalInstituteTotals(getRoyalInstituteNodes(book), levels);
  const shown = shownSection(book);
  const section = book.sections.find((entry) => entry.id === shown) || book.sections[0];
  host.dir = locale() === 'ar' ? 'rtl' : 'ltr';
  const tabs = ROYAL_INSTITUTE_BOOKS.map((entry) => bookCard(entry, entry.id === book.id)).join('');
  const notes = book.notes.map((note) => `<li>${escapeHtml(note)}</li>`).join('');
  host.innerHTML = `<section class="ri-panel" aria-labelledby="riTitle">
    <header class="ri-head">
      <div class="ri-head-copy">
        <h3 id="riTitle">${escapeHtml(t('title'))}</h3>
        <p>${escapeHtml(t('intro'))}</p>
        <a class="ri-playbook" href="#edenHub?subtab=playbook">${escapeHtml(t('playbookLink'))}</a>
      </div>
    </header>
    <div id="riBody" class="ri-body">
      <div class="ri-stage">
        <div class="ri-counter"><span>${escapeHtml(t('remaining'))}</span><strong translate="no">${fmt(totals.remaining)}</strong></div>
        ${orreryMarkup(book, section.id)}
        <div class="ri-books" role="group" aria-label="${escapeHtml(t('booksLabel'))}">${tabs}</div>
      </div>
      <div class="ri-summary">
        <div class="ri-stat"><span>${escapeHtml(t('invested'))}</span><strong>${fmt(totals.invested)}</strong></div>
        <div class="ri-stat"><span>${escapeHtml(t('remaining'))}</span><strong>${fmt(totals.remaining)}</strong></div>
        <div class="ri-stat ri-stat-wide"><span>${escapeHtml(t('completion'))} · ${Math.round(totals.percent)}%</span>
          ${progressBar(totals.percent, t('completion'))}
          <small>${escapeHtml(t('levels', { done: fmt(totals.levelsDone), total: fmt(totals.levelsTotal) }))}</small></div>
        <button type="button" class="ri-reset" data-ri-action="reset-book">${escapeHtml(t('resetBook'))}</button>
      </div>
      <p class="ri-currency">${escapeHtml(book.currency ? t('currency', { currency: book.currency }) : t('currencyUnknown'))}</p>
      ${sssBoardMarkup(book)}
      ${notes ? `<details class="ri-notes"><summary>${escapeHtml(t('sheetNote'))}</summary><ul>${notes}</ul></details>` : ''}
      <div class="ri-sections is-single">${sectionMarkup(section)}</div>
      <p class="ri-source">${escapeHtml(t('englishNote'))} ${escapeHtml(t('source', { workbook: ROYAL_INSTITUTE_SOURCE.workbook, credit: ROYAL_INSTITUTE_SOURCE.credit, date: ROYAL_INSTITUTE_SOURCE.observed }))}</p>
    </div>
  </section>`;
}

/** Re-render, then put focus back on the twin of the control that was used. */
function renderKeepingFocus(selector) {
  render();
  if (selector) host?.querySelector(selector)?.focus({ preventScroll: true });
}

function findSection(sectionId) {
  return getRoyalInstituteBook(bookId).sections.find((section) => section.id === sectionId);
}

function bind() {
  if (bound || !host) return;
  bound = true;
  host.addEventListener('click', (event) => {
    const button = event.target.closest('[data-ri-action]');
    if (!button || button.disabled) return;
    const action = button.dataset.riAction;
    if (action === 'book') {
      bookId = getRoyalInstituteBook(button.dataset.riBook).id;
      writeStorage(BOOK_KEY, bookId);
      // Crossfade the old and new book instead of snapping between them.
      swapPanel(host, () => renderKeepingFocus(`[data-ri-book="${CSS.escape(bookId)}"]`));
      return;
    }
    if (action === 'select-node') {
      const nodeId = button.dataset.riNode;
      const section = getRoyalInstituteBook(bookId).sections.find((entry) =>
        entry.nodes.some((node) => node.id === nodeId)
      );
      if (!section) return;
      selectedNode = { ...selectedNode, [section.id]: nodeId };
      renderKeepingFocus(`[data-ri-action="select-node"][data-ri-node="${CSS.escape(nodeId)}"]`);
      return;
    }
    if (action === 'step') {
      const nodeId = button.dataset.riNode;
      const node = getRoyalInstituteNode(nodeId);
      if (!node) return;
      setLevel(nodeId, levelOf(node) + Number(button.dataset.riStep || 0));
      const sibling = `[data-ri-node="${CSS.escape(nodeId)}"][data-ri-step="${button.dataset.riStep}"]:not(:disabled)`;
      render();
      (
        host.querySelector(sibling) || host.querySelector(`[data-ri-level="${CSS.escape(nodeId)}"]`)
      )?.focus({ preventScroll: true });
      return;
    }
    if (action === 'max-section' || action === 'reset-section') {
      const section = findSection(button.dataset.riSection);
      if (!section) return;
      setMany(section.nodes, action === 'max-section');
      renderKeepingFocus(
        `[data-ri-action="${action}"][data-ri-section="${CSS.escape(section.id)}"]`
      );
      return;
    }
    if (action === 'sss-path') {
      const section = findSection(button.dataset.riSection);
      if (!section) return;
      setSssPath(section);
      render();
      // The pressed button is now disabled, so keep focus on the SSS board.
      host.querySelector('.ri-sss button:not(:disabled)')?.focus({ preventScroll: true });
      return;
    }
    if (action === 'show-section') {
      const book = getRoyalInstituteBook(bookId);
      const target = button.dataset.riSection || book.sections[0].id;
      sectionView = { ...sectionView, [book.id]: target };
      writeStorage(SECTION_KEY, JSON.stringify(sectionView));
      swapPanel(host, () =>
        renderKeepingFocus(
          `[data-ri-action="show-section"][data-ri-section="${CSS.escape(target)}"]`
        )
      );
      return;
    }
    if (action === 'reset-book') {
      const book = getRoyalInstituteBook(bookId);
      if (!window.confirm(t('resetConfirm', { name: book.name }))) return;
      setMany(getRoyalInstituteNodes(book), false);
      renderKeepingFocus('[data-ri-action="reset-book"]');
    }
  });
  host.addEventListener('change', (event) => {
    const input = event.target.closest('[data-ri-level]');
    if (!input) return;
    const nodeId = input.dataset.riLevel;
    setLevel(nodeId, input.value);
    renderKeepingFocus(`[data-ri-level="${CSS.escape(nodeId)}"]`);
  });
  window.addEventListener('vts:language-change', () => render());
}

/** Mounts the panel once into the Royal Institute sub-tab's panel. */
export function mountRoyalInstitute(panel) {
  if (!panel) return;
  if (!host) {
    host = document.createElement('div');
    host.className = 'ri-host';
    host.id = 'royalInstituteRoot';
    panel.replaceChildren(host);
    load();
  }
  bind();
  render();
}
