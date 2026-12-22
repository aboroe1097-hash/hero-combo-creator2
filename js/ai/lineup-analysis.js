// Lineup reasoning for the assistant: what a formation does, what is wrong with it,
// what changes when one thing changes, and what is known about one lineup against
// another. Pure functions over the site's own data, so the same question always gets
// the same evidence.
//
// It never predicts a winner. The recorded matchups in counter-db.js are evidence;
// everything else here is structure (does the skill reach, does the buff land, is
// anyone healing) and is labelled that way. The Battle Simulator is deliberately not
// used: checked against the recorded matchups it did no better than a coin flip.
import { allHeroesData } from '../heroes-data.js';
import { heroesExtendedData } from '../heroes-info.js';
import { rankedCombos } from '../combos-db.js';
import { comboKey, getAllCounterMatchups, getCountersForCombo } from '../counter-db.js';
import { isGeneralHero, normalizeTroopPicks, resolveLineupTroops } from '../combo-troops.js';
import {
  COMMUNITY_HERO_PLACEMENT,
  COMMUNITY_HERO_SKILLS,
  HERO_DATA_CONFLICTS,
} from './community-heroes.js';

export const ROWS = Object.freeze(['Front', 'Middle', 'Back']);
const heroByName = new Map(allHeroesData.map((hero) => [hero.name, hero]));

/** Site skills first; community summaries only for heroes the site has none for. */
export function getHeroSkillSet(name) {
  const site = heroesExtendedData[name];
  if (Array.isArray(site?.skills) && site.skills.length) {
    return { skills: site.skills, source: 'site' };
  }
  const community = COMMUNITY_HERO_SKILLS[name];
  if (community) return { skills: community, source: 'community' };
  return { skills: [], source: 'none' };
}

export function getHeroPlacement(name) {
  const site = heroesExtendedData[name]?.placement;
  if (site) return { text: site, source: 'site' };
  const community = COMMUNITY_HERO_PLACEMENT[name];
  if (community) return { text: community, source: 'community' };
  return { text: null, source: 'none' };
}

/** Rows a placement text allows, or null when there is no placement on record. */
export function placementRows(text) {
  if (!text) return null;
  if (/\bany\b/iu.test(text)) return [...ROWS];
  const rows = [];
  if (/front/iu.test(text)) rows.push('Front');
  if (/mid/iu.test(text)) rows.push('Middle');
  if (/back/iu.test(text)) rows.push('Back');
  return rows.length ? rows : null;
}

/**
 * Enemy rows a skill reaches from one of our rows: caster row + enemy row - 1 must
 * not exceed the range (front 1, middle 2, back 3).
 */
export function enemyRowsInReach(range, row) {
  const from = ROWS.indexOf(row) + 1;
  const reach = Number(range);
  if (from < 1 || !Number.isFinite(reach)) return [];
  return ROWS.filter((_, index) => from + (index + 1) - 1 <= reach);
}

function isEnemySkill(skill) {
  return /enem/iu.test(String(skill?.target || '')) && Number(skill?.range) > 0;
}

/** Buffs that only land on one troop type (and sometimes one row). */
export const TROOP_LIMITED_BUFFS = Object.freeze({
  Sakura: { skill: 8, troops: ['Archers'], effect: '50% more damage for 3 rounds' },
  ELK: { skill: 2, troops: ['Archers'], row: 'Front', effect: 'counterattack for the front row' },
  Caesar: { skill: 2, troops: ['Cavalry'], effect: 'Might, Resistance and damage buff' },
  Octavius: { skill: 5, troops: ['Cavalry'], effect: 'stacking Might' },
  "Jeanne d'Arc": { skill: 8, troops: ['Cavalry'], effect: 'skips a round of preparation' },
  'Ramses II': { skill: 5, troops: ['Archers'], effect: 'Fatal Blow chance' },
  Leonidas: { skill: 8, troops: ['Archers'], effect: 'healing and less damage taken' },
  'The Brave': { skill: 8, troops: ['Cavalry'], effect: '40% more damage from round 5' },
  'Divine Arrow': { skill: 8, troops: ['Archers'], effect: 'splash damage' },
  'War Lord': { skill: 2, troops: ['Cavalry'], effect: '45% more combat skill damage' },
  'Rozen Blade': {
    skill: 2,
    troops: ['Cavalry', 'Archers'],
    effect: 'debuff removal and suppressing attacks',
  },
  BeastQueen: { skill: 8, troops: ['Cavalry'], row: 'Front', effect: 'front-row counterattack' },
  Cyrus: { skill: 5, troops: ['Cavalry'], effect: 'Storm Cavalry' },
  Inquisitor: { skill: 5, troops: ['Archers'], effect: 'enemies take 50% more from Archers' },
  Healer: { skill: 2, troops: ['Footmen'], row: 'Front', effect: 'front-row healing' },
  Pepin: { skill: 5, troops: ['Footmen'], effect: 'combat skill damage and life steal' },
  Farah: { skill: 2, troops: ['Cavalry'], effect: '80% more attack damage for 3 rounds' },
  'Al-Hawra': { skill: 8, troops: ['Archers'], effect: 'skill damage and recasts' },
});

