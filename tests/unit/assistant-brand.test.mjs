import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { ASSISTANT_LORE, ASSISTANT_NAME, ASSISTANT_VERSION } from '../../js/ai/brand.js';
import { ASSISTANT_MARK_SHAPES, assistantMarkMarkup } from '../../js/assistant-mark.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

test('the assistant is Velo, by one name in the prompt, the page and the game', () => {
  assert.equal(ASSISTANT_NAME, 'Velo');
  assert.match(ASSISTANT_VERSION, /^\d+\.\d+$/u);
  assert.match(ASSISTANT_LORE, /dragon/u);
  assert.match(read('js/i18n/en.js'), /'ai\.assistantLabel': 'Velo'/u);
  assert.match(read('js/i18n/en.js'), /Velo's Rampart|Velo’s Rampart/u);
});

test('the mark is drawn in code, so it needs no download and no shared ids', () => {
  assert.doesNotMatch(ASSISTANT_MARK_SHAPES, /<img|<image|url\(| id=/u);
  assert.match(ASSISTANT_MARK_SHAPES, /aide-mark__eyes/u);
  assert.match(ASSISTANT_MARK_SHAPES, /aide-mark__wing--left/u);
});

test('small marks crop to the head and an odd variant cannot reach the markup', () => {
  assert.match(assistantMarkMarkup('launcher'), /viewBox="19 2 58 58"/);
  assert.match(assistantMarkMarkup('hero'), /viewBox="0 2 96 88"/);
  assert.doesNotMatch(assistantMarkMarkup('"><script>'), /script/);
  assert.match(assistantMarkMarkup('hero'), /aria-hidden="true"/);
});
