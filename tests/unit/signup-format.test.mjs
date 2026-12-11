import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  CURRENT_COMPETITION,
  SIGNUP_FORMATS,
  applySignupFormat,
  signupFormat,
} from '../../js/competition-current.js';

// A form with the three optional parts, as vtsscore.html lays them out.
function fakeForm() {
  const nodes = [];
  const root = {
    nodes,
    querySelectorAll: () => nodes.filter((node) => node.dataset.signupSection),
  };
  for (const signupSection of ['deadTroops', 'epic', 'buildingHits']) {
    const node = { dataset: { signupSection }, remove: () => nodes.splice(nodes.indexOf(node), 1) };
    nodes.push(node);
  }
  return root;
}

const sections = (form) => form.nodes.map((node) => node.dataset.signupSection);

test('Competition #13 uses the pre-Eden competition sign-up template', () => {
  assert.equal(CURRENT_COMPETITION.signupFormat, 'eden-competition');
  assert.deepEqual({ ...signupFormat() }, { epic: false, buildingHits: true, deadTroops: false });
  assert.equal(signupFormat('unknown'), SIGNUP_FORMATS.competition);
});

test('the pre-Eden template keeps only the building-hit hours', () => {
  const form = fakeForm();
  applySignupFormat(form, 'eden-competition');
  assert.deepEqual(sections(form), ['buildingHits']);
});

test('the competition template keeps dead troops and Epic Showdown times', () => {
  const form = fakeForm();
  applySignupFormat(form, 'competition');
  assert.deepEqual(sections(form), ['deadTroops', 'epic']);
});

test('the member page marks the optional parts and offers all 24 building-hit hours', () => {
  const page = readFileSync('vtsscore.html', 'utf8');
  assert.match(page, /id="vtsScoreSignupDeadTroops"[\s\S]*?data-signup-section="deadTroops"/);
  assert.match(page, /id="vtsScoreEpicSlots"[^>]*data-signup-section="epic"/);
  assert.match(
    page,
    /id="vtsScoreBuildingSlots"[^>]*data-slot-catalog="buildingHits"[^>]*data-signup-section="buildingHits"/
  );
  assert.match(page, /data-boh-list="true"\s+data-boh-field="commitment\.buildingHitSlots"/);
  // The Eden roles/troops step is gone from the form.
  assert.doesNotMatch(page, /data-signup-section="eden"/);
  assert.doesNotMatch(page, /signupEden/);
});
