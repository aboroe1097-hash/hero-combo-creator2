import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { EDEN_HUB_COPY, edenHubText } from '../../js/i18n/eden-hub-copy.js';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const template = read('tabs/eden-map.html');
const home = read('js/eden-hub-home.js');

test('the hub bar and Home have every string in all 13 languages', () => {
  const keys = Object.keys(EDEN_HUB_COPY.en).sort();
  assert.equal(Object.keys(EDEN_HUB_COPY).length, 13);
  for (const [locale, copy] of Object.entries(EDEN_HUB_COPY)) {
    assert.deepEqual(Object.keys(copy).sort(), keys, locale);
    for (const key of keys) assert.ok(copy[key].trim(), `${locale}.${key}`);
    assert.match(copy.playbookStart, /\{phase\}/, locale);
  }
  for (const [, key] of template.matchAll(/data-eden-hub-(?:copy|aria)="([^"]+)"/g)) {
    assert.ok(keys.includes(key), key);
  }
  assert.equal(edenHubText('playbookStart', 'en', { phase: 'Day 0' }), 'Start: Day 0');
});

test('every tool has one tab, one panel and one way in from Home', () => {
  const tabs = [...template.matchAll(/data-eden-subtab="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(tabs).size, tabs.length);
  for (const name of tabs) {
    assert.match(template, new RegExp(`data-eden-subtab-panel="${name}"`));
    assert.match(home, new RegExp(`['"]${name}['"]`));
  }
});

test('Home reads the Playbook progress from the Playbook itself', () => {
  assert.match(home, /import\('\.\/eden-playbook\.js'\)/);
  assert.match(read('js/eden-playbook.js'), /export function readPlaybookSummary\(language\)/);
  assert.doesNotMatch(home, /localStorage/);
});

test('no page prints a template placeholder as text', () => {
  // Royal Bounty once showed a raw ${bt(...)} because it sat in plain quotes.
  assert.doesNotMatch(read('js/bounty-guide.js'), /'[^'`\n]*\$\{bt\([^'`\n]*'/);
});
