import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { filterAllowedToolGroupsForAuth, handleRequest } from '../../workers/ai-handler.js';
import { ProviderStreamAssembler, buildGeminiRequest, pickModel } from '../../workers/ai/gemini.js';
import {
  ProviderStreamAssembler as DeepseekStreamAssembler,
  buildDeepseekRequest,
  clearModelCheckForTests,
  pickModel as pickDeepseekModel,
} from '../../workers/ai/deepseek.js';
import { validateToolArguments } from '../../workers/ai/tools.js';
import { LIMITS } from '../../workers/ai/constants.js';
import { buildManagementVotesSheetUrl } from '../../workers/ai/management-votes.js';
import {
  FIREBASE_APPCHECK_JWKS_URL,
  FIREBASE_AUTH_JWKS_URL,
  clearFirebaseJwksCacheForTests,
} from '../../workers/ai/firebase-jwt.js';

const ALLOWED_ORIGIN = 'https://abocombo.web.app';
const PROJECT_ID = 'abocombo';
const PROJECT_NUMBER = '103195597389';
const APP_ID = '1:103195597389:web:97788d99356b4e59839a04';

test('Gemini public API request omits Enterprise-only safety settings', () => {
  const request = buildGeminiRequest({
    model: 'gemini-3.1-flash-lite',
    providerInput: [{ type: 'user_input', content: [{ type: 'text', text: 'Hello' }] }],
    allowedToolGroups: ['static'],
    locale: 'en',
  });

  assert.equal('safety_settings' in request, false);
  assert.match(request.system_instruction, /You are Velo/);
  assert.match(request.system_instruction, /Your name is Velo/);
  assert.match(request.system_instruction, /Never say that you have no personal name/);
  assert.match(request.system_instruction, /heroes selected in the Combo Generator/);
  assert.match(request.system_instruction, /"yes", "okay please", and "continue"/);
  assert.match(request.system_instruction, /get_vts_player_context/);
  assert.match(request.system_instruction, /Use get_vts_guide_context/);
  assert.match(
    request.system_instruction,
    /dated plan is historical evidence, never a\ncurrent war order/
  );
  assert.match(request.system_instruction, /phase being played from targetSeason/);
  assert.match(request.system_instruction, /Community guide numbers never override/);
  assert.match(request.system_instruction, /calm, warm, and quietly confident/);
  assert.match(request.system_instruction, /lightly funny when it fits/);
  assert.match(request.system_instruction, /mascot and AI teammate of the VTS 1097 community/);
  assert.match(request.system_instruction, /Abo \(MalakAbo\) gave you the oversized helmet/);
  assert.match(request.system_instruction, /do not confuse\nAbo with the current user/);
  assert.match(request.system_instruction, /helmet is visibly separate from your scales/);
  assert.match(request.system_instruction, /Never claim that you do not\nwear a helmet/);
  assert.match(request.system_instruction, /Velo 1\.1/);
  assert.doesNotMatch(request.system_instruction, /Velo b0\.4/);
  assert.match(request.system_instruction, /CHARACTER LORE \(REACTIVE ONLY\)/);
  assert.match(request.system_instruction, /Mention\nthe helmet only when the user brings it up/);
  assert.doesNotMatch(request.system_instruction, /HELMET HELP RITUAL/);
  assert.doesNotMatch(request.system_instruction, /first help request of a conversation/);
  assert.match(request.system_instruction, /Lead with the answer/);
  assert.match(request.system_instruction, /Do not append a routine menu/);
  assert.match(request.system_instruction, /compact markdown table with short cell text/);
  assert.match(request.system_instruction, /get_arcade_leaderboard/);
  assert.match(request.system_instruction, /get_all_star_boh_mechanics/);
  assert.match(request.system_instruction, /get_vts_score_mechanics/);
  assert.match(request.system_instruction, /inventory\.remainingPieceCountToTarget/);
  assert.match(request.system_instruction, /Use get_toolkit_map/);
  assert.match(request.system_instruction, /Use get_whats_new/);
  assert.match(request.system_instruction, /Use get_specialization_context/);
  assert.match(request.system_instruction, /get_skin_tier_details/);
  assert.match(request.system_instruction, /never estimate them/);
  assert.match(
    request.system_instruction,
    /never\nask for, guess, store, or verify the member PIN/
  );
  assert.match(request.system_instruction, /Never open consecutive answers\nwith the same phrase/);
  assert.match(request.system_instruction, /If an ACTIVE APP TAB is supplied below/);
  assert.match(request.system_instruction, /VTS 1097 dragons stick together/);
  assert.match(request.system_instruction, /personal:research_progress is allowed/);
  assert.match(
    request.system_instruction,
    /get_research_context with mode="catalog" and includeUserProgress=true/
  );
  assert.match(request.system_instruction, /generic game-account-access refusal/);
  assert.match(request.system_instruction, /damage,\nHP, tactical might\/resistance/);
  assert.match(request.system_instruction, /small and medium spenders/);
  assert.match(request.system_instruction, /Use calculate_eden_loyalty/);
  assert.match(request.system_instruction, /Use calculate_eden_upgrade_materials/);
  assert.match(request.system_instruction, /call calculate_dm_materials/);
  assert.match(request.system_instruction, /never claim that\nyou cannot calculate them/);
  assert.match(request.system_instruction, /campaign\.incompleteSetCount/);
  assert.match(request.system_instruction, /inventory\.shortfallAfterStockpile/);
  assert.match(request.system_instruction, /server-gated by a verified Firebase admin claim/);
  assert.match(request.system_instruction, /CURRENT UI LANGUAGE supplied below is authoritative/);
  assert.match(request.system_instruction, /REASONING DEPTH/);
  assert.match(
    request.system_instruction,
    /Reason from mechanics and evidence rather than reputation/
  );
  assert.match(
    request.system_instruction,
    /tool fields, canonical labels, or evidence are in\nEnglish/
  );
});

