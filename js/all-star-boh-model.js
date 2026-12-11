/**
 * Pure domain helpers for the All-Star Battle of Honor signup, team draft, and
 * player plan. This module intentionally has no DOM, storage, OCR, or Firebase
 * dependency so every persisted value can be normalized and tested first.
 */

import {
  COMPETITION_BOH_SLOTS,
  COMPETITION_EPIC_SLOTS,
  COMPETITION_BUILDING_HIT_SLOTS,
  normalizeSlotSelection,
} from './competition-schedule.js';
import { normalizeDeadTroopCounts } from './dead-troops.js';

export const BOH_SIGNUP_SCHEMA_VERSION = 1;
export const BOH_PLAN_SCHEMA_VERSION = 1;
export const BOH_EPIC_SHOWDOWN_SCHEMA_VERSION = 1;
export const BOH_TEAM_COUNT = 6;
export const BOH_TEAM_SIZE = 12;
export const BOH_FIELD_SIZE = BOH_TEAM_COUNT * BOH_TEAM_SIZE;
const BOH_MIN_TEAM_COUNT = 2;
const BOH_BALANCE_METRICS = new Set(['score', 'totalPower', 'balanced']);
const BOH_MAX_TOTAL_CASTLE_POWER = 10 ** 12;
export const BOH_MAX_PREFERRED_TEAMMATES = 6;
export const BOH_MAX_USABLE_HERO_NAMES = 78;
export const BOH_FIGHTING_TIME_IDS = Object.freeze(['+12', '+14', '+16']);
export const BOH_TEAM_NAME_PREFERENCES = Object.freeze([
  'iron-wolves',
  'storm-ravens',
  'ember-lions',
  'frost-bears',
  'night-falcons',
  'thunder-bulls',
]);
export const BOH_ENTRY_METHODS = Object.freeze(['manual', 'ocr']);
export const BOH_AVAILABILITY_VALUES = Object.freeze(['all', 'most', 'backup']);
export const BOH_EPIC_SHOWDOWN_LANES = Object.freeze(['south', 'center', 'north']);
export const BOH_EPIC_SHOWDOWN_DEFAULT_TIME_SLOT_IDS = Object.freeze([
  '+6',
  '+8',
  '+10',
  '+12',
  '+14',
  '+16',
  '+18',
  '+20',
]);
export const BOH_EPIC_FLEXIBILITY_PREFERENCES = Object.freeze([
  'change-roles',
  'change-times',
  'fixed',
]);
export const BOH_PREFERRED_ROLES = Object.freeze([
  'flexible',
  'offensive',
  'rune',
  'top',
  'bottom',
  'backup',
]);

const SCORE_POWER_FIELDS = Object.freeze([
  'totalCastlePower',
  'troopPower',
  'buildingPower',
  'technologyPower',
  'heroCombatPower',
  'dragonPower',
  'unitSpecialtyPower',
]);

const SCORE_BONUS_FIELDS = Object.freeze([
  't9TroopType',
  'readySpeedHero',
  'level50Hero',
  'bohUsefulRating',
  'rocLevel',
  'paidUsableHero',
  'loftyTroopMillion',
  'enhancedT10TroopMillion',
]);

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.values(value).forEach(deepFreeze);
  return Object.freeze(value);
}

/**
 * Versioned reconstruction of the scoring formula used by the 2025 Google
 * Form/Main sheet. Call `createBohScoringProfile()` to obtain an editable copy.
 */
export const BOH_2025_SCORING_PROFILE = deepFreeze({
  id: 'all-star-boh-2025-v1',
  version: 1,
  label: '2025 All-Star BoH legacy formula',
  powerDivisor: 1000,
  precision: 3,
  powerWeights: {
    totalCastlePower: 0,
    troopPower: 0.05,
    buildingPower: 0.3,
    technologyPower: 0.7,
    heroCombatPower: 0.8,
    dragonPower: 1,
    unitSpecialtyPower: 0,
  },
  bonusWeights: {
    t9TroopType: 3000,
    readySpeedHero: 2500,
    level50Hero: 750,
    bohUsefulRating: 1000,
    rocLevel: 0,
    paidUsableHero: 0,
    loftyTroopMillion: 0,
    enhancedT10TroopMillion: 0,
  },
});

/**
 * Eden 2027 registration. The weights are deliberately identical to the 2025
 * baseline: the owner asked for a fresh form for the new season, not a new
 * formula. A later season edits this entry (or adds a sibling) and every
 * surface follows the version the superadmin selected for the season, so no
 * scoring call site has to change when the formula does.
 */
export const BOH_2027_SCORING_PROFILE = deepFreeze({
  ...BOH_2025_SCORING_PROFILE,
  id: 'all-star-boh-2027-v1',
  version: 1,
  label: '2027 Eden registration formula',
});

/**
 * The version hook the superadmin picks from: `boh_allstar_config/current`
 * stores one `scoringProfileId`, and this registry is the only place an id is
 * defined. Order is newest-first so the picker defaults to the current season.
 */
export const BOH_SCORING_PROFILES = deepFreeze([
  BOH_2027_SCORING_PROFILE,
  BOH_2025_SCORING_PROFILE,
]);

export const BOH_DEFAULT_SCORING_PROFILE_ID = BOH_2027_SCORING_PROFILE.id;

/** True only for an id this registry defines; anything else is a typo or a stale build. */
export function isBohScoringProfileId(value) {
  const id = typeof value === 'string' ? value.trim() : '';
  return Boolean(id) && BOH_SCORING_PROFILES.some((profile) => profile.id === id);
}

/**
 * Resolves a stored or configured profile id to its formula. An unknown id
 * falls back to the current-season profile rather than throwing: a season whose
 * config predates a rename must still render, and the label it shows is what
 * tells the reader which formula produced the numbers.
 */
export function getBohScoringProfile(value, fallbackId = BOH_DEFAULT_SCORING_PROFILE_ID) {
  const id = typeof value === 'string' ? value.trim() : '';
  const fallback =
    BOH_SCORING_PROFILES.find((profile) => profile.id === fallbackId) || BOH_2027_SCORING_PROFILE;
  return BOH_SCORING_PROFILES.find((profile) => profile.id === id) || fallback;
}

export const BOH_DEFAULT_ROLE_GROUPS = deepFreeze([
  { id: 'offensive', label: 'Offensive Team', capacity: 4, order: 1 },
  { id: 'rune', label: 'Rune Team', capacity: 2, order: 2 },
  { id: 'top', label: 'Top Side', capacity: 3, order: 3 },
  { id: 'bottom', label: 'Bottom Side', capacity: 3, order: 4 },
]);

export const BOH_DEFAULT_PHASES = deepFreeze([
  { id: 'phase-0-5', label: '0–5 Minutes', startMinute: 0, endMinute: 5, order: 1 },
  { id: 'phase-5-10', label: '5–10 Minutes', startMinute: 5, endMinute: 10, order: 2 },
  { id: 'phase-10-15', label: '10–15 Minutes', startMinute: 10, endMinute: 15, order: 3 },
  { id: 'phase-15-30', label: '15–30 Minutes', startMinute: 15, endMinute: 30, order: 4 },
  { id: 'phase-30-60', label: '30–60 Minutes', startMinute: 30, endMinute: 60, order: 5 },
]);

export const BOH_DEFAULT_LEGIONS = deepFreeze([
  { id: 'legion-1', label: 'Legion 1', order: 1 },
  { id: 'legion-2', label: 'Legion 2', order: 2 },
]);
export const BOH_PLAYER_RESOURCE_SKILLS = deepFreeze([
  { id: 'battlefield-teleport', meritCost: 1000, effect: { personalTeleports: 1 } },
  { id: 'emergency-treatment', meritCost: 1000, effect: {} },
  { id: 'rapid-freeze', meritCost: 3000, effect: {} },
  { id: 'meteor-fall', meritCost: 6000, effect: {} },
]);

function modelError(code, details = {}) {
  const error = new Error(code);
  error.code = code;
  Object.assign(error, details);
  return error;
}

function asText(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .replace(/\p{Cc}/gu, '')
    .trim();
}

/** Preserve the player's Unicode spelling while making compatibility forms stable. */
export function normalizeBohName(value) {
  return asText(value).replace(/\s+/gu, ' ');
}

export function normalizeBohNameKey(value) {
  return normalizeBohName(value).toLocaleLowerCase('en');
}

function normalizeBohId(value, fallback = '') {
  const normalized = asText(value)
    .replace(/[\\/]+/g, '-')
    .replace(/\s+/gu, '-')
    .slice(0, 160);
  return normalized || fallback;
}

function compareText(left, right) {
  const a = String(left ?? '');
  const b = String(right ?? '');
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function stableTextHash(value) {
  // Two independent 32-bit FNV-style lanes keep browser support broad while
  // making generated IDs stable for every UTF-16/Unicode game name.
  let first = 0x811c9dc5;
  let second = 0x9e3779b9;
  const text = String(value ?? '');
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    first ^= code;
    first = Math.imul(first, 0x01000193);
    second ^= code + index;
    second = Math.imul(second, 0x85ebca6b);
  }
  return `${(first >>> 0).toString(36).padStart(7, '0')}${(second >>> 0)
    .toString(36)
    .padStart(7, '0')}`;
}

export function createBohPlayerId(name, discriminator = '') {
  const nameKey = normalizeBohNameKey(name);
  const discriminatorKey = normalizeBohNameKey(discriminator);
  if (!nameKey && !discriminatorKey) throw modelError('boh_player_identity_required');
  return `boh-player-${stableTextHash(`${nameKey}|${discriminatorKey}`)}`;
}

function normalizeNumericText(value) {
  return asText(value)
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/\u066b/g, '.')
    .replace(/[\u066c,_\s]/g, '');
}

function finiteNumber(value, fallback = 0) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
  const normalized = normalizeNumericText(value);
  if (!normalized) return fallback;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function nonNegativeNumber(value) {
  return Math.max(0, finiteNumber(value));
}

function nonNegativeInteger(value) {
  return Math.max(0, Math.trunc(finiteNumber(value)));
}

function boundedInteger(value, fallback, min, max) {
  const parsed = Math.trunc(finiteNumber(value, fallback));
  return Math.max(min, Math.min(max, parsed));
}

