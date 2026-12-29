import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { heroFinalRating, heroRatingFloors } from '../../js/hero-bonuses.js';
import { allHeroesData } from '../../js/heroes-data.js';

test('X8 heroes keep their hand-set order instead of tying at 100', () => {
  const order = ['Cyrus', 'Warhammer', 'Warden', 'Bjorn', 'Ragnar', 'Scarlet Reaver', 'Skanda'];
  // Auto ratings of this size are what pushed every X8 hero past 100 before.
  const ratings = order.map((name) => heroFinalRating(name, 50));
  assert.deepEqual(ratings, [90, 88, 87, 85, 83, 81, 80]);
  assert.equal(heroFinalRating('Skanda', 92), 92, 'an earned rating wins over the floor');
});

test('hero ratings stay between 0 and 100 and floors name real heroes', () => {
  assert.equal(heroFinalRating('Sakura', 40), 48);
  assert.equal(heroFinalRating('Sakura', 99), 100);
  assert.equal(heroFinalRating('Unknown hero', 0), 0);
  const names = new Set(allHeroesData.map((hero) => hero.name));
  for (const name of Object.keys(heroRatingFloors)) assert.ok(names.has(name), name);
});

test('install icons are PNG files of the size the manifests declare', () => {
  for (const file of ['site.webmanifest', 'site-light.webmanifest']) {
    const { icons } = JSON.parse(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));
    for (const icon of icons) {
      const png = readFileSync(new URL(`../..${icon.src}`, import.meta.url));
      assert.equal(png.subarray(1, 4).toString('latin1'), 'PNG', icon.src);
      assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, icon.sizes);
    }
  }
});
