import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { normalizeTechTree } from '../../js/research-planner-model.js';
import { techDatabase } from '../../js/tech-db.js';

const tree = techDatabase.find((entry) => entry.id === '19ae0569');
const node = (name) => tree.nodes.find((entry) => entry.name === name);

test('X8 Lofty Legion is paid in Courage Medals on every node', () => {
  assert.equal(tree.name, 'Lofty Legion');
  assert.equal(tree.primaryResource, 'Courage Medals');
  assert.equal(tree.nodes.length, 37);
  for (const entry of tree.nodes) {
    assert.equal(entry.costType, 'Courage', entry.name);
    assert.equal(entry.courageCosts.length, entry.maxLevel, entry.name);
    assert.equal(entry.wisdomCosts, undefined, entry.name);
  }
});

test('Lofty Legion costs match the ROE TECH 2.0 sheet where they were corrected', () => {
  const cooperation = node('Perfect Cooperation').courageCosts;
  assert.equal(cooperation[15], 1000);
  assert.equal(cooperation[19], 1400);
  assert.equal(
    cooperation.reduce((sum, value) => sum + value, 0),
    14680
  );
  const shield = node('Steel Shield').courageCosts;
  assert.deepEqual(shield.slice(20, 29), [2300, 2400, 2500, 2700, 2800, 2900, 3000, 3200, 3400]);
  assert.equal(node('Gr Cavalry Expansion').courageCosts[10], 1600);
});

test('the codex research rows for Lofty Legion agree with the tech database', () => {
  const rows = readFileSync('database/codex/research-costs.txt', 'utf8')
    .split('\n')
    .filter((line) => line.startsWith('Lofty Legion|'));
  assert.equal(rows.length, 37);
  for (const row of rows) {
    const fields = row.split('|');
    assert.equal(fields[2], 'CM', fields[4]);
    assert.equal(fields[11], '', fields[4]);
    const costs = fields[10].split(',').map(Number);
    assert.deepEqual(costs, node(fields[4]).courageCosts, fields[4]);
    assert.equal(
      Number(fields[12]),
      costs.reduce((sum, value) => sum + value, 0)
    );
    assert.match(row, /note=2026-12-11: Courage Medals/);
  }
});

test('Dragon Blood Blessing unlocks at the start of Eden SX2 alone', () => {
  const dragon = techDatabase.find((entry) => entry.id === 'fc190e81');
  assert.equal(dragon.unlockCondition, 'Start of Eden SX2');
});

test('the research planner counts Lofty Legion as Courage Medals, not resources', () => {
  const family = normalizeTechTree(tree);
  const first = family.nodes[0].costs;
  assert.equal(first.courage[0], 180);
  assert.equal(first.courage.length, 20);
  assert.ok(first.resources.every((value) => !value));
  assert.ok(first.warBadges.every((value) => !value));
});
