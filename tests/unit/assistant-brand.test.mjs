import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import process from 'node:process';
import test from 'node:test';

import {
  ASSISTANT_LORE,
  ASSISTANT_NAME,
  ASSISTANT_NAME_OPTIONS,
  ASSISTANT_VERSION,
} from '../../js/ai/brand.js';
import { ASSISTANT_MARK_SHAPES, assistantMarkMarkup } from '../../js/assistant-mark.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

test('the name in use leads the list, and every option is ready to switch to', () => {
  assert.equal(ASSISTANT_NAME_OPTIONS[0], ASSISTANT_NAME);
  assert.equal(ASSISTANT_NAME_OPTIONS.length, 3);
  for (const name of ASSISTANT_NAME_OPTIONS) assert.ok(ASSISTANT_LORE[name], name);
  assert.match(ASSISTANT_VERSION, /^\d+\.\d+$/u);
});

test('the rename script refuses a name nobody prepared', () => {
  assert.throws(() =>
    execFileSync(process.execPath, ['scripts/set-assistant-name.mjs', 'Nobody'], { stdio: 'pipe' })
  );
});

test('the mark file and the inline mark are the same drawing', () => {
  const squash = (value) => value.replace(/\s+/gu, ' ').replace(/> </gu, '><').trim();
  const file = squash(read('assets/assistant/mark.svg'));
  const shapes = squash(ASSISTANT_MARK_SHAPES).replace(/ class="[^"]*"/gu, '');
  assert.ok(file.replace(/ class="[^"]*"/gu, '').includes(shapes));
});

test('small marks crop to the head and an odd variant cannot reach the markup', () => {
  assert.match(assistantMarkMarkup('launcher'), /viewBox="21 8 54 54"/);
  assert.match(assistantMarkMarkup('hero'), /viewBox="0 8 96 84"/);
  assert.doesNotMatch(assistantMarkMarkup('"><script>'), /script/);
  assert.match(assistantMarkMarkup('hero'), /aria-hidden="true"/);
});

test('the dragon keeps his game and the loading screens', () => {
  assert.match(read('js/i18n/en.js'), /Velo's Rampart|Velo’s Rampart/u);
  assert.match(read('js/loader-v14.js'), /assets\/velo/);
});