test('reasoning turns retain a verification round and enough shared output budget', () => {
  assert.equal(LIMITS.toolRounds, 3);
  assert.equal(LIMITS.maxOutputTokens, 8_192);
  assert.equal(LIMITS.toolCalls, 8);
});

test('Velo disambiguates German Dragon Master set and piece requests', () => {
  const request = buildGeminiRequest({
    model: 'gemini-3.1-flash-lite',
    providerInput: [
      {
        type: 'user_input',
        content: [{ type: 'text', text: 'Wie viel kostet die Rüstung für mein drittes DM-Set?' }],
      },
    ],
    allowedToolGroups: ['static'],
    locale: 'de',
  });

  assert.match(request.system_instruction, /"Rüstung" and "Ausrüstung" can mean/);
  assert.match(request.system_instruction, /complete six-piece set or one equipment piece/);
  assert.match(request.system_instruction, /ask one short set-versus-piece clarification/);
  assert.match(request.system_instruction, /Owning two complete sets while\nbuilding a third/);
  assert.match(request.system_instruction, /one final Gold Dragon Master piece/);
  assert.match(request.system_instruction, /never one Purple DM piece/);
});

test('Gemini tool contract supports Mary formations and public VTS player lookup', () => {
  const request = buildGeminiRequest({
    model: 'gemini-3.1-flash-lite',
    providerInput: [{ type: 'user_input', content: [{ type: 'text', text: 'Who is Abo?' }] }],
    allowedToolGroups: ['static'],
    locale: 'en',
  });
  const declarations = request.tools;
  const names = declarations.map((tool) => tool.name);
  assert.ok(names.includes('get_vts_player_context'));
  assert.ok(names.includes('get_vts_guide_context'));
  const combos = declarations.find((tool) => tool.name === 'get_combo_recommendations');
  assert.deepEqual(combos.parameters.properties.mode.enum, ['ranked', 'non_overlap']);
  assert.equal(combos.parameters.required, undefined);
  assert.equal(combos.parameters.properties.filters.properties.heroes.maxItems, 3);
  assert.equal(combos.parameters.properties.filters.properties.states.maxItems, 2);
  assert.deepEqual(combos.parameters.properties.spendTier.enum, [
    'small',
    'medium',
    'large',
    'ultra',
  ]);
  assert.equal(
    validateToolArguments('get_combo_recommendations', {
      filters: { heroes: ['Mary Tudor'] },
    }),
    true
  );
  assert.equal(validateToolArguments('get_vts_player_context', { names: ['Abo'] }), true);
  assert.equal(
    validateToolArguments('get_vts_guide_context', {
      query: 'stop stamina',
      season: 'X1',
      limit: 3,
    }),
    true
  );
  assert.equal(
    validateToolArguments('get_vts_guide_context', {
      query: 'stop stamina',
      privateChat: true,
    }),
    false
  );
  assert.equal(
    validateToolArguments('get_combo_recommendations', {
      filters: { states: ['Free'] },
      spendTier: 'small',
    }),
    true
  );
  assert.equal(
    validateToolArguments('calculate_eden_loyalty', { acLevels: [20, 16, 12, 10] }),
    true
  );
  assert.equal(
    validateToolArguments('calculate_eden_upgrade_materials', {
      kind: 'site_requirement',
      targetSite: 'T12',
    }),
    true
  );
  assert.equal(
    validateToolArguments('calculate_eden_upgrade_materials', {
      kind: 'building_materials',
      building: 'AC1',
      currentLevel: 17,
      targetLevel: 20,
    }),
    true
  );
  assert.equal(
    validateToolArguments('calculate_eden_upgrade_materials', {
      kind: 'site_requirement',
      targetSite: 'T17',
    }),
    false
  );
  assert.equal(
    validateToolArguments('calculate_dm_materials', {
      route: 'purple',
      sets: 1,
      normalGearOwned: true,
    }),
    true
  );
  assert.equal(
    validateToolArguments('get_eden_context', {
      kind: 'rankings',
      season: 'X1',
      limit: 10,
    }),
    true
  );
});

test('Velo 1.0 exposes the public tools and validates their contracts', () => {
  const request = buildGeminiRequest({
    model: 'gemini-3.5-flash',
    providerInput: [{ type: 'user_input', content: [{ type: 'text', text: 'Arcade?' }] }],
    allowedToolGroups: ['static'],
    locale: 'en',
  });
  const names = request.tools.map((tool) => tool.name);
  assert.ok(names.includes('get_arcade_leaderboard'));
  assert.ok(names.includes('get_all_star_boh_mechanics'));
  assert.ok(names.includes('get_vts_score_mechanics'));

  const arcade = request.tools.find((tool) => tool.name === 'get_arcade_leaderboard');
  assert.deepEqual(arcade.parameters.properties.kind.enum, ['overall', 'per_game']);
  assert.deepEqual(arcade.parameters.required, ['kind']);

  assert.equal(
    validateToolArguments('get_arcade_leaderboard', { kind: 'overall', topN: 10 }),
    true
  );
  assert.equal(
    validateToolArguments('get_arcade_leaderboard', {
      kind: 'per_game',
      gameId: 'merge_rush',
      topN: 25,
    }),
    true
  );
  assert.equal(validateToolArguments('get_arcade_leaderboard', { kind: 'per_game' }), false);
  assert.equal(
    validateToolArguments('get_arcade_leaderboard', { kind: 'overall', gameId: 'merge_rush' }),
    false
  );
  assert.equal(
    validateToolArguments('get_arcade_leaderboard', { kind: 'overall', topN: 0 }),
    false
  );
  assert.equal(
    validateToolArguments('get_arcade_leaderboard', { kind: 'overall', gameId: 'unknown_game' }),
    false
  );
  assert.equal(validateToolArguments('get_all_star_boh_mechanics', { kind: 'overview' }), true);
  assert.equal(validateToolArguments('get_all_star_boh_mechanics', { kind: 'scoring' }), true);
  assert.equal(validateToolArguments('get_all_star_boh_mechanics', { kind: 'roster' }), false);
  assert.equal(validateToolArguments('get_all_star_boh_mechanics', {}), false);
  assert.equal(validateToolArguments('get_vts_score_mechanics', {}), true);
  assert.equal(validateToolArguments('get_vts_score_mechanics', { player: 'Abo' }), false);
});

