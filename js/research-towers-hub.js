// js/research-towers-hub.js
// Controller of the Research & Towers Hub tab.
//
// Five places (Towers, Research, Artifacts, Castle, Tools) are static markup in
// index.html; each holds one to three tools, and the rows of tools are added here
// at boot. A place opens on the tool last used in it.
//   - towers:    the Specialization Towers path planner (default landing)
//   - presets, path, castle, stamina: the planners of js/planners-entry.js
//   - research:  the tech research tracker
//   - royal:     the Royal Institute (js/royal-institute.js)
//   - artifact:  the Artifact tracker
//   - buildings: the upgrade costs (js/building-upgrades.js)
//   - pdfs:      the PDF document builder
// Towers, research and artifact have their panels in index.html and boot through
// app.js; every other tool gets an empty panel here and loads on first open.
//
// The sections keep their original ids (#specializationSection, #researchSection)
// so every existing deep link, footer link and command-palette entry still
// resolves; app.js maps the old tab names onto this hub and hands the intended
// tool over through document.body.dataset.researchTowersSubtab.

import '../css/research-hub-v18.css';
import {
  createHubTabPanel,
  hubTabLabel,
  mountHubPdfPanel,
  takeEarlySubtabTap,
} from './hub-pdf-tab.js';

export const RESEARCH_TOWERS_SUBTABS = Object.freeze([
  'towers',
  'presets',
  'research',
  'royal',
  'path',
  'artifact',
  'buildings',
  'castle',
  'stamina',
  'pdfs',
]);

// Five places that always fit one row; each holds one to three tools.
export const RESEARCH_TOWERS_GROUPS = Object.freeze({
  towers: ['towers', 'presets'],
  research: ['research', 'royal', 'path'],
  artifacts: ['artifact'],
  castle: ['buildings', 'castle'],
  tools: ['stamina', 'pdfs'],
});
const GROUP_LABELS = Object.freeze({
  towers: ['hubTowersGroup', 'Towers'],
  research: ['hubResearchGroup', 'Research'],
  artifacts: ['tabArtifact', 'Artifacts'],
  castle: ['plannersTabCastle', 'Castle'],
  tools: ['hubToolsGroup', 'Tools'],
});
const TOOL_LABELS = Object.freeze({
  towers: ['hubPlannerTab', 'Planner'],
  presets: ['plannersTabPresets', 'Presets'],
  research: ['hubTechTreesTab', 'Tech trees'],
  royal: ['hubRoyalTab', 'Royal Institute'],
  path: ['hubPathPlannerTab', 'Path planner'],
  artifact: ['tabArtifact', 'Artifacts'],
  buildings: ['hubUpgradeCostsTab', 'Upgrade costs'],
  castle: ['hubCastlePlannerTab', 'Castle planner'],
  stamina: ['plannersTabStamina', 'Stamina'],
  pdfs: ['hubPdfsTab', 'PDFs'],
});
// The planners that used to sit under the tech trees, and the renderer each page uses.
const PLANNER_OF = Object.freeze({
  presets: 'presets',
  path: 'research',
  castle: 'castle',
  stamina: 'stamina',
});
// Older links named a planner inside the Research page: ?subtab=research&planner=castle.
const LINKED_PLANNER = Object.freeze({
  research: 'path',
  presets: 'presets',
  castle: 'castle',
  stamina: 'stamina',
});
export const RESEARCH_TOWERS_DEFAULT_SUBTAB = 'towers';

// Which tool an old tab name or hash lands on.
export const RESEARCH_TOWERS_TAB_ALIASES = Object.freeze({
  specialization: 'towers',
  towers: 'towers',
  research: 'research',
  royal: 'royal',
  royalinstitute: 'royal',
  'royal-institute': 'royal',
  artifact: 'artifact',
  artifacts: 'artifact',
  buildings: 'buildings',
  pdfs: 'pdfs',
});

// Panels index.html does not carry, with the ids other files and tests know.
const PANEL_IDS = Object.freeze({
  royal: 'researchTowersRoyalSection',
  buildings: 'researchTowersBuildingsSection',
  pdfs: 'researchTowersPdfsSection',
});

let buildingsMounted = false;
let royalMounted = false;

let booted = false;
let activeSubtab = RESEARCH_TOWERS_DEFAULT_SUBTAB;

export function normalizeResearchTowersSubtab(name) {
  const key = String(name || '').toLowerCase();
  const direct = RESEARCH_TOWERS_SUBTABS.find((subtab) => subtab.toLowerCase() === key);
  return direct || RESEARCH_TOWERS_TAB_ALIASES[key] || '';
}

