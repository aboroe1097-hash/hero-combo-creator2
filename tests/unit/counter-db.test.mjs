import test from 'node:test';
import assert from 'node:assert/strict';

import {
  comboKey,
  getCountersForCombo,
  normalizeCounter,
  validateCounterDatabase,
} from '../../js/counter-db.js';

test('counter database validates without unknown heroes or malformed rows', () => {
  assert.deepEqual(validateCounterDatabase(), []);
});

test('counter lookup is order-independent and returns defensive copies', () => {
  const counters = getCountersForCombo(['Theodora', 'Alexander', 'Cleopatra VII']);

  assert.ok(counters.length > 0);
  assert.equal(
    comboKey(['Theodora', 'Alexander', 'Cleopatra VII']),
    comboKey(['Alexander', 'Cleopatra VII', 'Theodora'])
  );

  counters[0].heroes[0] = 'Mutated';
  assert.notEqual(
    getCountersForCombo(['Alexander', 'Cleopatra VII', 'Theodora'])[0].heroes[0],
    'Mutated'
  );
});

test('duel screenshot counters include Arthur and Octavius skin-meta paths', () => {
  assert.ok(
    getCountersForCombo(['King Arthur', 'Rozen Blade', 'Theodora']).some(
      (counter) =>
        comboKey(counter.heroes) === comboKey(['Octavius', 'Rozen Blade', 'Caesar']) &&
        counter.confidence === 'Duel screenshot'
    )
  );
  assert.ok(
    getCountersForCombo(['Octavius', 'Rozen Blade', 'Caesar']).some(
      (counter) =>
        comboKey(counter.heroes) === comboKey(['Immortal Guardian', 'Ramses II', 'Beowulf']) &&
        counter.confidence === 'Duel screenshot'
    )
  );
});

test('latest VTS skin-mode counter relationships are recorded', () => {
  const arthurLaneCounters = getCountersForCombo([
    'King Arthur',
    'Cleopatra VII',
    'Bleeding Steed',
  ]);
  assert.ok(
    arthurLaneCounters.some(
      (counter) => comboKey(counter.heroes) === comboKey(['Beowulf', 'Ramses II', 'Theodora'])
    )
  );
  assert.ok(
    arthurLaneCounters.some(
      (counter) => comboKey(counter.heroes) === comboKey(['Octavius', 'Rozen Blade', 'Caesar'])
    )
  );

  const octaviusLaneCounters = getCountersForCombo(['Octavius', 'Rozen Blade', 'Caesar']);
  assert.ok(
    octaviusLaneCounters.some(
      (counter) => comboKey(counter.heroes) === comboKey(['Beowulf', 'Ramses II', 'Theodora'])
    )
  );
  assert.ok(
    octaviusLaneCounters.some(
      (counter) =>
        comboKey(counter.heroes) === comboKey(['Hunk', 'Boudica', 'Sakura']) &&
        counter.confidence === 'Soft counter'
    )
  );
});

test('counter normalization supports arrays and annotated objects', () => {
  assert.deepEqual(normalizeCounter(['A', 'B', 'C']), {
    heroes: ['A', 'B', 'C'],
    reason: null,
    confidence: null,
  });
  assert.deepEqual(
    normalizeCounter({ heroes: ['A', 'B', 'C'], reason: ' Useful ', confidence: 'High' }),
    {
      heroes: ['A', 'B', 'C'],
      reason: 'Useful',
      confidence: 'High',
    }
  );
  assert.equal(normalizeCounter(['A', 'B']), null);
});

