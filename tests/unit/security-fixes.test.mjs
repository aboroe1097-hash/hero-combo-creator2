import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.className = '';
    this.textContent = '';
  }

  appendChild(child) {
    this.children.push(child);
    return child;
  }
}

Object.defineProperty(FakeElement.prototype, 'innerHTML', {
  set() {
    throw new Error('innerHTML must not be used for log entries');
  },
});

globalThis.window = {
  VTS_ADMIN_AUTH: {},
};
globalThis.localStorage = {
  getItem: () => null,
  setItem: () => {},
};
globalThis.document = {
  createElement: (tagName) => new FakeElement(tagName),
  getElementById: () => null,
};

const { appendLogEntry, checkOcrService, ocrVisionRequest, sanitizeForFirestore } =
  await import('../../js/ocr-shared.js');
const workerModule = await import('../../workers/ocr-proxy.js');
const worker = workerModule.default;
const {
  buildAdminOcrAttempts,
  deepseekOcrModels,
  isAllowedProviderEndpoint,
  proxyOcrWithFallback,
  readJsonBodyWithLimit,
  requestBodySize,
  shouldTryNextOcrAttempt,
} = workerModule;

function request(path, init = {}) {
  return new Request(`https://worker.example${path}`, {
    ...init,
    headers: {
      Origin: 'https://roc-vts.com',
      ...(init.headers || {}),
    },
  });
}

test('OCR log entries render untrusted text without innerHTML', () => {
  const out = new FakeElement('div');

  appendLogEntry(out, {
    time: '10:00:00',
    type: 'warn',
    file: '<img src=x onerror=alert(1)>',
    msg: '<script>alert(1)</script>',
  });

  assert.equal(out.children.length, 1);
  const row = out.children[0];
  assert.equal(row.className, 'log-entry');
  assert.deepEqual(
    row.children.map((child) => child.textContent),
    ['[10:00:00]', '[<img src=x onerror=alert(1)>]', '<script>alert(1)</script>']
  );
  assert.equal(row.children[2].className, 'log-msg log-warn');
});

test('OCR log entry type is restricted before becoming a class name', () => {
  const out = new FakeElement('div');

  appendLogEntry(out, {
    time: '10:00:01',
    type: 'warn bad-class',
    msg: 'message',
  });

  assert.equal(out.children[0].children[1].className, 'log-msg log-info');
});

test('dashboard modal actions use delegated handlers instead of inline window calls', () => {
  const source = readFileSync('js/ocr-render.js', 'utf8');
  const modalStart = source.indexOf('function showModal(type, data)');
  const modalEnd = source.indexOf('function closeModal()', modalStart);
  assert.notEqual(modalStart, -1);
  assert.notEqual(modalEnd, -1);
  const showModalSource = source.slice(modalStart, modalEnd);

  assert.match(source, /function bindModalDelegatedActions/);
  for (const pattern of [
    /onclick="window\.addPlayer/,
    /onclick="window\.editAttack/,
    /onclick="window\.deleteAttack/,
    /onclick="window\.showPlayer/,
    /onclick="window\.showAttack/,
    /onclick="event\.stopPropagation\(\); window\.editPlayer/,
    /onclick="event\.stopPropagation\(\); window\.exportPlayerReport/,
  ]) {
    assert.doesNotMatch(showModalSource, pattern);
  }
});

test('Firestore sanitizer removes undefined values from OCR dashboard data', () => {
  const input = {
    last_updated: 'now',
    attacks: [
      {
        id: 'attack-1',
        structure_level: undefined,
        players: [{ name: 'Alpha', value: 1, rank: undefined }, undefined],
      },
    ],
    optional: undefined,
  };

  const clean = sanitizeForFirestore(input);

  assert.deepEqual(clean, {
    last_updated: 'now',
    attacks: [
      {
        id: 'attack-1',
        players: [{ name: 'Alpha', value: 1 }, null],
      },
    ],
  });
  assert.equal(JSON.stringify(clean).includes('undefined'), false);
});

test('OCR worker requires Firebase authentication configuration before proxying', async () => {
  const response = await worker.fetch(
    request('/v1/chat/completions', {
      method: 'POST',
      body: JSON.stringify({ messages: [{ role: 'user', content: 'hi' }] }),
    }),
    { DEEPSEEK_API_KEY: 'secret' }
  );
  const body = await response.json();

  assert.equal(response.status, 503);
  assert.equal(body.code, 'ocr_not_configured');
});

