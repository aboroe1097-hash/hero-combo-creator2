import '../css/eden-playbook.css';
import { translations } from './translations.js';
import { currentLanguage } from './state.js';

const WEEKS = Object.freeze([
  {
    id: 'day-0',
    labelKey: 'edenPlaybookDay0Label',
    titleKey: 'edenPlaybookDay0Title',
    tone: 'green',
    whyKey: 'edenPlaybookDay0Why',
    watchKey: 'edenPlaybookDay0Watch',
    visuals: ['day-0-green', 'day-0-blue'],
    taskKeys: [
      'edenPlaybookDay0Task1',
      'edenPlaybookDay0Task2',
      'edenPlaybookDay0Task3',
      'edenPlaybookDay0Task4',
    ],
  },
  {
    id: 'day-1',
    labelKey: 'edenPlaybookDay1Label',
    titleKey: 'edenPlaybookDay1Title',
    tone: 'blue',
    whyKey: 'edenPlaybookDay1Why',
    watchKey: 'edenPlaybookDay1Watch',
    // The DrThunder route screenshots that pair with Day 1's build steps are
    // the same two in-game references shared across Day 1, Day 2, and Week 1.
    visuals: [10, 12],
    taskKeys: [
      'edenPlaybookDay1Task1',
      'edenPlaybookDay1Task2',
      'edenPlaybookDay1Task3',
      'edenPlaybookDay1Task4',
      'edenPlaybookDay1Task5',
    ],
  },
  {
    id: 'day-2',
    labelKey: 'edenPlaybookDay2Label',
    titleKey: 'edenPlaybookDay2Title',
    tone: 'gold',
    whyKey: 'edenPlaybookDay2Why',
    watchKey: 'edenPlaybookDay2Watch',
    visuals: [10, 12],
    taskKeys: ['edenPlaybookDay2Task1', 'edenPlaybookDay2Task2', 'edenPlaybookDay2Task3'],
  },
  {
    id: 'week-1',
    labelKey: 'edenPlaybookWeek1Label',
    titleKey: 'edenPlaybookWeek1Title',
    tone: 'purple',
    whyKey: 'edenPlaybookWeek1Why',
    watchKey: 'edenPlaybookWeek1Watch',
    toolLink: {
      href: '#edenHub?subtab=loyalty',
      labelKey: 'edenPlaybookWeek1ToolLabel',
      descriptionKey: 'edenPlaybookWeek1ToolDesc',
    },
    visuals: [10, 12],
    taskKeys: ['edenPlaybookWeek1Task1', 'edenPlaybookWeek1Task2', 'edenPlaybookWeek1Task3'],
  },
  {
    id: 'role',
    labelKey: 'edenPlaybookRoleLabel',
    titleKey: 'edenPlaybookRoleTitle',
    tone: 'red',
    whyKey: 'edenPlaybookRoleWhy',
    watchKey: 'edenPlaybookRoleWatch',
    // Role build routes live with their screenshots in Eden Tips & Guides, so
    // the timeline entry carries no visuals of its own.
    visuals: [],
    taskKeys: [
      'edenPlaybookRoleTask1',
      'edenPlaybookRoleTask2',
      'edenPlaybookRoleTask3',
      'edenPlaybookRoleTask4',
    ],
  },
]);

const VISUAL_SIZES = [
  [558, 884],
  [566, 885],
  [555, 884],
  [560, 889],
  [559, 883],
  [945, 2048],
  [555, 296],
  [558, 882],
  [557, 882],
  [558, 890],
  [945, 2048],
];
const VISUALS = Object.freeze(
  VISUAL_SIZES.map(([width, height], index) => ({
    src: `assets/eden/thunder-playbook/visual-${String(index + 2).padStart(2, '0')}.webp`,
    width,
    height,
    altKey: 'edenPlaybookVisualAlt',
    altIndex: index + 2,
  }))
);
const EXTRA_VISUALS = Object.freeze({
  'day-0-green': {
    src: 'assets/eden/thunder-playbook/day-0-green-route.webp',
    width: 725,
    height: 1438,
    altKey: 'edenPlaybookDay0GreenAlt',
    captionKey: 'edenPlaybookDay0GreenCaption',
  },
  'day-0-blue': {
    src: 'assets/eden/thunder-playbook/day-0-blue-fortresses.webp',
    width: 636,
    height: 1562,
    altKey: 'edenPlaybookDay0BlueAlt',
    captionKey: 'edenPlaybookDay0BlueCaption',
  },
});

