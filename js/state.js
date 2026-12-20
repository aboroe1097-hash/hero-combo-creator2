// js/state.js - Shared state hub. No imports from app.js/builder.js/generator.js.
import { translations } from './translations.js';
import { allHeroesData, HERO_PORTRAIT_FALLBACK } from './heroes-data.js';
import { skinHeroesData } from './skin-heroes-data.js';
import { baseRankedCombos } from './combos-db.js';
import { seasonColors, TechseasonColors } from './constants.js';
import { comboToolsText } from './i18n/combo-tools/index.js';

// --- APP CONFIG ---
export const APP_VERSION = '17.0.10';
export const ENABLE_RESEARCH_FEATURE = true;

const runtimeState = globalThis.__vtsHeroComboRuntimeState || {};
globalThis.__vtsHeroComboRuntimeState = runtimeState;

// --- STATE ---
function detectInitialLanguage() {
  try {
    const stored = localStorage.getItem('vts_hero_lang');
    if (stored) return stored;
    const supported = ['en', 'es', 'pt', 'de', 'fr', 'hr', 'tr', 'ru', 'id', 'zh', 'ar', 'kr', 'it'];
    const primary = String(globalThis.navigator?.language || '')
      .toLowerCase()
      .split('-')[0];
    const mapped = primary === 'ko' ? 'kr' : primary;
    return supported.includes(mapped) ? mapped : 'en';
  } catch {
    return 'en';
  }
}

export let currentLanguage = detectInitialLanguage();
// Hero info panels start hidden: the toggle reveals them per visitor.
export let heroInfoEnabled = false;
// Canonical research season order. Declared here rather than beside the other
// season lists further down because the default selection below is derived from
// it — see RESEARCH_DEFAULT_SEASON_COUNT.
const TECH_SEASON_ORDER = ['S0', 'S1', 'S2', 'S3', 'S4', 'X1', 'X2', 'X8', 'X12'];

// Research opens on the seasons people are actually still teching: the newest
// three. Everything earlier is one click away and the choice is remembered, so
// a returning visitor keeps whatever they picked.
//
// Derived from TECH_SEASON_ORDER rather than written out. The literal list used
// to be ['S4','X1','X2'], which was the newest three when it was written and
// silently stopped being true as X8 and then X12 shipped — both landed hidden
// behind a filter nobody had a reason to touch, so X12 research looked missing.
// Taking the tail means adding a season to the order list is now the only step.
const RESEARCH_DEFAULT_SEASON_COUNT = 3;
export let activeTechSeasons = new Set(
  TECH_SEASON_ORDER.slice(-RESEARCH_DEFAULT_SEASON_COUNT)
);
export let techSearchQuery = '';

export const DEFAULT_HERO_FILTER_SEASONS = ['S0', 'S1', 'X8'];
// The generator opens with every season a player can field, X8 included: the
// combo database now carries the planned X8 catch-up lanes and players look for
// them by default. The season strip still toggles any season off.
export const DEFAULT_GENERATOR_FILTER_SEASONS = ['S0', 'S1', 'S2', 'S3', 'S4', 'X1', 'X2', 'X8'];

export let selectedSeasons = [...DEFAULT_HERO_FILTER_SEASONS];
export let selectedStates = ['Free', 'Paid'];
export let selectedTypes = ['Archers', 'Footmen', 'Cavalry', 'All'];

export let currentCombo = [null, null, null];
export function setCurrentCombo(v) {
  currentCombo = v;
}

export let generatorSelectedSeasons = [...DEFAULT_GENERATOR_FILTER_SEASONS];
export let generatorSelectedStates = ['Free', 'Paid'];
export let generatorSelectedTypes = ['Archers', 'Footmen', 'Cavalry', 'All'];
export const generatorSelectedHeroes = runtimeState.generatorSelectedHeroes || new Set();
runtimeState.generatorSelectedHeroes = generatorSelectedHeroes;
export let generatorSkinsOnly = true;
export let manualSkinsOnly = false;

export let userId = 'anonymous';
export function getUserId() {
  return userId;
}
export function setUserId(uid) {
  userId = uid;
}
export let db = null;
export function setDb(d) {
  db = d;
}

