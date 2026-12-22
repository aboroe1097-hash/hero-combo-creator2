import assert from 'node:assert/strict';
import test from 'node:test';

import {
  TROOP_LIMITED_BUFFS,
  analyzeLineup,
  compareLineups,
  compareMatchup,
  enemyRowsInReach,
  getHeroSkillSet,
  placementRows,
} from '../../js/ai/lineup-analysis.js';
import { boundAiToolResults } from '../../js/ai/contracts.js';
import { executeAiToolCall } from '../../js/ai/tool-registry.js';
import { rankedCombos } from '../../js/combos-db.js';
import { getAllCounterMatchups } from '../../js/counter-db.js';
import { SPECIALIZATION_RESEARCH } from '../../js/specialization-towers-v2-data.js';
import { getRouteOrder } from '../../js/specialization-routes.js';

const ARTHUR = ['King Arthur', 'Theodora', 'Cleopatra VII'];
const BEOWULF = ['Rozen Blade', 'Ramses II', 'Beowulf'];
const call = (name, args, groups = ['static']) =>
  executeAiToolCall({ name, arguments: args }, { allowedToolGroups: groups });

test('skill reach follows caster row + target row - 1', () => {
  assert.deepEqual(enemyRowsInReach(1, 'Front'), ['Front']);
  assert.deepEqual(enemyRowsInReach(3, 'Front'), ['Front', 'Middle', 'Back']);
  assert.deepEqual(enemyRowsInReach(1, 'Middle'), []);
  assert.deepEqual(enemyRowsInReach(3, 'Back'), ['Front']);
  assert.deepEqual(enemyRowsInReach(5, 'Back'), ['Front', 'Middle', 'Back']);
  assert.deepEqual(placementRows('Mid / Back Row'), ['Middle', 'Back']);
  assert.deepEqual(placementRows('Any'), ['Front', 'Middle', 'Back']);
  assert.equal(placementRows(null), null);
});

test('troop-limited buffs match the skill text they summarise', () => {
  const words = { Archers: /archer/iu, Cavalry: /cavalr/iu, Footmen: /footm/iu };
  for (const [name, buff] of Object.entries(TROOP_LIMITED_BUFFS)) {
    const skill = getHeroSkillSet(name).skills.find((entry) => Number(entry.id) === buff.skill);
    assert.ok(skill, `${name} skill ${buff.skill} exists`);
    for (const troop of buff.troops) assert.match(skill.desc, words[troop], `${name} ${troop}`);
  }
});

