import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  TILE_TABLE,
  EMPTY_PLOT_TABLE,
  LOYALTY_MILESTONES,
  TILE_LADDER,
  PLAYSTYLES,
  tilesForLoyalty,
  nextLoyaltyMilestone,
} from '../../js/eden-strategy-data.js';
import { resolveUpcomingEdenSeason } from '../../js/eden-public-season.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const LOCALES = ['ar', 'de', 'es', 'fr', 'id', 'it', 'kr', 'pt', 'ru', 'tr', 'zh'];
const placeholders = (value) => (String(value).match(/\{[a-zA-Z]+\}/g) || []).sort();

test('tile table keeps the published loyalty thresholds and the 97% forcing values', () => {
  assert.deepEqual(
    TILE_TABLE.map((row) => row.level),
    [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]
  );
  const byLevel = Object.fromEntries(TILE_TABLE.map((row) => [row.level, row]));
  assert.equal(byLevel[9].force, 1800);
  assert.equal(byLevel[12].force, 3700);
  assert.equal(byLevel[16].force, 6700);
  for (let index = 1; index < TILE_TABLE.length; index += 1) {
    assert.ok(TILE_TABLE[index].loyalty > TILE_TABLE[index - 1].loyalty, 'loyalty rises per level');
  }
  assert.deepEqual(
    EMPTY_PLOT_TABLE.map((row) => row.level),
    [1, 5, 9, 12]
  );
});

test('the loyalty finder reads clean and forced levels from the table', () => {
  assert.deepEqual(tilesForLoyalty(1600), { clean: 7, forced: 8 });
  assert.equal(tilesForLoyalty(1800).forced, 9);
  assert.equal(tilesForLoyalty(3700).forced, 12);
  assert.equal(tilesForLoyalty(6700).forced, 16);
  assert.equal(tilesForLoyalty(8000).clean, 16);
  assert.deepEqual(tilesForLoyalty('nope'), tilesForLoyalty(0));
  const next = nextLoyaltyMilestone(1600);
  assert.equal(next.loyalty, 1800);
  assert.equal(next.missing, 200);
  assert.equal(nextLoyaltyMilestone(99999), null);
  for (let index = 1; index < LOYALTY_MILESTONES.length; index += 1) {
    assert.ok(LOYALTY_MILESTONES[index].loyalty > LOYALTY_MILESTONES[index - 1].loyalty);
  }
  assert.deepEqual(
    PLAYSTYLES.map((entry) => [entry.id, entry.loyalty]),
    [
      ['tank', 6700],
      ['fighter', 3700],
      ['support', 8000],
    ]
  );
});

test('every strategy string the page renders exists in English and every locale pack', async () => {
  const { default: en } = await import('../../js/i18n/eden-strategy/en.js');
  const source = read('../../js/eden-strategy.js');
  const literal = [...source.matchAll(/esc\('([^']+)'/g)].map((match) => match[1]);
  const dynamic = [
    ...TILE_LADDER.flatMap((step) => [
      `ladder.${step.id}.title`,
      `priority.${step.priority}`,
      ...Array.from({ length: step.bullets }, (_, index) => `ladder.${step.id}.${index}`),
    ]),
    ...PLAYSTYLES.flatMap((entry) => [
      `style.${entry.id}.name`,
      `style.${entry.id}.role`,
      ...Array.from({ length: entry.bullets }, (_, index) => `style.${entry.id}.${index}`),
    ]),
  ];
  for (const key of [...literal, ...dynamic]) {
    assert.ok(typeof en[key] === 'string' && en[key].trim(), `en.${key} missing`);
  }
  for (const locale of LOCALES) {
    const { default: pack } = await import(`../../js/i18n/eden-strategy/${locale}.js`);
    assert.deepEqual(Object.keys(pack).sort(), Object.keys(en).sort(), `${locale} key parity`);
    for (const key of Object.keys(en)) {
      assert.ok(pack[key].trim(), `${locale}.${key} is empty`);
      assert.deepEqual(placeholders(pack[key]), placeholders(en[key]), `${locale}.${key} tokens`);
    }
    assert.ok(
      source.includes(`${locale}: () => import('./i18n/eden-strategy/${locale}.js')`),
      `${locale} pack is lazily loadable`
    );
  }
});

test('the playbook lazy-loads the strategy view and remembers task ticks', () => {
  const app = read('../../js/eden-playbook.js');
  const html = read('../../tabs/eden-playbook.html');
  assert.match(app, /import\('\.\/eden-strategy\.js'\)/);
  assert.match(app, /const VIEWS = \['timeline', 'strategy', 'tips'\]/);
  assert.match(app, /vts_eden_playbook_ticks_v1/);
  assert.match(app, /export function playbookProgress\(/);
  assert.match(app, /export function nextPlaybookPhase\(/);
  assert.match(html, /data-playbook-flow="strategy"/);
  assert.match(html, /data-playbook-progress/);
  // The strategy module must not name its copy helper t(), which the main
  // catalog checker would read as main-catalog keys.
  assert.doesNotMatch(read('../../js/eden-strategy.js'), /[^a-zA-Z_.]t\('/);
});

test('an unpublished season still names the season being prepared or played', () => {
  const registry = {
    seasons: [
      { id: 'season-x2', workspaceId: 'eden-x2', label: 'Eden X2', state: 'ended' },
      { id: 'season-x8', workspaceId: 'eden-x8', label: 'Eden X8', state: 'active' },
    ],
  };
  assert.deepEqual(resolveUpcomingEdenSeason(registry, null), {
    label: 'Eden X8',
    state: 'active',
  });
  assert.equal(resolveUpcomingEdenSeason(registry, null, { workspaceId: 'eden-x8' }), null);
  const draft = { seasons: [{ id: 'season-x9', workspaceId: 'eden-x9', state: 'draft' }] };
  assert.equal(resolveUpcomingEdenSeason(draft, null).state, 'draft');
  assert.ok(resolveUpcomingEdenSeason(draft, null).label.includes('9'));
  const ended = { seasons: [registry.seasons[0]] };
  assert.equal(resolveUpcomingEdenSeason(ended, null), null);
  assert.deepEqual(resolveUpcomingEdenSeason(ended, { workspaceId: 'eden-x8' }), {
    label: 'Eden X8',
    state: 'draft',
  });
});