export function setCurrentLanguage(lang) {
  currentLanguage = lang;
}
export function setHeroInfoEnabled(v) {
  heroInfoEnabled = v;
}
export function setSelectedSeasons(v) {
  selectedSeasons = v;
}
export function setSelectedStates(v) {
  selectedStates = v;
}
export function setSelectedTypes(v) {
  selectedTypes = v;
}
export function setGeneratorSelectedSeasons(v) {
  generatorSelectedSeasons = v;
}
export function setGeneratorSelectedStates(v) {
  generatorSelectedStates = v;
}
export function setGeneratorSelectedTypes(v) {
  generatorSelectedTypes = v;
}
export function setGeneratorSkinsOnly(v) {
  generatorSkinsOnly = v;
}
export function setManualSkinsOnly(v) {
  manualSkinsOnly = v;
}
export function setActiveTechSeasons(v) {
  activeTechSeasons = v;
}
export function setTechSearchQuery(v) {
  techSearchQuery = v;
}
export function getGeneratorHeroPool(skinsOnly = generatorSkinsOnly) {
  return skinsOnly ? skinHeroesData : allHeroesData;
}
export function getManualHeroPool(skinsOnly = manualSkinsOnly) {
  return skinsOnly ? skinHeroesData : allHeroesData;
}
export const savedCombosCache = [];
export const lastGeneratedCombos = [];
export const undoHistoryStack = [];