const ROLE_PATTERNS = Object.freeze({
  healing: /restore|recover(?!y blocked)|heals?\b|life[- ]?steal/iu,
  cleanse:
    /clear (?:all|\d|1|2)|cleans|remove (?:the )?debuff|removes? .{0,30}(?:debuff|negative)/iu,
  control: /silenc|disarm|suppress|confus|stops? the target acting/iu,
  antiHeal:
    /recovery blocked|cannot recover|can't recover|troop recovery by -|enemy healing|unable to recover|not recover/iu,
  controlImmunity:
    /immune to (?:control|all control)|sober|clarity|control immune|ignores 2 confusion/iu,
  damageReduction:
    /take(?:s)? (?:-?\d+% less|-\d+%)|-\d+% (?:physical |skill )?damage(?! dealt)|less damage taken|damage the hero takes -|dodg|evasion|shield/iu,
  fatalBlow: /fatal blow/iu,
  destructiveStrike: /destructive strike/iu,
});

const ROLE_LABELS = Object.freeze({
  healing: 'healing',
  cleanse: 'debuff removal',
  control: 'control (silence, disarm, suppression or confusion)',
  antiHeal: 'anti-heal',
  controlImmunity: 'control immunity',
  damageReduction: 'damage reduction or dodging',
  fatalBlow: 'Fatal Blow',
  destructiveStrike: 'Destructive Strike',
});

/** Roles a hero covers, read from skill text plus the site's effect labels. */
export function heroRoles(name) {
  const { skills } = getHeroSkillSet(name);
  const info = heroesExtendedData[name] || {};
  const labels = [...(info.buffs || []), ...(info.debuffs || []), ...(info.effects || [])];
  const text = skills.map((entry) => entry.desc || '').join(' ');
  const roles = Object.entries(ROLE_PATTERNS)
    .filter(([, pattern]) => pattern.test(text))
    .map(([role]) => role);
  const add = (role) => {
    if (!roles.includes(role)) roles.push(role);
  };
  for (const label of labels) {
    if (/^Recovery$/iu.test(label)) add('healing');
    if (/Recovery Blocked|Reduction Recovery/iu.test(label)) add('antiHeal');
    if (/^(?:Confusion|Suppression|Disarm|Silence)$/iu.test(label)) add('control');
    if (/Remove debuff/iu.test(label)) add('cleanse');
    if (/Immune control|^Sober$|^Clarity$/iu.test(label)) add('controlImmunity');
  }
  return roles;
}

let rankCacheSource = null;
let rankCache = new Map();
/** Position of a lineup in the live ranked list, whatever order the heroes are in. */
function rankIndex() {
  const first = rankedCombos[0]?.heroes?.join('|') || '';
  const stamp = `${rankedCombos.length}:${first}:${rankedCombos.at(-1)?.heroes?.join('|') || ''}`;
  if (stamp === rankCacheSource) return rankCache;
  const map = new Map();
  rankedCombos.forEach((combo, index) => {
    if (!Array.isArray(combo?.heroes) || combo.heroes.length !== 3) return;
    const key = comboKey(combo.heroes);
    if (!map.has(key)) map.set(key, { rank: index + 1, heroes: [...combo.heroes] });
  });
  rankCacheSource = stamp;
  rankCache = map;
  return map;
}

export function lineupRank(heroes) {
  const entry = rankIndex().get(comboKey(heroes));
  if (!entry) return { listed: false, rank: null, outOf: rankedCombos.length };
  return {
    listed: true,
    rank: entry.rank,
    outOf: rankedCombos.length,
    listedOrder: entry.heroes,
    sameOrder: entry.heroes.every((name, index) => name === heroes[index]),
  };
}