function normalizeStringList(value, options = {}) {
  let entries;
  if (Array.isArray(value)) entries = value;
  else if (value instanceof Set) entries = [...value];
  else if (typeof value === 'string') entries = value.split(/[,;|\n]+/u);
  else entries = value === undefined || value === null ? [] : [value];

  const ignored = new Set((options.ignore || []).map(normalizeBohNameKey));
  const seen = new Set();
  return entries.map(normalizeBohName).filter((entry) => {
    const key = normalizeBohNameKey(entry);
    if (!key || ignored.has(key) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function normalizeTroopRoster(value) {
  const values = Array.isArray(value) ? value : [];
  if (values.length > 60)
    throw modelError('boh_signup_list_too_long', { field: 'troopRoster', maxItems: 60 });
  const seen = new Set();
  return values
    .map((entry) => String(entry || '').trim())
    .filter((entry) => {
      if (
        !/^(?:(?:footmen|cavalry|archers)\|(?:SSS|SS|S|X|IX|VIII|VII|VI|V|IV|III|II|I)\|(?:normal|enhanced)|estimate\|(?:lofty|enhanced-t10|t10|t9))\|\d{1,10}$/u.test(
          entry
        )
      ) {
        throw modelError('boh_signup_catalog_value_invalid', { field: 'troopRoster' });
      }
      if (seen.has(entry)) return false;
      seen.add(entry);
      return true;
    });
}

function normalizePlanningCatalog(value, field, options = {}) {
  if (value === undefined) return null;
  if (!Array.isArray(value)) throw modelError('boh_signup_catalog_invalid', { field });
  const catalog = normalizeStringList(value);
  if (options.maxItems && catalog.length > options.maxItems) {
    throw modelError('boh_signup_catalog_too_long', { field, maxItems: options.maxItems });
  }
  catalog.forEach((entry) => {
    if (Array.from(entry).length > 160) {
      throw modelError('boh_signup_field_too_long', { field, maxLength: 160 });
    }
  });
  return catalog;
}

function normalizeCatalogSelection(value, catalog, field, maxItems) {
  const selection = normalizeStringList(value);
  if (selection.length > maxItems) {
    throw modelError('boh_signup_list_too_long', { field, maxItems });
  }
  selection.forEach((entry) => {
    if (Array.from(entry).length > 160) {
      throw modelError('boh_signup_field_too_long', { field, maxLength: 160 });
    }
  });
  if (catalog === null) return selection;
  const catalogByKey = new Map(catalog.map((entry) => [normalizeBohNameKey(entry), entry]));
  const selectedKeys = new Set();
  selection.forEach((entry) => {
    const key = normalizeBohNameKey(entry);
    if (!catalogByKey.has(key)) throw modelError('boh_signup_catalog_value_invalid', { field });
    selectedKeys.add(key);
  });
  return catalog.filter((entry) => selectedKeys.has(normalizeBohNameKey(entry)));
}

function normalizeResearchProgress(value, catalog) {
  if (value === undefined || value === null) return {};
  const prototype = typeof value === 'object' && value ? Object.getPrototypeOf(value) : null;
  if (
    typeof value !== 'object' ||
    Array.isArray(value) ||
    (prototype !== Object.prototype && prototype !== null)
  ) {
    throw modelError('boh_signup_research_progress_invalid');
  }
  const sourceEntries = Object.entries(value);
  const sourceByKey = new Map();
  sourceEntries.forEach(([rawId, rawValue]) => {
    const id = normalizeBohName(rawId);
    if (!id || Array.from(id).length > 160) {
      throw modelError('boh_signup_research_tree_invalid', { researchTreeId: rawId });
    }
    const key = normalizeBohNameKey(id);
    if (['__proto__', 'prototype', 'constructor'].includes(key)) {
      throw modelError('boh_signup_research_tree_invalid', { researchTreeId: id });
    }
    if (sourceByKey.has(key)) {
      throw modelError('boh_signup_research_tree_duplicate', { researchTreeId: id });
    }
    sourceByKey.set(key, rawValue);
  });

  const orderedIds = catalog === null ? sourceEntries.map(([id]) => normalizeBohName(id)) : catalog;
  if (catalog !== null) {
    const allowedKeys = new Set(catalog.map(normalizeBohNameKey));
    for (const key of sourceByKey.keys()) {
      if (!allowedKeys.has(key)) {
        throw modelError('boh_signup_research_tree_invalid');
      }
    }
  }

  const progress = {};
  orderedIds.forEach((researchTreeId) => {
    const rawValue = sourceByKey.get(normalizeBohNameKey(researchTreeId));
    if (
      rawValue === undefined ||
      rawValue === null ||
      (typeof rawValue === 'string' && !rawValue.trim())
    ) {
      return;
    }
    const normalizedValue =
      typeof rawValue === 'number' ? rawValue : Number(normalizeNumericText(rawValue));
    if (!Number.isInteger(normalizedValue) || normalizedValue < 0 || normalizedValue > 100) {
      throw modelError('boh_signup_research_progress_invalid', { researchTreeId });
    }
    progress[researchTreeId] = normalizedValue;
  });
  return progress;
}

function normalizeFightingTimeIds(value, options = {}) {
  const requested = normalizeStringList(value);
  const allowedByKey = new Map(
    BOH_FIGHTING_TIME_IDS.map((timeId) => [normalizeBohNameKey(timeId), timeId])
  );
  const selectedKeys = new Set();
  requested.forEach((timeId) => {
    const key = normalizeBohNameKey(timeId);
    if (!allowedByKey.has(key)) {
      throw modelError('boh_signup_fighting_time_invalid', { timeId });
    }
    selectedKeys.add(key);
  });
  const normalized = BOH_FIGHTING_TIME_IDS.filter((timeId) =>
    selectedKeys.has(normalizeBohNameKey(timeId))
  );
  if (normalized.length === 0 && options.allowLegacyEmpty) return normalized;
  if (normalized.length !== 2) {
    throw modelError('boh_signup_fighting_times_required', { required: 2 });
  }
  return normalized;
}

function normalizePreferredTeammates(value, ownName = '') {
  const preferredTeammates = normalizeStringList(value, { ignore: [ownName] });
  if (preferredTeammates.length > BOH_MAX_PREFERRED_TEAMMATES) {
    throw modelError('boh_signup_list_too_long', {
      field: 'preferredTeammates',
      maxItems: BOH_MAX_PREFERRED_TEAMMATES,
    });
  }
  preferredTeammates.forEach((name) => {
    if (Array.from(name).length > 160) {
      throw modelError('boh_signup_field_too_long', {
        field: 'preferredTeammates',
        maxLength: 160,
      });
    }
  });
  return preferredTeammates;
}

function normalizeEpicTimeSlotCatalog(value = BOH_EPIC_SHOWDOWN_DEFAULT_TIME_SLOT_IDS) {
  const entries = normalizeStringList(value);
  if (entries.length > 24) {
    throw modelError('boh_epic_time_slot_catalog_too_long', { maxItems: 24 });
  }
  entries.forEach((timeSlotId) => {
    if (Array.from(timeSlotId).length > 40 || !/^[A-Za-z0-9_+.:/-]+$/u.test(timeSlotId)) {
      throw modelError('boh_epic_time_slot_invalid', { timeSlotId });
    }
  });
  return entries;
}

/** Normalize the selectable Epic Showdown time IDs supplied by season config. */
export function normalizeBohEpicShowdownTimeSlotIds(
  value = BOH_EPIC_SHOWDOWN_DEFAULT_TIME_SLOT_IDS
) {
  return normalizeEpicTimeSlotCatalog(value);
}

/**
 * Canonical, independent Epic Showdown availability. It is deliberately not
 * part of the All-Star signup so changing it cannot affect signup review state.
 */
export function normalizeBohEpicShowdownPreferences(input = {}, options = {}) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const gameName = normalizeBohName(
    firstDefined(source.gameName, source.accountName, source.playerName)
  );
  if (!gameName) throw modelError('boh_epic_game_name_required');
  if (Array.from(gameName).length > 160) {
    throw modelError('boh_epic_game_name_too_long', { maxLength: 160 });
  }
  const configuredTimeSlotIds = normalizeEpicTimeSlotCatalog(
    options.timeSlotIds === undefined
      ? BOH_EPIC_SHOWDOWN_DEFAULT_TIME_SLOT_IDS
      : options.timeSlotIds
  );
  const allowedLanes = new Set(BOH_EPIC_SHOWDOWN_LANES);
  const lanePreferences = normalizeStringList(source.lanePreferences).map((lane) =>
    lane.toLocaleLowerCase('en')
  );
  if (!lanePreferences.length) {
    throw modelError('boh_epic_lane_required', { field: 'lanePreferences' });
  }
  lanePreferences.forEach((lane) => {
    if (!allowedLanes.has(lane)) throw modelError('boh_epic_lane_invalid', { lane });
  });

  const configuredTimesByKey = new Map(
    configuredTimeSlotIds.map((timeSlotId) => [timeSlotId.toLocaleLowerCase('en'), timeSlotId])
  );
  const timePreferences = normalizeStringList(source.timePreferences).map((timeSlotId) => {
    const configured = configuredTimesByKey.get(timeSlotId.toLocaleLowerCase('en'));
    if (!configured) {
      throw modelError('boh_epic_time_slot_not_configured', { timeSlotId });
    }
    return configured;
  });
  if (!timePreferences.length) {
    throw modelError('boh_epic_time_required', { field: 'timePreferences' });
  }
  const flexibilityPreference = normalizedEnum(
    source.flexibilityPreference,
    BOH_EPIC_FLEXIBILITY_PREFERENCES,
    '',
    'flexibilityPreference'
  );
  return {
    schemaVersion: BOH_EPIC_SHOWDOWN_SCHEMA_VERSION,
    gameName,
    lanePreferences,
    timePreferences,
    ...(flexibilityPreference ? { flexibilityPreference } : {}),
  };
}

function isBlankOptionalValue(value) {
  return value == null || (typeof value === 'string' && !value.trim());
}

function firstDefined(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== '');
}

function boundedPlainText(value, maxLength, field, options = {}) {
  if (value === undefined || value === null) return '';
  let normalized = String(value).normalize('NFKC').replace(/\r\n?/g, '\n');
  normalized = normalized.replace(/\p{Cc}/gu, (character) => {
    if (options.multiline && character === '\n') return '\n';
    return ' ';
  });
  normalized = options.multiline
    ? normalized
        .split('\n')
        .map((line) => line.replace(/\s+/gu, ' ').trim())
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
    : normalized.replace(/\s+/gu, ' ').trim();
  if (Array.from(normalized).length > maxLength) {
    throw modelError('boh_signup_field_too_long', { field, maxLength });
  }
  return normalized;
}

function normalizedEnum(value, allowed, fallback, field) {
  const normalized = asText(value || fallback).toLocaleLowerCase('en');
  if (!normalized) return fallback;
  if (!allowed.includes(normalized)) {
    throw modelError('boh_signup_enum_invalid', { field, value: normalized });
  }
  return normalized;
}

function optionalBoolean(value, field) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'boolean') return value;
  if (value === 1) return true;
  if (value === 0) return false;
  const normalized = asText(value).toLocaleLowerCase('en');
  if (['true', 'yes', 'on', '1'].includes(normalized)) return true;
  if (['false', 'no', 'off', '0'].includes(normalized)) return false;
  throw modelError('boh_signup_boolean_invalid', { field });
}