function copyFor(language) {
  // The playbook module can load through a differently-stamped import chain
  // than the app entry, which would give it a second translations instance
  // whose lazy locales are never populated. The entry page publishes its
  // canonical catalog on globalThis; prefer it and fall back to our own.
  const canonical = globalThis.VTS_TRANSLATIONS || translations;
  const catalog = canonical[language] || canonical.en || {};
  const en = canonical.en || {};
  return (key, values = {}) => {
    const template = String(catalog[key] ?? en[key] ?? key);
    return template.replace(/\{([A-Za-z0-9_]+)\}/g, (match, name) =>
      Object.hasOwn(values, name) ? String(values[name]) : match
    );
  };
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Ticked tasks are a per-viewer convenience: kept on this device so a member
// can come back mid-season and pick up where they stopped.
const TICKS_KEY = 'vts_eden_playbook_ticks_v1';
const VIEWS = ['timeline', 'strategy', 'tips'];

function readTicks() {
  try {
    const parsed = JSON.parse(globalThis.localStorage?.getItem(TICKS_KEY) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeTicks(ticks) {
  try {
    globalThis.localStorage?.setItem(TICKS_KEY, JSON.stringify(ticks));
  } catch {
    // Blocked storage only means ticks are not remembered next visit.
  }
}

/** Done and total task counts, for one phase or the whole timeline. */
export function playbookProgress(ticks, weeks = WEEKS) {
  let done = 0;
  let total = 0;
  for (const week of weeks) {
    for (const key of week.taskKeys) {
      total += 1;
      if (ticks[key] === true) done += 1;
    }
  }
  return { done, total };
}

/** The first phase that still has an unticked task, or null when all are done. */
export function nextPlaybookPhase(ticks, weeks = WEEKS) {
  return weeks.find((week) => week.taskKeys.some((key) => ticks[key] !== true)) || null;
}

/** What the hub's Home says about this player's saved ticks. */
export function readPlaybookSummary(language) {
  const ticks = readTicks();
  const next = nextPlaybookPhase(ticks);
  return { ...playbookProgress(ticks), phase: next ? copyFor(language)(next.labelKey) : '' };
}

export function initEdenPlaybook(panel) {
  const root = panel.querySelector('[data-thunder-playbook]');
  if (!root) return;
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  let active = params.get('section') || WEEKS[0].id;
  let view = VIEWS.includes(params.get('view')) ? params.get('view') : 'timeline';
  let ticks = readTicks();
  let strategy = null;
  let strategyLoading = false;

  const loadStrategy = async () => {
    if (strategy || strategyLoading) return;
    strategyLoading = true;
    try {
      const module = await import('./eden-strategy.js');
      strategy = module.mountEdenStrategy(root.querySelector('[data-eden-strategy-root]'));
    } catch (error) {
      console.warn('[eden-playbook] Season Strategy failed to load', error);
    } finally {
      strategyLoading = false;
    }
  };
  const renderView = () => {
    root.querySelectorAll('[data-playbook-view]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.playbookView === view));
    });
    root.querySelectorAll('[data-playbook-flow]').forEach((flow) => {
      flow.hidden = flow.dataset.playbookFlow !== view;
    });
    if (view === 'strategy') void loadStrategy();
  };
  const renderProgress = (t) => {
    const host = root.querySelector('[data-playbook-progress]');
    if (!host) return;
    const { done, total } = playbookProgress(ticks);
    const next = nextPlaybookPhase(ticks);
    const percent = total ? Math.round((done / total) * 100) : 0;
    const action = next
      ? `<button type="button" class="thunder-progress-go" data-progress-go="${next.id}">${escapeHtml(t('edenPlaybookContinue', { phase: t(next.labelKey) }))} →</button>`
      : `<p class="thunder-progress-done">${escapeHtml(t('edenPlaybookAllDone'))}</p>`;
    host.innerHTML = `<p class="thunder-progress-title">${escapeHtml(t('edenPlaybookProgressTitle'))}</p><div class="thunder-progress-ring" style="--pct:${percent}"><b>${percent}%</b></div><p class="thunder-progress-count">${escapeHtml(t('edenPlaybookProgressCount', { done, total }))}</p>${action}<p class="thunder-progress-note">${escapeHtml(t('edenPlaybookProgressNote'))}${done ? ` <button type="button" class="thunder-progress-reset" data-progress-reset>${escapeHtml(t('edenPlaybookResetProgress'))}</button>` : ''}</p>`;
  };
  const render = () => {
    const t = copyFor(currentLanguage);
    const index = Math.max(
      0,
      WEEKS.findIndex((entry) => entry.id === active)
    );
    const week = WEEKS[index];
    root.querySelector('.thunder-week-nav').innerHTML = WEEKS.map((entry) => {
      const { done, total } = playbookProgress(ticks, [entry]);
      return `<button type="button" data-week="${entry.id}" aria-pressed="${entry.id === week.id}"${done === total ? ' data-complete="true"' : ''}>${escapeHtml(t(entry.labelKey))}<small>${done}/${total}</small></button>`;
    }).join('');
    const images = week.visuals
      .map((visual) =>
        typeof visual === 'number'
          ? { ...VISUALS[visual - 2], alt: t('edenPlaybookVisualAlt', { index: visual }) }
          : {
              ...EXTRA_VISUALS[visual],
              alt: t(EXTRA_VISUALS[visual].altKey),
              caption: t(EXTRA_VISUALS[visual].captionKey),
            }
      )
      .filter(Boolean);
    const toolLink = week.toolLink
      ? `<a class="thunder-tool-link" href="${week.toolLink.href}"><b>${escapeHtml(t(week.toolLink.labelKey))}</b><span>${escapeHtml(t(week.toolLink.descriptionKey))}</span><i aria-hidden="true">→</i></a>`
      : '';
    const captionFallback = t('edenPlaybookVisualCaption', {
      week: t(week.labelKey),
      index: '{index}',
    });
    const phaseVisuals = images.length
      ? `<div class="thunder-phase-visuals">${images
          .map(
            (visual, index) =>
              `<figure><img src="${visual.src}" width="${visual.width}" height="${visual.height}" loading="lazy" decoding="async" alt="${escapeHtml(visual.alt)}" /><figcaption>${escapeHtml(visual.caption || captionFallback.replace('{index}', String(index + 1)))}</figcaption></figure>`
          )
          .join('')}</div>`
      : '';
    const previous = WEEKS[index - 1];
    const next = WEEKS[index + 1];
    const pager = `<nav class="thunder-pager">${previous ? `<button type="button" data-week="${previous.id}" data-pager="prev">${escapeHtml(t('edenPlaybookPrev', { phase: t(previous.labelKey) }))}</button>` : '<span></span>'}${next ? `<button type="button" data-week="${next.id}" data-pager="next">${escapeHtml(t('edenPlaybookNext', { phase: t(next.labelKey) }))}</button>` : ''}</nav>`;
    root.querySelector('.thunder-focus').innerHTML =
      `<article data-tone="${week.tone}" id="playbook-${week.id}"><p>${escapeHtml(t('edenPlaybookPhaseOf', { index: index + 1, total: WEEKS.length }))} · ${escapeHtml(t('edenPlaybookFocusKicker'))}</p><h3>${escapeHtml(t(week.titleKey))}</h3><div class="thunder-explain"><div><b>${escapeHtml(t('edenPlaybookWhyTitle'))}</b><span>${escapeHtml(t(week.whyKey))}</span></div><div><b>${escapeHtml(t('edenPlaybookWatchTitle'))}</b><span>${escapeHtml(t(week.watchKey))}</span></div></div><ol>${week.taskKeys.map((taskKey) => `<li><button type="button" data-task="${taskKey}" aria-pressed="${ticks[taskKey] === true}"><span>✓</span>${escapeHtml(t(taskKey))}</button></li>`).join('')}</ol>${toolLink}${phaseVisuals}${pager}</article>`;
    renderProgress(t);
  };
  const openPhase = (id, { scroll = false } = {}) => {
    active = id;
    view = 'timeline';
    history.replaceState(history.state, '', `#edenHub?subtab=playbook&section=${active}`);
    render();
    renderView();
    if (scroll) {
      const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
      root
        .querySelector('.thunder-week-nav')
        ?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  };
  root.addEventListener('click', (event) => {
    const week = event.target.closest('[data-week]');
    if (week) {
      openPhase(week.dataset.week, { scroll: week.hasAttribute('data-pager') });
      return;
    }
    const go = event.target.closest('[data-progress-go]');
    if (go) {
      openPhase(go.dataset.progressGo, { scroll: true });
      return;
    }
    if (event.target.closest('[data-progress-reset]')) {
      ticks = {};
      writeTicks(ticks);
      render();
      return;
    }
    const viewButton = event.target.closest('[data-playbook-view]');
    if (viewButton) {
      view = viewButton.dataset.playbookView;
      history.replaceState(
        history.state,
        '',
        `#edenHub?subtab=playbook&view=${view}&section=${active}`
      );
      renderView();
      return;
    }
    const task = event.target.closest('.thunder-focus [data-task]');
    if (task) {
      const key = task.dataset.task;
      if (ticks[key] === true) delete ticks[key];
      else ticks[key] = true;
      writeTicks(ticks);
      render();
      root.querySelector(`.thunder-focus [data-task="${key}"]`)?.focus();
    }
  });
  window.addEventListener('vts:language-change', () => {
    render();
    void strategy?.refresh();
  });
  render();
  renderView();
}
