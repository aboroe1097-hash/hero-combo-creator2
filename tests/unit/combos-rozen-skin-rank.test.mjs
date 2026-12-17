import test from 'node:test';
import assert from 'node:assert/strict';

import { filterCombosForSkinMode, rankedCombos } from '../../js/combos-db.js';

const key = (combo) => combo.heroes.join('|');
const ROZEN = 'Rozen Blade|Ramses II|Beowulf';
const WARDEN = 'Warden|Ramses II|Beowulf';

test('skin mode: Rozen Blade with its skin outranks Warden + Ramses II + Beowulf', () => {
  const list = filterCombosForSkinMode(rankedCombos, true, (hero) => hero === 'Rozen Blade');
  assert.equal(key(list[0]), ROZEN);
  assert.ok(list.findIndex((c) => key(c) === ROZEN) < list.findIndex((c) => key(c) === WARDEN));
});

test('without the Rozen Blade skin, Warden + Ramses II + Beowulf stays first', () => {
  assert.equal(key(filterCombosForSkinMode(rankedCombos, true, () => false)[0]), WARDEN);
  assert.equal(key(filterCombosForSkinMode(rankedCombos, false)[0]), WARDEN);
});