function timestampOrNull(value) {
  if (value === undefined || value === null || value === '') return null;
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value.getTime() : null;
  if (typeof value?.toMillis === 'function') {
    const milliseconds = Number(value.toMillis());
    return Number.isFinite(milliseconds) ? Math.trunc(milliseconds) : null;
  }
  const numeric = Number(value);
  if (Number.isFinite(numeric)) return Math.trunc(numeric);
  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Canonical structured submission. Image payloads and OCR transport fields are
 * deliberately not copied into this result.
 */
export function normalizeBohSignup(input = {}, options = {}) {
  const rawStats = input.stats && typeof input.stats === 'object' ? input.stats : input;
  const hasDeadTroopCounts = Object.prototype.hasOwnProperty.call(rawStats, 'deadTroopCounts');
  const deadTroopCounts = hasDeadTroopCounts
    ? normalizeDeadTroopCounts(rawStats.deadTroopCounts)
    : null;
  if (hasDeadTroopCounts && !deadTroopCounts) {
    throw modelError('boh_signup_dead_troop_counts_invalid');
  }
  const rawCommitment =
    input.commitment && typeof input.commitment === 'object' ? input.commitment : {};
  const gameName = normalizeBohName(
    firstDefined(input.gameName, input.playerName, input.name, rawStats.gameName)
  );
  const explicitId = normalizeBohId(firstDefined(input.playerId, input.id, input.uid));
  if (!gameName && !explicitId && !options.allowPartial) {
    throw modelError('boh_player_identity_required');
  }
  const playerId =
    explicitId ||
    (gameName
      ? createBohPlayerId(gameName, firstDefined(input.identityDiscriminator, input.server))
      : '');
  const displayName = gameName || explicitId;
  const t9TroopTypes = normalizeStringList(
    firstDefined(rawStats.t9TroopTypes, input.t9TroopTypes, rawStats.t9Types),
    { ignore: ['none', 'no t9', 't8', 'n/a'] }
  );
  const t10TroopTypes = normalizeStringList(
    firstDefined(rawStats.t10TroopTypes, input.t10TroopTypes, rawStats.t10Types),
    { ignore: ['none', 'all', 'n/a'] }
  );
  const troopRoster = normalizeTroopRoster(firstDefined(rawStats.troopRoster, input.troopRoster));
  const readySpeedHeroes = normalizeStringList(
    firstDefined(rawStats.readySpeedHeroes, input.readySpeedHeroes, rawStats.speedHeroes),
    { ignore: ['none', 'n/a'] }
  );
  const heroNames = normalizePlanningCatalog(options.heroNames, 'heroNames', {
    maxItems: BOH_MAX_USABLE_HERO_NAMES,
  });
  const usableHeroNames = normalizeCatalogSelection(
    firstDefined(rawStats.usableHeroNames, input.usableHeroNames),
    heroNames,
    'usableHeroNames',
    BOH_MAX_USABLE_HERO_NAMES
  );
  const researchTreeIds = normalizePlanningCatalog(options.researchTreeIds, 'researchTreeIds');
  const researchProgressPct = normalizeResearchProgress(
    firstDefined(rawStats.researchProgressPct, input.researchProgressPct),
    researchTreeIds
  );
  const knownNames = normalizeStringList([
    displayName,
    ...(Array.isArray(input.knownNames) ? input.knownNames : []),
    ...(Array.isArray(input.aliases) ? input.aliases : []),
  ]);
  const preferredTeammates = normalizePreferredTeammates(
    firstDefined(input.preferredTeammates, rawCommitment.preferredTeammates),
    displayName
  );
  const preferredRole = normalizedEnum(
    firstDefined(input.preferredRole, rawCommitment.preferredRole, rawCommitment.role),
    BOH_PREFERRED_ROLES,
    '',
    'preferredRole'
  );
  const secondaryRole = normalizedEnum(
    firstDefined(input.secondaryRole, rawCommitment.secondaryRole),
    BOH_PREFERRED_ROLES,
    '',
    'secondaryRole'
  );
  const rolePreferences = normalizeStringList(
    firstDefined(input.rolePreferences, rawStats.rolePreferences)
  ).map((role) => normalizeBohId(role));
  if (!rolePreferences.length && preferredRole) rolePreferences.push(preferredRole);
  if (secondaryRole && !rolePreferences.includes(secondaryRole))
    rolePreferences.push(secondaryRole);
  const eligibleRoleIds = normalizeStringList(
    firstDefined(input.eligibleRoleIds, input.eligibleRoles, rawStats.eligibleRoleIds)
  ).map((role) => normalizeBohId(role));
  const requireCompetitionSlots = options.requireCompetitionSlots === true;
  const fightingTimeIds = normalizeFightingTimeIds(
    firstDefined(input.fightingTimeIds, rawCommitment.fightingTimeIds),
    { allowLegacyEmpty: requireCompetitionSlots || options.requireFightingTimeIds !== true }
  );
  // Competition #12: BoH and Epic Showdown slots in the member's order of
  // preference, plus the opt-in to show their values on the growth board.
  // They are written only when the form asks for them, so a 2026 record keeps
  // exactly the keys it was stored with.
  const competitionCommitment = {};
  const rawBohSlots = firstDefined(input.bohTimeSlots, rawCommitment.bohTimeSlots);
  const rawEpicSlots = firstDefined(input.epicTimeSlots, rawCommitment.epicTimeSlots);
  const rawBuildingSlots = firstDefined(input.buildingHitSlots, rawCommitment.buildingHitSlots);
  if (requireCompetitionSlots || rawBohSlots !== undefined || rawEpicSlots !== undefined) {
    try {
      competitionCommitment.bohTimeSlots = normalizeSlotSelection(
        rawBohSlots,
        COMPETITION_BOH_SLOTS
      );
      // Competition #13's form does not ask for Epic Showdown times, so an
      // empty list is valid; the page decides which pickers are required.
      competitionCommitment.epicTimeSlots = normalizeSlotSelection(
        rawEpicSlots,
        COMPETITION_EPIC_SLOTS,
        { min: 0 }
      );
      // Building-hit hours (Competition #13): kept only when the form or the
      // stored record carries them, so older records keep their exact keys.
      if (rawBuildingSlots !== undefined) {
        competitionCommitment.buildingHitSlots = normalizeSlotSelection(
          rawBuildingSlots,
          COMPETITION_BUILDING_HIT_SLOTS,
          { min: 0 }
        );
      }
    } catch (error) {
      throw modelError(
        error.code === 'competition_slot_required'
          ? 'boh_signup_time_slots_required'
          : 'boh_signup_time_slot_invalid'
      );
    }
    competitionCommitment.publicComparisonConsent =
      firstDefined(input.publicComparisonConsent, rawCommitment.publicComparisonConsent) === true;
  }

  return {
    schemaVersion: BOH_SIGNUP_SCHEMA_VERSION,
    playerId,
    gameName: displayName,
    knownNames,
    preferredTeammates,
    locale: boundedPlainText(input.locale, 20, 'locale'),
    timezone: boundedPlainText(input.timezone, 80, 'timezone'),
    entryMethod: normalizedEnum(input.entryMethod, BOH_ENTRY_METHODS, 'manual', 'entryMethod'),
    stats: {
      totalCastlePower: nonNegativeNumber(
        firstDefined(rawStats.totalCastlePower, rawStats.totalPower, input.totalCastlePower)
      ),
      troopPower: nonNegativeNumber(firstDefined(rawStats.troopPower, input.troopPower)),
      buildingPower: nonNegativeNumber(firstDefined(rawStats.buildingPower, input.buildingPower)),
      technologyPower: nonNegativeNumber(
        firstDefined(rawStats.technologyPower, rawStats.techPower, input.technologyPower)
      ),
      heroCombatPower: nonNegativeNumber(
        firstDefined(rawStats.heroCombatPower, rawStats.heroPower, input.heroCombatPower)
      ),
      dragonPower: nonNegativeNumber(
        firstDefined(rawStats.dragonPower, rawStats.dragonsPower, input.dragonPower)
      ),
      unitSpecialtyPower: nonNegativeNumber(
        firstDefined(rawStats.unitSpecialtyPower, rawStats.specialtyPower)
      ),
      // Optional powers: a missing or blank value stays absent rather than
      // being stored as a zero that the growth board would read as data.
      ...(isBlankOptionalValue(rawStats.artifactPower)
        ? {}
        : { artifactPower: nonNegativeNumber(rawStats.artifactPower) }),
      ...(isBlankOptionalValue(rawStats.royalTechPower)
        ? {}
        : { royalTechPower: nonNegativeNumber(rawStats.royalTechPower) }),
      ...(deadTroopCounts ? { deadTroopCounts } : {}),
      t9TroopTypes,
      t10TroopTypes,
      troopRoster,
      readySpeedHeroes,
      usableHeroNames,
      researchProgressPct,
      level50HeroCount: Array.isArray(rawStats.level50Heroes)
        ? rawStats.level50Heroes.length
        : nonNegativeInteger(
            firstDefined(
              rawStats.level50HeroCount,
              rawStats.numberOfLevel50Heroes,
              input.level50HeroCount
            )
          ),
      rocLevel: nonNegativeInteger(firstDefined(rawStats.rocLevel, input.rocLevel)),
    },
    rolePreferences,
    eligibleRoleIds,
    commitment: {
      availability: normalizedEnum(
        firstDefined(input.availability, rawCommitment.availability),
        BOH_AVAILABILITY_VALUES,
        '',
        'availability'
      ),
      preferredRole,
      secondaryRole,
      canHelpLead: optionalBoolean(
        firstDefined(input.canHelpLead, rawCommitment.canHelpLead),
        'canHelpLead'
      ),
      vts1097Member: optionalBoolean(
        firstDefined(input.vts1097Member, rawCommitment.vts1097Member),
        'vts1097Member'
      ),
      contactNumber: boundedPlainText(
        firstDefined(input.contactNumber, rawCommitment.contactNumber),
        160,
        'contactNumber'
      ),
      currentState: boundedPlainText(
        firstDefined(input.currentState, rawCommitment.currentState),
        160,
        'currentState'
      ),
      joinReason: boundedPlainText(
        firstDefined(input.joinReason, rawCommitment.joinReason),
        1000,
        'joinReason',
        { multiline: true }
      ),
      fightingTimeIds,
      ...competitionCommitment,
      teamNamePreferences: normalizeCatalogSelection(
        firstDefined(input.teamNamePreferences, rawCommitment.teamNamePreferences),
        BOH_TEAM_NAME_PREFERENCES,
        'teamNamePreferences',
        BOH_TEAM_NAME_PREFERENCES.length
      ),
      unavailableTimes: boundedPlainText(
        firstDefined(input.unavailableTimes, rawCommitment.unavailableTimes),
        800,
        'unavailableTimes'
      ),
      canTeleport: optionalBoolean(
        firstDefined(input.canTeleport, rawCommitment.canTeleport),
        'canTeleport'
      ),
      canUseVoice: optionalBoolean(
        firstDefined(input.canUseVoice, rawCommitment.canUseVoice),
        'canUseVoice'
      ),
      planCommitment: optionalBoolean(
        firstDefined(input.planCommitment, rawCommitment.planCommitment),
        'planCommitment'
      ),
      notes: boundedPlainText(
        firstDefined(input.playerNotes, rawCommitment.notes, rawCommitment.playerNotes),
        2000,
        'playerNotes',
        { multiline: true }
      ),
    },
    submittedAtMs: timestampOrNull(firstDefined(input.submittedAtMs, input.submittedAt)),
  };
}

export function createBohScoringProfile(overrides = {}) {
  const source = overrides && typeof overrides === 'object' ? overrides : {};
  const base = BOH_2025_SCORING_PROFILE;
  const powerWeights = {};
  SCORE_POWER_FIELDS.forEach((field) => {
    powerWeights[field] = finiteNumber(
      source.powerWeights?.[field] ?? source.weights?.[field],
      base.powerWeights[field]
    );
  });
  const bonusWeights = {};
  SCORE_BONUS_FIELDS.forEach((field) => {
    bonusWeights[field] = finiteNumber(
      source.bonusWeights?.[field] ?? source.weights?.[field],
      base.bonusWeights[field]
    );
  });
  const powerDivisor = finiteNumber(source.powerDivisor, base.powerDivisor);
  if (!(powerDivisor > 0)) throw modelError('boh_score_power_divisor_invalid');
  return {
    id: normalizeBohId(source.id, base.id),
    version: Math.max(1, nonNegativeInteger(source.version || base.version)),
    label: normalizeBohName(source.label || base.label),
    powerDivisor,
    precision: boundedInteger(source.precision, base.precision, 0, 6),
    powerWeights,
    bonusWeights,
  };
}

export const normalizeBohScoringProfile = createBohScoringProfile;

function roundScore(value, precision) {
  const factor = 10 ** precision;
  return Math.round((finiteNumber(value) + Number.EPSILON) * factor) / factor;
}

function adminUsefulnessRating(options = {}) {
  if (options.adminUsefulnessRating === undefined || options.adminUsefulnessRating === null) {
    return 0;
  }
  const rating = finiteNumber(options.adminUsefulnessRating, Number.NaN);
  if (!Number.isFinite(rating) || rating < 0 || rating > 100) {
    throw modelError('boh_admin_usefulness_rating_invalid');
  }
  return rating;
}

function trustedPaidUsableHeroCount(usableHeroNames, options = {}) {
  const paidHeroKeys = new Set(
    normalizeStringList(options.paidUsableHeroNames).map(normalizeBohNameKey)
  );
  if (!paidHeroKeys.size) return 0;
  const usableHeroKeys = new Set(normalizeStringList(usableHeroNames).map(normalizeBohNameKey));
  return [...usableHeroKeys].filter((heroKey) => paidHeroKeys.has(heroKey)).length;
}

function scoreTroopMillions(troopRoster) {
  const aggregateCounts = { lofty: null, 'enhanced-t10': null };
  const legacyCounts = { lofty: 0, 'enhanced-t10': 0 };
  for (const entry of troopRoster) {
    const aggregate = /^estimate\|(lofty|enhanced-t10)\|(\d{1,10})$/u.exec(entry);
    if (aggregate) {
      aggregateCounts[aggregate[1]] = Number(aggregate[2]);
      continue;
    }
    const legacy =
      /^(?:footmen|cavalry|archers)\|(SSS|SS|S|X)\|(normal|enhanced)\|(\d{1,10})$/u.exec(entry);
    if (!legacy) continue;
    const [, tier, mode, rawCount] = legacy;
    const count = Number(rawCount);
    if (['S', 'SS', 'SSS'].includes(tier)) legacyCounts.lofty += count;
    else if (tier === 'X' && mode === 'enhanced') legacyCounts['enhanced-t10'] += count;
  }
  return {
    loftyTroopMillion: (aggregateCounts.lofty ?? legacyCounts.lofty) / 1_000_000,
    enhancedT10TroopMillion:
      (aggregateCounts['enhanced-t10'] ?? legacyCounts['enhanced-t10']) / 1_000_000,
  };
}

export function scoreBohSignup(input, profileInput = BOH_2025_SCORING_PROFILE, options = {}) {
  const signup = normalizeBohSignup(input, options);
  const profile = createBohScoringProfile(profileInput);
  const breakdown = {};

  SCORE_POWER_FIELDS.forEach((field) => {
    const sourceValue = signup.stats[field];
    const weight = profile.powerWeights[field];
    breakdown[field] = {
      input: sourceValue,
      weight,
      divisor: profile.powerDivisor,
      points: roundScore((sourceValue * weight) / profile.powerDivisor, profile.precision),
    };
  });

  const bonusInputs = {
    t9TroopType: signup.stats.t10TroopTypes?.length || signup.stats.t9TroopTypes.length,
    readySpeedHero: signup.stats.readySpeedHeroes.length,
    level50Hero: signup.stats.level50HeroCount,
    // This value is intentionally accepted only through the admin scorer call.
    // Player submissions never own or normalize a usefulness adjustment.
    bohUsefulRating: adminUsefulnessRating(options),
    rocLevel: signup.stats.rocLevel,
    paidUsableHero: trustedPaidUsableHeroCount(signup.stats.usableHeroNames, options),
    ...scoreTroopMillions(signup.stats.troopRoster),
  };
  SCORE_BONUS_FIELDS.forEach((field) => {
    const sourceValue = bonusInputs[field];
    const weight = profile.bonusWeights[field];
    breakdown[field] = {
      input: sourceValue,
      weight,
      points: roundScore(sourceValue * weight, profile.precision),
    };
  });

  const powerSubtotal = roundScore(
    SCORE_POWER_FIELDS.reduce((total, field) => total + breakdown[field].points, 0),
    profile.precision
  );
  const bonusSubtotal = roundScore(
    SCORE_BONUS_FIELDS.reduce((total, field) => total + breakdown[field].points, 0),
    profile.precision
  );
  return {
    profileId: profile.id,
    profileVersion: profile.version,
    precision: profile.precision,
    breakdown,
    powerSubtotal,
    bonusSubtotal,
    total: roundScore(powerSubtotal + bonusSubtotal, profile.precision),
  };
}

export function normalizeBohRoleGroups(input = BOH_DEFAULT_ROLE_GROUPS, options = {}) {
  const rosterSize = Math.max(1, nonNegativeInteger(options.rosterSize || BOH_TEAM_SIZE));
  const source = Array.isArray(input) && input.length ? input : BOH_DEFAULT_ROLE_GROUPS;
  const seen = new Set();
  const groups = source
    .map((entry, index) => {
      const candidate =
        typeof entry === 'string' ? { id: entry, label: entry, capacity: 1 } : entry || {};
      const label = normalizeBohName(candidate.label || candidate.name || candidate.id);
      const id = normalizeBohId(candidate.id || label, `role-${index + 1}`);
      const capacity = nonNegativeInteger(candidate.capacity ?? candidate.seats ?? 0);
      if (!label) throw modelError('boh_role_label_required', { roleId: id });
      if (!capacity) throw modelError('boh_role_capacity_invalid', { roleId: id });
      if (seen.has(id)) throw modelError('boh_role_id_duplicate', { roleId: id });
      seen.add(id);
      return {
        id,
        label,
        capacity,
        order: finiteNumber(candidate.order, index + 1),
      };
    })
    .sort((left, right) => left.order - right.order || compareText(left.id, right.id));
  const seatCount = groups.reduce((total, group) => total + group.capacity, 0);
  if (seatCount !== rosterSize) {
    throw modelError('boh_role_capacity_total_invalid', {
      expected: rosterSize,
      actual: seatCount,
    });
  }
  return groups;
}

export function createBohSeatTemplate(roleGroups = BOH_DEFAULT_ROLE_GROUPS, options = {}) {
  const groups = normalizeBohRoleGroups(roleGroups, options);
  const seats = [];
  groups.forEach((group) => {
    for (let roleSeat = 1; roleSeat <= group.capacity; roleSeat += 1) {
      seats.push({
        seatNumber: seats.length + 1,
        roleGroupId: group.id,
        roleLabel: group.label,
        roleSeat,
      });
    }
  });
  return seats;
}

function normalizedRoleIds(value) {
  return normalizeStringList(value).map((entry) => normalizeBohId(entry));
}

function coverageInputForPlayer(options, playerId) {
  const source = options.roleCoverage;
  if (source instanceof Map) return source.get(playerId);
  if (source && typeof source === 'object') return source[playerId];
  return undefined;
}

function draftTotalCastlePowerInput(input, nestedSignup) {
  const outerStats = input.stats && typeof input.stats === 'object' ? input.stats : {};
  const nestedStats =
    nestedSignup?.stats && typeof nestedSignup.stats === 'object' ? nestedSignup.stats : {};
  return firstDefined(
    input.totalCastlePower,
    input.totalPower,
    outerStats.totalCastlePower,
    outerStats.totalPower,
    nestedStats.totalCastlePower,
    nestedStats.totalPower,
    nestedSignup?.totalCastlePower,
    nestedSignup?.totalPower
  );
}

function normalizeBohDraftPlayer(input = {}, options = {}) {
  const nestedSignup =
    input.signup && typeof input.signup === 'object' && !Array.isArray(input.signup)
      ? input.signup
      : null;
  const signupSource = nestedSignup
    ? {
        ...nestedSignup,
        playerId: firstDefined(input.playerId, input.id, nestedSignup.playerId, nestedSignup.id),
        gameName: firstDefined(
          input.gameName,
          input.name,
          nestedSignup.gameName,
          nestedSignup.name
        ),
      }
    : input;
  const normalizedSignup = normalizeBohSignup(signupSource, options);
  const totalCastlePower = Math.min(
    BOH_MAX_TOTAL_CASTLE_POWER,
    nonNegativeNumber(draftTotalCastlePowerInput(input, nestedSignup))
  );
  const signup = {
    ...normalizedSignup,
    stats: { ...normalizedSignup.stats, totalCastlePower },
  };
  const externalCoverage = coverageInputForPlayer(options, signup.playerId);
  const coverage = Array.isArray(externalCoverage)
    ? { eligibleRoleIds: externalCoverage }
    : externalCoverage && typeof externalCoverage === 'object'
      ? externalCoverage
      : {};
  const eligibleRoleIds = normalizedRoleIds(
    firstDefined(
      coverage.eligibleRoleIds,
      coverage.eligibleRoles,
      input.eligibleRoleIds,
      input.eligibleRoles,
      signup.eligibleRoleIds
    )
  );
  const rolePreferences = normalizedRoleIds(
    firstDefined(
      coverage.rolePreferences,
      coverage.preferredRoles,
      input.rolePreferences,
      signup.rolePreferences
    )
  );
  const suppliedBreakdown = input.scoreBreakdown || input.scoring || null;
  let score;
  let scoreBreakdown;
  if (input.score !== undefined && input.score !== null && input.score !== '') {
    score = finiteNumber(input.score);
    scoreBreakdown = suppliedBreakdown;
  } else if (suppliedBreakdown && Number.isFinite(Number(suppliedBreakdown.total))) {
    score = finiteNumber(suppliedBreakdown.total);
    scoreBreakdown = suppliedBreakdown;
  } else {
    scoreBreakdown = scoreBohSignup(signup, options.scoringProfile, options);
    score = scoreBreakdown.total;
  }
  return {
    playerId: signup.playerId,
    gameName: signup.gameName,
    signup,
    score,
    totalCastlePower,
    scoreBreakdown,
    eligibleRoleIds,
    rolePreferences,
  };
}

function normalizeBohTeamCount(value = BOH_TEAM_COUNT) {
  const teamCount = typeof value === 'string' ? Number(normalizeNumericText(value)) : value;
  if (
    !Number.isInteger(teamCount) ||
    teamCount < BOH_MIN_TEAM_COUNT ||
    teamCount > BOH_TEAM_COUNT
  ) {
    throw modelError('boh_team_count_invalid', {
      min: BOH_MIN_TEAM_COUNT,
      max: BOH_TEAM_COUNT,
      actual: value,
    });
  }
  return teamCount;
}

function normalizeBohBalanceMetric(value = 'score') {
  const balanceMetric = asText(value);
  if (!BOH_BALANCE_METRICS.has(balanceMetric)) {
    throw modelError('boh_balance_metric_invalid', { balanceMetric: value });
  }
  return balanceMetric;
}

function normalizedTeamNumber(value) {
  const teamNumber = typeof value === 'string' ? Number(normalizeNumericText(value)) : value;
  return Number.isInteger(teamNumber) && teamNumber >= 1 && teamNumber <= BOH_TEAM_COUNT
    ? teamNumber
    : null;
}

function normalizeTeamDefinitionNumber(value, index) {
  if (value === undefined || value === null || value === '') return index + 1;
  const teamNumber = normalizedTeamNumber(value);
  if (teamNumber === null) {
    throw modelError('boh_team_number_invalid', {
      min: 1,
      max: BOH_TEAM_COUNT,
      actual: value,
    });
  }
  return teamNumber;
}

function normalizeTeamDefinitions(input, teamCount) {
  const source =
    Array.isArray(input) && input.length
      ? input
      : Array.from({ length: teamCount }, (_, index) => ({
          id: `team-${index + 1}`,
          label: `Team ${index + 1}`,
          number: index + 1,
        }));
  if (source.length !== teamCount) {
    throw modelError('boh_team_count_invalid', { expected: teamCount, actual: source.length });
  }
  const seen = new Set();
  const seenNumbers = new Set();
  return source.map((entry, index) => {
    const candidate = typeof entry === 'string' ? { id: entry, label: entry } : entry || {};
    const id = normalizeBohId(candidate.id || candidate.teamId, `team-${index + 1}`);
    if (seen.has(id)) throw modelError('boh_team_id_duplicate', { teamId: id });
    seen.add(id);
    const number = normalizeTeamDefinitionNumber(
      firstDefined(candidate.number, candidate.teamNumber),
      index
    );
    if (seenNumbers.has(number)) {
      throw modelError('boh_team_number_duplicate', { teamNumber: number });
    }
    seenNumbers.add(number);
    return {
      id,
      label: normalizeBohName(candidate.label || candidate.name || `Team ${index + 1}`),
      number,
    };
  });
}

function lockEntries(input, invalidCode = 'boh_locked_assignments_invalid') {
  if (!input) return [];
  if (input instanceof Map) {
    return [...input.entries()].map(([playerId, value]) => ({ playerId, value }));
  }
  if (Array.isArray(input)) {
    return input.map((value) => ({ playerId: value?.playerId || value?.id, value }));
  }
  if (typeof input === 'object') {
    return Object.entries(input).map(([playerId, value]) => ({ playerId, value }));
  }
  throw modelError(invalidCode);
}

function resolveAssignmentTeam(value, teamById, teamByNumber, codePrefix, playerId) {
  const candidate = value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  const hasTeamId = candidate?.teamId !== undefined && candidate?.teamId !== null;
  const hasTeamNumber = candidate?.teamNumber !== undefined && candidate?.teamNumber !== null;
  const unknown = (rawTeam) => {
    throw modelError(`${codePrefix}_team_unknown`, { playerId, teamId: rawTeam });
  };

  if (hasTeamId || hasTeamNumber) {
    let resolved = null;
    if (hasTeamId) {
      resolved = teamById.get(normalizeBohId(candidate.teamId));
      if (!resolved) unknown(candidate.teamId);
    }
    if (hasTeamNumber) {
      const teamNumber = normalizedTeamNumber(candidate.teamNumber);
      const numbered = teamNumber === null ? null : teamByNumber.get(teamNumber);
      if (!numbered) unknown(candidate.teamNumber);
      if (resolved && resolved.id !== numbered.id) {
        throw modelError(`${codePrefix}_team_ambiguous`, {
          playerId,
          teamId: candidate.teamId,
          teamNumber,
        });
      }
      resolved = numbered;
    }
    return resolved;
  }

  const rawTeam = candidate ? candidate.team : value;
  const byId = teamById.get(normalizeBohId(rawTeam)) || null;
  const teamNumber = normalizedTeamNumber(rawTeam);
  const byNumber = teamNumber === null ? null : teamByNumber.get(teamNumber) || null;
  if (byId && byNumber && byId.id !== byNumber.id) {
    throw modelError(`${codePrefix}_team_ambiguous`, { playerId, teamId: rawTeam, teamNumber });
  }
  const resolved = byId || byNumber;
  if (!resolved) unknown(rawTeam);
  return resolved;
}

function normalizeLockedAssignments(input, teams, seatTemplate) {
  const teamById = new Map(teams.map((team) => [team.id, team]));
  const teamByNumber = new Map(teams.map((team) => [team.number, team]));
  const roleIds = new Set(seatTemplate.map((seat) => seat.roleGroupId));
  const locks = new Map();
  lockEntries(input).forEach(({ playerId: rawPlayerId, value }) => {
    const candidate =
      typeof value === 'string' || typeof value === 'number' ? { teamId: value } : value || {};
    const playerId = normalizeBohId(rawPlayerId || candidate.playerId || candidate.id);
    if (!playerId) throw modelError('boh_locked_player_required');
    if (locks.has(playerId)) throw modelError('boh_locked_player_duplicate', { playerId });
    const team = resolveAssignmentTeam(value, teamById, teamByNumber, 'boh_locked', playerId);
    const seatNumber = candidate.seatNumber
      ? nonNegativeInteger(candidate.seatNumber)
      : candidate.seat
        ? nonNegativeInteger(candidate.seat)
        : null;
    if (seatNumber && !seatTemplate.some((seat) => seat.seatNumber === seatNumber)) {
      throw modelError('boh_locked_seat_unknown', { playerId, seatNumber });
    }
    const roleGroupId = candidate.roleGroupId
      ? normalizeBohId(candidate.roleGroupId)
      : candidate.roleId
        ? normalizeBohId(candidate.roleId)
        : null;
    if (roleGroupId && !roleIds.has(roleGroupId)) {
      throw modelError('boh_locked_role_unknown', { playerId, roleGroupId });
    }
    const seatRole = seatTemplate.find((seat) => seat.seatNumber === seatNumber)?.roleGroupId;
    if (seatRole && roleGroupId && seatRole !== roleGroupId) {
      throw modelError('boh_locked_seat_role_conflict', {
        playerId,
        seatNumber,
        roleGroupId,
      });
    }
    locks.set(playerId, {
      playerId,
      teamId: team.id,
      seatNumber,
      roleGroupId: roleGroupId || seatRole || null,
    });
  });
  return locks;
}

function normalizeForcedTeamAssignments(input, teams) {
  const teamById = new Map(teams.map((team) => [team.id, team]));
  const teamByNumber = new Map(teams.map((team) => [team.number, team]));
  const assignments = new Map();
  lockEntries(input, 'boh_forced_assignments_invalid').forEach(
    ({ playerId: rawPlayerId, value }) => {
      const candidate =
        typeof value === 'string' || typeof value === 'number' ? { teamId: value } : value || {};
      const playerId = normalizeBohId(rawPlayerId || candidate.playerId || candidate.id);
      if (!playerId) throw modelError('boh_forced_player_required');
      if (assignments.has(playerId)) {
        throw modelError('boh_forced_player_duplicate', { playerId });
      }
      const team = resolveAssignmentTeam(value, teamById, teamByNumber, 'boh_forced', playerId);
      assignments.set(playerId, { playerId, teamId: team.id });
    }
  );
  return assignments;
}

function rolePreferenceRank(player, roleGroupId) {
  const index = player.rolePreferences.indexOf(roleGroupId);
  return index < 0 ? player.rolePreferences.length + 1 : index;
}

function createDraftSlots(teams, seatTemplate) {
  return teams.flatMap((team, teamIndex) =>
    seatTemplate.map((seat) => ({
      ...seat,
      teamId: team.id,
      teamIndex,
      slotId: `${team.id}:${seat.seatNumber}`,
    }))
  );
}

function slotAllowedForPlayer(player, slot, constraint, knownRoleIds) {
  if (constraint?.teamId && constraint.teamId !== slot.teamId) return false;
  if (constraint?.seatNumber && constraint.seatNumber !== slot.seatNumber) return false;
  if (constraint?.roleGroupId && constraint.roleGroupId !== slot.roleGroupId) return false;
  if (player.eligibleRoleIds.length) {
    const knownEligibility = player.eligibleRoleIds.filter((roleId) => knownRoleIds.has(roleId));
    if (!knownEligibility.includes(slot.roleGroupId)) return false;
  }
  return true;
}

function balanceValueForPlayer(player, balanceMetric) {
  return balanceMetric === 'totalPower' ? player.totalCastlePower : player.score;
}

function teamBalanceTotals(slots, slotToPlayer, playersById, teamCount, balanceMetric) {
  const totals = Array.from({ length: teamCount }, () => 0);
  slots.forEach((slot, index) => {
    const playerId = slotToPlayer[index];
    const player = playersById.get(playerId);
    if (playerId && player) {
      totals[slot.teamIndex] += balanceValueForPlayer(player, balanceMetric);
    }
  });
  return totals;
}

function balancedAxisTotals(slots, slotToPlayer, playersById, teamCount, valueForPlayer) {
  const totals = Array.from({ length: teamCount }, () => 0);
  slots.forEach((slot, index) => {
    const playerId = slotToPlayer[index];
    const player = playersById.get(playerId);
    if (playerId && player) totals[slot.teamIndex] += valueForPlayer(player);
  });
  return totals;
}

function balancedSwapPenalty(axes, teamIndexes) {
  return axes.reduce((total, axis) => {
    if (!(axis.mean > 0)) return total;
    return (
      total +
      teamIndexes.reduce((axisTotal, teamIndex) => {
        const normalizedDeviation = (axis.totals[teamIndex] - axis.mean) / axis.mean;
        return axisTotal + normalizedDeviation ** 2;
      }, 0)
    );
  }, 0);
}

function balancedAssignmentPenalty(slots, slotToPlayer, playersById, teamCount) {
  const teamIndexes = Array.from({ length: teamCount }, (_, index) => index);
  return balancedSwapPenalty(
    [
      {
        totals: balancedAxisTotals(
          slots,
          slotToPlayer,
          playersById,
          teamCount,
          (player) => player.score
        ),
        mean: [...playersById.values()].reduce((sum, player) => sum + player.score, 0) / teamCount,
      },
      {
        totals: balancedAxisTotals(
          slots,
          slotToPlayer,
          playersById,
          teamCount,
          (player) => player.totalCastlePower
        ),
        mean:
          [...playersById.values()].reduce((sum, player) => sum + player.totalCastlePower, 0) /
          teamCount,
      },
    ],
    teamIndexes
  );
}

function draftAssignmentKey(slotToPlayer) {
  return JSON.stringify(slotToPlayer.map((playerId) => String(playerId ?? '')));
}

function optimizeDraftSwaps({
  slots,
  slotToPlayer,
  playerToSlot,
  allowedSlots,
  playersById,
  teamCount,
  balanceMetric,
}) {
  const balanceTotal = [...playersById.values()].reduce(
    (sum, player) => sum + balanceValueForPlayer(player, balanceMetric),
    0
  );
  const mean = balanceTotal / teamCount;
  const balancedAxes =
    balanceMetric === 'balanced'
      ? [
          {
            mean:
              [...playersById.values()].reduce((sum, player) => sum + player.score, 0) / teamCount,
            valueForPlayer: (player) => player.score,
          },
          {
            mean:
              [...playersById.values()].reduce((sum, player) => sum + player.totalCastlePower, 0) /
              teamCount,
            valueForPlayer: (player) => player.totalCastlePower,
          },
        ]
      : null;
  const maxPasses = 2000;
  for (let pass = 0; pass < maxPasses; pass += 1) {
    const totals = teamBalanceTotals(slots, slotToPlayer, playersById, teamCount, balanceMetric);
    if (balancedAxes) {
      balancedAxes.forEach((axis) => {
        axis.totals = balancedAxisTotals(
          slots,
          slotToPlayer,
          playersById,
          teamCount,
          axis.valueForPlayer
        );
      });
    }
    let best = null;
    for (let leftIndex = 0; leftIndex < slots.length; leftIndex += 1) {
      const leftSlot = slots[leftIndex];
      const leftPlayerId = slotToPlayer[leftIndex];
      const leftPlayer = playersById.get(leftPlayerId);
      if (!leftPlayer) continue;
      for (let rightIndex = leftIndex + 1; rightIndex < slots.length; rightIndex += 1) {
        const rightSlot = slots[rightIndex];
        if (leftSlot.teamIndex === rightSlot.teamIndex) continue;
        const rightPlayerId = slotToPlayer[rightIndex];
        const rightPlayer = playersById.get(rightPlayerId);
        if (!rightPlayer) continue;
        if (!allowedSlots.get(leftPlayerId)?.has(rightIndex)) continue;
        if (!allowedSlots.get(rightPlayerId)?.has(leftIndex)) continue;

        let oldPenalty;
        let newPenalty;
        if (balancedAxes) {
          const teamIndexes = [leftSlot.teamIndex, rightSlot.teamIndex];
          oldPenalty = balancedSwapPenalty(balancedAxes, teamIndexes);
          newPenalty = balancedAxes.reduce((penalty, axis) => {
            if (!(axis.mean > 0)) return penalty;
            const leftValue = axis.valueForPlayer(leftPlayer);
            const rightValue = axis.valueForPlayer(rightPlayer);
            const leftNext = axis.totals[leftSlot.teamIndex] - leftValue + rightValue;
            const rightNext = axis.totals[rightSlot.teamIndex] - rightValue + leftValue;
            return (
              penalty +
              ((leftNext - axis.mean) / axis.mean) ** 2 +
              ((rightNext - axis.mean) / axis.mean) ** 2
            );
          }, 0);
        } else {
          const leftValue = balanceValueForPlayer(leftPlayer, balanceMetric);
          const rightValue = balanceValueForPlayer(rightPlayer, balanceMetric);

          oldPenalty =
            (totals[leftSlot.teamIndex] - mean) ** 2 + (totals[rightSlot.teamIndex] - mean) ** 2;
          const leftNext = totals[leftSlot.teamIndex] - leftValue + rightValue;
          const rightNext = totals[rightSlot.teamIndex] - rightValue + leftValue;
          newPenalty = (leftNext - mean) ** 2 + (rightNext - mean) ** 2;
        }
        const improvement = oldPenalty - newPenalty;
        if (!(improvement > 1e-9)) continue;

        const currentPreference =
          rolePreferenceRank(leftPlayer, leftSlot.roleGroupId) +
          rolePreferenceRank(rightPlayer, rightSlot.roleGroupId);
        const nextPreference =
          rolePreferenceRank(leftPlayer, rightSlot.roleGroupId) +
          rolePreferenceRank(rightPlayer, leftSlot.roleGroupId);
        const candidate = {
          leftIndex,
          rightIndex,
          improvement,
          preferenceDelta: nextPreference - currentPreference,
          key: `${leftPlayerId}|${rightPlayerId}|${leftSlot.slotId}|${rightSlot.slotId}`,
        };
        if (
          !best ||
          candidate.improvement > best.improvement + 1e-9 ||
          (Math.abs(candidate.improvement - best.improvement) <= 1e-9 &&
            (candidate.preferenceDelta < best.preferenceDelta ||
              (candidate.preferenceDelta === best.preferenceDelta &&
                compareText(candidate.key, best.key) < 0)))
        ) {
          best = candidate;
        }
      }
    }
    if (!best) break;
    const leftPlayerId = slotToPlayer[best.leftIndex];
    const rightPlayerId = slotToPlayer[best.rightIndex];
    slotToPlayer[best.leftIndex] = rightPlayerId;
    slotToPlayer[best.rightIndex] = leftPlayerId;
    playerToSlot.set(leftPlayerId, best.rightIndex);
    playerToSlot.set(rightPlayerId, best.leftIndex);
  }
}

function createDraftAssignment({ slots, players, playersById, balanceMetric }) {
  const orderedPlayers = players.slice().sort((left, right) => {
    const constrained = left._orderedSlots.length - right._orderedSlots.length;
    if (constrained) return constrained;
    const preferenceCount = left.rolePreferences.length - right.rolePreferences.length;
    if (preferenceCount) return preferenceCount;
    const balanceOrder =
      balanceValueForPlayer(right, balanceMetric) - balanceValueForPlayer(left, balanceMetric);
    return balanceOrder || compareText(left.playerId, right.playerId);
  });
  const slotToPlayer = Array.from({ length: slots.length }, () => null);
  const playerToSlot = new Map();

  function trySeat(player, seenSlots, seenPlayers) {
    if (seenPlayers.has(player.playerId)) return false;
    seenPlayers.add(player.playerId);
    for (const slotIndex of player._orderedSlots) {
      if (seenSlots.has(slotIndex)) continue;
      seenSlots.add(slotIndex);
      const occupantId = slotToPlayer[slotIndex];
      if (!occupantId) {
        slotToPlayer[slotIndex] = player.playerId;
        playerToSlot.set(player.playerId, slotIndex);
        return true;
      }
      const occupant = playersById.get(occupantId);
      if (occupant && trySeat(occupant, seenSlots, seenPlayers)) {
        slotToPlayer[slotIndex] = player.playerId;
        playerToSlot.set(player.playerId, slotIndex);
        return true;
      }
    }
    return false;
  }

  const unmatched = [];
  orderedPlayers.forEach((player) => {
    if (!trySeat(player, new Set(), new Set())) unmatched.push(player.playerId);
  });
  if (unmatched.length || playerToSlot.size !== players.length) {
    throw modelError('boh_role_coverage_unavailable', { unmatchedPlayerIds: unmatched });
  }
  return { slotToPlayer, playerToSlot };
}

function createOptimizedDraftAssignment({
  slots,
  players,
  playersById,
  allowedSlots,
  teamCount,
  seedMetric,
  balanceMetric,
}) {
  const assignment = createDraftAssignment({
    slots,
    players,
    playersById,
    balanceMetric: seedMetric,
  });
  if (seedMetric !== balanceMetric) {
    optimizeDraftSwaps({
      slots,
      ...assignment,
      allowedSlots,
      playersById,
      teamCount,
      balanceMetric: seedMetric,
    });
  }
  optimizeDraftSwaps({
    slots,
    ...assignment,
    allowedSlots,
    playersById,
    teamCount,
    balanceMetric,
  });
  return assignment;
}

function createBalancedDraftAssignment({ slots, players, playersById, allowedSlots, teamCount }) {
  const candidates = ['score', 'totalPower', 'balanced'].map((seedMetric) => {
    const assignment = createOptimizedDraftAssignment({
      slots,
      players,
      playersById,
      allowedSlots,
      teamCount,
      seedMetric,
      balanceMetric: 'balanced',
    });
    return {
      ...assignment,
      penalty: balancedAssignmentPenalty(slots, assignment.slotToPlayer, playersById, teamCount),
      key: draftAssignmentKey(assignment.slotToPlayer),
    };
  });
  candidates.sort((left, right) => {
    if (left.penalty !== right.penalty) return left.penalty < right.penalty ? -1 : 1;
    return compareText(left.key, right.key);
  });
  return candidates[0];
}

/**
 * Deterministically allocates the exact field into two to six 12-seat teams.
 * `eligibleRoleIds` are hard constraints; `rolePreferences` are soft ordering.
 * Locked assignments may pin a player to a team, role, or exact seat; forced
 * assignments constrain only a team and do not lock the resulting seat.
 */
export function balanceBohTeams(playersInput = [], options = {}) {
  const teamCount = normalizeBohTeamCount(options.teamCount);
  const rosterSize = BOH_TEAM_SIZE;
  const fieldSize = teamCount * rosterSize;
  const balanceMetric = normalizeBohBalanceMetric(options.balanceMetric);
  if (!Array.isArray(playersInput) || playersInput.length !== fieldSize) {
    throw modelError('boh_field_size_invalid', {
      expected: fieldSize,
      actual: Array.isArray(playersInput) ? playersInput.length : 0,
    });
  }
  const roleGroups = normalizeBohRoleGroups(options.roleGroups, { rosterSize });
  const seatTemplate = createBohSeatTemplate(roleGroups, { rosterSize });
  const teams = normalizeTeamDefinitions(options.teams, teamCount);
  const players = playersInput.map((player) => normalizeBohDraftPlayer(player, options));
  const playersById = new Map();
  players.forEach((player) => {
    if (!player.playerId) throw modelError('boh_player_identity_required');
    if (playersById.has(player.playerId)) {
      throw modelError('boh_player_id_duplicate', { playerId: player.playerId });
    }
    playersById.set(player.playerId, player);
  });
  const locks = normalizeLockedAssignments(options.lockedAssignments, teams, seatTemplate);
  const forcedTeamAssignments = normalizeForcedTeamAssignments(
    options.forcedTeamAssignments,
    teams
  );
  locks.forEach((lock, playerId) => {
    if (!playersById.has(playerId)) {
      throw modelError('boh_locked_player_unknown', { playerId });
    }
  });
  forcedTeamAssignments.forEach((assignment, playerId) => {
    if (!playersById.has(playerId)) {
      throw modelError('boh_forced_player_unknown', { playerId });
    }
    const lock = locks.get(playerId);
    if (lock && lock.teamId !== assignment.teamId) {
      throw modelError('boh_forced_locked_team_conflict', {
        playerId,
        lockedTeamId: lock.teamId,
        forcedTeamId: assignment.teamId,
      });
    }
  });

  const knownRoleIds = new Set(roleGroups.map((group) => group.id));
  players.forEach((player) => {
    const unknown = player.eligibleRoleIds.filter((roleId) => !knownRoleIds.has(roleId));
    if (unknown.length) {
      throw modelError('boh_player_role_unknown', { playerId: player.playerId, roleIds: unknown });
    }
  });

  const slots = createDraftSlots(teams, seatTemplate);
  const allowedSlots = new Map();
  players.forEach((player) => {
    const constraint = locks.get(player.playerId) || forcedTeamAssignments.get(player.playerId);
    const allowed = slots
      .map((slot, index) => ({ slot, index }))
      .filter(({ slot }) => slotAllowedForPlayer(player, slot, constraint, knownRoleIds))
      .sort((left, right) => {
        const roleOrder =
          rolePreferenceRank(player, left.slot.roleGroupId) -
          rolePreferenceRank(player, right.slot.roleGroupId);
        return roleOrder || left.index - right.index;
      })
      .map(({ index }) => index);
    if (!allowed.length) {
      throw modelError('boh_player_has_no_available_seat', { playerId: player.playerId });
    }
    allowedSlots.set(player.playerId, new Set(allowed));
    player._orderedSlots = allowed;
  });

  const assignment =
    balanceMetric === 'balanced'
      ? createBalancedDraftAssignment({
          slots,
          players,
          playersById,
          allowedSlots,
          teamCount,
        })
      : createOptimizedDraftAssignment({
          slots,
          players,
          playersById,
          allowedSlots,
          teamCount,
          seedMetric: balanceMetric,
          balanceMetric,
        });
  const { slotToPlayer } = assignment;

  const resultTeams = teams.map((team, teamIndex) => {
    const assignments = slots
      .map((slot, slotIndex) => ({ slot, slotIndex, playerId: slotToPlayer[slotIndex] }))
      .filter(({ slot }) => slot.teamIndex === teamIndex)
      .map(({ slot, playerId }) => {
        const player = playersById.get(playerId);
        return {
          playerId,
          gameName: player.gameName,
          score: player.score,
          totalCastlePower: player.totalCastlePower,
          scoreBreakdown: player.scoreBreakdown,
          signup: player.signup,
          seatNumber: slot.seatNumber,
          roleGroupId: slot.roleGroupId,
          roleLabel: slot.roleLabel,
          rolePreferred:
            !player.rolePreferences.length || player.rolePreferences.includes(slot.roleGroupId),
          locked: locks.has(playerId),
        };
      })
      .sort((left, right) => left.seatNumber - right.seatNumber);
    const totalScore = roundScore(
      assignments.reduce((total, assignment) => total + assignment.score, 0),
      3
    );
    const totalCastlePower = roundScore(
      assignments.reduce((total, assignment) => total + assignment.totalCastlePower, 0),
      3
    );
    return {
      ...team,
      players: assignments,
      totalScore,
      totalCastlePower,
      balanceTotal: balanceMetric === 'totalPower' ? totalCastlePower : totalScore,
      averageScore: roundScore(totalScore / rosterSize, 3),
    };
  });
  const scoreTotals = resultTeams.map((team) => team.totalScore);
  const powerTotals = resultTeams.map((team) => team.totalCastlePower);
  const balanceTotals = resultTeams.map((team) => team.balanceTotal);
  const meanTeamScore = roundScore(
    scoreTotals.reduce((total, score) => total + score, 0) / teamCount,
    3
  );
  const validation = validateBohTeamAssignments(resultTeams, {
    teamCount,
    roleGroups,
    expectedPlayerIds: players.map((player) => player.playerId),
  });
  if (!validation.valid) {
    throw modelError('boh_balanced_result_invalid', { validation });
  }
  return {
    teamCount,
    rosterSize,
    fieldSize,
    balanceMetric,
    roleGroups,
    teams: resultTeams,
    meanTeamScore,
    minTeamScore: Math.min(...scoreTotals),
    maxTeamScore: Math.max(...scoreTotals),
    scoreSpread: roundScore(Math.max(...scoreTotals) - Math.min(...scoreTotals), 3),
    powerSpread: roundScore(Math.max(...powerTotals) - Math.min(...powerTotals), 3),
    balanceSpread: roundScore(Math.max(...balanceTotals) - Math.min(...balanceTotals), 3),
    validation,
  };
}

/** Return structured errors instead of accepting an incomplete or duplicate field. */
export function validateBohTeamAssignments(teamsInput = [], options = {}) {
  const errors = [];
  let teamCount;
  try {
    teamCount = normalizeBohTeamCount(options.teamCount);
  } catch (error) {
    return {
      valid: false,
      errors: [{ code: error.code || 'boh_team_count_invalid' }],
      teamCount: Array.isArray(teamsInput) ? teamsInput.length : 0,
      playerCount: 0,
    };
  }
  const allowPartialTeams = options.allowPartialTeams === true;
  const fieldSize = teamCount * BOH_TEAM_SIZE;
  let roleGroups;
  try {
    roleGroups = normalizeBohRoleGroups(options.roleGroups, { rosterSize: BOH_TEAM_SIZE });
  } catch (error) {
    return {
      valid: false,
      errors: [{ code: error.code || 'boh_role_configuration_invalid' }],
      teamCount: Array.isArray(teamsInput) ? teamsInput.length : 0,
      playerCount: 0,
    };
  }
  const seatTemplate = createBohSeatTemplate(roleGroups);
  const expectedRoleBySeat = new Map(
    seatTemplate.map((seat) => [seat.seatNumber, seat.roleGroupId])
  );
  const teams = Array.isArray(teamsInput) ? teamsInput : [];
  if (teams.length !== teamCount) {
    errors.push({ code: 'boh_team_count_invalid', expected: teamCount, actual: teams.length });
  }
  const seenTeams = new Set();
  const seenTeamNumbers = new Set();
  const seenPlayers = new Map();
  let playerCount = 0;
  teams.forEach((team, teamIndex) => {
    const teamId = normalizeBohId(team?.id || team?.teamId, `team-${teamIndex + 1}`);
    if (seenTeams.has(teamId)) errors.push({ code: 'boh_team_id_duplicate', teamId });
    seenTeams.add(teamId);
    try {
      const teamNumber = normalizeTeamDefinitionNumber(
        firstDefined(team?.number, team?.teamNumber),
        teamIndex
      );
      if (seenTeamNumbers.has(teamNumber)) {
        errors.push({ code: 'boh_team_number_duplicate', teamId, teamNumber });
      }
      seenTeamNumbers.add(teamNumber);
    } catch (error) {
      errors.push({ code: error.code || 'boh_team_number_invalid', teamId });
    }
    const players = Array.isArray(team?.players)
      ? team.players
      : Array.isArray(team?.members)
        ? team.members
        : [];
    playerCount += players.length;
    if (
      players.length > BOH_TEAM_SIZE ||
      (!allowPartialTeams && players.length !== BOH_TEAM_SIZE)
    ) {
      errors.push({
        code: 'boh_team_size_invalid',
        teamId,
        expected: BOH_TEAM_SIZE,
        actual: players.length,
      });
    }
    const seenSeats = new Set();
    const roleCounts = new Map(roleGroups.map((group) => [group.id, 0]));
    players.forEach((player) => {
      const playerId = normalizeBohId(player?.playerId || player?.id || player?.signup?.playerId);
      if (!playerId) {
        errors.push({ code: 'boh_player_identity_required', teamId });
      } else if (seenPlayers.has(playerId)) {
        errors.push({
          code: 'boh_player_id_duplicate',
          playerId,
          teamId,
          firstTeamId: seenPlayers.get(playerId),
        });
      } else {
        seenPlayers.set(playerId, teamId);
      }
      const seatNumber = nonNegativeInteger(player?.seatNumber || player?.seat);
      if (!expectedRoleBySeat.has(seatNumber)) {
        errors.push({ code: 'boh_seat_number_invalid', teamId, playerId, seatNumber });
      } else if (seenSeats.has(seatNumber)) {
        errors.push({ code: 'boh_seat_number_duplicate', teamId, seatNumber });
      } else {
        seenSeats.add(seatNumber);
      }
      const expectedRole = expectedRoleBySeat.get(seatNumber);
      const roleGroupId = normalizeBohId(player?.roleGroupId || expectedRole);
      if (expectedRole && roleGroupId !== expectedRole) {
        errors.push({
          code: 'boh_seat_role_mismatch',
          teamId,
          playerId,
          seatNumber,
          expectedRole,
          actualRole: roleGroupId,
        });
      }
      if (roleCounts.has(roleGroupId)) {
        roleCounts.set(roleGroupId, roleCounts.get(roleGroupId) + 1);
      }
    });
    roleGroups.forEach((group) => {
      if (!allowPartialTeams && roleCounts.get(group.id) !== group.capacity) {
        errors.push({
          code: 'boh_role_coverage_invalid',
          teamId,
          roleGroupId: group.id,
          expected: group.capacity,
          actual: roleCounts.get(group.id),
        });
      }
    });
  });
  if (!allowPartialTeams && playerCount !== fieldSize) {
    errors.push({ code: 'boh_field_size_invalid', expected: fieldSize, actual: playerCount });
  }
  if (options.expectedPlayerIds) {
    const expected = new Set(options.expectedPlayerIds.map((value) => normalizeBohId(value)));
    expected.forEach((playerId) => {
      if (!seenPlayers.has(playerId)) errors.push({ code: 'boh_player_missing', playerId });
    });
    seenPlayers.forEach((_, playerId) => {
      if (!expected.has(playerId)) errors.push({ code: 'boh_player_unexpected', playerId });
    });
  }
  return {
    valid: errors.length === 0,
    errors,
    teamCount: teams.length,
    playerCount,
    uniquePlayerCount: seenPlayers.size,
  };
}

function normalizeJsonValue(value, depth = 0) {
  if (depth > 8 || value === undefined || typeof value === 'function') return undefined;
  if (value === null || typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
  if (typeof value === 'string') return value.normalize('NFKC').trim();
  if (Array.isArray(value)) {
    return value
      .map((entry) => normalizeJsonValue(entry, depth + 1))
      .filter((entry) => entry !== undefined);
  }
  if (typeof value === 'object') {
    const output = {};
    Object.entries(value).forEach(([key, entry]) => {
      const safeKey = asText(key);
      const safeValue = normalizeJsonValue(entry, depth + 1);
      if (safeKey && safeValue !== undefined) output[safeKey] = safeValue;
    });
    return output;
  }
  return undefined;
}

function normalizeBohInstruction(value) {
  if (typeof value === 'string') return { summary: value.normalize('NFKC').trim() };
  const normalized = normalizeJsonValue(value);
  return normalized && typeof normalized === 'object' && !Array.isArray(normalized)
    ? normalized
    : {};
}

function normalizeBohPhases(input) {
  const source = Array.isArray(input) && input.length ? input : BOH_DEFAULT_PHASES;
  const seen = new Set();
  return source
    .map((entry, index) => {
      const candidate = entry || {};
      const startMinute = finiteNumber(candidate.startMinute ?? candidate.start, 0);
      const endMinute = finiteNumber(candidate.endMinute ?? candidate.end, startMinute);
      const id = normalizeBohId(candidate.id, `phase-${startMinute}-${endMinute}`);
      if (seen.has(id)) throw modelError('boh_phase_id_duplicate', { phaseId: id });
      if (!(endMinute > startMinute) || startMinute < 0) {
        throw modelError('boh_phase_range_invalid', { phaseId: id });
      }
      seen.add(id);
      return {
        id,
        label: normalizeBohName(candidate.label || `${startMinute}–${endMinute} Minutes`),
        startMinute,
        endMinute,
        order: finiteNumber(candidate.order, index + 1),
      };
    })
    .sort(
      (left, right) =>
        left.order - right.order ||
        left.startMinute - right.startMinute ||
        compareText(left.id, right.id)
    );
}

function normalizeBohLegions(input) {
  const source = Array.isArray(input) && input.length ? input : BOH_DEFAULT_LEGIONS;
  const seen = new Set();
  return source
    .map((entry, index) => {
      const candidate = typeof entry === 'string' ? { id: entry, label: entry } : entry || {};
      const id = normalizeBohId(candidate.id, `legion-${index + 1}`);
      if (seen.has(id)) throw modelError('boh_legion_id_duplicate', { legionId: id });
      seen.add(id);
      return {
        id,
        label: normalizeBohName(candidate.label || candidate.name || `Legion ${index + 1}`),
        order: finiteNumber(candidate.order, index + 1),
      };
    })
    .sort((left, right) => left.order - right.order || compareText(left.id, right.id));
}

function objectiveCoordinate(value, axis, objectiveId) {
  if (value === undefined || value === null || value === '') return null;
  const coordinate = Number(value);
  if (!Number.isFinite(coordinate) || coordinate < 0 || coordinate > 100) {
    throw modelError('boh_objective_coordinate_invalid', { objectiveId, axis });
  }
  return coordinate;
}

/** Normalize admin-authored schematic anchors without inventing map positions. */
export function normalizeBohObjectives(input = []) {
  if (!Array.isArray(input)) throw modelError('boh_objectives_invalid');
  if (input.length > 64) throw modelError('boh_objective_count_invalid', { maximum: 64 });
  const seen = new Set();
  return input.map((entry, index) => {
    const candidate = entry || {};
    const id = normalizeBohId(candidate.id || candidate.objectiveId, `objective-${index + 1}`);
    if (seen.has(id)) throw modelError('boh_objective_id_duplicate', { objectiveId: id });
    seen.add(id);
    const code = boundedPlainText(candidate.code, 24, 'objectiveCode');
    const label = boundedPlainText(
      candidate.label || candidate.name || code || id,
      120,
      'objectiveLabel'
    );
    return {
      id,
      code,
      label,
      type: boundedPlainText(candidate.type || candidate.kind || 'objective', 32, 'objectiveType'),
      x: objectiveCoordinate(candidate.x, 'x', id),
      y: objectiveCoordinate(candidate.y, 'y', id),
      order: finiteNumber(candidate.order, index + 1),
    };
  });
}

function ruleReference(value, known, type) {
  const id = normalizeBohId(value || '*', '*');
  if (id !== '*' && !known.has(id)) {
    throw modelError(`boh_${type}_unknown`, { [`${type}Id`]: id });
  }
  return id;
}

function normalizePlanRules(source, type, context) {
  if (!source) return [];
  const records = Array.isArray(source)
    ? source
    : Object.entries(source).map(([id, value]) => ({ id, ...(value || {}) }));
  return records.map((entry, index) => {
    const candidate = entry || {};
    const base = {
      id: normalizeBohId(candidate.id, `${type}-${index + 1}`),
      phaseId: ruleReference(
        candidate.phaseId || candidate.phase || '*',
        context.phaseIds,
        'phase'
      ),
      legionId: ruleReference(
        candidate.legionId || candidate.legion || '*',
        context.legionIds,
        'legion'
      ),
      teamId: candidate.teamId ? normalizeBohId(candidate.teamId) : '*',
      order: finiteNumber(candidate.order, index + 1),
      instruction: normalizeBohInstruction(
        candidate.instruction ?? candidate.instructions ?? candidate.content ?? candidate.text
      ),
    };
    if (type === 'role-default') {
      const roleGroupId = normalizeBohId(candidate.roleGroupId || candidate.roleId);
      if (!context.roleIds.has(roleGroupId)) {
        throw modelError('boh_role_unknown', { roleGroupId });
      }
      base.roleGroupId = roleGroupId;
    } else if (type === 'seat-override') {
      const seatNumber = nonNegativeInteger(candidate.seatNumber || candidate.seat);
      if (seatNumber < 1 || seatNumber > context.rosterSize) {
        throw modelError('boh_seat_number_invalid', { seatNumber });
      }
      base.seatNumber = seatNumber;
    } else if (type === 'player-override') {
      const playerId = normalizeBohId(candidate.playerId || candidate.id);
      if (!playerId) throw modelError('boh_player_identity_required');
      base.playerId = playerId;
    }
    return base;
  });
}

function normalizeRotations(source, context) {
  if (!source) return [];
  const records = Array.isArray(source) ? source : Object.values(source);
  return records.map((entry, index) => {
    const candidate = entry || {};
    const playerId = normalizeBohId(candidate.playerId || candidate.id);
    const seatNumber = nonNegativeInteger(
      candidate.seatNumber || candidate.targetSeatNumber || candidate.seat
    );
    if (!playerId) throw modelError('boh_rotation_player_required');
    if (seatNumber < 1 || seatNumber > context.rosterSize) {
      throw modelError('boh_rotation_seat_invalid', { playerId, seatNumber });
    }
    return {
      id: normalizeBohId(candidate.rotationId || candidate.id, `rotation-${index + 1}`),
      phaseId: ruleReference(
        candidate.phaseId || candidate.phase || '*',
        context.phaseIds,
        'phase'
      ),
      legionId: ruleReference(
        candidate.legionId || candidate.legion || '*',
        context.legionIds,
        'legion'
      ),
      teamId: candidate.teamId ? normalizeBohId(candidate.teamId) : '*',
      playerId,
      seatNumber,
      order: finiteNumber(candidate.order, index + 1),
    };
  });
}

function planBoundedInteger(value, field, minimum, maximum, options = {}) {
  if (value === undefined || value === null || value === '') {
    if (options.optional) return null;
    throw modelError('boh_plan_integer_invalid', { field, minimum, maximum });
  }
  const parsed = typeof value === 'number' ? value : Number(normalizeNumericText(String(value)));
  if (!Number.isInteger(parsed) || parsed < minimum || parsed > maximum) {
    throw modelError('boh_plan_integer_invalid', { field, minimum, maximum });
  }
  return parsed;
}

function planBoundedOrder(value, index, field) {
  const parsed = value === undefined || value === null || value === '' ? index + 1 : Number(value);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100_000) {
    throw modelError('boh_plan_order_invalid', { field });
  }
  return parsed;
}

function normalizePlanSubstitutions(source) {
  if (source === undefined || source === null) return [];
  if (!Array.isArray(source)) throw modelError('boh_substitutions_invalid');
  if (source.length > 500) {
    throw modelError('boh_substitution_count_invalid', { maximum: 500 });
  }
  const ids = new Set();
  const incomingPlayerIds = new Set();
  const outgoingPlayerIds = new Set();
  return source.map((entry, index) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw modelError('boh_substitution_invalid', { index });
    }
    const id = normalizeBohId(entry.id, `substitution-${index + 1}`);
    const teamId = normalizeBohId(entry.teamId);
    const backupPlayerId = normalizeBohId(entry.backupPlayerId);
    const replacesPlayerId = normalizeBohId(entry.replacesPlayerId);
    if (!teamId || !backupPlayerId || !replacesPlayerId) {
      throw modelError('boh_substitution_identity_required', { substitutionId: id });
    }
    if (backupPlayerId === replacesPlayerId) {
      throw modelError('boh_substitution_players_must_differ', { substitutionId: id });
    }
    if (ids.has(id)) throw modelError('boh_substitution_id_duplicate', { substitutionId: id });
    if (incomingPlayerIds.has(backupPlayerId)) {
      throw modelError('boh_substitution_incoming_duplicate', { playerId: backupPlayerId });
    }
    if (outgoingPlayerIds.has(replacesPlayerId)) {
      throw modelError('boh_substitution_outgoing_duplicate', { playerId: replacesPlayerId });
    }
    ids.add(id);
    incomingPlayerIds.add(backupPlayerId);
    outgoingPlayerIds.add(replacesPlayerId);
    return {
      id,
      teamId,
      backupPlayerId,
      replacesPlayerId,
      entryMinute: planBoundedInteger(entry.entryMinute, 'entryMinute', 3, 60),
      order: planBoundedOrder(entry.order, index, 'substitutionOrder'),
      note: boundedPlainText(entry.note, 2000, 'substitutionNote', { multiline: true }),
    };
  });
}