function analyzeRow(name, row) {
  const { skills, source } = getHeroSkillSet(name);
  const placement = getHeroPlacement(name);
  const rows = placementRows(placement.text);
  const reach = skills.filter(isEnemySkill).map((entry) => ({
    skill: Number(entry.id),
    range: Number(entry.range),
    reachesEnemyRows: enemyRowsInReach(entry.range, row),
  }));
  return {
    hero: name,
    row,
    usualRow: placement.text,
    rowFits: rows ? rows.includes(row) : null,
    skillSource: source,
    enemySkills: reach,
    outOfReachSkills: reach
      .filter((entry) => !entry.reachesEnemyRows.length)
      .map((entry) => entry.skill),
  };
}

function rowScore(heroes) {
  return heroes.reduce((score, name, index) => {
    const entry = analyzeRow(name, ROWS[index]);
    return (
      score +
      (entry.rowFits === false ? -4 : 0) +
      (entry.rowFits === true ? 2 : 0) -
      entry.outOfReachSkills.length * 3 +
      entry.enemySkills.reduce((sum, item) => sum + item.reachesEnemyRows.length, 0) * 0.1
    );
  }, 0);
}

const ORDERS = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];

/** A clearly better row order for the same three heroes, or null. */
export function betterRowOrder(heroes) {
  const base = rowScore(heroes);
  let best = { heroes, score: base };
  for (const order of ORDERS) {
    const candidate = order.map((index) => heroes[index]);
    const score = rowScore(candidate);
    if (score > best.score) best = { heroes: candidate, score };
  }
  return best.score - base >= 2 ? best.heroes : null;
}

function analyzeTroopBuffs(heroes, troops) {
  const working = [];
  const wasted = [];
  heroes.forEach((name) => {
    const buff = TROOP_LIMITED_BUFFS[name];
    if (!buff) return;
    const landsOn = heroes.filter(
      (_, index) => buff.troops.includes(troops[index]) && (!buff.row || ROWS[index] === buff.row)
    );
    const undecided = heroes.filter((_, index) => troops[index] === 'All');
    const row = {
      hero: name,
      skill: buff.skill,
      effect: buff.effect,
      needs: `${buff.troops.join(' or ')}${buff.row ? ` in the ${buff.row.toLowerCase()} row` : ''}`,
      landsOn,
    };
    if (landsOn.length) working.push(row);
    else
      wasted.push({
        ...row,
        fix: undecided.length ? `${undecided.join(' and ')} can lead ${buff.troops[0]}.` : null,
      });
  });
  return { working, wasted };
}

function counterRow(counter) {
  return {
    heroes: counter.heroes,
    ...(counter.troops ? { troops: counter.troops } : {}),
    reason: counter.reason,
    evidence: evidenceKind(counter.confidence),
    confidence: counter.confidence,
  };
}

/** 'recorded' for a duel or test of that exact matchup, 'rule' for a general rule. */
export function evidenceKind(confidence) {
  if (confidence === 'General rule') return 'rule';
  if (confidence === 'Soft counter') return 'soft';
  return confidence ? 'recorded' : 'listed';
}

/** Lineups the recorded matchups say this exact lineup is favored into. */
export function recordedWins(heroes) {
  const key = comboKey(heroes);
  return getAllCounterMatchups().flatMap(({ target, counters }) =>
    counters
      .filter((counter) => comboKey(counter.heroes) === key)
      .map((counter) => ({ ...counterRow(counter), heroes: target }))
  );
}

/** Ranked lineups that keep two of these heroes, best position first. */
export function nearbyLineups(heroes, limit = 3, allowed = null) {
  const own = new Set(heroes);
  const ownKey = comboKey(heroes);
  const seen = new Set();
  const out = [];
  for (let index = 0; index < rankedCombos.length && out.length < limit; index += 1) {
    const lineup = rankedCombos[index]?.heroes;
    if (!Array.isArray(lineup) || lineup.length !== 3) continue;
    const key = comboKey(lineup);
    if (key === ownKey || seen.has(key)) continue;
    const added = lineup.filter((name) => !own.has(name));
    if (added.length !== 1) continue;
    if (allowed && !added.every((name) => allowed.has(name))) continue;
    seen.add(key);
    out.push({
      heroes: [...lineup],
      rank: index + 1,
      swapIn: added[0],
      swapOut: heroes.find((name) => !lineup.includes(name)),
    });
  }
  return out;
}

