import test from 'node:test';
import assert from 'node:assert/strict';

import {
  generalHeroTroopTags,
  isGeneralHero,
  normalizeTroopPicks,
  resolveLineupTroops,
  validateComboTroopChoices,
  validateTroopPicks,
} from '../../js/combo-troops.js';

test('general heroes are the ones listed with every troop type', () => {
  assert.equal(isGeneralHero('Cleopatra VII'), true);
  assert.equal(isGeneralHero('Isabella I'), true);
  assert.equal(isGeneralHero('King Arthur'), false);
  assert.equal(isGeneralHero('Nobody'), false);
});

test('a lineup resolves each slot to the troop that hero leads', () => {
  const heroes = ['King Arthur', 'Cleopatra VII', 'Theodora'];
  assert.deepEqual(resolveLineupTroops(heroes), ['Footmen', 'All', 'Footmen']);
  assert.deepEqual(resolveLineupTroops(heroes, { 'Cleopatra VII': 'Archers' }), [
    'Footmen',
    'Archers',
    'Footmen',
  ]);
  assert.deepEqual(generalHeroTroopTags(heroes, { 'Cleopatra VII': 'Archers' }), [
    null,
    'Archers',
    null,
  ]);
  assert.deepEqual(generalHeroTroopTags(heroes), [null, null, null]);
});

test('picks only stick to general heroes in the lineup and real troop types', () => {
  const heroes = ['King Arthur', 'Cleopatra VII', 'Theodora'];
  assert.equal(normalizeTroopPicks(heroes, { 'King Arthur': 'Archers' }), null);
  assert.equal(normalizeTroopPicks(heroes, { 'Cleopatra VII': 'Wizards' }), null);
  assert.equal(normalizeTroopPicks(heroes, { 'Isabella I': 'Archers' }), null);
  assert.deepEqual(normalizeTroopPicks(heroes, { 'Cleopatra VII': 'Cavalry' }), {
    'Cleopatra VII': 'Cavalry',
  });
});

test('troop pick validation names each problem', () => {
  const issues = validateTroopPicks([
    { heroes: ['King Arthur', 'Cleopatra VII', 'Theodora'], troops: { 'King Arthur': 'Archers' } },
    {
      heroes: ['King Arthur', 'Cleopatra VII', 'Theodora'],
      troops: { 'Cleopatra VII': 'Wizards' },
    },
    { heroes: ['King Arthur', 'Cleopatra VII', 'Theodora'], troops: { 'Isabella I': 'Archers' } },
  ]);
  assert.equal(issues.length, 3);
  assert.match(issues[0], /always leads Footmen/);
  assert.match(issues[1], /unknown troop/);
  assert.match(issues[2], /not in it/);
  assert.deepEqual(validateComboTroopChoices(), []);
});