export function pushUndoAction(action) {
  if (!action || typeof action.undo !== 'function') return;
  undoHistoryStack.push({
    id: action.id || `undo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    label: action.label || comboToolsText('state.change', {}, currentLanguage),
    message: action.message || '',
    undo: action.undo,
    createdAt: Date.now(),
  });
  if (undoHistoryStack.length > 12) undoHistoryStack.shift();
  window.dispatchEvent(
    new CustomEvent('vts:undo-available', {
      detail: undoHistoryStack[undoHistoryStack.length - 1],
    })
  );
}

export async function undoLastAction() {
  const action = undoHistoryStack.pop();
  if (!action) return false;
  await action.undo();
  return action;
}

export function getSourceCreditText() {
  const lang = currentLanguage || 'en';
  const t = translations[lang] || translations.en;
  return (
    t.sourceCreditText ||
    translations.en.sourceCreditText ||
    'Data meticulously sourced from the VTS 1097 Community and its contributors.'
  );
}

// --- COLORS (defined in constants.js, re-exported for convenience) ---
export { seasonColors, TechseasonColors };
export { TECH_SEASON_ORDER };

export const HERO_ATLAS_ALL_SEASONS = ['S0', 'S1', 'S2', 'S3', 'S4', 'X1', 'X2', 'X8', 'X10', 'X12'];

// Seasons that actually carry heroes today. Pills and the all-selected math use
// this derived list so an empty season (X10/X12 before their roster lands) can
// never break the "All" affordance. Canonical order comes from
// HERO_ATLAS_ALL_SEASONS.
export const POPULATED_HERO_SEASONS = HERO_ATLAS_ALL_SEASONS.filter((season) =>
  allHeroesData.some((hero) => hero.season === season)
);

// X10 is not a catch-up bracket — it is an optional intermediate season some
// Rise of Castles states get and Eden never does — so its copy leads with a
// different title. Everything before the first colon becomes the card heading.
const SEASON_CATCHUP_HINT_KEYS = {
  X1: 'seasonCatchupX1',
  X2: 'seasonCatchupX2',
  X8: 'seasonCatchupX8',
  X10: 'seasonCatchupX10',
  X12: 'seasonCatchupX12',
};

export function getSeasonCatchupHint(seasons = []) {
  return getSeasonCatchupItems(seasons)
    .map((item) => item.text)
    .join(' ');
}

export function getSeasonCatchupItems(seasons = []) {
  const lang = currentLanguage || 'en';
  const t = translations[lang] || translations.en;
  const en = translations.en || {};
  const ordered = HERO_ATLAS_ALL_SEASONS.filter((season) => seasons.includes(season));
  return ordered
    .map((season) => {
      const key = SEASON_CATCHUP_HINT_KEYS[season];
      const text = key ? t[key] || en[key] || '' : '';
      const parts = text.split(':');
      return {
        season,
        text,
        title: parts.length > 1 ? parts.shift().trim() : season,
        body: parts.length > 0 ? parts.join(':').trim() : text,
      };
    })
    .filter((item) => item.text);
}

const PAID_GEM_SVG = `<svg class="paid-gem-svg" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2l2.2 4.5 5 .7-3.6 3.5.85 5L10 13.8 5.55 15.7l.85-5L2.8 7.2l5-.7L10 2z" fill="#a855f7" stroke="#fde68a" stroke-width=".7"/></svg>`;

export function paidBadgeHtml(variant = 'card') {
  const title = comboToolsText('state.paidHero', {}, currentLanguage);
  const label = comboToolsText('state.paid', {}, currentLanguage);
  return `<span class="paid-badge paid-badge--${variant}" title="${title}">${PAID_GEM_SVG}<span class="paid-badge-text">${label}</span></span>`;
}

export function paidIconHtml() {
  return `<span class="paid-icon-inline" title="${comboToolsText('state.paidHero', {}, currentLanguage)}">${PAID_GEM_SVG}</span>`;
}

// --- DOM ELEMENTS ---
export const languageSelect = document.getElementById('languageSelect');
export const availableHeroesEl = document.getElementById('availableHeroes');
export const saveComboBtn = document.getElementById('saveComboBtn');
export const clearComboBtn = document.getElementById('clearComboBtn');
export const downloadCombosBtn = document.getElementById('downloadCombosBtn');
export const shareAllCombosBtn = document.getElementById('shareAllCombosBtn');
export const savedCombosEl = document.getElementById('savedCombos');
export const noCombosMessage = document.getElementById('noCombosMessage');
export const loadingSpinner = document.getElementById('loadingSpinner');
export const messageBox = document.getElementById('messageBox');
export const messageText = document.getElementById('messageText');
export const messageBoxOkBtn = document.getElementById('messageBoxOkBtn');
export const messageBoxCancelBtn = document.getElementById('messageBoxCancelBtn');

export const manualSection = document.getElementById('manualSection');
export const generatorSection = document.getElementById('generatorSection');
export const loyaltySection = document.getElementById('loyaltySection');
export const youtubeSection = document.getElementById('youtubeSection');
export const researchSection = document.getElementById('researchSection');
export const materialsSection = document.getElementById('materialsSection');
export const classDevelopmentSection = document.getElementById('classDevelopmentSection');
export const arcadeSection = document.getElementById('arcadeSection');

// Manual Builder, Combo Generator and the Hero Atlas now live inside the
// Heroes & Combos Hub, so the hub owns the pill. Their sections keep their ids
// as the hub's sub-panels.
export const tabHeroesCombosBtn = document.getElementById('tabHeroesCombos');
export const heroesCombosSection = document.getElementById('heroesCombosSection');
export const tabLoyaltyBtn = document.getElementById('tabLoyalty');
export const tabYouTubeBtn = document.getElementById('tabYouTube');
// Research and Specialization now live inside the Research & Towers Hub, so the
// hub owns the pill. Their sections keep their ids as the hub's sub-panels.
export const tabResearchTowersBtn = document.getElementById('tabResearchTowers');
export const researchTowersSection = document.getElementById('researchTowersSection');
export const tabMaterialsBtn = document.getElementById('tabMaterials');
export const tabClassDevelopmentBtn = document.getElementById('tabClassDevelopment');
export const tabEdenMapBtn = document.getElementById('tabEdenMap');
export const tabStrifeBtn = document.getElementById('tabStrife');
export const tabArcadeBtn = document.getElementById('tabArcade');
export const heroesSection = document.getElementById('heroesSection');
export const edenMapSection = document.getElementById('edenMapSection');
export const strifeSection = document.getElementById('strifeSection');
export const specializationSection = document.getElementById('specializationSection');
export const globalToggleRow = document.getElementById('globalToggleRow');

export const comboFooterBar = document.getElementById('comboFooterBar');
export const generatorHeroesEl = document.getElementById('generatorHeroes');
export const generatorResultsEl = document.getElementById('generatorResults');
export const generateCombosBtn = document.getElementById('generateCombosBtn');
export const downloadGeneratorBtn = document.getElementById('downloadGeneratorBtn');

export const seasonFiltersEl = document.getElementById('seasonFilters');
export const stateFiltersEl = document.getElementById('stateFilters');
export const troopFiltersEl = document.getElementById('troopFilters');
export const genSeasonFiltersEl = document.getElementById('generatorSeasonFilters');
export const genStateFiltersEl = document.getElementById('generatorStateFilters');
export const genTroopFiltersEl = document.getElementById('generatorTroopFilters');

// --- UTILITY FUNCTIONS ---

export function getTroopColorClass(type) {
  switch (type) {
    case 'Archers':
      return 'troop-color--archers';
    case 'Footmen':
      return 'troop-color--footmen';
    case 'Cavalry':
      return 'troop-color--cavalry';
    case 'All':
      return 'troop-color--all';
    default:
      return 'troop-color--unknown';
  }
}

export function getLocalizedTroop(type) {
  const t = translations[currentLanguage] || translations.en;
  if (type === 'Archers') return t.troopArchers || type;
  if (type === 'Footmen') return t.troopFootmen || type;
  if (type === 'Cavalry') return t.troopCavalry || type;
  if (type === 'All') return t.troopAll || type;
  return type;
}

export function getHeroImageUrl(name) {
  const h = allHeroesData.find((x) => x.name === name);
  return h?.imageUrl || HERO_PORTRAIT_FALLBACK;
}

export function heroMatchesFilters(hero, seasonsArr, statesArr, typesArr) {
  if (!seasonsArr || seasonsArr.length === 0) return false;
  if (!seasonsArr.includes(hero.season)) return false;
  const heroState = (hero.State || 'Free').toLowerCase();
  const lowerStatesArr = (statesArr || []).map((s) => s.toLowerCase());
  if (lowerStatesArr.length && !lowerStatesArr.includes(heroState)) return false;
  const heroType = hero.Type || 'All';
  if (!typesArr || !typesArr.length) return true;
  if (heroType === 'All' || typesArr.includes('All')) return true;
  return typesArr.includes(heroType);
}

export function getComboRankInfo(heroes) {
  if (!Array.isArray(heroes) || heroes.length !== 3) return null;
  const userSorted = [...heroes].slice().sort();
  const total = baseRankedCombos.length;
  for (let i = 0; i < total; i++) {
    const combo = baseRankedCombos[i];
    if (!combo.heroes || combo.heroes.length !== 3) continue;
    const comboSorted = [...combo.heroes].slice().sort();
    if (
      comboSorted[0] === userSorted[0] &&
      comboSorted[1] === userSorted[1] &&
      comboSorted[2] === userSorted[2]
    ) {
      const rank = i + 1;
      let rawScore = 100;
      if (total > 1) rawScore = 100 - (i / (total - 1)) * 99;
      return { rank, score: rawScore.toFixed(1), index: i };
    }
  }
  return null;
}

export function isHeroAlreadyInCombo(name, ignoreIndex = -1) {
  return currentCombo.some((h, idx) => h === name && idx !== ignoreIndex);
}

export function getCounterLabels() {
  return {
    toggle: comboToolsText('counter.toggle', {}, currentLanguage),
    title: comboToolsText('counter.title', {}, currentLanguage),
    score: comboToolsText('counter.score', {}, currentLanguage),
    hide: comboToolsText('counter.hide', {}, currentLanguage),
    noCounters: comboToolsText('counter.none', {}, currentLanguage),
    useCounter: comboToolsText('counter.use', {}, currentLanguage),
    why: comboToolsText('counter.why', {}, currentLanguage),
    rank: comboToolsText('counter.rank', {}, currentLanguage),
    unranked: comboToolsText('counter.unranked', {}, currentLanguage),
    counterNumber: comboToolsText('counter.number', {}, currentLanguage),
    lineup: comboToolsText('counter.lineup', {}, currentLanguage),
    pathOne: comboToolsText('counter.pathOne', {}, currentLanguage),
    pathMany: comboToolsText('counter.pathMany', {}, currentLanguage),
    pickHelp: comboToolsText('counter.pickHelp', {}, currentLanguage),
    favoredHelp: comboToolsText('counter.favoredHelp', {}, currentLanguage),
    targetCombo: comboToolsText('counter.targetCombo', {}, currentLanguage),
    counter: comboToolsText('counter.counter', {}, currentLanguage),
    beats: comboToolsText('counter.beats', {}, currentLanguage),
    target: comboToolsText('counter.target', {}, currentLanguage),
    localizeReason: (id, fallback) =>
      id ? comboToolsText(`counter.reason.${id}`, {}, currentLanguage) : fallback,
    localizeConfidence: (id, fallback) =>
      id ? comboToolsText(`counter.confidence.${id}`, {}, currentLanguage) : fallback,
    localizeTroop: (troop) => getLocalizedTroop(troop),
  };
}

export function getCheckedValues(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll('input[type="checkbox"]:checked')).map(
    (i) => i.value
  );
}

export function computeStateSelection(container) {
  const raw = getCheckedValues(container).map((v) => v.toLowerCase());
  const set = new Set();
  if (raw.length === 0) return ['Free', 'Paid'];
  if (raw.some((v) => v.includes('paid') && v.includes('free'))) {
    set.add('Free');
    set.add('Paid');
  }
  if (raw.some((v) => v === 'free')) set.add('Free');
  if (raw.some((v) => v === 'paid')) set.add('Paid');
  if (set.size === 0) {
    set.add('Free');
    set.add('Paid');
  }
  return Array.from(set);
}

export function computeTypeSelection(container) {
  const raw = getCheckedValues(container).map((v) => v.toLowerCase());
  if (raw.length === 0) return ['Archers', 'Footmen', 'Cavalry', 'All'];
  const hasAll = raw.some((v) => v.includes('all') || v.includes('cavalry or archers'));
  if (hasAll) return ['Archers', 'Footmen', 'Cavalry', 'All'];
  const set = new Set();
  if (raw.some((v) => v.includes('archers'))) set.add('Archers');
  if (raw.some((v) => v.includes('footmen'))) set.add('Footmen');
  if (raw.some((v) => v.includes('cavalry'))) set.add('Cavalry');
  if (set.size === 0) return ['Archers', 'Footmen', 'Cavalry', 'All'];
  return Array.from(set);
}

// --- UI FUNCTION REGISTRY ---
// Complex UI functions that live in app.js are registered here
// to break the circular import cycle.
export const __ui = runtimeState.__ui || {};
runtimeState.__ui = __ui;

export function registerUiFunctions(fns) {
  Object.assign(__ui, fns);
}
