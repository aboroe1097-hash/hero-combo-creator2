import test from 'node:test';
import assert from 'node:assert/strict';

const { escapeEdenHtml, sanitizeEdenPlan, sanitizeEdenPlansStore } =
  await import('../../js/eden-map-features.js');
const { renderTeamBoardHtml } = await import('../../js/eden-map-teams.js');

const PAYLOAD = '"><img src=x onerror=alert(1)>';

test('shared Eden plans lose markup brackets and unsafe keys but keep ordinary text', () => {
  const plan = sanitizeEdenPlan({
    guilds: { s1: `${PAYLOAD}Rock & Roll's` },
    teamNames: { t1: '<b>Strike</b>' },
    teamMeta: { s1: { team: 't1', gameTime: '12:00', note: 'x'.repeat(500) } },
    'bad key"': 'dropped',
    paths: [{ points: [1, 2, Number.NaN] }],
  });
  assert.equal(plan.guilds.s1, '"img src=x onerror=alert(1)Rock & Roll\'s');
  assert.equal(plan.teamNames.t1, 'bStrike/b');
  assert.equal(plan.teamMeta.s1.note.length, 200);
  assert.equal('bad key"' in plan, false);
  assert.deepEqual(plan.paths[0].points, [1, 2, 0]);
  assert.equal(
    Object.getPrototypeOf(sanitizeEdenPlan({ __proto__: { polluted: 1 } })).polluted,
    undefined
  );
});

test('shared plan stores keep only safe plan ids and a valid active plan', () => {
  const store = sanitizeEdenPlansStore({
    activeId: 'x"><',
    plans: { 'p"><': { name: 'bad' }, default: { name: `<i>Main</i>`, plan: {} } },
  });
  assert.deepEqual(Object.keys(store.plans), ['default']);
  assert.equal(store.activeId, 'default');
  assert.equal(store.plans.default.name, 'iMain/i');
  assert.equal(sanitizeEdenPlansStore({ plans: {} }), null);
});

test('Eden team board escapes team names, times, notes and structure ids', () => {
  const plan = {
    teamPlanEnabled: true,
    teamCount: 4,
    teamNames: { t1: PAYLOAD },
    teamMeta: { s1: { team: 't1', gameTime: PAYLOAD, note: PAYLOAD } },
  };
  const html = renderTeamBoardHtml(
    plan,
    [{ id: 's1', type: 'castle', zone: 'A', x: 1, y: 2 }],
    (k) => k
  );
  assert.equal(html.includes('<img'), false);
  assert.equal(escapeEdenHtml(`a"b<c>&'`), 'a&quot;b&lt;c&gt;&amp;&#39;');
});
