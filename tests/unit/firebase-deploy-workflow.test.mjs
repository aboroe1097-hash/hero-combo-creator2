import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { serviceAccountAccessToken } from '../../scripts/firestore-rules-release.mjs';

const workflow = fs.readFileSync('.github/workflows/firebase-deploy.yml', 'utf8');

test('Firebase deploy workflow runs after the Pages deploy and follows the runbook', () => {
  assert.match(workflow, /workflow_run:\s*\n\s*workflows: \['Deploy to GitHub Pages'\]/);
  assert.match(workflow, /branches: \[gh-pages\]/);
  assert.match(workflow, /github\.event\.workflow_run\.conclusion == 'success'/);
  assert.match(workflow, /workflow_dispatch:/);
  // Rules go through the retrying scripts, never `firebase deploy --only firestore`.
  assert.match(
    workflow,
    /npm run rules:upload\s*\n\s*npm run rules:release\s*\n\s*npm run rules:status/
  );
  assert.doesNotMatch(workflow, /--only firestore/);
  // Functions never pass --force, so the CLI refuses to delete functions.
  assert.doesNotMatch(workflow, /firebase deploy[^\n]*--force/);
  assert.match(workflow, /npm ci --prefix functions/);
  // The key only lives in a temp file and is removed even on failure.
  assert.match(workflow, /umask 077/);
  assert.match(
    workflow,
    /if: always\(\)\s*\n\s*run: rm -f "\$RUNNER_TEMP\/firebase-deployer\.json"/
  );
  assert.match(workflow, /cancel-in-progress: false/);
  // User input reaches the shell through env and is validated.
  assert.doesNotMatch(workflow, /run:[^\n]*\$\{\{\s*inputs\./);
  assert.match(workflow, /\^\[A-Za-z0-9_,-\]\*\$/);
});

test('serviceAccountAccessToken signs an RS256 JWT and trades it for a token', async () => {
  assert.equal(await serviceAccountAccessToken({}), null);

  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sa-'));
  const keyFile = path.join(dir, 'key.json');
  fs.writeFileSync(
    keyFile,
    JSON.stringify({
      type: 'service_account',
      client_email: 'deployer@example.iam.gserviceaccount.com',
      private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
      token_uri: 'https://oauth2.example.test/token',
    })
  );

  const realFetch = globalThis.fetch;
  let seen;
  globalThis.fetch = async (url, init) => {
    seen = { url, body: new URLSearchParams(init.body) };
    return new Response(JSON.stringify({ access_token: 'ya29.test' }), { status: 200 });
  };
  try {
    const token = await serviceAccountAccessToken({ GOOGLE_APPLICATION_CREDENTIALS: keyFile });
    assert.equal(token, 'ya29.test');
  } finally {
    globalThis.fetch = realFetch;
  }

  assert.equal(seen.url, 'https://oauth2.example.test/token');
  assert.equal(seen.body.get('grant_type'), 'urn:ietf:params:oauth:grant-type:jwt-bearer');
  const [header, payload, signature] = seen.body.get('assertion').split('.');
  assert.deepEqual(JSON.parse(Buffer.from(header, 'base64url')), { alg: 'RS256', typ: 'JWT' });
  const claims = JSON.parse(Buffer.from(payload, 'base64url'));
  assert.equal(claims.iss, 'deployer@example.iam.gserviceaccount.com');
  assert.equal(claims.aud, 'https://oauth2.example.test/token');
  assert.equal(claims.scope, 'https://www.googleapis.com/auth/cloud-platform');
  assert.equal(claims.exp - claims.iat, 3600);
  const valid = crypto
    .createVerify('RSA-SHA256')
    .update(`${header}.${payload}`)
    .verify(publicKey, Buffer.from(signature, 'base64url'));
  assert.ok(valid);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('serviceAccountAccessToken rejects non-service-account files without echoing them', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sa-'));
  const keyFile = path.join(dir, 'key.json');
  fs.writeFileSync(
    keyFile,
    JSON.stringify({ type: 'authorized_user', refresh_token: 'secret-value' })
  );
  await assert.rejects(
    serviceAccountAccessToken({ GOOGLE_APPLICATION_CREDENTIALS: keyFile }),
    (error) =>
      /not a service-account key file/.test(error.message) &&
      !error.message.includes('secret-value')
  );
  fs.rmSync(dir, { recursive: true, force: true });
});