function normalizePlanPlayerResources(source) {
  if (source === undefined || source === null) return [];
  if (!Array.isArray(source)) throw modelError('boh_player_resources_invalid');
  if (source.length > BOH_FIELD_SIZE) {
    throw modelError('boh_player_resource_count_invalid', { maximum: BOH_FIELD_SIZE });
  }
  const skillById = new Map(BOH_PLAYER_RESOURCE_SKILLS.map((skill) => [skill.id, skill]));
  const playerIds = new Set();
  return source.map((entry, resourceIndex) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw modelError('boh_player_resource_invalid', { index: resourceIndex });
    }
    const playerId = normalizeBohId(entry.playerId);
    if (!playerId) throw modelError('boh_player_resource_player_required');
    if (playerIds.has(playerId)) {
      throw modelError('boh_player_resource_player_duplicate', { playerId });
    }
    playerIds.add(playerId);
    const reservations = entry.skillReservations ?? [];
    if (!Array.isArray(reservations)) {
      throw modelError('boh_skill_reservations_invalid', { playerId });
    }
    const skillIds = new Set();
    const skillReservations = reservations.map((reservation, index) => {
      if (!reservation || typeof reservation !== 'object' || Array.isArray(reservation)) {
        throw modelError('boh_skill_reservation_invalid', { playerId, index });
      }
      const id = normalizeBohId(reservation.id);
      const skill = skillById.get(id);
      if (!skill) throw modelError('boh_skill_reservation_unsupported', { playerId, skillId: id });
      if (skillIds.has(id)) {
        throw modelError('boh_skill_reservation_duplicate', { playerId, skillId: id });
      }
      skillIds.add(id);
      return {
        id,
        meritCost: skill.meritCost,
        order: planBoundedOrder(reservation.order, index, 'skillReservationOrder'),
        effect: normalizeJsonValue(skill.effect),
      };
    });
    return {
      playerId,
      meritBudget: planBoundedInteger(entry.meritBudget, 'meritBudget', 0, 10 ** 12, {
        optional: true,
      }),
      queueCapacity: planBoundedInteger(entry.queueCapacity, 'queueCapacity', 1, 4, {
        optional: true,
      }),
      skillReservations,
    };
  });
}