test('OCR worker rejects requests without a Firebase ID token before proxying', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => {
    throw new Error('upstream fetch should not run without Firebase authentication');
  };
  try {
    const response = await worker.fetch(
      request('/v1/chat/completions', {
        method: 'POST',
        headers: { 'X-Firebase-AppCheck': 'app-check-only' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: 'hi' }],
        }),
      }),
      {
        DEEPSEEK_API_KEY: 'secret',
        FIREBASE_PROJECT_ID: 'demo-project',
        FIREBASE_APP_CHECK_PROJECT_NUMBER: '123456789',
        FIREBASE_APP_CHECK_APP_ID: '1:123456789:web:abc',
      }
    );
    const body = await response.json();

    assert.equal(response.status, 401);
    assert.match(body.error, /Firebase authentication is required/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('OCR worker status reports App Check and an unavailable limiter without the Durable Object', async () => {
  const response = await worker.fetch(request('/status'), {
    DEEPSEEK_API_KEY: 'secret',
    FIREBASE_APP_CHECK_PROJECT_NUMBER: '123456789',
  });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.configured, true);
  assert.equal(body.appCheckConfigured, true);
  assert.equal(body.adminAuthRequired, true);
  assert.equal(body.rateLimitDurable, false);
  assert.equal(body.rateLimitBackend, 'unavailable');
});

test('OCR worker status reports durable rate limiting when the limiter is bound', async () => {
  const response = await worker.fetch(request('/status'), {
    DEEPSEEK_API_KEY: 'secret',
    FIREBASE_APP_CHECK_PROJECT_NUMBER: '123456789',
    BOH_OCR_RATE_LIMITER: { getByName() {} },
  });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.rateLimitDurable, true);
  assert.equal(body.rateLimitBackend, 'durable-object');
});

test('OCR worker reports its DeepSeek model list without exposing secrets', async () => {
  const response = await worker.fetch(request('/status'), {
    DEEPSEEK_API_KEY: 'primary-secret',
    DEEPSEEK_OCR_MODEL: 'deepseek-flash',
    DEEPSEEK_OCR_FALLBACK_MODELS: 'deepseek-pro, deepseek-flash-latest',
    FIREBASE_APP_CHECK_PROJECT_NUMBER: '123456789',
  });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.configured, true);
  assert.equal(body.provider, 'deepseek');
  assert.equal(body.fallbackConfigured, true);
  assert.equal(body.primaryModel, 'deepseek-flash');
  assert.equal(body.fallbackModelCount, 2);
  assert.equal(body.modelCount, 3);
  assert.equal(JSON.stringify(body).includes('secret'), false);
});

test('OCR worker reports itself unconfigured without a DeepSeek key', async () => {
  const response = await worker.fetch(request('/status'), {
    FIREBASE_APP_CHECK_PROJECT_NUMBER: '123456789',
  });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.configured, false);
  assert.deepEqual(buildAdminOcrAttempts({}), []);
});

test('OCR worker builds one DeepSeek attempt per model, at most five fallbacks', () => {
  const attempts = buildAdminOcrAttempts({
    DEEPSEEK_API_KEY: ' deepseek-secret ',
    DEEPSEEK_OCR_FALLBACK_MODELS: 'model-a,model-b,model-c,model-d,model-e,model-f',
  });

  assert.deepEqual(
    attempts.map((attempt) => attempt.model),
    ['deepseek-flash', 'model-a', 'model-b', 'model-c', 'model-d', 'model-e']
  );
  for (const attempt of attempts) {
    assert.equal(attempt.apiKey, 'deepseek-secret');
    assert.equal(attempt.url, 'https://api.deepseek.com/chat/completions');
  }
  assert.equal(attempts[0].source, 'primary');
  assert.equal(attempts[1].source, 'fallback');
});

test('OCR worker model list rejects unsafe fallback names', () => {
  assert.deepEqual(
    deepseekOcrModels({
      DEEPSEEK_OCR_FALLBACK_MODELS: 'good-model,../bad,bad model,also.good:v1',
    }),
    ['deepseek-flash', 'good-model', 'also.good:v1']
  );
});

