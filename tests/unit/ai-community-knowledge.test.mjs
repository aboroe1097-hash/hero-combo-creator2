import assert from 'node:assert/strict';
import test from 'node:test';

import {
  COMMUNITY_KNOWLEDGE,
  COMMUNITY_KNOWLEDGE_VERSION,
} from '../../js/ai/community-knowledge.js';
import {
  COMMUNITY_HERO_PLACEMENT,
  COMMUNITY_HERO_SKILLS,
  COMMUNITY_HERO_SOURCE,
  HERO_DATA_CONFLICTS,
} from '../../js/ai/community-heroes.js';
import { boundAiToolResults } from '../../js/ai/contracts.js';
import { getVtsGuideContextAdapter } from '../../js/ai/tool-adapters-knowledge.js';
import { executeAiToolCall } from '../../js/ai/tool-registry.js';
import { VTS_GUIDE_KNOWLEDGE } from '../../js/ai/vts-guide-knowledge.js';
import { allHeroesData } from '../../js/heroes-data.js';
import { heroesExtendedData } from '../../js/heroes-info.js';

const STATUSES = ['community_guide', 'community_disputed', 'community_dated', 'community_untested'];
const heroNames = new Set(allHeroesData.map((hero) => hero.name));
const context = { allowedToolGroups: ['static'] };

test('every community entry names its source, its date and how far to trust it', () => {
  const ids = new Set(VTS_GUIDE_KNOWLEDGE.map((entry) => entry.id));
  for (const entry of COMMUNITY_KNOWLEDGE) {
    assert.ok(!ids.has(entry.id), `${entry.id} is unique`);
    ids.add(entry.id);
    assert.ok(entry.sources.length && entry.sources.every(Boolean), `${entry.id} has a source`);
    assert.match(entry.sourceDate, /^20\d\d-\d\d-\d\d$/u, entry.id);
    assert.ok(entry.sourceDate <= '2026-12-22', `${entry.id} is not dated in the future`);
    assert.ok(STATUSES.includes(entry.status), `${entry.id} status`);
    assert.equal(entry.requiresCurrentConfirmation, true, entry.id);
    assert.ok(entry.summary && entry.guidance.length && entry.tags.length, entry.id);
  }
  assert.match(COMMUNITY_KNOWLEDGE_VERSION, /^\d{4}\.\d{2}\.\d{2}\.\d+$/u);
});

test('public knowledge holds no links, addresses, player records or promo codes', () => {
  const text = JSON.stringify([COMMUNITY_KNOWLEDGE, COMMUNITY_HERO_SKILLS, HERO_DATA_CONFLICTS]);
  assert.doesNotMatch(text, /https?:|www\.|@[a-z]/iu);
  assert.doesNotMatch(text, /\b\d{8,}\b/u, 'no player IDs');
  assert.doesNotMatch(text, /[\w.+-]+@[\w-]+\.\w+/u);
  assert.doesNotMatch(text, /\bofficers?\b|member PIN/iu);
});

test('community hero skills only fill gaps and never replace the site data', () => {
  const missing = allHeroesData
    .filter((hero) => !heroesExtendedData[hero.name]?.skills?.length)
    .map((hero) => hero.name)
    .sort();
  assert.deepEqual(Object.keys(COMMUNITY_HERO_SKILLS).sort(), missing);
  for (const [name, skills] of Object.entries(COMMUNITY_HERO_SKILLS)) {
    assert.deepEqual(
      skills.map((skill) => skill.id),
      [2, 5, 8],
      name
    );
    for (const skill of skills) {
      assert.ok(skill.range >= 0 && skill.range <= 6, `${name} range`);
      assert.ok(skill.desc.length > 20 && skill.desc.length < 260, `${name} text`);
    }
  }
  for (const name of [
    ...Object.keys(COMMUNITY_HERO_PLACEMENT),
    ...Object.keys(HERO_DATA_CONFLICTS),
  ]) {
    assert.ok(heroNames.has(name), name);
  }
});

test('hero details say where the skills came from', async () => {
  const result = await executeAiToolCall(
    { name: 'get_hero_details', arguments: { names: ['Achilles', 'Theodora', 'Ragnar'] } },
    context
  );
  const [achilles, theodora, ragnar] = result.data.heroes;
  assert.equal(achilles.skillSource, 'community');
  assert.equal(theodora.skillSource, 'site');
  assert.match(ragnar.dataConflict, /The site says/);
  assert.ok(
    result.meta.warnings.some(
      (warning) => warning.includes('Achilles') && warning.includes(COMMUNITY_HERO_SOURCE.readDate)
    )
  );
});

test('the search puts VTS guides and community guides together, and labels each', () => {
  const find = (query, extra = {}) => getVtsGuideContextAdapter({ query, ...extra }).data.entries;
  const triangle = find('which troop beats cavalry')[0];
  assert.equal(triangle.id, 'battle-troop-triangle');
  assert.equal(triangle.origin, 'community');
  assert.ok(triangle.sources.length);
  assert.ok(find('dm set').some((entry) => entry.origin === 'vts_guide'));
  assert.deepEqual(find('quantum chromodynamics'), []);
  // Question words alone must not match anything.
  assert.deepEqual(find('what should i do about this'), []);
});

test('a season filter understands ranges and open-ended seasons', () => {
  const ids = (query, season) =>
    getVtsGuideContextAdapter({ query, season, limit: 5 }).data.entries.map((entry) => entry.id);
  assert.ok(ids('late season lineups', 'SX30').includes('season-late-hero-lineups'));
  assert.ok(!ids('late season lineups', 'X8').includes('season-late-hero-lineups'));
  assert.ok(ids('dragon souls', 'X5').includes('system-dragon-souls'));
  assert.ok(!ids('dragon souls', 'S2').includes('system-dragon-souls'));
});

test('warnings and failure reasons travel in the only field the model reads', () => {
  const [ok, failed] = boundAiToolResults([
    {
      callId: 'a',
      name: 'get_hero_details',
      ok: true,
      data: { heroes: [] },
      meta: { warnings: ['community summary'], asOf: '2026-12-22' },
    },
    {
      callId: 'b',
      name: 'analyze_lineup',
      ok: false,
      data: {},
      error: { code: 'malformed_arguments', message: '"Saladin" is not a hero here.' },
    },
  ]);
  assert.deepEqual(ok.data, { heroes: [], notes: ['community summary'], asOf: '2026-12-22' });
  assert.equal(failed.data.error.message, '"Saladin" is not a hero here.');
});

test('the largest search result still fits the 8 KB tool limit', () => {
  for (const query of ['eden', 'dragon master gear', 'beat healing teams', 'hero lineup season']) {
    const { data } = getVtsGuideContextAdapter({ query, limit: 5 });
    assert.ok(data.entries.length >= 1);
    assert.ok(Buffer.byteLength(JSON.stringify(data)) < 8 * 1024 - 700, query);
  }
});