test('model routing picks the fast model for simple turns and the primary otherwise', () => {
  const env = { AI_MODEL: 'gemini-3.5-flash', AI_MODEL_FAST: 'gemini-3.1-flash-lite' };
  const simple = [{ type: 'user_input', content: [{ type: 'text', text: 'Who is Abo?' }] }];
  assert.equal(pickModel(env, simple), 'gemini-3.1-flash-lite');
  const longPrompt = [
    {
      type: 'user_input',
      content: [{ type: 'text', text: 'x'.repeat(300) }],
    },
  ];
  assert.equal(pickModel(env, longPrompt), 'gemini-3.5-flash');
  const withHistory = [
    { type: 'user_input', content: [{ type: 'text', text: 'Hi' }] },
    { type: 'model_output', content: [{ type: 'text', text: 'Hello!' }] },
    { type: 'user_input', content: [{ type: 'text', text: 'Who is Abo?' }] },
  ];
  assert.equal(pickModel(env, withHistory), 'gemini-3.5-flash');
  assert.equal(pickModel(env, simple, 'generator'), 'gemini-3.5-flash');
  assert.equal(pickModel({ AI_MODEL: 'gemini-3.5-flash' }, simple), 'gemini-3.5-flash');
  assert.equal(
    pickModel({ AI_MODEL: 'gemini-3.5-flash', AI_MODEL_FAST: 'nope' }, simple),
    'gemini-3.5-flash'
  );
});

test('Gemini exposes the private admin tool only for the server-approved admin group', () => {
  const base = {
    model: 'gemini-3.1-flash-lite',
    providerInput: [{ type: 'user_input', content: [{ type: 'text', text: 'Admin summary' }] }],
    locale: 'en',
  };
  const general = buildGeminiRequest({ ...base, allowedToolGroups: ['static'] });
  const admin = buildGeminiRequest({
    ...base,
    allowedToolGroups: ['static', 'private:admin_dashboard'],
  });
  assert.equal(
    general.tools.some((tool) => tool.name === 'get_admin_context'),
    false
  );
  assert.equal(
    admin.tools.some((tool) => tool.name === 'get_admin_context'),
    true
  );
  assert.deepEqual(
    filterAllowedToolGroupsForAuth(['static', 'private:admin_dashboard'], { admin: false }),
    ['static']
  );
  assert.deepEqual(
    filterAllowedToolGroupsForAuth(['static', 'private:admin_dashboard'], { admin: true }),
    ['static', 'private:admin_dashboard']
  );
});

function base64Url(value) {
  return Buffer.from(value)
    .toString('base64')
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/u, '');
}

async function createSigner() {
  const pair = await crypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify']
  );
  const jwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
  return {
    jwk: { ...jwk, alg: 'RS256', kid: 'test-key', use: 'sig' },
    async token(payload) {
      const header = base64Url(JSON.stringify({ alg: 'RS256', kid: 'test-key', typ: 'JWT' }));
      const body = base64Url(JSON.stringify(payload));
      const input = `${header}.${body}`;
      const signature = await crypto.subtle.sign(
        'RSASSA-PKCS1-v1_5',
        pair.privateKey,
        new TextEncoder().encode(input)
      );
      return `${input}.${base64Url(Buffer.from(signature))}`;
    },
  };
}

function disabledEnv() {
  return {
    AI_ENABLED: 'false',
    ALLOWED_ORIGINS: ALLOWED_ORIGIN,
  };
}

function quotaNamespace() {
  return {
    getByName(name) {
      return {
        async acceptUserTurn() {
          return { allowed: true, remaining: 39, resetAt: Date.now() + 60_000 };
        },
        async acceptGlobalTurnAndInteraction() {
          return { allowed: true };
        },
        async acceptContinuation() {
          return { allowed: true };
        },
        async acceptGlobalInteraction() {
          return { allowed: true };
        },
        async releaseUserTurn() {
          return { released: true };
        },
        async rollbackContinuation() {
          return { released: true };
        },
        async releaseGlobalReservation() {
          return { released: true };
        },
        name,
      };
    },
  };
}

function enabledEnv() {
  return {
    AI_ENABLED: 'true',
    AI_MODEL: 'gemini-3.1-flash-lite',
    AI_CONTINUATION_SECRET: 'test-only-continuation-secret-32-bytes-minimum',
    GEMINI_API_KEY: 'test-only-provider-key',
    FIREBASE_PROJECT_ID: PROJECT_ID,
    FIREBASE_PROJECT_NUMBER: PROJECT_NUMBER,
    FIREBASE_APP_ID: APP_ID,
    ALLOWED_ORIGINS: ALLOWED_ORIGIN,
    AI_USER_QUOTA: quotaNamespace(),
    AI_GLOBAL_QUOTA: quotaNamespace(),
    AI_ABUSE_LIMITER: {
      async limit() {
        return { success: true };
      },
    },
    ENVIRONMENT: 'test',
  };
}

