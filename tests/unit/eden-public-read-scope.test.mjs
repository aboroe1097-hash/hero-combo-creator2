import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rules = readFileSync('firestore.rules', 'utf8');

function readRule(path) {
  const start = rules.indexOf(`match ${path} {`);
  assert.notEqual(start, -1, `missing match ${path}`);
  return /allow read: if ([^;]+);/.exec(rules.slice(start, start + 400))?.[1];
}

// The X1 archive page reads these documents directly. Changing their read
// scope must be a deliberate decision that also moves X1 onto a projection.
test('Eden X1 archive documents stay readable to the public archive page', () => {
  for (const path of [
    '/vts_admin/dashboard_data',
    '/vts_admin/roster_data',
    '/vts_admin/conduct_adjustments/records/{adjustmentId}',
    '/vts_admin/eden_x1_vote_settings',
  ]) {
    assert.equal(readRule(path), 'signedIn()', path);
  }
});

test('later seasons keep raw workspace data admin-only behind a public projection', () => {
  for (const path of [
    '/vts_admin/eden_x2_dashboard_data',
    '/vts_admin/eden_x2_roster_data',
    '/vts_admin/eden_x2_conduct_adjustments/records/{adjustmentId}',
    '/vts_admin/eden_x2_vote_settings',
  ]) {
    assert.equal(readRule(path), 'isAdmin()', path);
  }
  assert.equal(readRule('/vts_admin/eden_x2_public_projection'), 'signedIn()');
});
