// js/eden-hub.js
// VTS Eden Hub sub-tab controller for the integrated Eden Map tab.
//
// The hub hosts its map, planning, guide, and season sub-tabs inside #edenMapRoot:
//   - bounty:   the Royal Bounty Eden X2 guide
//   - map:      the existing Eden map planner
//   - loyalty:  the Eden Loyalty calculator, fetched from tabs/loyalty.html
//   - operations: specialty, Honor, building, tiling, and siege planners
//   - playbook: the day-by-day Eden Playbook (first in the bar; the landing
//               page while no season board is published)
//   - season:   the current Eden season board once an admin publishes its
//               projection; until then a "season underway / coming soon" card
//   - previous: previous-season rankings (eden-x1.html) in a lazy iframe
//   - pdfs:     the PDF document builder for the Eden tables (loaded on open)
//
// Legacy deep links (#loyalty, #edenX1) are routed here by shell-v14.js,
// which stashes the intended sub-tab in document.body.dataset.edenHubSubtab.

import '../css/eden-season-soon.css';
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

const LOYALTY_SRC = 'tabs/loyalty.html?v=20261212_093351';
const BOUNTY_SRC = 'tabs/bounty-guide.html?v=20261212_093351';
const PLAYBOOK_SRC = 'tabs/eden-playbook.html?v=20261212_093351';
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
const EDEN_HUB_SUBTABS = [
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

function refreshMapViewport() {
  // The canvas may have initialized behind the default Royal Bounty panel.
  // Wait for the browser to apply the newly visible Map panel before sizing it.
  requestAnimationFrame(() => {
    // Use the same module identity as the planner boot. A different query
    // string creates a second module instance with no canvas state to refresh.
    import('./eden-map.js?v=20261212_093351')
      .then((module) => module.refreshEdenMapViewport?.())
      .catch(() => {
        /* Eden map boot reports its own load errors. */
      });
  });
}

function revealSubtabButton(button) {
  const bar = button.closest('.vts-eden-subtab-bar');
  if (!bar || bar.scrollWidth <= bar.clientWidth) return;
  const left = button.offsetLeft - (bar.clientWidth - button.offsetWidth) / 2;
  bar.scrollTo({ left: Math.max(0, left), behavior: 'auto' });
}

// A season opens as a full-screen pane. When someone asks for it (a click or
// a shared link), bring the pane to the top of the screen so the season fills
// it instead of starting below the hub header.
function bringPanelIntoView(panel) {
  if (!panel?.scrollIntoView) return;
  requestAnimationFrame(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
    const top = panel.getBoundingClientRect().top + window.scrollY - 8;
    window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
  });
}

function activateSubTab(root, name) {
  root.querySelectorAll('[data-eden-subtab]').forEach((button) => {
    const active = button.dataset.edenSubtab === name;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
    // On a phone the bar scrolls sideways; keep the open tab in view instead
    // of leaving it off-screen to the right.
    if (active) revealSubtabButton(button);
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
    const module = await import('./loyalty-spa.js?v=20261212_093351');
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
  const t = catalogFor(currentLanguage);
  const current = root.querySelector('[data-eden-subtab="season"]');
  const previous = root.querySelector('[data-eden-subtab="previous"]');
  const seasonPrefix = String(
    t.edenHubCurrentSeason || t.subTabSeason || 'Current Season'
  ).split(' · ')[0];
  const previousPrefix = String(t.subTabPrevious || 'Previous Seasons').split(' · ')[0];
  if (current) {
    // Always reachable: before a board is published it opens the
    // "season underway / coming soon" card instead of doing nothing.
    current.hidden = false;
    const label = currentPublicSeason?.label || upcomingSeason?.label || '';
    current.textContent = label ? `${seasonPrefix} · ${label}` : seasonPrefix;
    current.removeAttribute('data-eden-i18n');
    if (currentPublicSeason) {
      current.removeAttribute('data-subtool-badge');
      current.removeAttribute('data-i18n-badge');
    } else {
      current.setAttribute('data-subtool-badge', t.badgeSoon || 'SOON');
      current.setAttribute('data-i18n-badge', 'badgeSoon');
    }
  }
  if (previous) {
    previous.hidden = publicArchives.length === 0;
    previous.textContent =
      publicArchives.length === 1
        ? `${previousPrefix} · ${publicArchives[0].label}`
        : previousPrefix;
    previous.removeAttribute('data-eden-i18n');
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
    const module = await import('./bounty-guide.js?v=20261212_093351');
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
    if (!document.getElementById('edenOperationsStyles')) {
      const stylesheet = document.createElement('link');
      stylesheet.id = 'edenOperationsStyles';
      stylesheet.rel = 'stylesheet';
      stylesheet.href = 'css/eden-operations.css';
      document.head.appendChild(stylesheet);
    }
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
  const hash = `#edenHub?subtab=${name}`;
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
  window.addEventListener('vts:language-change', () => {
    updateSeasonButtons(root);
    const seasonPanel = root.querySelector('[data-eden-subtab-panel="season"]');
    if (seasonPanel?.querySelector('[data-eden-season-soon]')) renderSeasonSoon(seasonPanel);
  });

  function loadPanelFor(name, panel, options = {}) {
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
    if (panel && options.scroll && (name === 'season' || name === 'previous')) {
      bringPanelIntoView(panel);
    }
    return true;
  }

  // The season being played is the Eden Hub landing page once its board is
  // published; until then the hub opens on the Playbook, the first sub-tab.
  // An explicit sub-tab intent still wins outright.
  //
  // With no intent we open the Playbook immediately and upgrade to the season
  // once the publication check confirms a board. The wait is bounded, and the
  // upgrade is abandoned the moment anyone picks a sub-tab themselves, so the
  // hub never yanks a panel away from someone who already clicked.
  const requested = readSubtabIntent();
  clearUnknownSubtabHash();
  // A sub-tab this session clicked is not a request for it: the click only
  // owned the URL. The hub's default stays the current season, so a visit that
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
    openIntent('playbook');
    void Promise.race([
      revealPublishedSeason(root),
      new Promise((resolve) => setTimeout(() => resolve(false), SEASON_LANDING_TIMEOUT_MS)),
    ]).then((available) => {
      if (!available || userPickedSubtab) return;
      openIntent('season');
    });
  }

  root.addEventListener('click', (event) => {
    // Links on the "season underway" card switch sub-tabs in place.
    const soonLink = event.target.closest('[data-eden-soon-open]');
    if (soonLink) {
      event.preventDefault();
      userPickedSubtab = true;
      rememberSubTabClick(soonLink.dataset.edenSoonOpen);
      openIntent(soonLink.dataset.edenSoonOpen, { scroll: true });
      return;
    }
    const button = event.target.closest('[data-eden-subtab]');
    if (!button) return;
    userPickedSubtab = true;
    const name = button.dataset.edenSubtab;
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
      // Both the canonical #edenHub and the original #edenMap land on the map.
      if (hash === 'edenmap' || hash === 'edenhub') activateSubTab(root, 'map');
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
