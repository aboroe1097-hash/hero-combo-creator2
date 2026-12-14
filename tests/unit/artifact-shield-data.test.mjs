import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  SHIELD_OF_TRIAL_SOURCE,
  getShieldOfTrialRows,
  summarizeShieldOfTrialRecord,
} from '../../js/artifact-shield-data.js';

const appSource = readFileSync(new URL('../../js/app-artifact.js', import.meta.url), 'utf8');

test('Shield of Trial keeps only what its sheet records', () => {
  const summary = summarizeShieldOfTrialRecord();
  // The sheet's own running totals: 232 emblems and 5,720 soulstones so far.
  assert.equal(summary.recordedSJE, 232);
  assert.equal(summary.recordedAS, 5720);
  assert.equal(summary.rows, 32);
  assert.equal(summary.named, 10);
  assert.equal(summary.withCosts, 6);
  assert.equal(SHIELD_OF_TRIAL_SOURCE.credit, 'Raven G');
});

test('blank sheet levels stay blank, not guessed', () => {
  const byCode = Object.fromEntries(getShieldOfTrialRows().map((row) => [row.code, row]));
  assert.deepEqual(Object.keys(byCode['1'].costsByLevel), ['1', '2', '4', '6']);
  assert.deepEqual(byCode['2'].costsByLevel, {});
  assert.equal(byCode['2.2'].name, null);
  assert.equal(byCode['2.2'].costsByLevel[1], undefined);
  assert.equal(byCode['2.2'].costsByLevel[10], undefined);
  assert.equal(byCode['3'].name, null);
  getShieldOfTrialRows().forEach((row) => {
    Object.entries(row.costsByLevel).forEach(([level, cost]) => {
      assert.ok(Number(level) >= 1 && Number(level) <= 10, row.code);
      assert.ok(Number.isInteger(cost) && cost > 0, row.code);
    });
  });
});

test('the artifact tab switches between the Sword and the Shield record', () => {
  assert.match(appSource, /data-artifact-action="slot"/);
  // Five slots like the game's screen: two artifacts and three locked ones.
  assert.match(appSource, /LOCKED_SLOTS = 3/);
  assert.match(appSource, /t\('slotLocked'\)/);
  // The Shield is drawn as a node map, not a list of rows.
  assert.match(appSource, /data-artifact-action="shield-node"/);
  assert.match(appSource, /class="artifact-shield-links"/);
  assert.doesNotMatch(appSource, /artifact-record-row/);
  assert.match(appSource, /vts_artifact_slot_v1/);
  assert.match(appSource, /summarizeShieldOfTrialRecord/);
  assert.match(appSource, /recordNotRecorded/);
});
