// js/eden-strategy.js
// The Eden Playbook's "Season Strategy" view: a Loyalty finder over the
// riseofcastles.net tile reference, the tile ladder, playstyle targets, and
// the season's resource rules. Loaded only when a viewer opens the view.
import '../css/eden-strategy.css';
import EN_COPY from './i18n/eden-strategy/en.js';
import { resolveIntlLocale, resolveRuntimeLocale } from './locale-format.js';
import {
  EMPTY_PLOT_TABLE,
  JUMP_LEVELS,
  LOYALTY_MILESTONES,
  PLAYSTYLES,
  TILE_LADDER,
  TILE_TABLE,
  nextLoyaltyMilestone,
  tilesForLoyalty,
} from './eden-strategy-data.js';

// English ships in the chunk; every other pack loads only for its viewers.
const COPY_LOADERS = Object.freeze({
  ar: () => import('./i18n/eden-strategy/ar.js'),
  de: () => import('./i18n/eden-strategy/de.js'),
  es: () => import('./i18n/eden-strategy/es.js'),
  fr: () => import('./i18n/eden-strategy/fr.js'),
  id: () => import('./i18n/eden-strategy/id.js'),
  it: () => import('./i18n/eden-strategy/it.js'),
  kr: () => import('./i18n/eden-strategy/kr.js'),
  pt: () => import('./i18n/eden-strategy/pt.js'),
  ru: () => import('./i18n/eden-strategy/ru.js'),
  tr: () => import('./i18n/eden-strategy/tr.js'),
  zh: () => import('./i18n/eden-strategy/zh.js'),
});
const loadedCopy = new Map([['en', EN_COPY]]);
const LOYALTY_KEY = 'vts_eden_strategy_loyalty';
const STYLE_KEY = 'vts_eden_strategy_style';
const COMBO_TABLE_URL = 'https://www.riseofcastles.net/en';