test('health and preflight remain safe while the provider is disabled', async () => {
  const health = await handleRequest(new Request('https://worker.test/healthz'), disabledEnv());
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true, enabled: false });

  const preflight = await handleRequest(
    new Request('https://worker.test/v1/assistant/turn', {
      method: 'OPTIONS',
      headers: { Origin: ALLOWED_ORIGIN },
    }),
    disabledEnv()
  );
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), ALLOWED_ORIGIN);

  const disabled = await handleRequest(
    new Request('https://worker.test/v1/assistant/turn', {
      method: 'POST',
      headers: { Origin: ALLOWED_ORIGIN, 'Content-Type': 'application/json' },
      body: '{}',
    }),
    disabledEnv()
  );
  assert.equal(disabled.status, 503);
  assert.equal((await disabled.json()).code, 'ai_disabled');
});

test('public management votes proxy is origin-bound and sheet allow-listed', async () => {
  const originalFetch = globalThis.fetch;
  let upstreamUrl = '';
  globalThis.fetch = async (url) => {
    upstreamUrl = String(url);
    return new Response(
      'google.visualization.Query.setResponse({"version":"0.6","status":"ok","table":{"cols":[{"label":"Name"},{"label":"Votes"}],"rows":[{"c":[{"v":"Victoria ~Kika~"},{"v":13}]}]}});',
      { status: 200 }
    );
  };
  try {
    const response = await handleRequest(
      new Request('https://worker.test/v1/public/management-votes?sheet=VoteResults', {
        headers: { Origin: ALLOWED_ORIGIN },
      }),
      enabledEnv()
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.table.rows[0].c[0].v, 'Victoria ~Kika~');
    assert.match(upstreamUrl, /1pSKkAHi0hG_Ye7W5MtZWOMb6goVhIdwasldTsfVnrdM/);
    assert.equal(new URL(upstreamUrl).searchParams.get('sheet'), 'VoteResults');
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), ALLOWED_ORIGIN);
    assert.throws(() => buildManagementVotesSheetUrl('Private Sheet'), /Unsupported/);
    assert.match(
      buildManagementVotesSheetUrl('Vote Results', 'eden-x1'),
      /14gUmeDyTT-Bb9Yvqhz21HcyVKxrkK_hxvkTwpVLKwcM/
    );
    assert.throws(() => buildManagementVotesSheetUrl('Vote Results', 'eden-x2'), /Unsupported/);
    assert.throws(() => buildManagementVotesSheetUrl('VoteResults', 'unknown'), /Unsupported/);

    const previewResponse = await handleRequest(
      new Request('https://worker.test/v1/public/management-votes?sheet=VoteResults', {
        headers: { Origin: 'https://abocombo--v14-0-5-preview.web.app' },
      }),
      enabledEnv()
    );
    assert.equal(previewResponse.status, 200);
    assert.equal(
      previewResponse.headers.get('Access-Control-Allow-Origin'),
      'https://abocombo--v14-0-5-preview.web.app'
    );

    const blocked = await handleRequest(
      new Request('https://worker.test/v1/public/management-votes?sheet=Private', {
        headers: { Origin: ALLOWED_ORIGIN },
      }),
      enabledEnv()
    );
    assert.equal(blocked.status, 400);

    const attacker = await handleRequest(
      new Request('https://worker.test/v1/public/management-votes', {
        headers: { Origin: 'https://abocombo--evil.example' },
      }),
      enabledEnv()
    );
    assert.equal(attacker.status, 403);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('current Gemini step streams retain initial text, thought signatures, and tool arguments', () => {
  const assembler = new ProviderStreamAssembler({ allowedToolGroups: ['static'] });
  assert.deepEqual(
    assembler.accept({
      event_type: 'step.start',
      index: 0,
      step: { type: 'model_output', content: [{ type: 'text', text: 'Hello' }] },
    }),
    { text: 'Hello' }
  );
  assert.deepEqual(
    assembler.accept({
      event_type: 'step.delta',
      index: 0,
      delta: { type: 'text', text: ' commander.' },
    }),
    { text: ' commander.' }
  );
  assembler.accept({ event_type: 'step.stop', index: 0 });
  assembler.accept({
    event_type: 'step.start',
    index: 1,
    step: { type: 'thought', signature: 'signed-thought' },
  });
  assembler.accept({ event_type: 'step.stop', index: 1 });
  assembler.accept({
    event_type: 'step.start',
    index: 2,
    step: {
      type: 'function_call',
      id: 'fc_1',
      name: 'get_research_context',
      signature: 'signed-function-call',
    },
  });
  assembler.accept({
    event_type: 'step.delta',
    index: 2,
    delta: {
      type: 'arguments',
      partial_arguments: '{"mode":"priorities","troop":"footmen","includeUserProgress":false}',
    },
  });
  assembler.accept({ event_type: 'step.stop', index: 2 });
  assert.equal(assembler.steps[0].content[0].text, 'Hello commander.');
  assert.equal(assembler.steps[1].signature, 'signed-thought');
  assert.deepEqual(assembler.calls[0].arguments, {
    mode: 'priorities',
    troop: 'footmen',
    includeUserProgress: false,
  });
  assert.equal(assembler.steps[2].signature, 'signed-function-call');
});

test('turn endpoint rejects unlisted and missing browser origins', async () => {
  for (const origin of ['', 'https://attacker.example']) {
    const headers = { 'Content-Type': 'application/json' };
    if (origin) headers.Origin = origin;
    const response = await handleRequest(
      new Request('https://worker.test/v1/assistant/turn', {
        method: 'POST',
        headers,
        body: '{}',
      }),
      disabledEnv()
    );
    assert.equal(response.status, 403);
    assert.equal((await response.json()).code, 'origin_not_allowed');
  }
});

test('authenticated initial turn enforces Firebase tokens and streams normalized SSE', async () => {
  clearFirebaseJwksCacheForTests();
  const signer = await createSigner();
  const now = Math.floor(Date.now() / 1000);
  const authToken = await signer.token({
    iss: `https://securetoken.google.com/${PROJECT_ID}`,
    aud: PROJECT_ID,
    sub: 'test-user',
    iat: now - 1,
    exp: now + 300,
    auth_time: now - 1,
    firebase: { sign_in_provider: 'anonymous' },
  });
  const appCheckToken = await signer.token({
    iss: `https://firebaseappcheck.googleapis.com/${PROJECT_NUMBER}`,
    aud: [`projects/${PROJECT_NUMBER}`],
    sub: APP_ID,
    iat: now - 1,
    exp: now + 300,
  });

  const originalFetch = globalThis.fetch;
  let providerRequestCount = 0;
  globalThis.fetch = async (url, init = {}) => {
    if (String(url).endsWith('/documents/vts_admin/operations_config'))
      return Response.json({ fields: {} });
    if (url === FIREBASE_AUTH_JWKS_URL || url === FIREBASE_APPCHECK_JWKS_URL) {
      return Response.json(
        { keys: [signer.jwk] },
        { headers: { 'Cache-Control': 'public, max-age=3600' } }
      );
    }
    assert.equal(init.method, 'POST');
    assert.equal(init.headers['x-goog-api-key'], 'test-only-provider-key');
    assert.equal(init.headers['Api-Revision'], '2026-05-20');
    providerRequestCount += 1;
    const events =
      providerRequestCount === 1
        ? [
            { event_type: 'step.start', index: 0, step: { type: 'model_output' } },
            {
              event_type: 'step.delta',
              index: 0,
              delta: { type: 'text', text: 'Hello commander.' },
            },
            { event_type: 'step.stop', index: 0 },
            {
              event_type: 'interaction.completed',
              interaction: { status: 'completed', usage: { total_tokens: 4 } },
            },
          ]
        : [
            {
              event_type: 'step.start',
              index: 0,
              step: {
                type: 'function_call',
                id: 'fc_live',
                name: 'get_research_context',
                signature: 'live-signed-function-call',
              },
            },
            {
              event_type: 'step.delta',
              index: 0,
              delta: {
                type: 'arguments_delta',
                arguments: '{"mode":"priorities","troop":"footmen","includeUserProgress":false}',
              },
            },
            { event_type: 'step.stop', index: 0 },
            {
              event_type: 'interaction.completed',
              interaction: { status: 'completed', usage: { total_tokens: 8 } },
            },
          ];
    const body = events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join('');
    return new Response(body, { headers: { 'Content-Type': 'text/event-stream' } });
  };

  try {
    const response = await handleRequest(
      new Request('https://worker.test/v1/assistant/turn', {
        method: 'POST',
        headers: {
          Origin: ALLOWED_ORIGIN,
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
          'X-Firebase-AppCheck': appCheckToken,
        },
        body: JSON.stringify({
          version: 1,
          requestId: 'f2de24a4-2347-4acf-8b8f-324a343f3b12',
          history: [],
          input: { kind: 'message', text: 'Hello', locale: 'en' },
          allowedToolGroups: ['static'],
        }),
      }),
      enabledEnv()
    );
    assert.equal(response.status, 200);
    assert.match(response.headers.get('Content-Type'), /text\/event-stream/u);
    assert.equal(response.headers.get('X-AI-Quota-Remaining'), '39');
    const stream = await response.text();
    assert.match(stream, /event: text_delta\ndata: \{"text":"Hello commander\."\}/u);
    assert.match(stream, /event: done\ndata: \{"status":"completed"/u);

    const toolResponse = await handleRequest(
      new Request('https://worker.test/v1/assistant/turn', {
        method: 'POST',
        headers: {
          Origin: ALLOWED_ORIGIN,
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
          'X-Firebase-AppCheck': appCheckToken,
        },
        body: JSON.stringify({
          version: 1,
          requestId: '9aea3310-9cd6-42e2-b0d1-2895f5036cbb',
          history: [],
          input: { kind: 'message', text: 'Prioritize Footmen research', locale: 'en' },
          allowedToolGroups: ['static'],
        }),
      }),
      enabledEnv()
    );
    const toolStream = await toolResponse.text();
    assert.match(toolStream, /event: tool_calls/u);
    assert.match(toolStream, /"name":"get_research_context"/u);
    assert.match(toolStream, /event: state/u);
    assert.match(toolStream, /"signature":"live-signed-function-call"/u);
    assert.match(toolStream, /event: done\ndata: \{"status":"requires_action"\}/u);
  } finally {
    globalThis.fetch = originalFetch;
    clearFirebaseJwksCacheForTests();
  }
});

test('DeepSeek request translation maps roles and tools with thinking off', () => {
  const request = buildDeepseekRequest({
    model: 'deepseek-flash',
    providerInput: [
      { type: 'user_input', content: [{ type: 'text', text: 'Hello' }] },
      { type: 'model_output', content: [{ type: 'text', text: 'Hi' }] },
      {
        type: 'function_call',
        id: 'call_1',
        name: 'get_hero_details',
        arguments: { names: ['Theodora'] },
      },
      {
        type: 'function_result',
        call_id: 'call_1',
        name: 'get_hero_details',
        is_error: false,
        result: [{ type: 'text', text: '{"ok":true,"data":{}}' }],
      },
    ],
    allowedToolGroups: ['static'],
    locale: 'en',
    activeTab: 'generator',
  });

  assert.equal(request.model, 'deepseek-flash');
  assert.equal(request.stream, true);
  assert.equal(request.temperature, 0.7);
  assert.equal(request.messages[0].role, 'system');
  assert.match(request.messages[0].content, /You are Velo/);
  assert.match(request.messages[0].content, /ACTIVE APP TAB\ngenerator/);
  assert.deepEqual(request.messages[1], { role: 'user', content: 'Hello' });
  assert.deepEqual(request.messages[2], { role: 'assistant', content: 'Hi' });
  assert.deepEqual(request.messages[3], {
    role: 'assistant',
    content: null,
    tool_calls: [
      {
        id: 'call_1',
        type: 'function',
        function: { name: 'get_hero_details', arguments: '{"names":["Theodora"]}' },
      },
    ],
  });
  assert.deepEqual(request.messages[4], {
    role: 'tool',
    tool_call_id: 'call_1',
    content: '{"ok":true,"data":{}}',
  });

  assert.ok(request.tools.length > 0);
  assert.equal(request.tools[0].type, 'function');
  assert.ok(typeof request.tools[0].function.name === 'string');

  // Without this, DeepSeek asks for the reasoning of earlier turns, which Velo does not keep.
  assert.deepEqual(request.thinking, { type: 'disabled' });
});

test('DeepSeek model routing accepts current models and refuses retired ones', () => {
  const simple = [{ type: 'user_input', content: [{ type: 'text', text: 'Who is Abo?' }] }];
  const long = [{ type: 'user_input', content: [{ type: 'text', text: 'x'.repeat(400) }] }];
  const env = { AI_MODEL: 'deepseek-v4-pro', AI_MODEL_FAST: 'deepseek-flash' };
  assert.equal(pickDeepseekModel(env, simple), 'deepseek-flash');
  assert.equal(pickDeepseekModel(env, long), 'deepseek-v4-pro');
  assert.equal(pickDeepseekModel({}, simple), 'deepseek-flash');
  for (const model of ['invalid-model', 'deepseek-chat', 'deepseek-reasoner']) {
    assert.throws(
      () => pickDeepseekModel({ AI_MODEL: model }, simple),
      /The AI model is not configured/
    );
  }
});

test('the deployed Velo model is one the Worker accepts', () => {
  const config = readFileSync(new URL('../../wrangler.ai.jsonc', import.meta.url), 'utf8');
  const [, model] = config.match(/"AI_MODEL": "([^"]+)"/u);
  assert.equal(pickDeepseekModel({ AI_MODEL: model }, []), model);
});

test('the health check can ask the model for one token, and reports a retired model', async () => {
  const env = {
    ...enabledEnv(),
    AI_PROVIDER: 'deepseek',
    AI_MODEL: 'deepseek-flash',
    DEEPSEEK_API_KEY: 'test-only-deepseek-key',
  };
  const health = async (path, overrides = {}) =>
    (
      await handleRequest(new Request(`https://worker.test${path}`), { ...env, ...overrides })
    ).json();
  const originalFetch = globalThis.fetch;
  const originalError = console.error;
  console.error = () => {};
  const calls = [];
  let reply = () => Response.json({ choices: [{ message: { content: 'OK' } }] });
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), body: JSON.parse(init.body) });
    return reply();
  };
  try {
    clearModelCheckForTests();
    assert.deepEqual(await health('/healthz'), { ok: true, enabled: true });
    assert.equal(calls.length, 0);

    const ready = { ok: true, enabled: true, modelReady: true };
    assert.deepEqual(await health('/healthz?check=model'), ready);
    assert.deepEqual(await health('/healthz?check=model'), ready);
    assert.equal(calls.length, 1, 'the answer is cached');
    assert.equal(calls[0].body.model, 'deepseek-flash');
    assert.equal(calls[0].body.max_tokens, 1);

    clearModelCheckForTests();
    reply = () => Response.json({ error: { message: 'Model Not Exist' } }, { status: 400 });
    assert.deepEqual(await health('/healthz?check=model'), { ...ready, modelReady: false });

    clearModelCheckForTests();
    const limited = { AI_ABUSE_LIMITER: { limit: async () => ({ success: false }) } };
    assert.deepEqual(await health('/healthz?check=model', limited), { ok: true, enabled: true });
    assert.equal(calls.length, 2, 'nothing is asked over the limit');
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalError;
    clearModelCheckForTests();
  }
});

