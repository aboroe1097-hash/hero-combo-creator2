import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  CURRENT_COMPETITION,
  SIGNUP_FORMATS,
  applySignupFormat,
  signupFormat,
} from '../../js/competition-current.js';

// A form with the two optional parts and two numbered steps, as vtsscore.html
// lays them out: the Eden step (3) and the active-times step (4).
function fakeForm() {
  const nodes = [];
  const root = {
    nodes,
    querySelector: (selector) => root.querySelectorAll(selector)[0] || null,
    querySelectorAll: (selector) =>
      nodes.filter((node) =>
        selector === '[data-signup-section]' ? node.dataset.signupSection : node.step
      ),
  };
  const add = (props) => {
    const node = { dataset: {}, ...props, remove: () => nodes.splice(nodes.indexOf(node), 1) };
    nodes.push(node);
    return node;
  };
  add({ dataset: { signupSection: 'deadTroops' } });
  add({ dataset: { signupSection: 'eden' } });
  add({ step: true, textContent: '3', inEden: true });
  add({ step: true, textContent: '4' });
  return root;
}

test('Competition #13 uses the Eden + Competition sign-up template', () => {
  assert.equal(CURRENT_COMPETITION.signupFormat, 'eden-competition');
  assert.deepEqual({ ...signupFormat() }, { eden: true, deadTroops: false });
  assert.equal(signupFormat('unknown'), SIGNUP_FORMATS.competition);
});

test('the Eden + Competition template drops dead troops and keeps the Eden step', () => {
  const form = fakeForm();
  applySignupFormat(form, 'eden-competition');
  const sections = form.nodes.map((node) => node.dataset.signupSection).filter(Boolean);
  assert.deepEqual(sections, ['eden']);
  assert.deepEqual(
    form.nodes.filter((node) => node.step).map((node) => node.textContent),
    ['3', '4']
  );
});

test('the competition template drops the Eden step and renumbers what follows', () => {
  // In the real page the Eden step's number sits inside its section, so
  // removing the section removes that number too.
  const root = fakeForm();
  const edenStep = root.nodes.find((node) => node.inEden);
  root.nodes.find((node) => node.dataset.signupSection === 'eden').remove = () => {
    root.nodes.splice(root.nodes.indexOf(edenStep), 1);
    root.nodes.splice(
      root.nodes.findIndex((node) => node.dataset.signupSection === 'eden'),
      1
    );
  };
  applySignupFormat(root, 'competition');
  const sections = root.nodes.map((node) => node.dataset.signupSection).filter(Boolean);
  assert.deepEqual(sections, ['deadTroops']);
  assert.deepEqual(
    root.nodes.filter((node) => node.step).map((node) => node.textContent),
    ['3']
  );
});

test('the member page marks both optional parts and asks the Eden questions', () => {
  const page = readFileSync('vtsscore.html', 'utf8');
  assert.match(page, /id="vtsScoreSignupDeadTroops"[\s\S]*?data-signup-section="deadTroops"/);
  const eden = /data-signup-section="eden"[\s\S]*?<div class="vts-score-step">/.exec(page)?.[0];
  assert.ok(eden, 'Eden step is marked');
  for (const path of [
    'commitment.preferredRole',
    'commitment.secondaryRole',
    'commitment.availability',
    'stats.level50HeroCount',
    'stats.t9TroopTypes',
    'stats.readySpeedHeroes',
  ]) {
    assert.ok(eden.includes(`data-boh-field="${path}"`), path);
  }
  assert.ok(eden.includes('data-vts-i18n="signupEdenTitle"'));
});
