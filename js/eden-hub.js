// js/eden-hub.js
// VTS Eden Hub sub-tab controller for the integrated Eden Map tab.
//
// The hub hosts its map, planning, guide, and season sub-tabs inside #edenMapRoot:
//   - bounty:   the Royal Bounty Eden X2 guide
//   - map:      the existing Eden map planner
//   - loyalty:  the Eden Loyalty calculator, fetched from tabs/loyalty.html
//   - operations: specialty, Honor, building, tiling, and siege planners
//   - home:     the first screen: season, Playbook progress, every tool
//   - playbook: the day-by-day Eden Playbook
//   - season:   the current Eden season board once an admin publishes its
//               projection; until then a "season underway / coming soon" card
//   - previous: previous-season rankings (eden-x1.html) in a lazy iframe
//   - pdfs:     the PDF document builder for the Eden tables (loaded on open)
//
// Legacy deep links (#loyalty, #edenX1) are routed here by shell-v14.js,
// which stashes the intended sub-tab in document.body.dataset.edenHubSubtab.

import '../css/eden-season-soon.css';
import '../css/eden-hub-v18.css';
import { renderEdenHome } from './eden-hub-home.js';
import { edenHubText } from './i18n/eden-hub-copy.js';
import { translations } from './translations.js';
import { currentLanguage } from './state.js';
import {
  edenWorkspaceFirestorePath,
  edenWorkspacePublicUrl,
  normalizeEdenWorkspaceId,
} from './eden-workspaces.js';
import { SEASON_REGISTRY_PATH, normalizeSeasonRegistry } from './eden-seasons.js';
import {
  isPublishedWorkspaceProjection,
  resolvePublicEdenCatalog,
  resolveUpcomingEdenSeason,
} from './eden-public-season.js';
import { mountHubPdfPanel } from './hub-pdf-tab.js';
import { normalizeUnknownEdenHubSubtab, resolveEdenHubInitialRoute } from './eden-hub-routing.js';

const LOYALTY_SRC = 'tabs/loyalty.html?v=20261216_062445';
const BOUNTY_SRC = 'tabs/bounty-guide.html?v=20261216_062445';
const PLAYBOOK_SRC = 'tabs/eden-playbook.html?v=20261216_062445';
let currentPublicSeason = null;
// The season being played before its board is published (label and state).
let upcomingSeason = null;
let seasonDiscoveryDone = false;
let publicArchives = [{ workspaceId: 'eden-x1', label: 'Eden X1' }];
let seasonDiscoveryPromise = null;
// How long the hub waits for the season publication check before staying on
// the Playbook instead. Long enough for a normal round trip, short enough that
// a dead backend is not a blank hub.
const SEASON_LANDING_TIMEOUT_MS = 2500;
// What the hub opens on when a link names no tool: 'home', or 'season' to go
// straight to the season board once it is published (Home until then).
const HUB_LANDING = 'home';
const EDEN_HUB_SUBTABS = [
  'home',
  'playbook',
  'map',
  'pathing',
  'loyalty',
  'operations',
  'bounty',
  'season',
  'previous',
  'pdfs',
];

// The groups in the bar beside Home. A group opens the tool last used in it.
const EDEN_HUB_GROUPS = {
  season: ['season', 'previous'],
  plan: ['loyalty', 'operations'],
  map: ['map', 'pathing'],
  guides: ['playbook', 'bounty', 'pdfs'],
};
const lastToolByGroup = {};
const groupOf = (name) =>
  Object.keys(EDEN_HUB_GROUPS).find((group) => EDEN_HUB_GROUPS[group].includes(name)) || 'home';

let booted = false;
let loyaltyLoaded = false;
let loyaltyLoading = false;
let bountyLoaded = false;
let bountyLoading = false;
let playbookLoaded = false;
let operationsLoaded = false;
let operationsLoading = false;
// Set once a visitor picks a sub-tab, so the deferred season landing never
// overrides a choice they already made.
let userPickedSubtab = false;

function catalogFor(language) {
  // Prefer the entry page's canonical catalog: a stale-stamped import chain
  // can give this hub a second translations instance whose lazy locales are
  // never populated, leaving subtab panels on the English fallback.
  const canonical = globalThis.VTS_TRANSLATIONS || translations;
  return canonical[language] || canonical.en || {};
}