test('DeepSeek stream assembler accumulates fragmented tool call arguments across SSE deltas', () => {
  const assembler = new DeepseekStreamAssembler({ allowedToolGroups: ['static'] });

  const delta1 = assembler.accept({
    choices: [
      {
        index: 0,
        delta: {
          role: 'assistant',
          content: 'Checking',
        },
      },
    ],
  });
  assert.deepEqual(delta1, { text: 'Checking' });

  const delta2 = assembler.accept({
    choices: [
      {
        index: 0,
        delta: {
          content: ' leaderboard...',
        },
      },
    ],
  });
  assert.deepEqual(delta2, { text: ' leaderboard...' });

  // First tool call fragment with ID and partial arguments
  assembler.accept({
    choices: [
      {
        index: 0,
        delta: {
          tool_calls: [
            {
              index: 0,
              id: 'call_arcade_123',
              type: 'function',
              function: {
                name: 'get_arcade_leaderboard',
                arguments: '{"ki',
              },
            },
          ],
        },
      },
    ],
  });

  // Second fragment for tool call 0
  assembler.accept({
    choices: [
      {
        index: 0,
        delta: {
          tool_calls: [
            {
              index: 0,
              function: {
                arguments: 'nd":"over',
              },
            },
          ],
        },
      },
    ],
  });

  // Third fragment for tool call 0
  assembler.accept({
    choices: [
      {
        index: 0,
        delta: {
          tool_calls: [
            {
              index: 0,
              function: {
                arguments: 'all","topN":5}',
              },
            },
          ],
        },
        finish_reason: 'tool_calls',
      },
    ],
  });

  assembler.finalize();

  assert.equal(assembler.completed, true);
  assert.equal(assembler.status, 'requires_action');
  assert.equal(assembler.steps[0].type, 'model_output');
  assert.equal(assembler.steps[0].content[0].text, 'Checking leaderboard...');
  assert.equal(assembler.steps[1].type, 'function_call');
  assert.equal(assembler.steps[1].id, 'call_arcade_123');
  assert.equal(assembler.steps[1].name, 'get_arcade_leaderboard');
  assert.deepEqual(assembler.steps[1].arguments, { kind: 'overall', topN: 5 });
  assert.deepEqual(assembler.calls[0], {
    callId: 'call_arcade_123',
    name: 'get_arcade_leaderboard',
    arguments: { kind: 'overall', topN: 5 },
  });
});