export function analyzeLineup(heroes, { troops: ownTroops = null, ownedHeroes = null } = {}) {
  const troops = resolveLineupTroops(heroes, ownTroops);
  const rows = heroes.map((name, index) => analyzeRow(name, ROWS[index]));
  const roles = {};
  heroes.forEach((name) => {
    for (const role of heroRoles(name)) (roles[role] ||= []).push(name);
  });
  const troopBuffs = analyzeTroopBuffs(heroes, troops);
  const problems = [];
  for (const row of rows) {
    if (row.outOfReachSkills.length)
      problems.push(
        `${row.hero}'s skill ${row.outOfReachSkills.join(' and ')} cannot reach any enemy row from ${row.row}.`
      );
  }
  for (const buff of troopBuffs.wasted)
    problems.push(
      `${buff.hero}'s skill ${buff.skill} (${buff.effect}) needs ${buff.needs}, and nobody here qualifies.${buff.fix ? ` ${buff.fix}` : ''}`
    );
  const gaps = [];
  if (!roles.healing) gaps.push('no healing');
  if (!roles.control) gaps.push('no control');
  if (!roles.cleanse && !roles.controlImmunity) gaps.push('no answer to enemy control');
  if (!roles.damageReduction) gaps.push('no damage reduction');
  const rank = lineupRank(heroes);
  // The site's own listed order is a tested order, so it outranks the usual-row text
  // on the hero pages (the two disagree for many ranked lineups).
  const suggestedOrder = rank.listed
    ? rank.sameOrder
      ? null
      : { heroes: rank.listedOrder, source: 'site_ranked_order' }
    : betterRowOrder(heroes) && { heroes: betterRowOrder(heroes), source: 'reach_and_usual_rows' };
  const generals = heroes.filter((name, index) => isGeneralHero(name) && troops[index] === 'All');
  return {
    heroes: [...heroes],
    positions: Object.fromEntries(ROWS.map((row, index) => [row, heroes[index]])),
    troops: Object.fromEntries(heroes.map((name, index) => [name, troops[index]])),
    troopChoiceOpen: generals,
    acquisition: Object.fromEntries(heroes.map((name) => [name, heroByName.get(name)?.State])),
    seasons: Object.fromEntries(
      heroes.map((name) => [
        name,
        heroByName.get(name)?.releaseSeason || heroByName.get(name)?.season,
      ])
    ),
    rank,
    rows,
    suggestedOrder,
    roles: Object.fromEntries(
      Object.entries(roles).map(([role, names]) => [ROLE_LABELS[role], names])
    ),
    gaps,
    troopBuffs,
    problems,
    beatenBy: getCountersForCombo(heroes).slice(0, 4).map(counterRow),
    favoredInto: recordedWins(heroes).slice(0, 4),
    nearbyRanked: nearbyLineups(heroes, 3, ownedHeroes),
    heroesWithoutSkills: heroes.filter((name) => getHeroSkillSet(name).source === 'none'),
    communitySkillHeroes: heroes.filter((name) => getHeroSkillSet(name).source === 'community'),
    dataConflicts: heroes
      .filter((name) => HERO_DATA_CONFLICTS[name])
      .map((name) => ({ hero: name, note: HERO_DATA_CONFLICTS[name] })),
  };
}

const BEATS = Object.freeze({ Footmen: 'Archers', Archers: 'Cavalry', Cavalry: 'Footmen' });

function mainTroop(troops) {
  for (const troop of Object.keys(BEATS))
    if (troops.filter((entry) => entry === troop).length >= 2) return troop;
  return null;
}