test('hero-level counter rules list the best-ranked counter lineups', () => {
  const arthurCounters = getCountersForCombo(['King Arthur', 'Cleopatra VII', 'Theodora']);
  const alexanderRule = arthurCounters.filter((c) => c.reasonId === 'alexanderVsArthur');
  assert.equal(alexanderRule.length, 2);
  assert.ok(alexanderRule.every((c) => c.heroes.includes('Alexander')));
  assert.ok(alexanderRule.every((c) => !c.heroes.includes('King Arthur')));
  assert.ok(alexanderRule.every((c) => c.confidenceId === 'generalRule'));
  // Exact matchups keep listing first.
  assert.equal(arthurCounters[0].reasonId, 'duelArthurCleoTheodora');

  const alexanderCounters = getCountersForCombo(['Alexander', 'Bleeding Steed', 'Warhammer']);
  assert.ok(alexanderCounters.length >= 1);
  assert.ok(
    alexanderCounters.every((c) => c.reasonId === 'cyrusVsAlexander' && c.heroes.includes('Cyrus'))
  );

  for (const target of [
    ['Cyrus', 'Ragnar', 'Caesar'],
    ['Octavius', 'Cleopatra VII', 'Caesar'],
  ]) {
    const beowulfRule = getCountersForCombo(target).filter(
      (c) => c.reasonId === 'beowulfVsCaesarCyrus'
    );
    assert.equal(beowulfRule.length, 2, target.join('/'));
    assert.ok(
      beowulfRule.every(
        (c) =>
          c.heroes.includes('Beowulf') &&
          !c.heroes.includes('Caesar') &&
          !c.heroes.includes('Cyrus')
      )
    );
  }
});

test('a hero rule does not apply when the combo already fields the counter hero', () => {
  const counters = getCountersForCombo(['King Arthur', 'Theodora', 'Alexander']);
  assert.ok(counters.every((c) => c.reasonId !== 'alexanderVsArthur'));
  const keys = counters.map((c) => comboKey(c.heroes));
  assert.equal(new Set(keys).size, keys.length);
});

test('King Arthur + Theodora + Cleopatra VII on Archers counters every Beowulf lineup', async () => {
  const { baseRankedCombos } = await import('../../js/combos-db.js');
  const arthurKey = comboKey(['King Arthur', 'Theodora', 'Cleopatra VII']);
  const beowulfLanes = baseRankedCombos.filter((combo) => combo.heroes.includes('Beowulf'));
  assert.ok(beowulfLanes.length >= 5);
  for (const lane of beowulfLanes) {
    const counters = getCountersForCombo(lane.heroes);
    const arthur = counters.filter((c) => comboKey(c.heroes) === arthurKey);
    assert.equal(arthur.length, 1, lane.heroes.join('/'));
    assert.deepEqual(arthur[0].troops, { 'Cleopatra VII': 'Archers' }, lane.heroes.join('/'));
    const keys = counters.map((c) => comboKey(c.heroes));
    assert.equal(new Set(keys).size, keys.length, lane.heroes.join('/'));
  }
  // A Beowulf lane with no exact matchup gets the lineup rule after any exact rows.
  const warden = getCountersForCombo(['Warden', 'Ramses II', 'Beowulf']);
  assert.equal(warden[0].reasonId, 'arthurTheodoraCleoArchersVsBeowulf');
  assert.equal(warden[0].confidenceId, 'generalRule');
  // The duel-screenshot matchup keeps its own reason and gains the troop pick.
  const guardian = getCountersForCombo(['Immortal Guardian', 'Ramses II', 'Beowulf']);
  assert.equal(guardian[0].confidenceId, 'duelScreenshot');
  assert.deepEqual(guardian[0].troops, { 'Cleopatra VII': 'Archers' });
});

test('the Arthur + Theodora + Cleopatra rule leaves lineups without Beowulf alone', () => {
  const counters = getCountersForCombo(['Octavius', 'Rozen Blade', 'Caesar']);
  assert.ok(counters.every((c) => c.reasonId !== 'arthurTheodoraCleoArchersVsBeowulf'));
});

test('troop picks survive normalization and are copied, not shared', () => {
  const normalized = normalizeCounter({
    heroes: ['King Arthur', 'Cleopatra VII', 'Theodora'],
    troops: { 'Cleopatra VII': 'Archers', 'King Arthur': 'Cavalry' },
  });
  // King Arthur always leads Footmen, so only Cleopatra's pick is kept.
  assert.deepEqual(normalized.troops, { 'Cleopatra VII': 'Archers' });
  const first = getCountersForCombo(['Hunk', 'Ramses II', 'Beowulf'])[0];
  first.troops['Cleopatra VII'] = 'Cavalry';
  assert.equal(
    getCountersForCombo(['Hunk', 'Ramses II', 'Beowulf'])[0].troops['Cleopatra VII'],
    'Archers'
  );
});