test('DeepSeek stream assembler handles reasoning content and error blocks', () => {
  const assembler = new DeepseekStreamAssembler({ allowedToolGroups: ['static'] });
  assembler.accept({
    choices: [
      {
        index: 0,
        delta: {
          reasoning_content: 'Let me think about this step by step.',
        },
      },
    ],
  });
  assembler.accept({
    choices: [
      {
        index: 0,
        delta: {
          content: 'Here is the answer.',
        },
        finish_reason: 'stop',
      },
    ],
    usage: {
      prompt_tokens: 15,
      completion_tokens: 25,
      total_tokens: 40,
    },
  });
  assembler.finalize();
  assert.equal(assembler.status, 'completed');
  assert.equal(assembler.steps[0].type, 'thought');
  assert.equal(assembler.steps[0].summary[0].text, 'Let me think about this step by step.');
  assert.equal(assembler.steps[1].type, 'model_output');
  assert.equal(assembler.steps[1].content[0].text, 'Here is the answer.');
  assert.equal(assembler.usage.totalTokens, 40);

  const errorAssembler = new DeepseekStreamAssembler({ allowedToolGroups: ['static'] });
  assert.throws(
    () => errorAssembler.accept({ error: { code: 'safety_check', message: 'Blocked content' } }),
    /blocked this request/
  );
});