// Sub-tab fetch failures used to render hard-coded English into every locale. The hub
// already resolves copy through catalogFor(), so reuse it here.
function loadFailedMarkup(tabName) {
  const t = catalogFor(currentLanguage);
  const template = t.edenHubLoadFailed || '{tab} failed to load. Refresh and try again.';
  const message = template.replace('{tab}', tabName);
  return `<div class="tab-loading"><span>${message}</span></div>`;
}

function localizeFragment(root) {
  const t = catalogFor(currentLanguage);
  if (!root?.querySelectorAll) return;
  root.querySelectorAll('[data-i18n]').forEach((element) => {
    const key = element.getAttribute('data-i18n');
    if (t[key]) element.textContent = t[key];
  });
  root.querySelectorAll('[data-i18n-ph]').forEach((element) => {
    const key = element.getAttribute('data-i18n-ph');
    if (t[key]) element.placeholder = t[key];
  });
  root.querySelectorAll('[data-i18n-title]').forEach((element) => {
    const key = element.getAttribute('data-i18n-title');
    if (t[key]) element.title = t[key];
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((element) => {
    const key = element.getAttribute('data-i18n-aria');
    if (t[key]) element.setAttribute('aria-label', t[key]);
  });
  root.querySelectorAll('[data-i18n-alt]').forEach((element) => {
    const key = element.getAttribute('data-i18n-alt');
    if (t[key]) element.setAttribute('alt', t[key]);
  });
  root.querySelectorAll('[data-i18n-badge]').forEach((element) => {
    const key = element.getAttribute('data-i18n-badge');
    if (t[key]) element.setAttribute('data-subtool-badge', t[key]);
  });
}

// The bar and Home have their own small copy file, so they never wait for the
// map's language pack.
function localizeHubBar(root) {
  root.querySelectorAll('[data-eden-hub-copy]').forEach((element) => {
    element.textContent = edenHubText(element.dataset.edenHubCopy, currentLanguage);
  });
  root.querySelectorAll('[data-eden-hub-aria]').forEach((element) => {
    element.setAttribute('aria-label', edenHubText(element.dataset.edenHubAria, currentLanguage));
  });
}

function refreshMapViewport() {
  // The canvas may have initialized while another tool was open.
  // Wait for the browser to apply the newly visible Map panel before sizing it.
  requestAnimationFrame(() => {
    // Use the same module identity as the planner boot. A different query
    // string creates a second module instance with no canvas state to refresh.
    import('./eden-map.js?v=20261216_062445')
      .then((module) => module.refreshEdenMapViewport?.())
      .catch(() => {
        /* Eden map boot reports its own load errors. */
      });
  });
}

function activateSubTab(root, name) {
  const group = groupOf(name);
  if (group !== 'home') lastToolByGroup[group] = name;
  root.querySelectorAll('[data-eden-group]').forEach((button) => {
    const on = button.dataset.edenGroup === group;
    button.classList.toggle('active', on);
    if (on) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
  root.querySelectorAll('[data-eden-group-tools]').forEach((row) => {
    row.hidden = row.dataset.edenGroupTools !== group;
  });
  root.querySelectorAll('[data-eden-subtab]').forEach((button) => {
    const active = button.dataset.edenSubtab === name;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });
  root.querySelectorAll('[data-eden-subtab-panel]').forEach((panel) => {
    const active = panel.dataset.edenSubtabPanel === name;
    panel.classList.toggle('active', active);
    panel.hidden = !active;
  });
  if (name === 'map') refreshMapViewport();
}

async function loadLoyalty(root, panel) {
  if (loyaltyLoaded || loyaltyLoading) return;
  loyaltyLoading = true;
  try {
    const response = await fetch(LOYALTY_SRC);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    panel.innerHTML = await response.text();
    localizeFragment(panel);
    const module = await import('./loyalty-spa.js?v=20261216_062445');
    module.initLoyaltyCalculator?.();
    loyaltyLoaded = true;
  } catch (error) {
    console.warn('[eden-hub] Loyalty failed to load', error);
    panel.innerHTML = loadFailedMarkup(catalogFor(currentLanguage).tabLoyalty || 'Loyalty');
  } finally {
    loyaltyLoading = false;
  }
}

// Eden Pathing loads its module (and stylesheet) only when opened. Re-running
// init on every open lets a freshly followed share link import its plan.
async function loadPathing(panel) {
  try {
    const module = await import('./eden-pathing.js');
    await module.initEdenPathing?.(panel.querySelector('#edenPathingRoot'));
  } catch (error) {
    console.warn('[eden-hub] Eden Pathing failed to load', error);
    panel.innerHTML = loadFailedMarkup('Eden Pathing');
  }
}

// The season is a page of its own inside a frame, but it reads as part of this one.
// The frame stays one screen tall and sticks under the tool row, inside a track as long
// as the season itself; scrolling the page moves the season inside the frame. The frame
// keeps its screen size, so popups and pinned bars in the season sit where they should.
const frameJoins = new WeakMap();
function joinFrameScroll(frame) {
  const track = frame.parentElement;
  let inner;
  try {
    inner = frame.contentWindow;
    if (!track || !inner?.document?.body) return;
  } catch {
    return;
  }
  const doc = inner.document;
  const page = doc.scrollingElement || doc.documentElement;
  // Where the two last agreed, so that a move is not echoed back.
  let sentPage = null;
  let seasonAt = 0;
  let settling = 0; // the season is scrolling itself; the page follows once it stops
  let room = -1;

  const dock = () => {
    const nav = frame.closest('#edenMapRoot')?.querySelector('.eh-tools:not([hidden])');
    return nav ? Math.round(nav.getBoundingClientRect().height) + 2 : 0;
  };
  const popupOpen = () => inner.getComputedStyle(doc.body).overflowY === 'hidden';
  const start = () => track.getBoundingClientRect().top + window.scrollY - dock();

  const pageToSeason = () => {
    if (!frame.offsetParent) return;
    if (popupOpen()) {
      // Hold the page still behind an open popup, once the frame is fully in view.
      const hold = start() + inner.scrollY;
      if (window.scrollY > hold + 1 || (inner.scrollY > 0 && window.scrollY < hold - 1))
        window.scrollTo({ top: hold, behavior: 'instant' });
      return;
    }
    if (settling || Math.abs(inner.scrollY - seasonAt) >= 2) {
      seasonToPage();
      return;
    }
    if (sentPage !== null && Math.abs(window.scrollY - sentPage) < 2) return;
    sentPage = null;
    const top = Math.min(room, Math.max(0, window.scrollY - start()));
    if (Math.abs(inner.scrollY - top) < 1) return;
    seasonAt = top;
    inner.scrollTo({ top, behavior: 'instant' });
  };
  // A jump button or the ballot link moves the season itself: bring the page along after,
  // because moving the page part way would cut the jump short.
  const seasonToPage = () => {
    if (!frame.offsetParent) return;
    if (!settling && Math.abs(inner.scrollY - seasonAt) < 2) return;
    clearTimeout(settling);
    settling = setTimeout(followSeason, 'onscrollend' in inner ? 450 : 200);
  };
  const followSeason = () => {
    if (!settling) return;
    clearTimeout(settling);
    settling = 0;
    seasonAt = inner.scrollY;
    if (!frame.isConnected || !frame.offsetParent) return;
    const shown = Math.min(room, Math.max(0, window.scrollY - start()));
    if (Math.abs(inner.scrollY - shown) < 2) return;
    sentPage = Math.round(start() + inner.scrollY);
    window.scrollTo({ top: sentPage, behavior: 'instant' });
  };
  const measure = () => {
    if (!frame.isConnected || !frame.offsetParent) return;
    const next = Math.max(0, page.scrollHeight - inner.innerHeight);
    document.documentElement.style.setProperty('--season-dock', `${dock()}px`);
    if (next !== room) {
      room = next;
      track.style.setProperty('--season-room', `${room}px`);
    }
    sentPage = null;
    pageToSeason();
  };

  frameJoins.get(track)?.abort();
  const join = new AbortController();
  frameJoins.set(track, join);
  const { signal } = join;
  track.classList.add('eh-season-track');
  doc.documentElement.style.overflow = 'hidden';
  if (!popupOpen()) doc.body.style.overflow = 'visible';
  window.addEventListener('scroll', pageToSeason, { passive: true, signal });
  inner.addEventListener('scroll', seasonToPage, { passive: true, signal });
  inner.addEventListener('scrollend', followSeason, { passive: true, signal });
  const watcher = new ResizeObserver(measure);
  signal.addEventListener('abort', () => watcher.disconnect());
  watcher.observe(doc.body);
  watcher.observe(frame);
  measure();
}

function loadFramedSeason(panel, src, title) {
  if (panel.dataset.edenHubLoaded === '1') {
    // Already open: a later "vote" request just moves the loaded page to its
    // ballot rather than reloading the whole season.
    if (src.endsWith('#vote')) {
      const frame = panel.querySelector('iframe');
      try {
        if (frame?.contentWindow) frame.contentWindow.location.hash = 'vote';
      } catch {
        /* cross-origin frames are never used here */
      }
    }
    return;
  }
  const frame = document.createElement('iframe');
  frame.className = 'vts-eden-hub-frame';
  frame.title = title;
  frame.src = src;
  frame.setAttribute('loading', 'lazy');
  frame.addEventListener('load', () => joinFrameScroll(frame));
  panel.appendChild(frame);
  panel.dataset.edenHubLoaded = '1';
}

function loadPrevious(panel) {
  const choices = publicArchives;
  if (!choices.length) {
    panel.textContent = 'No published previous seasons.';
    return;
  }
  if (!panel.querySelector('[data-eden-archive-picker]')) {
    const select = document.createElement('select');
    select.dataset.edenArchivePicker = '1';
    select.setAttribute('aria-label', 'Previous seasons');
    for (const entry of choices) {
      const option = document.createElement('option');
      option.value = entry.workspaceId;
      option.textContent = entry.label;
      select.appendChild(option);
    }
    select.className = 'eh-select';
    const frameHost = document.createElement('div');
    select.addEventListener('change', () => {
      frameHost.replaceChildren();
      delete frameHost.dataset.edenHubLoaded;
      const selected = choices.find((entry) => entry.workspaceId === select.value);
      if (selected)
        loadFramedSeason(
          frameHost,
          edenWorkspacePublicUrl(selected.workspaceId, { embed: true }),
          selected.label
        );
    });
    panel.replaceChildren(select, frameHost);
    const selected = choices[choices.length - 1];
    select.value = selected.workspaceId;
    loadFramedSeason(
      frameHost,
      edenWorkspacePublicUrl(selected.workspaceId, { embed: true }),
      selected.label
    );
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const SEASON_SOON_LINKS = Object.freeze([
  { subtab: 'playbook', icon: '📘', key: 'edenSeasonSoonPlaybook', hint: 'edenSeasonSoonPlaybookHint' },
  { subtab: 'loyalty', icon: '🛡️', key: 'edenSeasonSoonLoyalty', hint: 'edenSeasonSoonLoyaltyHint' },
  {
    subtab: 'operations',
    icon: '🧪',
    key: 'edenSeasonSoonOperations',
    hint: 'edenSeasonSoonOperationsHint',
  },
  { subtab: 'previous', icon: '🏆', key: 'edenSeasonSoonPrevious', hint: 'edenSeasonSoonPreviousHint' },
]);

const SEASON_SOON_FALLBACK = Object.freeze({
  edenSeasonSoonChecking: 'Checking for the published season board…',
  edenSeasonSoonKickerActive: 'SEASON UNDERWAY',
  edenSeasonSoonKickerDraft: 'COMING SOON',
  edenSeasonSoonTitleActive: '{season} is underway',
  edenSeasonSoonTitleDraft: '{season} is coming soon',
  edenSeasonSoonTitleGeneric: 'The next Eden season is on its way',
  edenSeasonSoonBody:
    'Rankings, teams, and the season board appear here as soon as leadership publishes them. Until then, get a head start:',
  edenSeasonSoonPlaybook: 'Follow the Playbook',
  edenSeasonSoonPlaybookHint: 'Day-by-day tasks from reset to level 16 tiles',
  edenSeasonSoonLoyalty: 'Eden Loyalty',
  edenSeasonSoonLoyaltyHint: 'Check the Loyalty your next tile needs',
  edenSeasonSoonOperations: 'Operations Lab',
  edenSeasonSoonOperationsHint: 'Plan specialty points, Honor, and buildings',
  edenSeasonSoonPrevious: 'Previous seasons',
  edenSeasonSoonPreviousHint: 'Look back at earlier Eden rankings',
});

function seasonCopy(key, values = {}) {
  const template = String(catalogFor(currentLanguage)[key] || SEASON_SOON_FALLBACK[key] || key);
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    Object.hasOwn(values, name) ? String(values[name]) : match
  );
}

// Before leadership publishes a season board there is still a season being
// played. Say so, name it, and point at the tools that help right now.
function renderSeasonSoon(panel) {
  panel.replaceChildren();
  delete panel.dataset.edenHubLoaded;
  const season = upcomingSeason;
  const kicker = seasonCopy(
    season?.state === 'active' ? 'edenSeasonSoonKickerActive' : 'edenSeasonSoonKickerDraft'
  );
  const title = season
    ? seasonCopy(
        season.state === 'active' ? 'edenSeasonSoonTitleActive' : 'edenSeasonSoonTitleDraft',
        { season: season.label }
      )
    : seasonCopy('edenSeasonSoonTitleGeneric');
  const links = SEASON_SOON_LINKS.filter(
    (link) => link.subtab !== 'previous' || publicArchives.length
  )
    .map(
      (link) =>
        `<a class="vts-eden-soon-link" href="#edenHub?subtab=${link.subtab}" data-eden-soon-open="${link.subtab}"><span class="vts-eden-soon-icon" aria-hidden="true">${link.icon}</span><span><b>${escapeHtml(seasonCopy(link.key))}</b><small>${escapeHtml(seasonCopy(link.hint))}</small></span><i aria-hidden="true">→</i></a>`
    )
    .join('');
  panel.innerHTML = `<section class="vts-eden-soon" data-eden-season-soon data-state="${season?.state || 'draft'}"><div class="vts-eden-soon-head"><span class="vts-eden-soon-pulse" aria-hidden="true"></span><p class="vts-eden-soon-kicker">${escapeHtml(kicker)}</p></div><h2>${escapeHtml(title)}</h2><p class="vts-eden-soon-body">${escapeHtml(seasonCopy('edenSeasonSoonBody'))}</p><nav class="vts-eden-soon-links" aria-label="${escapeHtml(title)}">${links}</nav></section>`;
}

function loadSeason(panel, options = {}) {
  if (currentPublicSeason) {
    if (panel.querySelector('[data-eden-season-soon], [data-eden-season-checking]')) {
      panel.replaceChildren();
      delete panel.dataset.edenHubLoaded;
    }
    const src = edenWorkspacePublicUrl(currentPublicSeason.workspaceId, { embed: true });
    loadFramedSeason(panel, options.vote ? `${src}#vote` : src, currentPublicSeason.label);
    return;
  }
  if (seasonDiscoveryDone) {
    renderSeasonSoon(panel);
    return;
  }
  // The publication check has not answered yet: show that, then render
  // whichever the answer allows, unless the visitor has moved on.
  if (!panel.querySelector('[data-eden-season-checking]')) {
    panel.innerHTML = `<div class="tab-loading" data-eden-season-checking><span>${escapeHtml(seasonCopy('edenSeasonSoonChecking'))}</span></div>`;
  }
  const root = panel.closest('#edenMapRoot');
  if (!root) return;
  void revealPublishedSeason(root).then(() => {
    if (!panel.hidden) loadSeason(panel, options);
  });
}

function updateSeasonButtons(root) {
  const current = root.querySelector('[data-eden-subtab="season"]');
  const previous = root.querySelector('[data-eden-subtab="previous"]');
  if (current) {
    // Always reachable: before a board is published it opens the
    // "season underway / coming soon" card instead of doing nothing.
    current.hidden = false;
    current.textContent =
      currentPublicSeason?.label ||
      upcomingSeason?.label ||
      edenHubText('seasonBoard', currentLanguage);
  }
  if (previous) {
    previous.hidden = publicArchives.length === 0;
    previous.textContent = edenHubText('pastSeasons', currentLanguage);
  }
}

async function discoverPublishedSeasons(root) {
  try {
    const [{ initFirebase, ensureAnonymousAuth }, { importFirestoreLite }] = await Promise.all([
      import('./firebase-eden.js'),
      import('./firebase-sdk.js'),
    ]);
    const { configured, app } = initFirebase();
    if (!configured || !app) return false;
    await ensureAnonymousAuth();
    const { getFirestore, doc, getDoc } = await importFirestoreLite();
    const db = getFirestore(app);
    const [pointerSnap, registrySnap] = await Promise.all([
      getDoc(doc(db, 'vts_admin/public_season')),
      getDoc(doc(db, SEASON_REGISTRY_PATH)),
    ]);
    const registry = normalizeSeasonRegistry(registrySnap.exists() ? registrySnap.data() : {});
    // Only an absent pointer enables the shipped X2 compatibility path.
    const pointer = pointerSnap.exists()
      ? pointerSnap.data()
      : { workspaceId: 'eden-x2', label: 'Eden X2' };
    const ids = new Set(
      registry.seasons.filter((entry) => entry.state !== 'draft').map((entry) => entry.workspaceId)
    );
    if (normalizeEdenWorkspaceId(pointer.workspaceId)) ids.add(pointer.workspaceId);
    const checks = await Promise.all(
      [...ids].filter(Boolean).map(async (id) => {
        if (id === 'eden-x1') return id;
        const projection = await getDoc(
          doc(db, edenWorkspaceFirestorePath(id, 'publicProjection'))
        );
        return projection.exists() && isPublishedWorkspaceProjection(projection.data(), id)
          ? id
          : '';
      })
    );
    const catalog = resolvePublicEdenCatalog(registry, pointer, checks);
    currentPublicSeason = catalog.current;
    publicArchives = catalog.archives;
    upcomingSeason = resolveUpcomingEdenSeason(
      registry,
      pointerSnap.exists() ? pointer : null,
      currentPublicSeason
    );
    // X1 predates the registry and remains a public historical hub.
    if (
      pointer.workspaceId !== 'eden-x1' &&
      !publicArchives.some((entry) => entry.workspaceId === 'eden-x1')
    )
      publicArchives.unshift({ workspaceId: 'eden-x1', label: 'Eden X1' });
    updateSeasonButtons(root);
    const previousPanel = root.querySelector('[data-eden-subtab-panel="previous"]');
    if (previousPanel?.querySelector('iframe')) {
      previousPanel.replaceChildren();
      delete previousPanel.dataset.edenHubLoaded;
      loadPrevious(previousPanel);
    }
    return Boolean(currentPublicSeason);
  } catch (error) {
    console.warn('[eden-hub] Published seasons unavailable', error);
    return false;
  } finally {
    seasonDiscoveryDone = true;
  }
}

async function revealPublishedSeason(root) {
  if (!seasonDiscoveryPromise) seasonDiscoveryPromise = discoverPublishedSeasons(root);
  return seasonDiscoveryPromise;
}

async function loadBounty(panel) {
  if (bountyLoaded || bountyLoading) return;
  bountyLoading = true;
  try {
    const response = await fetch(BOUNTY_SRC);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    panel.innerHTML = await response.text();
    const module = await import('./bounty-guide.js?v=20261216_062445');
    const mount = panel.querySelector('#bountyGuideRoot');
    if (mount) module.renderBountyGuide(mount);
    bountyLoaded = true;
  } catch (error) {
    console.warn('[eden-hub] Royal Bounty Eden X2 guide failed to load', error);
    panel.innerHTML = loadFailedMarkup(
      catalogFor(currentLanguage).tabEdenBounty || 'Royal Bounty Eden X2'
    );
  } finally {
    bountyLoading = false;
  }
}

async function loadPlaybook(panel) {
  if (playbookLoaded) return;
  try {
    const response = await fetch(PLAYBOOK_SRC);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    panel.innerHTML = await response.text();
    localizeFragment(panel);
    const module = await import('./eden-playbook.js');
    module.initEdenPlaybook?.(panel);
    playbookLoaded = true;
  } catch (error) {
    console.warn('[eden-hub] Eden playbook failed to load', error);
    panel.innerHTML = loadFailedMarkup(
      catalogFor(currentLanguage).tabEdenPlaybook || 'Eden Playbook'
    );
  }
}

async function loadOperations(panel) {
  if (operationsLoaded || operationsLoading) return;
  operationsLoading = true;
  try {
    const module = await import('./eden-operations.js');
    module.initEdenOperations?.(panel.querySelector('#edenOperationsRoot'));
    operationsLoaded = true;
  } catch (error) {
    console.warn('[eden-hub] Eden Operations failed to load', error);
    panel.innerHTML = loadFailedMarkup('Eden Operations');
  } finally {
    operationsLoading = false;
  }
}

function readSubtabIntent() {
  try {
    // The canonical hash is the freshest signal. A subtab button clicked
    // before the lazy controller arrived stashes its intent on the body
    // dataset and that value can go stale (e.g. the playbook's loyalty tool
    // link then navigates to #edenHub?subtab=loyalty). Always prefer an
    // explicit subtab in the hash and clear the stale stash when we win.
    const params = new URLSearchParams(window.location.hash.split('?')[1] || '');
    const linked = params.get('subtab');
    if (linked === 'season' && params.get('vote') === '1') {
      if (document.body) delete document.body.dataset.edenHubSubtab;
      return 'vote';
    }
    if (EDEN_HUB_SUBTABS.includes(linked)) {
      if (document.body) delete document.body.dataset.edenHubSubtab;
      return linked;
    }
    const intent = document.body?.dataset?.edenHubSubtab;
    if (intent) {
      delete document.body.dataset.edenHubSubtab;
      return EDEN_HUB_SUBTABS.includes(intent) || intent === 'vote' ? intent : null;
    }
  } catch {
    /* dataset unavailable */
  }
  return null;
}

// Clicking a sub-tab writes the hash so the URL matches what is on screen, but
// that must not become the hub's default: without this marker, one click on
// Royal Bounty made every later visit land there and skip the season entirely.
// history.state travels with the session but never with a shared link, so a
// pasted URL still opens the sub-tab it names.
const SUBTAB_CLICK_STATE_KEY = 'edenHubSubtabClicked';

function subTabClickedThisSession() {
  try {
    const clicked = window.history.state?.[SUBTAB_CLICK_STATE_KEY];
    return EDEN_HUB_SUBTABS.includes(clicked) ? clicked : null;
  } catch {
    return null;
  }
}

function rememberSubTabClick(name) {
  const hash = name === 'home' ? '#edenHub' : `#edenHub?subtab=${name}`;
  try {
    window.history.replaceState(
      { ...(window.history.state || {}), [SUBTAB_CLICK_STATE_KEY]: name },
      '',
      hash
    );
  } catch {
    window.history.replaceState(window.history.state, '', hash);
  }
}

function clearUnknownSubtabHash() {
  try {
    normalizeUnknownEdenHubSubtab(window.location.hash, EDEN_HUB_SUBTABS, window.history);
  } catch {
    /* history unavailable */
  }
}

export function bootEdenHub() {
  if (booted) return;
  const root = document.getElementById('edenMapRoot');
  if (!root) return;
  booted = true;
  // From here on the hub's own click handler owns subtab activation. The
  // shell-side pre-boot click catcher checks this marker so it never stashes
  // a stale intent after the hub has already consumed the boot intent.
  root.dataset.edenHubBooted = '1';
  const homePanel = root.querySelector('[data-eden-subtab-panel="home"]');
  // Home shows the season and the Playbook ticks, so it is drawn again each
  // time it opens and when the season check answers.
  function refreshHome() {
    if (!homePanel || homePanel.hidden) return;
    renderEdenHome(homePanel, {
      language: currentLanguage,
      siteText: seasonCopy,
      current: currentPublicSeason,
      upcoming: upcomingSeason,
      checked: seasonDiscoveryDone,
    });
  }

  // Phone: scrolling up brings the group row back above the tool row.
  let lastY = window.scrollY;
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 6) return;
      root.querySelector('.eh-nav')?.classList.toggle('is-up', y < lastY);
      lastY = y;
    },
    { passive: true }
  );
  localizeHubBar(root);
  window.addEventListener('vts:language-change', () => {
    localizeHubBar(root);
    updateSeasonButtons(root);
    refreshHome();
    const seasonPanel = root.querySelector('[data-eden-subtab-panel="season"]');
    if (seasonPanel?.querySelector('[data-eden-season-soon]')) renderSeasonSoon(seasonPanel);
  });

  function loadPanelFor(name, panel, options = {}) {
    if (name === 'home') refreshHome();
    if (name === 'loyalty') loadLoyalty(root, panel);
    if (name === 'pathing') loadPathing(panel);
    if (name === 'operations') loadOperations(panel);
    if (name === 'bounty') loadBounty(panel);
    if (name === 'playbook') loadPlaybook(panel);
    if (name === 'previous') loadPrevious(panel);
    if (name === 'season') loadSeason(panel, options);
    if (name === 'pdfs') mountHubPdfPanel('eden', panel);
  }

  function openIntent(requested, options = {}) {
    // "vote" is the season opened straight at its ballot.
    const vote = requested === 'vote';
    const name = vote ? 'season' : requested;
    if (!EDEN_HUB_SUBTABS.includes(name)) return false;
    activateSubTab(root, name);
    const panel = root.querySelector(`[data-eden-subtab-panel="${name}"]`);
    if (panel) loadPanelFor(name, panel, { vote });
    // A tool opened from deep in another page starts at its own top, with the
    // bar above it.
    if (panel && options.scroll) {
      const start = root.getBoundingClientRect().top + window.scrollY;
      if (window.scrollY > start) window.scrollTo({ top: Math.max(0, start), behavior: 'auto' });
    }
    return true;
  }

  // Without a named tool the hub opens on HUB_LANDING. Home is drawn at once and
  // again when the publication check answers. With 'season' the board replaces it
  // after a bounded wait, unless someone picked a tool themselves first.
  const requested = readSubtabIntent();
  clearUnknownSubtabHash();
  // A sub-tab this session clicked is not a request for it: the click only
  // owned the URL. The hub's default stays its landing page, so a visit that
  // follows a click still lands there — while a shared link, which carries no
  // history state, still opens exactly the sub-tab it names.
  const clicked = subTabClickedThisSession();
  const { intent, useCurrentSeasonDefault } = resolveEdenHubInitialRoute(
    requested,
    clicked,
    window.history
  );
  if (intent === 'season' || intent === 'vote') {
    // The season panel waits for the publication check itself, then shows the
    // board or the "underway" card.
    openIntent(intent, { scroll: true });
  } else if (intent) {
    openIntent(intent);
    void revealPublishedSeason(root);
  }
  if (useCurrentSeasonDefault) {
    openIntent('home');
    void revealPublishedSeason(root).then(refreshHome);
    if (HUB_LANDING === 'season') {
      void Promise.race([
        revealPublishedSeason(root),
        new Promise((resolve) => setTimeout(() => resolve(false), SEASON_LANDING_TIMEOUT_MS)),
      ]).then((available) => {
        if (available && !userPickedSubtab) openIntent('season');
      });
    }
  }

  root.addEventListener('click', (event) => {
    // Home's rows and the links on the "season underway" card switch tools in place.
    const link = event.target.closest('[data-eden-open], [data-eden-soon-open]');
    const group = event.target.closest('[data-eden-group]')?.dataset.edenGroup;
    let name = event.target.closest('[data-eden-subtab]')?.dataset.edenSubtab;
    if (link) name = link.dataset.edenOpen || link.dataset.edenSoonOpen;
    else if (group === 'home') name = 'home';
    else if (group) name = lastToolByGroup[group] || EDEN_HUB_GROUPS[group][0];
    if (!name) return;
    event.preventDefault();
    userPickedSubtab = true;
    rememberSubTabClick(name);
    openIntent(name, { scroll: true });
  });

  // Deep links (#loyalty / #edenX1) reach the hub through the shell, which
  // stashes the sub-tab intent on document.body. The shell replaces the hash
  // without firing a second hashchange, so read the intent on the next tick.
  window.addEventListener('hashchange', () => {
    setTimeout(() => {
      const intent = readSubtabIntent();
      if (intent) {
        userPickedSubtab = true;
        openIntent(intent, { scroll: true });
        return;
      }
      clearUnknownSubtabHash();
      const hash = window.location.hash.replace(/^#/, '').split('?')[0].toLowerCase();
      // Both the canonical #edenHub and the original #edenMap open the landing page.
      if (hash === 'edenmap' || hash === 'edenhub') openIntent(HUB_LANDING, { scroll: true });
    }, 0);
  });

  // Language changes re-apply the main catalog to every loaded panel; the
  // playbook re-renders its JS-built content through its own listener.
  window.addEventListener('vts:language-change', () => {
    localizeFragment(root);
  });

  // Explicit sub-tab navigation from other tools (e.g. the command palette).
  window.addEventListener('vts:eden-hub-subtab', (event) => {
    const detail = event?.detail;
    openIntent(detail === 'map' ? '' : detail);
  });
}