export function getActiveResearchTowersSubtab() {
  return activeSubtab;
}

function updateSubtabHash(subtab) {
  try {
    // Keep non-subtab parameters (e.g. the Artifact node deep link) when the
    // subtab state is rewritten.
    const current = new URLSearchParams(location.hash.split('?')[1] || '');
    const next = new URLSearchParams();
    next.set('subtab', subtab);
    current.forEach((value, key) => {
      if (key !== 'subtab' && key !== 'planner') next.set(key, value);
    });
    window.history.replaceState(window.history.state, '', `#researchTowers?${next}`);
  } catch {
    // Hash persistence is helpful but not required for tab interaction.
  }
}

function panelFor(root, name) {
  return root.querySelector(`[data-hub-subtab-panel="${name}"]`);
}

// Labels stay in step with the language picker through data-i18n.
function toolRow(id, tools) {
  const row = document.createElement('div');
  row.className = 'eh-tools';
  row.setAttribute('role', 'tablist');
  row.setAttribute('aria-label', hubTabLabel(...GROUP_LABELS[id]));
  row.dataset.rhTools = id;
  row.hidden = true;
  for (const tool of tools) {
    const [key, fallback] = TOOL_LABELS[tool];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'eh-tool';
    button.id = `rhTab-${tool}`;
    button.setAttribute('role', 'tab');
    button.dataset.hubSubtab = tool;
    button.dataset.i18n = key;
    button.textContent = hubTabLabel(key, fallback);
    row.append(button);
  }
  return row;
}

function addTools(root) {
  const nav = root.querySelector('.eh-nav');
  if (!nav) return;
  nav.setAttribute('aria-label', hubTabLabel('tabResearchTowers', 'Research & Towers Hub'));
  for (const [id, tools] of Object.entries(RESEARCH_TOWERS_GROUPS)) nav.append(toolRow(id, tools));
  for (const name of RESEARCH_TOWERS_SUBTABS) {
    let panel = panelFor(root, name);
    if (!panel) {
      panel = createHubTabPanel({
        id: PANEL_IDS[name] || `rhPanel-${name}`,
        attribute: 'hubSubtabPanel',
        name,
        className: 'vts-hub-subtab-panel',
        labelledBy: `rhTab-${name}`,
      });
      root.append(panel);
    }
    root.querySelector(`#rhTab-${name}`).setAttribute('aria-controls', panel.id);
  }
  // On a phone the places come back when the page is scrolled up.
  let lastY = window.scrollY;
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 6) return;
      nav.classList.toggle('is-up', y < lastY);
      lastY = y;
    },
    { passive: true }
  );
}

const lastTool = {};
function groupOf(name) {
  return Object.keys(RESEARCH_TOWERS_GROUPS).find((id) =>
    RESEARCH_TOWERS_GROUPS[id].includes(name)
  );
}

function mountPlanner(panel, name) {
  if (!panel || panel.dataset.plannerMounted) return;
  panel.dataset.plannerMounted = '1';
  import('./planners-entry.js')
    .then((module) => module.mountPlannerPage(panel, PLANNER_OF[name]))
    .catch((error) => {
      delete panel.dataset.plannerMounted;
      console.warn('[research-towers-hub] planner failed to load', error);
    });
}

function mountRoyal(panel) {
  if (!panel || royalMounted) return;
  royalMounted = true;
  import('./royal-institute.js')
    .then((module) => module.mountRoyalInstitute(panel))
    .catch((error) => {
      royalMounted = false;
      console.warn('[research-towers-hub] Royal Institute failed to load', error);
    });
}

function mountBuildings(panel) {
  if (!panel || buildingsMounted) return;
  buildingsMounted = true;
  const host = document.createElement('div');
  host.className = 'building-upgrades-host';
  panel.replaceChildren(host);
  import('./building-upgrades.js')
    .then((module) => module.initBuildingUpgrades(host))
    .catch((error) => {
      buildingsMounted = false;
      console.warn('[research-towers-hub] Buildings planner failed to load', error);
    });
}

