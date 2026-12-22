import assert from 'node:assert/strict';
import test from 'node:test';

import {
  deriveEvidence,
  deriveLineupCard,
  formatEvidenceDate,
  loadHeroPortraits,
} from '../../js/ai/answer-view.js';
import { splitFollowups, streamingPreview } from '../../js/ai/followup-marker.js';
import { executeAiToolCalls } from '../../js/ai/tool-registry.js';

async function run(name, args) {
  const results = await executeAiToolCalls([{ id: '1', name, arguments: args }], {
    allowedToolGroups: ['static'],
    locale: 'en',
  });
  assert.equal(results[0].ok, true, JSON.stringify(results[0].error));
  return results;
}

const CORE = ['King Arthur', 'Cleopatra VII', 'Theodora'];
const CAVALRY = ['Octavius', 'Rozen Blade', 'Caesar'];
const kinds = (evidence) => evidence.map((entry) => entry.kind);

test('a recorded fight is badged as recorded, and only then', async () => {
  const recorded = await run('analyze_lineup', { heroes: CAVALRY, enemyHeroes: CORE });
  assert.deepEqual(kinds(deriveEvidence(recorded)), ['tested', 'site']);
  // Known weaknesses of a lineup are not a fight the player asked about.
  const alone = await run('analyze_lineup', { heroes: CORE });
  assert.deepEqual(kinds(deriveEvidence(alone)), ['site']);
});

test('community guides carry the date of the newest guide used', async () => {
  const guides = await run('get_vts_guide_context', { query: 'silence vs disarm' });
  const community = deriveEvidence(guides).find((entry) => entry.kind === 'community');
  const dates = guides[0].data.entries
    .filter((entry) => entry.origin === 'community')
    .map((entry) => entry.sourceDate);
  assert.equal(community.date, dates.sort().at(-1));
  assert.equal(formatEvidenceDate(community.date, 'en'), 'Oct 2026');
  assert.equal(formatEvidenceDate('', 'en'), '');
});

test('a hero whose skills come from a public site is badged as community', async () => {
  const hero = await run('get_hero_details', { names: ['Achilles'] });
  assert.equal(hero[0].data.heroes[0].skillSource, 'community');
  assert.ok(kinds(deriveEvidence(hero)).includes('community'));
});

test('a failed look-up earns no badge', () => {
  assert.deepEqual(deriveEvidence([{ ok: false, name: 'get_combo_counters' }]), []);
  assert.deepEqual(deriveEvidence(null), []);
});

test('the lineup card shows both sides of a what-if and marks what moved', async () => {
  const swap = await run('analyze_lineup', {
    heroes: CORE,
    changedHeroes: ['King Arthur', "Jeanne d'Arc", 'Theodora'],
  });
  const card = deriveLineupCard(swap);
  assert.deepEqual(
    card.sides.map((side) => side.label),
    ['before', 'after']
  );
  assert.deepEqual(
    card.sides[1].rows.map((row) => row.changed),
    [false, true, false]
  );
  assert.equal(card.sides[0].rank.position, 15);
  assert.equal(card.sides[1].rank, null);
});

test('the lineup card puts an enemy beside the player and skips other answers', async () => {
  const fight = await run('analyze_lineup', { heroes: CAVALRY, enemyHeroes: CORE });
  const card = deriveLineupCard(fight);
  assert.deepEqual(
    card.sides.map((side) => side.label),
    ['yours', 'enemy']
  );
  assert.equal(card.sides[1].ranked, false);
  const guides = await run('get_vts_guide_context', { query: 'medals' });
  assert.equal(deriveLineupCard(guides), null);
});

test('every hero on a card has a portrait to show', async () => {
  const portraits = await loadHeroPortraits();
  for (const hero of [...CORE, ...CAVALRY])
    assert.match(portraits.get(hero), /^(?:images\/heroes\/|https:)/);
});

test('the follow-up line never flashes on screen while an answer is written', () => {
  const full = 'Take Theodora.\n[[next: Why? | Which troop?]]';
  for (let end = 0; end <= full.length; end += 1) {
    assert.doesNotMatch(streamingPreview(full.slice(0, end)), /\[|next/);
  }
  assert.equal(streamingPreview('See [the guide] now'), 'See [the guide] now');
  assert.equal(splitFollowups(full).text, 'Take Theodora.');
});
