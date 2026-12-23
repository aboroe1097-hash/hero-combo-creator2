import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { SNOWMAN_MARKUP, snowBankPath } from '../../js/fx/winter-art.js';
import { isWinterSeason } from '../../js/fx/winter-season.js';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('the snow runs from December 23 through January 6 and then stops by itself', () => {
  const at = (...parts) => isWinterSeason(new Date(...parts).getTime());
  assert.equal(at(2026, 11, 22, 23, 59, 59), false);
  assert.equal(at(2026, 11, 23), true);
  assert.equal(at(2026, 11, 31, 23, 59), true);
  assert.equal(at(2027, 0, 6, 23, 59, 59), true);
  assert.equal(at(2027, 0, 7), false);
  assert.equal(at(2027, 11, 25), false);
});

test('the scene is downloaded only in season and never with the first load', () => {
  const app = read('js/app.js');
  assert.doesNotMatch(app, /^import .*winter-scene/m);
  const calls = app.split('\n').filter((line) => /\(loadWinter/.test(line));
  assert.equal(calls.length, 2);
  for (const line of calls) assert.match(line, /if \(isWinterSeason\(\)\)/);
});

test('snow never piles higher than the room it is given', () => {
  for (const [width, depth] of [
    [286, 5],
    [360, 18],
    [1400, 22],
  ]) {
    const { fill: path, crest } = snowBankPath(width, () => depth, 0.4);
    assert.ok(path.startsWith(crest));
    assert.match(path, /^M[-\d. LQ]+Z$/);
    const numbers = path.match(/-?\d+(\.\d+)?/g).map(Number);
    const xs = numbers.filter((_, index) => index % 2 === 0);
    const ys = numbers.filter((_, index) => index % 2 === 1);
    assert.ok(Math.min(...xs) >= 0 && Math.max(...xs) <= width);
    assert.ok(Math.min(...ys) >= -depth, `snow rises to ${Math.min(...ys)} of ${depth}`);
    assert.ok(Math.min(...ys) < -depth / 2, 'there is a visible drift');
  }
});

test('the drawing is decoration: no text, ids, links or outside files', () => {
  assert.doesNotMatch(SNOWMAN_MARKUP, /<text|<title|<image|<a |\bid=|href|url\(/);
  const css = read('css/winter-scene.css');
  assert.match(css, /pointer-events: none/);
  assert.match(css, /height: 0/);
  // Movement needs .is-live, which reduced motion and data saver never get.
  for (const rule of css.split('}')) {
    if (/^\s*animation(-name)?:/m.test(rule)) assert.match(rule, /\.is-live/);
  }
});