function normalizePlanBuildingAnnotations(source) {
  if (source === undefined || source === null) return [];
  if (!Array.isArray(source)) throw modelError('boh_building_annotations_invalid');
  if (source.length > 100) {
    throw modelError('boh_building_annotation_count_invalid', { maximum: 100 });
  }
  const ids = new Set();
  return source.map((entry, index) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw modelError('boh_building_annotation_invalid', { index });
    }
    const id = normalizeBohId(entry.id, `building-annotation-${index + 1}`);
    const buildingId = normalizeBohId(entry.buildingId);
    if (!buildingId) {
      throw modelError('boh_building_annotation_building_required', { annotationId: id });
    }
    if (ids.has(id)) {
      throw modelError('boh_building_annotation_id_duplicate', { annotationId: id });
    }
    ids.add(id);
    return {
      id,
      buildingId,
      note: boundedPlainText(entry.note, 2000, 'buildingAnnotationNote', { multiline: true }),
      order: planBoundedOrder(entry.order, index, 'buildingAnnotationOrder'),
    };
  });
}
function normalizePlanNotes(source) {
  if (source === undefined || source === null) return [];
  if (!Array.isArray(source)) throw modelError('boh_plan_notes_invalid');
  if (source.length > 100) throw modelError('boh_plan_note_count_invalid', { maximum: 100 });
  const seen = new Set();
  return source
    .map((note) => boundedPlainText(note, 2000, 'planNote', { multiline: true }))
    .filter((note) => {
      const key = note.toLocaleLowerCase('en');
      if (!note || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

/** Normalize and validate the admin-editable phase/Legion plan document. */
export function normalizeBohPlan(input = {}) {
  const roleGroups = normalizeBohRoleGroups(input.roleGroups);
  const phases = normalizeBohPhases(input.phases);
  const legions = normalizeBohLegions(input.legions);
  const objectives = normalizeBohObjectives(input.objectives);
  const context = {
    roleIds: new Set(roleGroups.map((role) => role.id)),
    phaseIds: new Set(phases.map((phase) => phase.id)),
    legionIds: new Set(legions.map((legion) => legion.id)),
    rosterSize: BOH_TEAM_SIZE,
  };
  const planId = normalizeBohId(input.id || input.planId, 'all-star-boh-plan');
  return {
    schemaVersion: BOH_PLAN_SCHEMA_VERSION,
    id: planId,
    label: normalizeBohName(input.label || input.name || 'All-Star BoH Team Plan'),
    roleGroups,
    phases,
    legions,
    objectives,
    roleDefaults: normalizePlanRules(
      input.roleDefaults || input.roleInstructions,
      'role-default',
      context
    ),
    instructions: normalizePlanRules(
      input.instructions || input.globalInstructions,
      'global',
      context
    ),
    seatOverrides: normalizePlanRules(input.seatOverrides, 'seat-override', context),
    playerOverrides: normalizePlanRules(input.playerOverrides, 'player-override', context),
    rotations: normalizeRotations(input.rotations, context),
    substitutions: normalizePlanSubstitutions(input.substitutions),
    playerResources: normalizePlanPlayerResources(input.playerResources),
    buildingAnnotations: normalizePlanBuildingAnnotations(input.buildingAnnotations),
    notes: normalizePlanNotes(input.notes),
  };
}

function ruleSpecificity(rule, context) {
  return (
    (rule.teamId === context.teamId ? 4 : 0) +
    (rule.phaseId === context.phaseId ? 2 : 0) +
    (rule.legionId === context.legionId ? 1 : 0)
  );
}

function ruleMatches(rule, context) {
  return (
    (rule.teamId === '*' || rule.teamId === context.teamId) &&
    (rule.phaseId === '*' || rule.phaseId === context.phaseId) &&
    (rule.legionId === '*' || rule.legionId === context.legionId)
  );
}

function matchingRules(rules, context, predicate) {
  return rules
    .filter((rule) => ruleMatches(rule, context) && predicate(rule))
    .sort(
      (left, right) =>
        ruleSpecificity(left, context) - ruleSpecificity(right, context) ||
        left.order - right.order ||
        compareText(left.id, right.id)
    );
}

function mergeInstructions(target, source) {
  const output = { ...target };
  Object.entries(source || {}).forEach(([key, value]) => {
    output[key] = normalizeJsonValue(value);
  });
  return output;
}

/**
 * Resolve one instruction with deterministic precedence:
 * global < role default < seat override < player override. Wildcards apply
 * before more specific phase, Legion, and team rules inside each layer.
 */
export function resolveBohInstruction(planInput, contextInput = {}) {
  const plan = normalizeBohPlan(planInput);
  const context = {
    teamId: normalizeBohId(contextInput.teamId, '*'),
    phaseId: normalizeBohId(contextInput.phaseId),
    legionId: normalizeBohId(contextInput.legionId),
    roleGroupId: normalizeBohId(contextInput.roleGroupId),
    seatNumber: nonNegativeInteger(contextInput.seatNumber),
    playerId: normalizeBohId(contextInput.playerId),
  };
  if (!plan.phases.some((phase) => phase.id === context.phaseId)) {
    throw modelError('boh_phase_unknown', { phaseId: context.phaseId });
  }
  if (!plan.legions.some((legion) => legion.id === context.legionId)) {
    throw modelError('boh_legion_unknown', { legionId: context.legionId });
  }
  const layers = [
    ['global', matchingRules(plan.instructions, context, () => true)],
    [
      'role',
      matchingRules(plan.roleDefaults, context, (rule) => rule.roleGroupId === context.roleGroupId),
    ],
    [
      'seat',
      matchingRules(plan.seatOverrides, context, (rule) => rule.seatNumber === context.seatNumber),
    ],
    [
      'player',
      matchingRules(plan.playerOverrides, context, (rule) => rule.playerId === context.playerId),
    ],
  ];
  let instruction = {};
  const sources = [];
  layers.forEach(([level, rules]) => {
    rules.forEach((rule) => {
      instruction = mergeInstructions(instruction, rule.instruction);
      sources.push({ level, ruleId: rule.id });
    });
  });
  return { instruction, sources };
}

function normalizedTeamAssignments(team, plan) {
  const source = Array.isArray(team?.players)
    ? team.players
    : Array.isArray(team?.members)
      ? team.members
      : [];
  const seatTemplate = createBohSeatTemplate(plan.roleGroups);
  const seatByNumber = new Map(seatTemplate.map((seat) => [seat.seatNumber, seat]));
  const seenPlayers = new Set();
  const seenSeats = new Set();
  return source
    .map((entry) => {
      const playerId = normalizeBohId(entry?.playerId || entry?.id || entry?.signup?.playerId);
      const seatNumber = nonNegativeInteger(entry?.seatNumber || entry?.seat);
      if (!playerId) throw modelError('boh_player_identity_required');
      if (seenPlayers.has(playerId)) throw modelError('boh_player_id_duplicate', { playerId });
      if (!seatByNumber.has(seatNumber)) {
        throw modelError('boh_seat_number_invalid', { playerId, seatNumber });
      }
      if (seenSeats.has(seatNumber)) {
        throw modelError('boh_seat_number_duplicate', { seatNumber });
      }
      seenPlayers.add(playerId);
      seenSeats.add(seatNumber);
      const seat = seatByNumber.get(seatNumber);
      return {
        playerId,
        gameName: normalizeBohName(entry?.gameName || entry?.name || entry?.signup?.gameName),
        seatNumber,
        roleGroupId: seat.roleGroupId,
        roleLabel: seat.roleLabel,
        baseSeatNumber: seatNumber,
      };
    })
    .sort((left, right) => left.seatNumber - right.seatNumber);
}

function matchingRotations(plan, context) {
  return plan.rotations
    .filter((rotation) => ruleMatches(rotation, context))
    .sort(
      (left, right) =>
        ruleSpecificity(left, context) - ruleSpecificity(right, context) ||
        left.order - right.order ||
        compareText(left.id, right.id)
    );
}

/** Apply phase/Legion rotations as swaps so no player or seat can be duplicated. */
export function projectBohPhaseAssignments(planInput, team, phaseIdInput, legionIdInput) {
  const plan = normalizeBohPlan(planInput);
  const teamId = normalizeBohId(team?.id || team?.teamId, 'team');
  const phaseId = normalizeBohId(phaseIdInput);
  const legionId = normalizeBohId(legionIdInput);
  if (!plan.phases.some((phase) => phase.id === phaseId)) {
    throw modelError('boh_phase_unknown', { phaseId });
  }
  if (!plan.legions.some((legion) => legion.id === legionId)) {
    throw modelError('boh_legion_unknown', { legionId });
  }
  const assignments = normalizedTeamAssignments(team, plan).map((entry) => ({ ...entry }));
  const bySeat = new Map(assignments.map((entry) => [entry.seatNumber, entry]));
  const byPlayer = new Map(assignments.map((entry) => [entry.playerId, entry]));
  const seatTemplate = createBohSeatTemplate(plan.roleGroups);
  const seatByNumber = new Map(seatTemplate.map((seat) => [seat.seatNumber, seat]));
  const context = { teamId, phaseId, legionId };
  matchingRotations(plan, context).forEach((rotation) => {
    const moving = byPlayer.get(rotation.playerId);
    if (!moving) {
      throw modelError('boh_rotation_player_not_in_team', {
        playerId: rotation.playerId,
        teamId,
      });
    }
    const target = bySeat.get(rotation.seatNumber);
    if (!target || target === moving) return;
    const previousSeatNumber = moving.seatNumber;
    const targetSeatNumber = target.seatNumber;
    const previousSeat = seatByNumber.get(previousSeatNumber);
    const targetSeat = seatByNumber.get(targetSeatNumber);

    moving.seatNumber = targetSeatNumber;
    moving.roleGroupId = targetSeat.roleGroupId;
    moving.roleLabel = targetSeat.roleLabel;
    target.seatNumber = previousSeatNumber;
    target.roleGroupId = previousSeat.roleGroupId;
    target.roleLabel = previousSeat.roleLabel;
    bySeat.set(previousSeatNumber, target);
    bySeat.set(targetSeatNumber, moving);
  });
  return [...bySeat.values()]
    .sort((left, right) => left.seatNumber - right.seatNumber)
    .map((entry) => ({
      ...entry,
      rotated: entry.seatNumber !== entry.baseSeatNumber,
    }));
}

/**
 * Build the exact personal timeline used by the player UI. When no Legion is
 * selected, both Legion alternatives are returned for every configured phase.
 */
export function projectBohPlayerTimeline(planInput, team, playerIdInput, options = {}) {
  const plan = normalizeBohPlan(planInput);
  const playerId = normalizeBohId(playerIdInput);
  const teamId = normalizeBohId(team?.id || team?.teamId, 'team');
  const selectedLegion = options.legionId ? normalizeBohId(options.legionId) : null;
  const legions = selectedLegion
    ? plan.legions.filter((legion) => legion.id === selectedLegion)
    : plan.legions;
  if (selectedLegion && !legions.length) {
    throw modelError('boh_legion_unknown', { legionId: selectedLegion });
  }
  const entries = [];
  legions.forEach((legion) => {
    plan.phases.forEach((phase) => {
      const assignments = projectBohPhaseAssignments(plan, team, phase.id, legion.id);
      const assignment = assignments.find((entry) => entry.playerId === playerId);
      if (!assignment) {
        throw modelError('boh_player_not_in_team', { playerId, teamId });
      }
      const resolved = resolveBohInstruction(plan, {
        teamId,
        phaseId: phase.id,
        legionId: legion.id,
        roleGroupId: assignment.roleGroupId,
        seatNumber: assignment.seatNumber,
        playerId,
      });
      entries.push({
        teamId,
        playerId,
        gameName: assignment.gameName,
        phaseId: phase.id,
        phaseLabel: phase.label,
        startMinute: phase.startMinute,
        endMinute: phase.endMinute,
        legionId: legion.id,
        legionLabel: legion.label,
        seatNumber: assignment.seatNumber,
        baseSeatNumber: assignment.baseSeatNumber,
        roleGroupId: assignment.roleGroupId,
        roleLabel: assignment.roleLabel,
        rotated: assignment.rotated,
        instruction: resolved.instruction,
        instructionSources: resolved.sources,
      });
    });
  });
  return entries;
}

/** Validate plan references and, optionally, every projected team/player step. */
export function validateBohPlan(planInput, options = {}) {
  const errors = [];
  let plan;
  try {
    plan = normalizeBohPlan(planInput);
  } catch (error) {
    return { valid: false, errors: [{ code: error.code || 'boh_plan_invalid' }] };
  }
  const teams = options.teams || (options.team ? [options.team] : []);
  teams.forEach((team) => {
    let assignments;
    try {
      assignments = normalizedTeamAssignments(team, plan);
    } catch (error) {
      errors.push({ code: error.code || 'boh_team_assignment_invalid', teamId: team?.id });
      return;
    }
    assignments.forEach((assignment) => {
      try {
        const timeline = projectBohPlayerTimeline(plan, team, assignment.playerId);
        if (options.requireInstructions) {
          timeline.forEach((entry) => {
            if (!Object.keys(entry.instruction).length) {
              errors.push({
                code: 'boh_instruction_missing',
                teamId: team?.id,
                playerId: assignment.playerId,
                phaseId: entry.phaseId,
                legionId: entry.legionId,
              });
            }
          });
        }
      } catch (error) {
        errors.push({
          code: error.code || 'boh_plan_projection_invalid',
          teamId: team?.id,
          playerId: assignment.playerId,
        });
      }
    });
  });
  return { valid: errors.length === 0, errors, plan };
}