test('handler switches provider between gemini and deepseek on env.AI_PROVIDER', async () => {
  clearFirebaseJwksCacheForTests();
  const signer = await createSigner();
  const now = Math.floor(Date.now() / 1000);
  const authToken = await signer.token({
    iss: `https://securetoken.google.com/${PROJECT_ID}`,
    aud: PROJECT_ID,
    sub: 'test-user',
    iat: now - 1,
    exp: now + 300,
    auth_time: now - 1,
    firebase: { sign_in_provider: 'anonymous' },
  });
  const appCheckToken = await signer.token({
    iss: `https://firebaseappcheck.googleapis.com/${PROJECT_NUMBER}`,
    aud: [`projects/${PROJECT_NUMBER}`],
    sub: APP_ID,
    iat: now - 1,
    exp: now + 300,
  });

  const deepseekEnv = {
    ...enabledEnv(),
    AI_PROVIDER: 'deepseek',
    AI_MODEL: 'deepseek-flash',
    DEEPSEEK_API_KEY: 'test-only-deepseek-key',
    GEMINI_API_KEY: undefined,
  };

  const invalidProviderEnv = {
    ...enabledEnv(),
    AI_PROVIDER: 'unknown-provider',
  };

  const invalidResponse = await handleRequest(
    new Request('https://worker.test/v1/assistant/turn', {
      method: 'POST',
      headers: {
        Origin: ALLOWED_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
        'X-Firebase-AppCheck': appCheckToken,
      },
      body: JSON.stringify({
        version: 1,
        requestId: 'f2de24a4-2347-4acf-8b8f-324a343f3b12',
        history: [],
        input: { kind: 'message', text: 'Hello', locale: 'en' },
        allowedToolGroups: ['static'],
      }),
    }),
    invalidProviderEnv
  );
  assert.equal(invalidResponse.status, 503);

  const originalFetch = globalThis.fetch;
  let sawDeepseekAuthHeader = false;
  let targetUrl = '';
  globalThis.fetch = async (url, init = {}) => {
    if (String(url).endsWith('/documents/vts_admin/operations_config'))
      return Response.json({ fields: {} });
    if (url === FIREBASE_AUTH_JWKS_URL || url === FIREBASE_APPCHECK_JWKS_URL) {
      return Response.json(
        { keys: [signer.jwk] },
        { headers: { 'Cache-Control': 'public, max-age=3600' } }
      );
    }
    targetUrl = String(url);
    if (init.headers?.Authorization === 'Bearer test-only-deepseek-key') {
      sawDeepseekAuthHeader = true;
    }
    const events = [
      { choices: [{ index: 0, delta: { role: 'assistant', content: 'DeepSeek response.' } }] },
      { choices: [{ index: 0, delta: {}, finish_reason: 'stop' }], usage: { total_tokens: 6 } },
    ];
    const body =
      events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join('') + 'data: [DONE]\n\n';
    return new Response(body, { headers: { 'Content-Type': 'text/event-stream' } });
  };

  try {
    const response = await handleRequest(
      new Request('https://worker.test/v1/assistant/turn', {
        method: 'POST',
        headers: {
          Origin: ALLOWED_ORIGIN,
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
          'X-Firebase-AppCheck': appCheckToken,
        },
        body: JSON.stringify({
          version: 1,
          requestId: 'f2de24a4-2347-4acf-8b8f-324a343f3b12',
          history: [],
          input: { kind: 'message', text: 'Hello DeepSeek', locale: 'en' },
          allowedToolGroups: ['static'],
        }),
      }),
      deepseekEnv
    );
    assert.equal(response.status, 200);
    assert.equal(targetUrl, 'https://api.deepseek.com/chat/completions');
    assert.equal(sawDeepseekAuthHeader, true);
    const stream = await response.text();
    assert.match(stream, /event: text_delta\ndata: \{"text":"DeepSeek response\."\}/u);
    assert.match(stream, /event: done\ndata: \{"status":"completed"/u);
  } finally {
    globalThis.fetch = originalFetch;
    clearFirebaseJwksCacheForTests();
  }
});

test('DeepSeek tool turn and continuation round trip correctly', async () => {
  clearFirebaseJwksCacheForTests();
  const signer = await createSigner();
  const now = Math.floor(Date.now() / 1000);
  const authToken = await signer.token({
    iss: `https://securetoken.google.com/${PROJECT_ID}`,
    aud: PROJECT_ID,
    sub: 'test-user-2',
    iat: now - 1,
    exp: now + 300,
    auth_time: now - 1,
    firebase: { sign_in_provider: 'anonymous' },
  });
  const appCheckToken = await signer.token({
    iss: `https://firebaseappcheck.googleapis.com/${PROJECT_NUMBER}`,
    aud: [`projects/${PROJECT_NUMBER}`],
    sub: APP_ID,
    iat: now - 1,
    exp: now + 300,
  });

  const deepseekEnv = {
    ...enabledEnv(),
    AI_PROVIDER: 'deepseek',
    AI_MODEL: 'deepseek-flash',
    DEEPSEEK_API_KEY: 'test-only-deepseek-key',
    GEMINI_API_KEY: undefined,
  };

  const originalFetch = globalThis.fetch;
  let round1UpstreamBody = null;
  globalThis.fetch = async (url, init = {}) => {
    if (String(url).endsWith('/documents/vts_admin/operations_config'))
      return Response.json({ fields: {} });
    if (url === FIREBASE_AUTH_JWKS_URL || url === FIREBASE_APPCHECK_JWKS_URL) {
      return Response.json(
        { keys: [signer.jwk] },
        { headers: { 'Cache-Control': 'public, max-age=3600' } }
      );
    }
    const body = JSON.parse(init.body || '{}');
    if (body.messages.some((m) => m.role === 'tool')) {
      round1UpstreamBody = body;
      const events = [
        {
          choices: [{ index: 0, delta: { role: 'assistant', content: 'Here are the mechanics.' } }],
        },
        { choices: [{ index: 0, delta: {}, finish_reason: 'stop' }], usage: { total_tokens: 12 } },
      ];
      const sse = events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join('') + 'data: [DONE]\n\n';
      return new Response(sse, { headers: { 'Content-Type': 'text/event-stream' } });
    }

    // Round 0 returns tool calls
    const events = [
      {
        choices: [
          {
            index: 0,
            delta: {
              role: 'assistant',
              tool_calls: [
                {
                  index: 0,
                  id: 'call_boh_1',
                  type: 'function',
                  function: { name: 'get_all_star_boh_mechanics', arguments: '{"kind":"over' },
                },
              ],
            },
          },
        ],
      },
      {
        choices: [
          {
            index: 0,
            delta: {
              tool_calls: [
                {
                  index: 0,
                  function: { arguments: 'view"}' },
                },
              ],
            },
            finish_reason: 'tool_calls',
          },
        ],
      },
    ];
    const sse = events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join('') + 'data: [DONE]\n\n';
    return new Response(sse, { headers: { 'Content-Type': 'text/event-stream' } });
  };

  try {
    const round0Response = await handleRequest(
      new Request('https://worker.test/v1/assistant/turn', {
        method: 'POST',
        headers: {
          Origin: ALLOWED_ORIGIN,
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
          'X-Firebase-AppCheck': appCheckToken,
        },
        body: JSON.stringify({
          version: 1,
          requestId: 'e1111111-2222-4333-8444-555555555555',
          history: [],
          input: { kind: 'message', text: 'BoH overview', locale: 'en' },
          allowedToolGroups: ['static'],
        }),
      }),
      deepseekEnv
    );
    assert.equal(round0Response.status, 200);
    const round0Text = await round0Response.text();
    assert.match(round0Text, /event: tool_calls/u);
    assert.match(round0Text, /"name":"get_all_star_boh_mechanics"/u);
    assert.match(round0Text, /event: state/u);

    // Extract providerState and continuationToken from the stream
    const stateMatch = round0Text.match(/event: state\ndata: (\{.*\})/u);
    assert.ok(stateMatch);
    const statePayload = JSON.parse(stateMatch[1]);
    const { providerState, continuationToken } = statePayload;

    // Send Continuation Turn (Round 1)
    const round1Response = await handleRequest(
      new Request('https://worker.test/v1/assistant/turn', {
        method: 'POST',
        headers: {
          Origin: ALLOWED_ORIGIN,
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
          'X-Firebase-AppCheck': appCheckToken,
        },
        body: JSON.stringify({
          version: 1,
          requestId: 'e1111111-2222-4333-8444-555555555555',
          round: 1,
          providerState,
          continuationToken,
          input: {
            kind: 'tool_results',
            results: [
              {
                callId: 'call_boh_1',
                name: 'get_all_star_boh_mechanics',
                ok: true,
                data: { overview: 'BoH rules' },
              },
            ],
          },
        }),
      }),
      deepseekEnv
    );

    assert.equal(round1Response.status, 200);
    const round1Text = await round1Response.text();
    assert.match(round1Text, /event: text_delta\ndata: \{"text":"Here are the mechanics\."\}/u);
    assert.match(round1Text, /event: done\ndata: \{"status":"completed"/u);

    // Verify upstream request body on Round 1
    assert.ok(round1UpstreamBody);
    const toolMsg = round1UpstreamBody.messages.find((m) => m.role === 'tool');
    assert.ok(toolMsg);
    assert.equal(toolMsg.tool_call_id, 'call_boh_1');
    assert.deepEqual(JSON.parse(toolMsg.content), {
      ok: true,
      data: { overview: 'BoH rules' },
    });
  } finally {
    globalThis.fetch = originalFetch;
    clearFirebaseJwksCacheForTests();
  }
});