function applySubtab(root, name) {
  root.querySelectorAll('[data-hub-subtab]').forEach((button) => {
    const active = button.dataset.hubSubtab === name;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
    // Only the selected tab stays in the tab sequence; the arrow keys move
    // between them, which is the expected pattern for a tablist.
    button.tabIndex = active ? 0 : -1;
  });
  root.querySelectorAll('[data-hub-subtab-panel]').forEach((panel) => {
    const active = panel.dataset.hubSubtabPanel === name;
    panel.classList.toggle('active', active);
    panel.hidden = !active;
  });
  const group = groupOf(name);
  lastTool[group] = name;
  root.querySelectorAll('[data-rh-group]').forEach((button) => {
    const active = button.dataset.rhGroup === group;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
  root.querySelectorAll('[data-rh-tools]').forEach((row) => {
    row.hidden = row.dataset.rhTools !== group || row.children.length < 2;
  });
  activeSubtab = name;
}

/**
 * Show a sub-tab and let the rest of the app know, so the owning tool can boot
 * itself lazily the first time its panel is revealed.
 */
export function openResearchTowersSubtab(name, { notify = true } = {}) {
  const subtab = normalizeResearchTowersSubtab(name) || RESEARCH_TOWERS_DEFAULT_SUBTAB;
  const root = document.getElementById('researchTowersSection');
  if (!root) return '';
  applySubtab(root, subtab);
  if (subtab === 'royal') mountRoyal(panelFor(root, subtab));
  if (subtab === 'buildings') mountBuildings(panelFor(root, subtab));
  if (PLANNER_OF[subtab]) mountPlanner(panelFor(root, subtab), subtab);
  if (subtab === 'pdfs') mountHubPdfPanel('research', panelFor(root, subtab));
  if (notify) {
    try {
      window.dispatchEvent(new CustomEvent('vts:research-towers-subtab', { detail: { subtab } }));
    } catch {
      /* CustomEvent unavailable */
    }
  }
  return subtab;
}

/** The sub-tab a deep link asked for, consumed once. */
export function readResearchTowersIntent() {
  try {
    const intent = document.body?.dataset?.researchTowersSubtab;
    if (intent) {
      delete document.body.dataset.researchTowersSubtab;
      return normalizeResearchTowersSubtab(intent);
    }
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    // Older links named a planner inside the Research page.
    if (LINKED_PLANNER[params.get('planner')]) return LINKED_PLANNER[params.get('planner')];
    return normalizeResearchTowersSubtab(params.get('subtab'));
  } catch {
    return '';
  }
}

export function bootResearchTowersHub() {
  if (booted) return;
  const root = document.getElementById('researchTowersSection');
  if (!root) return;
  booted = true;
  addTools(root);

  root.addEventListener('click', (event) => {
    const groupButton = event.target.closest('[data-rh-group]');
    if (groupButton) {
      const id = groupButton.dataset.rhGroup;
      updateSubtabHash(openResearchTowersSubtab(lastTool[id] || RESEARCH_TOWERS_GROUPS[id][0]));
      return;
    }
    const button = event.target.closest('[data-hub-subtab]');
    if (!button) return;
    const subtab = openResearchTowersSubtab(button.dataset.hubSubtab);
    updateSubtabHash(subtab);
  });

  // Arrow keys move along the open row, per the tablist pattern.
  root.addEventListener('keydown', (event) => {
    const button = event.target.closest('[data-hub-subtab]');
    if (!button) return;
    const back = event.key === 'ArrowLeft' || event.key === 'ArrowUp';
    const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown';
    if (!back && !forward) return;
    event.preventDefault();
    const row = RESEARCH_TOWERS_GROUPS[groupOf(button.dataset.hubSubtab)];
    const next =
      (row.indexOf(button.dataset.hubSubtab) + (forward ? 1 : -1) + row.length) % row.length;
    const target = row[next];
    openResearchTowersSubtab(target);
    updateSubtabHash(target);
    root.querySelector(`[data-hub-subtab="${target}"]`)?.focus({ preventScroll: true });
  });

  // A link to another sub-tab while the hub is already open (the More sheet's
  // Buildings entry, for one) changes only the query, so follow it here.
  window.addEventListener('hashchange', () => {
    const [base, query] = window.location.hash.replace(/^#/, '').split('?');
    if (String(base).toLowerCase() !== 'researchtowers') return;
    const params = new URLSearchParams(query || '');
    const wanted =
      LINKED_PLANNER[params.get('planner')] || normalizeResearchTowersSubtab(params.get('subtab'));
    if (wanted && wanted !== activeSubtab) openResearchTowersSubtab(wanted);
  });

  // A tap made while the hub was loading is newer than the page's own route, and
  // owns the URL just like a later click does.
  const intent = readResearchTowersIntent();
  const tapped = normalizeResearchTowersSubtab(takeEarlySubtabTap(root));
  if (tapped) updateSubtabHash(tapped);
  openResearchTowersSubtab(tapped || intent || RESEARCH_TOWERS_DEFAULT_SUBTAB);
}
