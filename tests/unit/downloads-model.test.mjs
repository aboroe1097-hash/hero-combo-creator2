import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  DOWNLOAD_GROUPS,
  formatBytes,
  groupExports,
  matchesQuery,
} from '../../js/downloads-model.js';

const entry = (id, extra = {}) => ({
  id,
  filename: `roc-${id}.pdf`,
  title: id,
  subtitle: '',
  bytes: 1000,
  meta: [],
  ...extra,
});

test('search matches every word across title, description, category and facts', () => {
  const doc = entry('eden-tile-levels', {
    title: 'Tile levels and Blue Loyalty specialty',
    subtitle: 'Loyalty, resistance, influence and Honor for every Eden tile level.',
    meta: [{ label: 'Tile levels', value: '16' }],
  });
  assert.equal(matchesQuery(doc, ''), true);
  assert.equal(matchesQuery(doc, 'eden'), true);
  assert.equal(matchesQuery(doc, 'LOYALTY tile'), true);
  assert.equal(matchesQuery(doc, 'Tile 16'), true);
  assert.equal(matchesQuery(doc, 'skins'), false);
  // The translated category label is searchable too.
  assert.equal(matchesQuery(doc, 'éden'), false);
  assert.equal(matchesQuery(doc, 'Edén', 'Edén'), true);
});

test('exports keep the display group order and unknown exports are never hidden', () => {
  const exports = [entry('artifacts'), entry('research-costs'), entry('brand-new-export')];
  const groups = groupExports(exports);
  assert.deepEqual(
    groups.map((group) => group.key),
    ['research', 'reference', 'more']
  );
  assert.deepEqual(
    groups.at(-1).entries.map((item) => item.id),
    ['brand-new-export']
  );
});

test('every shipped export belongs to a display group', () => {
  const manifest = readFileSync('scripts/pdf/manifest.mjs', 'utf8');
  const ids = [...manifest.matchAll(/\{ id: '([a-z0-9-]+)'/gu)].map((match) => match[1]);
  assert.ok(ids.length >= 14);
  const grouped = new Set(DOWNLOAD_GROUPS.flatMap((group) => group.ids));
  assert.deepEqual(
    ids.filter((id) => !grouped.has(id)),
    []
  );
});

test('sizes read as B, KB or MB', () => {
  assert.equal(formatBytes(900), '900 B');
  assert.equal(formatBytes(310_085), '303 KB');
  assert.equal(formatBytes(1_258_700), '1.2 MB');
});