function readStored(key, fallback) {
  try {
    return globalThis.localStorage?.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStored(key, value) {
  try {
    globalThis.localStorage?.setItem(key, String(value));
  } catch {
    // Blocked storage only means the value is not remembered next visit.
  }
}

function locale() {
  return resolveRuntimeLocale();
}

async function ensureCopy(language = locale()) {
  if (loadedCopy.has(language) || !COPY_LOADERS[language]) return;
  try {
    loadedCopy.set(language, (await COPY_LOADERS[language]()).default);
  } catch (error) {
    // A pack that fails to load leaves the view readable in English.
    console.warn('Eden strategy copy unavailable for', language, error);
  }
}

function text(key, values = {}) {
  const template = loadedCopy.get(locale())?.[key] ?? EN_COPY[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    Object.hasOwn(values, name) ? String(values[name]) : match
  );
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatNumber(value) {
  if (value == null) return '—';
  return new Intl.NumberFormat(resolveIntlLocale(locale())).format(value);
}

function esc(key, values) {
  return escapeHtml(text(key, values));
}

function list(prefix, count) {
  return `<ul>${Array.from({ length: count }, (_, index) => `<li>${esc(`${prefix}.${index}`)}</li>`).join('')}</ul>`;
}

function card(id, prefix, count, icon) {
  return `<article class="eden-strategy-card" id="${id}"><h4><span aria-hidden="true">${icon}</span>${esc(`${prefix}.title`)}</h4>${list(prefix, count)}</article>`;
}

function finderResult(loyalty) {
  const { clean, forced } = tilesForLoyalty(loyalty);
  const next = nextLoyaltyMilestone(loyalty);
  const level = (value) => (value == null ? esc('finderNone') : esc('finderLevel', { level: value }));
  const nextLine = next
    ? esc('finderNext', {
        goal: text(next.key),
        loyalty: formatNumber(next.loyalty),
        missing: formatNumber(next.missing),
      })
    : esc('finderDone');
  return `<div class="eden-strategy-finder-out"><div class="is-clean"><small>${esc('finderClean')}</small><b>${level(clean)}</b></div><div class="is-force"><small>${esc('finderForce')}</small><b>${level(forced)}</b></div></div><p class="eden-strategy-next">${nextLine}</p>`;
}

function renderFinder(loyalty) {
  const chips = LOYALTY_MILESTONES.map(
    (entry) =>
      `<button type="button" data-strategy-loyalty="${entry.loyalty}" aria-pressed="${entry.loyalty === loyalty}"><b>${formatNumber(entry.loyalty)}</b><span>${esc(entry.key)}</span></button>`
  ).join('');
  return `<section class="eden-strategy-finder" id="strategy-finder" aria-labelledby="strategyFinderTitle"><h3 id="strategyFinderTitle">${esc('finderTitle')}</h3><label class="eden-strategy-input"><span>${esc('finderLabel')}</span><input type="number" inputmode="numeric" min="0" max="20000" step="100" value="${loyalty}" data-strategy-input></label><p class="eden-strategy-hint">${esc('finderHint')}</p><div class="eden-strategy-milestones">${chips}</div><div data-strategy-result aria-live="polite">${finderResult(loyalty)}</div></section>`;
}

function renderStart() {
  return `<section class="eden-strategy-section" id="strategy-start"><h3>${esc('startTitle')}</h3><div class="eden-strategy-grid"><article class="eden-strategy-card"><h4><span aria-hidden="true">🎯</span>${esc('startPriorities')}</h4><ul><li>${esc('start.p1')}</li><li>${esc('start.p2')}</li></ul></article><article class="eden-strategy-card"><h4><span aria-hidden="true">🛡️</span>${esc('startLoyalty')}</h4><ol class="eden-strategy-steps"><li><b>400</b>${esc('start.l1')}</li><li><b>1,600</b>${esc('start.l2')}</li><li><b>1,800</b>${esc('start.l3')}</li><li><b>↑</b>${esc('start.l4')}</li></ol></article><article class="eden-strategy-card"><h4><span aria-hidden="true">🏭</span>${esc('startWorkshop')}</h4><ul><li>${esc('start.w1')}</li><li>${esc('start.w2')}</li></ul></article></div></section>`;
}

function renderLadder() {
  const steps = TILE_LADDER.map(
    (step) =>
      `<li class="eden-strategy-rung" data-priority="${step.priority}"><div class="eden-strategy-rung-head"><h4>${esc(`ladder.${step.id}.title`)}</h4><span class="eden-strategy-badge">${esc(`priority.${step.priority}`)}</span></div><p class="eden-strategy-production">${esc('ladderProduction', { amount: formatNumber(step.production) })}</p>${list(`ladder.${step.id}`, step.bullets)}</li>`
  ).join('');
  return `<section class="eden-strategy-section" id="strategy-ladder"><h3>${esc('ladderTitle')}</h3><p class="eden-strategy-lead">${esc('ladderIntro')}</p><ol class="eden-strategy-ladder">${steps}</ol></section>`;
}

function renderStyles(style) {
  const active = PLAYSTYLES.find((entry) => entry.id === style) || PLAYSTYLES[0];
  const tabs = PLAYSTYLES.map(
    (entry) =>
      `<button type="button" role="tab" data-strategy-style="${entry.id}" aria-selected="${entry.id === active.id}"><span aria-hidden="true">${entry.icon}</span><b>${esc(`style.${entry.id}.name`)}</b><small>${esc(`style.${entry.id}.role`)}</small></button>`
  ).join('');
  return `<section class="eden-strategy-section" id="strategy-style"><h3>${esc('styleTitle')}</h3><p class="eden-strategy-lead">${esc('styleIntro')}</p><div class="eden-strategy-style-tabs" role="tablist" aria-label="${esc('styleTitle')}">${tabs}</div><article class="eden-strategy-style" role="tabpanel" data-style="${active.id}"><p class="eden-strategy-target">${esc('styleTarget', { loyalty: formatNumber(active.loyalty) })}</p>${list(`style.${active.id}`, active.bullets)}</article></section>`;
}

function renderManage() {
  return `<section class="eden-strategy-section" id="strategy-resources"><h3>${esc('manageTitle')}</h3><div class="eden-strategy-grid">${card('strategy-production', 'prod', 4, '📦')}${card('strategy-poison', 'poison', 4, '☠️')}${card('strategy-empty', 'empty', 3, '⬜')}</div></section>`;
}

function renderGame() {
  return `<section class="eden-strategy-section" id="strategy-game"><h3>${esc('gameTitle')}</h3><div class="eden-strategy-grid">${card('strategy-adapt', 'adapt', 2, '🗺️')}${card('strategy-rank', 'rank', 2, '🏅')}${card('strategy-alliance', 'alliance', 2, '🤝')}</div></section>`;
}

function tableRows(rows, loyalty) {
  return rows
    .map((row) => {
      const reachable = loyalty >= row.loyalty;
      const forcible = !reachable && row.force != null && loyalty >= row.force;
      const classes = [
        JUMP_LEVELS.includes(row.level) ? 'is-jump' : '',
        reachable ? 'is-clean' : '',
        forcible ? 'is-force' : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `<tr${classes ? ` class="${classes}"` : ''}><th scope="row">${row.level}</th><td>${formatNumber(row.exp)}</td><td>${formatNumber(row.guildExp)}</td><td>${formatNumber(row.influence)}</td><td>${formatNumber(row.honor)}</td><td>${formatNumber(row.production)}</td><td>${formatNumber(row.loyalty)}</td><td>${formatNumber(row.force)}</td></tr>`;
    })
    .join('');
}

function tableHead(firstColumn) {
  const columns = [
    firstColumn,
    esc('col.exp'),
    esc('col.guildExp'),
    esc('col.influence'),
    esc('col.honor'),
    esc('col.production'),
    esc('col.loyalty100'),
    esc('col.loyalty97'),
  ];
  return `<thead><tr>${columns.map((label) => `<th scope="col">${label}</th>`).join('')}</tr></thead>`;
}

function renderTables(loyalty) {
  return `<section class="eden-strategy-section" id="strategy-table"><h3>${esc('tableTitle')}</h3><p class="eden-strategy-lead">${esc('tableIntro')}</p><div class="eden-strategy-table-wrap" tabindex="0" role="region" aria-label="${esc('tableTitle')}"><table data-strategy-table="tiles">${tableHead(esc('col.tile'))}<tbody>${tableRows(TILE_TABLE, loyalty)}</tbody></table></div><h4 class="eden-strategy-subhead">${esc('emptyTableTitle')}</h4><div class="eden-strategy-table-wrap" tabindex="0" role="region" aria-label="${esc('emptyTableTitle')}"><table data-strategy-table="empty">${tableHead(esc('emptyTableTitle'))}<tbody>${tableRows(EMPTY_PLOT_TABLE, loyalty)}</tbody></table></div><p class="eden-strategy-credit">${esc('credit')}</p></section>`;
}

function renderTools() {
  const links = [
    ['#edenHub?subtab=operations&tool=buildings', '🏗️', 'tool.workshop', 'tool.workshopHint', ''],
    ['#edenHub?subtab=operations&tool=siege', '🛡️', 'tool.camps', 'tool.campsHint', ''],
    ['#generator', '⚔️', 'tool.combos', 'tool.combosHint', ''],
    [COMBO_TABLE_URL, '↗', 'tool.external', 'tool.externalHint', ' target="_blank" rel="noopener noreferrer"'],
  ];
  return `<section class="eden-strategy-section" id="strategy-tools"><h3>${esc('toolsTitle')}</h3><div class="eden-strategy-tools">${links
    .map(
      ([href, icon, label, hint, extra]) =>
        `<a class="eden-strategy-tool" href="${href}"${extra}><span aria-hidden="true">${icon}</span><span><b>${esc(label)}</b><small>${esc(hint)}</small></span></a>`
    )
    .join('')}</div></section>`;
}

function renderJumpNav() {
  const targets = [
    ['strategy-finder', 'finderTitle'],
    ['strategy-start', 'startTitle'],
    ['strategy-ladder', 'ladderTitle'],
    ['strategy-style', 'styleTitle'],
    ['strategy-resources', 'manageTitle'],
    ['strategy-table', 'tableTitle'],
  ];
  return `<nav class="eden-strategy-jump" aria-label="${esc('jumpLabel')}"><span>${esc('jumpLabel')}</span>${targets.map(([id, key]) => `<button type="button" data-strategy-jump="${id}">${esc(key)}</button>`).join('')}</nav>`;
}

/**
 * Render the strategy view into `host` and keep it interactive. Returns an
 * object with `refresh()` so the playbook can repaint on a language change.
 */
export function mountEdenStrategy(host) {
  if (!host) return null;
  const parsed = Number(readStored(LOYALTY_KEY, '1600'));
  let loyalty = Number.isFinite(parsed) ? Math.min(20000, Math.max(0, parsed)) : 1600;
  let style = readStored(STYLE_KEY, PLAYSTYLES[0].id);

  const render = () => {
    host.dir = locale() === 'ar' ? 'rtl' : 'ltr';
    host.innerHTML = `<div class="eden-strategy"><header class="eden-strategy-hero"><p class="thunder-kicker">${esc('kicker')}</p><h3>${esc('title')}</h3><p>${esc('intro')}</p></header>${renderJumpNav()}${renderFinder(loyalty)}${renderStart()}${renderLadder()}${renderStyles(style)}${renderManage()}${renderGame()}${renderTables(loyalty)}${renderTools()}<p class="eden-strategy-note">${esc('note')}</p></div>`;
  };

  // Typing only repaints the result and the table, so the input keeps focus.
  const updateLoyalty = (value, { syncInput = false } = {}) => {
    const number = Number(value);
    loyalty = Number.isFinite(number) ? Math.min(20000, Math.max(0, Math.round(number))) : 0;
    writeStored(LOYALTY_KEY, loyalty);
    const result = host.querySelector('[data-strategy-result]');
    if (result) result.innerHTML = finderResult(loyalty);
    host.querySelectorAll('[data-strategy-loyalty]').forEach((chip) => {
      chip.setAttribute('aria-pressed', String(Number(chip.dataset.strategyLoyalty) === loyalty));
    });
    host.querySelector('[data-strategy-table="tiles"] tbody').innerHTML = tableRows(
      TILE_TABLE,
      loyalty
    );
    host.querySelector('[data-strategy-table="empty"] tbody').innerHTML = tableRows(
      EMPTY_PLOT_TABLE,
      loyalty
    );
    if (syncInput) host.querySelector('[data-strategy-input]').value = String(loyalty);
  };

  host.addEventListener('input', (event) => {
    if (event.target.matches('[data-strategy-input]')) updateLoyalty(event.target.value);
  });
  host.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-strategy-loyalty]');
    if (chip) {
      updateLoyalty(chip.dataset.strategyLoyalty, { syncInput: true });
      return;
    }
    const styleButton = event.target.closest('[data-strategy-style]');
    if (styleButton) {
      style = styleButton.dataset.strategyStyle;
      writeStored(STYLE_KEY, style);
      const section = host.querySelector('#strategy-style');
      section.outerHTML = renderStyles(style);
      host.querySelector(`[data-strategy-style="${style}"]`)?.focus();
      return;
    }
    const jump = event.target.closest('[data-strategy-jump]');
    if (jump) {
      const target = host.querySelector(`#${jump.dataset.strategyJump}`);
      const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
      target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  });
  host.addEventListener('keydown', (event) => {
    const current = event.target.closest('[data-strategy-style]');
    if (!current || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const ids = PLAYSTYLES.map((entry) => entry.id);
    const forward = event.key === (host.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
    const index = ids.indexOf(current.dataset.strategyStyle);
    host
      .querySelector(
        `[data-strategy-style="${ids[(index + (forward ? 1 : -1) + ids.length) % ids.length]}"]`
      )
      ?.click();
  });

  render();
  void ensureCopy().then(render);
  return {
    refresh: async () => {
      await ensureCopy();
      render();
    },
  };
}