test('a lineup check finds unreachable skills, wasted buffs and what is missing', () => {
  const back = analyzeLineup(['King Arthur', 'Theodora', 'Demon Spear']);
  assert.ok(back.problems.some((line) => /Demon Spear's skill 2 cannot reach/.test(line)));
  assert.deepEqual(back.communitySkillHeroes, ['Demon Spear']);

  const sakura = analyzeLineup(['King Arthur', 'Theodora', 'Caesar']);
  assert.equal(sakura.troopBuffs.wasted.length, 0, 'Caesar still buffs his own Cavalry');
  const healer = analyzeLineup(['Caesar', 'Healer', 'Sakura']);
  assert.ok(
    healer.problems.some((line) => /Healer's skill 2 .* needs Footmen in the front/.test(line))
  );

  const base = analyzeLineup(ARTHUR);
  assert.equal(base.rank.listed, true);
  assert.deepEqual(base.suggestedOrder, {
    heroes: ['King Arthur', 'Cleopatra VII', 'Theodora'],
    source: 'site_ranked_order',
  });
  assert.ok(base.gaps.includes('no answer to enemy control'));
  assert.ok(base.beatenBy.some((row) => row.evidence === 'recorded'));
});

test('the listed order of a ranked lineup is never second-guessed', () => {
  for (const { heroes } of rankedCombos) {
    const { rank, suggestedOrder } = analyzeLineup(heroes);
    if (rank.sameOrder) assert.equal(suggestedOrder, null, heroes.join(' / '));
  }
});

test('a matchup verdict only ever repeats recorded evidence', () => {
  for (const { target, counters } of getAllCounterMatchups()) {
    for (const counter of counters) {
      const forward = compareMatchup(counter.heroes, target, { troops: counter.troops });
      assert.match(forward.verdict, /^favored_|^mixed_evidence$/u);
      const reverse = compareMatchup(target, counter.heroes);
      assert.match(reverse.verdict, /^unfavored_|^mixed_evidence$/u);
    }
  }
  const unknown = compareMatchup(['Hunk', 'Boudica', 'Sakura'], ['Cyrus', 'Ragnar', 'Caesar']);
  assert.equal(unknown.verdict, 'no_record');
  assert.ok(unknown.bestKnownAnswers.length);
});

test('a counter that depends on a troop pick says whether the pick is right', () => {
  const met = (troop) =>
    compareMatchup(ARTHUR, BEOWULF, { troops: { 'Cleopatra VII': troop } }).troopCondition.met;
  assert.equal(met('Archers'), true);
  assert.equal(met('Footmen'), false);
  assert.equal(compareMatchup(ARTHUR, BEOWULF).troopCondition.met, null);
});

test('a what-if reports gains, losses and list positions, not a winner', () => {
  const change = compareLineups(
    analyzeLineup(ARTHUR),
    analyzeLineup(['King Arthur', 'Theodora', 'Jane'])
  );
  assert.deepEqual(change.gains, ['anti-heal']);
  assert.equal(change.listLean, 'original');
  assert.doesNotMatch(JSON.stringify(change), /win(?:ner|s| rate)/iu);
});

test('analyze_lineup keeps a general hero on the troop it was given and explains bad input', async () => {
  const swap = await call('analyze_lineup', {
    heroes: ['arthur', 'theodora', 'cleo'],
    troops: ['default', 'default', 'archers'],
    changedHeroes: ['cleo', 'theodora', 'arthur'],
    enemyHeroes: BEOWULF,
  });
  assert.equal(swap.ok, true);
  assert.equal(swap.data.changedLineup.troops['Cleopatra VII'], 'Archers');
  assert.equal(swap.data.versusEnemy.troopCondition.met, true);
  assert.deepEqual(swap.meta.warnings, []);

  const unknown = await call('analyze_lineup', { heroes: ['Saladin', 'Theodora', 'Caesar'] });
  assert.equal(unknown.ok, false);
  assert.match(unknown.error.message, /"Saladin" is not a hero/);
  const denied = await call('analyze_lineup', { heroes: ARTHUR, ownedOnly: true });
  assert.equal(denied.error.code, 'tool_not_allowed');
});

test('every lineup answer fits the 8 KB tool limit, even with a change and an enemy', async () => {
  let largest = 0;
  for (let index = 0; index < rankedCombos.length; index += 3) {
    const pick = (step) => rankedCombos[(index * step + step) % rankedCombos.length].heroes;
    const result = await call('analyze_lineup', {
      heroes: pick(1),
      changedHeroes: pick(7),
      enemyHeroes: pick(13),
    });
    const [wire] = boundAiToolResults([result]);
    assert.equal(wire.ok, true);
    largest = Math.max(largest, Buffer.byteLength(JSON.stringify(wire)));
  }
  assert.ok(largest < 6 * 1024, `${largest} bytes`);
});

test('a medal budget follows the route in order and never overspends', async () => {
  for (const [troop, troopId] of [
    ['cavalry', 'cavalry'],
    ['archers', 'archer'],
    ['footmen', 'footman'],
  ]) {
    const { data } = await call('plan_medal_budget', {
      target: 'specialization',
      troop,
      budget: 20_000,
      dailyIncome: 1_000,
    });
    const order = getRouteOrder('f2p', troopId).map((id) => SPECIALIZATION_RESEARCH[id].name);
    assert.deepEqual(
      data.finishes.map((step) => step.research),
      order.slice(0, data.finishedCount)
    );
    const spent = data.finishes.reduce((total, step) => total + step.cost, 0);
    assert.equal(spent, data.spent);
    assert.equal(spent + data.leftOver, 20_000);
    assert.equal(data.next.stillNeeded, data.next.cost - data.leftOver);
    assert.equal(data.next.daysAtIncome, Math.ceil(data.next.stillNeeded / 1_000));
  }
  const later = await call('plan_medal_budget', {
    target: 'specialization',
    troop: 'cavalry',
    budget: 20_000,
    completed: ['Training I', 'Not a research'],
  });
  assert.ok(!later.data.finishes.some((step) => step.research === 'Training I'));
  assert.deepEqual(later.data.unknownCompleted, ['Not a research']);

  const sss = await call('plan_medal_budget', {
    target: 'royal_institute_sss',
    troop: 'footmen',
    budget: 30_000,
  });
  assert.equal(sss.data.costFromZero, 27_794);
  assert.equal(sss.data.enough, true);
});

test('site data the assistant could not reach before now has a reader', async () => {
  const read = async (topic, extra = {}) => (await call('get_game_data', { topic, ...extra })).data;
  assert.equal((await read('season_heroes', { query: 'SX8' })).heroes.length, 3);
  assert.equal((await read('royal_institute')).books.length, 2);
  assert.ok((await read('artifacts', { query: 'crit' })).matches.length);
  assert.equal((await read('class_development', { query: 'raider' })).classes.length, 1);
  assert.match(
    (await read('royal_bounty', { query: 'sakura' })).heroes[0].effect,
    /50% additional damage/u
  );
  assert.equal((await read('throne_buffs', { query: 'queen' })).titles.length, 1);
  assert.deepEqual((await read('eden_tiles', { amount: 3000 })).nextStep, {
    loyalty: 3700,
    missing: 700,
  });
  assert.equal((await call('get_game_data', { topic: 'rosters' })).ok, false);
});
