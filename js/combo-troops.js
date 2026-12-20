// js/combo-troops.js
// Which troop type each hero actually leads in a lineup.
//
// Most heroes lead one troop type (heroes-data.js `Type`). General heroes
// (`Type: 'All'`, such as Cleopatra VII or Isabella I) can lead Footmen, Archers
// or Cavalry, so a lineup with one of them only says what it really is once
// someone picks the troop. A pick lives in one of two places:
//   1. on a counter lineup in js/counter-db.js (`troops`), for that matchup only;
//   2. in COMBO_TROOP_CHOICES below, for a lineup wherever it shows (ranked lanes,
//      generator results, counters that set no pick of their own).
// The table is keyed by the three heroes in any order, so it holds whether the
// live ranking comes from the shipped file or the list published in VTS Admin.
import { allHeroesData } from './heroes-data.js';

export const TROOP_TYPES = Object.freeze(['Footmen', 'Archers', 'Cavalry']);

/**
 * Shipped troop picks for general heroes, one row per lineup:
 *   { heroes: [three names], troops: { 'General hero name': 'Footmen' | 'Archers' | 'Cavalry' } }
 * Only general heroes take a pick; every other hero always leads its own type.
 * @type {{ heroes: string[], troops: Record<string, string> }[]}
 */
export const COMBO_TROOP_CHOICES = [];

const heroTypeByName = new Map(allHeroesData.map((hero) => [hero.name, hero.Type || 'All']));

/** The troop type a hero is listed with: 'Footmen', 'Archers', 'Cavalry' or 'All'. */
export function heroTroopType(name) {
  return heroTypeByName.get(name) || 'All';
}

/** True for a hero that can lead more than one troop type. */
export function isGeneralHero(name) {
  return heroTypeByName.has(name) && heroTroopType(name) === 'All';
}

function lineupKey(heroes) {
  return [...heroes].sort().join('|');
}

/**
 * Clean copy of a troop pick: only general heroes in the lineup, only real
 * troop types. Returns null when nothing is left.
 */
export function normalizeTroopPicks(heroes, troops) {
  if (!Array.isArray(heroes) || !troops || typeof troops !== 'object') return null;
  const out = {};
  for (const name of heroes) {
    const troop = troops[name];
    if (isGeneralHero(name) && TROOP_TYPES.includes(troop)) out[name] = troop;
  }
  return Object.keys(out).length ? out : null;
}

const _choices = new Map(
  COMBO_TROOP_CHOICES.map((row) => [
    lineupKey(row.heroes),
    normalizeTroopPicks(row.heroes, row.troops),
  ])
);

/** The shipped pick for a lineup (any hero order), or null. */
export function getComboTroopChoice(heroes) {
  if (!Array.isArray(heroes) || heroes.length !== 3) return null;
  const picks = _choices.get(lineupKey(heroes));
  return picks ? { ...picks } : null;
}

/**
 * The troop each hero leads in this lineup, in slot order. `own` is a pick that
 * comes with the lineup (a counter row); it wins over the shipped table. A
 * general hero with no pick stays 'All'.
 */
export function resolveLineupTroops(heroes, own = null) {
  if (!Array.isArray(heroes)) return [];
  const table = getComboTroopChoice(heroes) || {};
  const picks = normalizeTroopPicks(heroes, own) || {};
  return heroes.map((name) => picks[name] || table[name] || heroTroopType(name));
}

/**
 * The picked troop for each general hero in the lineup, in slot order, with null
 * for heroes that lead a fixed type or have no pick. Renderers use it to tag only
 * the slots where the troop is a choice.
 */
export function generalHeroTroopTags(heroes, own = null) {
  const resolved = resolveLineupTroops(heroes, own);
  return (heroes || []).map((name, i) =>
    isGeneralHero(name) && TROOP_TYPES.includes(resolved[i]) ? resolved[i] : null
  );
}

/**
 * Problems in a list of troop picks, for the data checks and the unit tests.
 * Rows are named "<label> <n>", or just "<label>" for a single row with `single`.
 */
export function validateTroopPicks(rows, label = 'troop pick', { single = false } = {}) {
  const issues = [];
  (rows || []).forEach((row, index) => {
    const at = single ? label : `${label} ${index + 1}`;
    if (!Array.isArray(row?.heroes) || row.heroes.length !== 3) {
      issues.push(`${at} needs three heroes.`);
      return;
    }
    const troops = row.troops || {};
    for (const [name, troop] of Object.entries(troops)) {
      if (!row.heroes.includes(name))
        issues.push(`${at} picks a troop for "${name}", who is not in it.`);
      else if (!isGeneralHero(name))
        issues.push(`${at} picks a troop for "${name}", who always leads ${heroTroopType(name)}.`);
      else if (!TROOP_TYPES.includes(troop)) issues.push(`${at} has an unknown troop "${troop}".`);
    }
  });
  return issues;
}

/** Problems in the shipped table itself, including the same lineup listed twice. */
export function validateComboTroopChoices() {
  const issues = validateTroopPicks(COMBO_TROOP_CHOICES, 'Troop choice');
  const seen = new Set();
  COMBO_TROOP_CHOICES.forEach((row, index) => {
    if (!Array.isArray(row?.heroes)) return;
    const key = lineupKey(row.heroes);
    if (seen.has(key)) issues.push(`Troop choice ${index + 1} repeats an earlier lineup.`);
    seen.add(key);
  });
  return issues;
}