/** What is known about `heroes` fighting `enemy`. Never a predicted winner. */
export function compareMatchup(heroes, enemy, { troops = null, enemyTroops = null } = {}) {
  const ownKey = comboKey(heroes);
  const enemyKey = comboKey(enemy);
  const forUs = getCountersForCombo(enemy).find((entry) => comboKey(entry.heroes) === ownKey);
  const forThem = getCountersForCombo(heroes).find((entry) => comboKey(entry.heroes) === enemyKey);
  let verdict = 'no_record';
  if (forUs && forThem) verdict = 'mixed_evidence';
  else if (forUs) verdict = `favored_${evidenceKind(forUs.confidence)}`;
  else if (forThem) verdict = `unfavored_${evidenceKind(forThem.confidence)}`;
  // A counter pick can depend on the troop a general hero leads.
  const picks = forUs?.troops || forThem?.troops || null;
  const chosen = normalizeTroopPicks(forUs ? heroes : enemy, forUs ? troops : enemyTroops);
  const troopCondition = picks
    ? {
        needs: picks,
        met: chosen ? Object.entries(picks).every(([name, troop]) => chosen[name] === troop) : null,
      }
    : null;

  const ours = resolveLineupTroops(heroes, troops);
  const theirs = resolveLineupTroops(enemy, enemyTroops);
  const ourMain = mainTroop(ours);
  const theirMain = mainTroop(theirs);
  let troopLean = 'none';
  if (ourMain && theirMain && ourMain !== theirMain)
    troopLean = BEATS[ourMain] === theirMain ? 'ours' : 'theirs';

  const ourRoles = new Set(heroes.flatMap(heroRoles));
  const theirRoles = new Set(enemy.flatMap(heroRoles));
  const notes = [];
  if (theirRoles.has('healing') && !ourRoles.has('antiHeal'))
    notes.push('They heal and this lineup has no anti-heal.');
  if (theirRoles.has('healing') && ourRoles.has('antiHeal'))
    notes.push('They heal and this lineup has anti-heal.');
  if (theirRoles.has('control') && !ourRoles.has('controlImmunity') && !ourRoles.has('cleanse'))
    notes.push('They bring control and this lineup has no immunity or cleanse.');
  if (ourRoles.has('control') && theirRoles.has('controlImmunity'))
    notes.push('Part of our control runs into an immune hero.');
  return {
    verdict,
    evidence: [
      ...(forUs ? [{ side: 'ours', ...counterRow(forUs) }] : []),
      ...(forThem ? [{ side: 'theirs', ...counterRow(forThem) }] : []),
    ],
    troopCondition,
    troopLean: {
      ours: ourMain,
      theirs: theirMain,
      favors: troopLean,
      source: 'community lean, not a rule',
    },
    notes,
    bestKnownAnswers: getCountersForCombo(enemy).slice(0, 4).map(counterRow),
  };
}

const listDiff = (left, right) => left.filter((entry) => !right.includes(entry));

/** What changes between two lineups, as evidence for a what-if answer. */
export function compareLineups(before, after) {
  const beforeRoles = Object.keys(before.roles);
  const afterRoles = Object.keys(after.roles);
  const beaten = (entry) => entry.beatenBy.map((row) => comboKey(row.heroes));
  const reasons = [];
  let listLean = 'unclear';
  if (before.rank.listed && after.rank.listed) {
    if (before.rank.rank !== after.rank.rank) {
      listLean = after.rank.rank < before.rank.rank ? 'change' : 'original';
      reasons.push(
        `The site lists the original at ${before.rank.rank} and the change at ${after.rank.rank}.`
      );
    }
  } else if (before.rank.listed !== after.rank.listed) {
    listLean = after.rank.listed ? 'change' : 'original';
    reasons.push(
      after.rank.listed
        ? `Only the changed lineup is on the site's list, at ${after.rank.rank}.`
        : `Only the original is on the site's list, at ${before.rank.rank}.`
    );
  } else reasons.push("Neither lineup is on the site's ranked list.");
  const fixed = listDiff(before.problems, after.problems);
  const added = listDiff(after.problems, before.problems);
  let structureLean = 'even';
  if (added.length > fixed.length) structureLean = 'original';
  if (fixed.length > added.length) structureLean = 'change';
  return {
    listLean,
    structureLean,
    reasons,
    gains: listDiff(afterRoles, beforeRoles),
    losses: listDiff(beforeRoles, afterRoles),
    problemsFixed: fixed,
    problemsAdded: added,
    recordedThreatsAdded: after.beatenBy
      .filter((row) => !beaten(before).includes(comboKey(row.heroes)))
      .map((row) => row.heroes),
    recordedThreatsRemoved: before.beatenBy
      .filter((row) => !beaten(after).includes(comboKey(row.heroes)))
      .map((row) => row.heroes),
    sameTroops:
      Object.values(before.troops).slice().sort().join() ===
      Object.values(after.troops).slice().sort().join(),
  };
}