test('OCR worker retries quota or transient upstream failures on fallback models', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, auth: init.headers.Authorization, body: JSON.parse(init.body) });
    if (calls.length === 1) {
      return Response.json({ error: 'quota limit exceeded' }, { status: 429 });
    }
    return Response.json({ choices: [{ message: { content: 'ok' } }] });
  };

  try {
    const response = await proxyOcrWithFallback(
      { messages: [{ role: 'user', content: 'hi' }] },
      buildAdminOcrAttempts({
        DEEPSEEK_API_KEY: 'deepseek-secret',
        DEEPSEEK_OCR_FALLBACK_MODELS: 'deepseek-pro',
      }),
      request('/v1/chat/completions'),
      {},
      1024 * 1024
    );

    assert.equal(response.status, 200);
    assert.equal(response.headers.get('X-OCR-Model'), 'deepseek-pro');
    assert.equal(response.headers.get('X-OCR-Attempts'), '2');
    assert.deepEqual(
      calls.map((item) => item.body.model),
      ['deepseek-flash', 'deepseek-pro']
    );
    for (const call of calls) {
      assert.equal(call.url, 'https://api.deepseek.com/chat/completions');
      assert.equal(call.auth, 'Bearer deepseek-secret');
      assert.deepEqual(call.body.thinking, { type: 'disabled' });
      assert.equal('enable_thinking' in call.body, false);
    }
    assert.deepEqual(await response.json(), { choices: [{ message: { content: 'ok' } }] });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('OCR worker ignores a model name sent by an older cached page', async () => {
  const originalFetch = globalThis.fetch;
  const bodies = [];
  globalThis.fetch = async (url, init) => {
    bodies.push(JSON.parse(init.body));
    return Response.json({ choices: [{ message: { content: 'ok' } }] });
  };
  try {
    const response = await proxyOcrWithFallback(
      { messages: [{ role: 'user', content: 'hi' }] },
      buildAdminOcrAttempts({ DEEPSEEK_API_KEY: 'deepseek-secret' }),
      request('/v1/chat/completions'),
      {},
      1024 * 1024
    );
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('X-OCR-Model'), 'deepseek-flash');
    assert.deepEqual(
      bodies.map((body) => body.model),
      ['deepseek-flash']
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('the deployed OCR configuration names no Qwen or DashScope setting', () => {
  const config = readFileSync(new URL('../../wrangler.jsonc', import.meta.url), 'utf8');
  assert.doesNotMatch(config, /qwen|dashscope/i);
  const worker = readFileSync(new URL('../../workers/ocr-proxy.js', import.meta.url), 'utf8');
  assert.doesNotMatch(worker, /qwen|dashscope|aliyuncs/i);
});

test('OCR worker does not retry non-retryable upstream validation failures', async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    return new Response(JSON.stringify({ error: 'invalid image payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  try {
    const response = await proxyOcrWithFallback(
      { messages: [{ role: 'user', content: 'hi' }] },
      buildAdminOcrAttempts({
        DEEPSEEK_API_KEY: 'deepseek-secret',
        DEEPSEEK_OCR_FALLBACK_MODELS: 'deepseek-pro',
      }),
      request('/v1/chat/completions'),
      {},
      1024 * 1024
    );

    assert.equal(response.status, 400);
    assert.equal(calls, 1);
    assert.deepEqual(await response.json(), { error: 'invalid image payload' });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('OCR worker parses bounded request body size from Content-Length only', () => {
  assert.equal(
    requestBodySize(
      new Request('https://worker.example/', { headers: { 'Content-Length': '512' } })
    ),
    512
  );
  assert.equal(
    requestBodySize(
      new Request('https://worker.example/', { headers: { 'Content-Length': '-1' } })
    ),
    null
  );
  assert.equal(requestBodySize(new Request('https://worker.example/')), null);
});

test('OCR worker reads JSON bodies without Content-Length using a hard byte cap', async () => {
  assert.deepEqual(
    await readJsonBodyWithLimit(
      new Request('https://worker.example/', {
        method: 'POST',
        body: JSON.stringify({ ok: true }),
      }),
      1024
    ),
    { ok: true }
  );

  await assert.rejects(
    () =>
      readJsonBodyWithLimit(
        new Request('https://worker.example/', {
          method: 'POST',
          body: JSON.stringify({ text: 'x'.repeat(64) }),
        }),
        16
      ),
    /Payload too large/
  );
});

test('OCR worker allows Vite fallback dev origin on port 5174', async () => {
  const response = await worker.fetch(
    new Request('https://worker.example/status', {
      headers: { Origin: 'http://127.0.0.1:5174' },
    }),
    {
      DEEPSEEK_API_KEY: 'secret',
      FIREBASE_APP_CHECK_PROJECT_NUMBER: '123456789',
    }
  );

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'http://127.0.0.1:5174');
});

test('OCR worker status includes safe diagnostics and allows current Vite dev origin', async () => {
  const response = await worker.fetch(
    new Request('https://worker.example/status', {
      headers: { Origin: 'http://127.0.0.1:5173' },
    }),
    {
      DEEPSEEK_API_KEY: 'secret',
      FIREBASE_APP_CHECK_PROJECT_NUMBER: '123456789',
    }
  );
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'http://127.0.0.1:5173');
  assert.equal(body.configured, true);
  assert.equal(body.appCheckConfigured, true);
  assert.equal(body.origin, 'http://127.0.0.1:5173');
  assert.equal(body.originAllowed, true);
  assert.match(body.workerBuild, /^\d{4}-\d{2}-\d{2}\./);
  assert.equal(body.upstreamHost, 'api.deepseek.com');
});

test('OCR worker allows additional local Vite ports used for phone testing', async () => {
  const response = await worker.fetch(
    new Request('https://worker.example/status', {
      headers: { Origin: 'http://127.0.0.1:5176' },
    }),
    {
      DEEPSEEK_API_KEY: 'secret',
      FIREBASE_APP_CHECK_PROJECT_NUMBER: '123456789',
    }
  );

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'http://127.0.0.1:5176');
});

test('OCR worker allows LAN Vite dev origins for phone testing', async () => {
  const response = await worker.fetch(
    new Request('https://worker.example/status', {
      headers: { Origin: 'http://192.168.1.199:5174' },
    }),
    {
      ALLOWED_ORIGINS: 'https://roc-vts.com',
      DEEPSEEK_API_KEY: 'secret',
      FIREBASE_APP_CHECK_PROJECT_NUMBER: '123456789',
    }
  );

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'http://192.168.1.199:5174');
});

test('OCR worker only sends to an HTTPS provider endpoint outside workers.dev', () => {
  assert.equal(isAllowedProviderEndpoint('https://api.deepseek.com/chat/completions'), true);
  assert.equal(
    isAllowedProviderEndpoint('https://delicate-term-725f.aboroe1097.workers.dev/chat/completions'),
    false
  );
  assert.equal(isAllowedProviderEndpoint('http://api.deepseek.com/chat/completions'), false);
});

test('OCR status helper requires both OCR secret and App Check worker config', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ configured: true, appCheckConfigured: false }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  try {
    const result = await checkOcrService();

    assert.equal(result.configured, false);
    assert.match(result.error, /App Check/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('OCR request errors preserve HTTP status and Retry-After', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: 'Rate limit exceeded. Please retry shortly.' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json', 'Retry-After': '17' },
    });
  try {
    await assert.rejects(
      () =>
        ocrVisionRequest([{ role: 'user', content: 'hi' }], {
          appCheckToken: 'test-app-check-token',
          idToken: 'test-admin-id-token',
        }),
      (err) => {
        assert.equal(err.name, 'OcrVisionRequestError');
        assert.equal(err.status, 429);
        assert.equal(err.retryAfter, 17);
        assert.match(err.message, /Rate limit exceeded/);
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('OCR request sends only the messages, with no model name', async () => {
  const originalFetch = globalThis.fetch;
  let sentBody = null;
  globalThis.fetch = async (url, init) => {
    sentBody = JSON.parse(init.body);
    return Response.json({ choices: [{ message: { content: 'ok' } }] });
  };
  try {
    await ocrVisionRequest([{ role: 'user', content: 'hi' }], {
      appCheckToken: 'test-app-check-token',
      idToken: 'test-admin-id-token',
    });
    assert.deepEqual(sentBody, { messages: [{ role: 'user', content: 'hi' }] });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('OCR request does not call OCR worker without a Firebase App Check token', async () => {
  const originalFetch = globalThis.fetch;
  let fetchCalled = false;
  globalThis.fetch = async () => {
    fetchCalled = true;
    throw new Error('worker should not be called without App Check');
  };
  try {
    await assert.rejects(
      () => ocrVisionRequest([{ role: 'user', content: 'hi' }]),
      (err) => {
        assert.equal(err.name, 'OcrVisionRequestError');
        assert.equal(err.status, 401);
        assert.equal(err.retryable, false);
        assert.equal(err.localConfiguration, true);
        assert.match(err.message, /Firebase App Check token unavailable/);
        return true;
      }
    );
    assert.equal(fetchCalled, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('OCR worker moves to the next model on balance or quota errors only', () => {
  assert.equal(shouldTryNextOcrAttempt(402, 'Insufficient Balance'), true);
  assert.equal(shouldTryNextOcrAttempt(400, 'Quota exceeded'), true);
  assert.equal(shouldTryNextOcrAttempt(404, 'Model Not Exist'), true);
  assert.equal(shouldTryNextOcrAttempt(503, ''), true);
  // A malformed request is the caller's fault; retrying on another model cannot help.
  assert.equal(shouldTryNextOcrAttempt(400, 'messages[0].content is invalid'), false);
});

test('OCR request sends the admin ID token and refuses guests before calling the Worker', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    return new Response(JSON.stringify({ choices: [{ message: { content: 'ok' } }] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };
  try {
    await ocrVisionRequest([{ role: 'user', content: 'hi' }], {
      appCheckToken: 'test-app-check-token',
      idToken: 'test-admin-id-token',
    });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].init.headers.Authorization, 'Bearer test-admin-id-token');
    assert.equal(calls[0].init.headers['X-Firebase-AppCheck'], 'test-app-check-token');

    calls.length = 0;
    await assert.rejects(
      () =>
        ocrVisionRequest([{ role: 'user', content: 'hi' }], {
          appCheckToken: 'test-app-check-token',
        }),
      (err) => {
        assert.equal(err.status, 401);
        assert.match(err.message, /admin account/);
        return true;
      }
    );
    assert.equal(calls.length, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
