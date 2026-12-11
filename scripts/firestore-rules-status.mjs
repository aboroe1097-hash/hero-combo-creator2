// scripts/firestore-rules-status.mjs
//
// Reports which firestore.rules is actually LIVE on the project, and diffs it
// against the file in this checkout.
//
// The Firebase CLI can upload a ruleset and then fail to move the release that
// points production at it (a 409 on /releases). When that happens the CLI's own
// output is misleading: a later run says "already up to date, skipping upload",
// which describes the ruleset, not the release. This script answers the only
// question that matters — is the rules file in this checkout the one being
// enforced right now?
//
//   node scripts/firestore-rules-status.mjs
//
// Read-only: it performs GETs and never creates, releases, or deletes anything.

import fs from 'node:fs';
import path from 'node:path';

// Shared with the release script so both agree on what "matches" means. Its
// main() only runs when it is the entry point, so importing it is safe.
import { rulesetSourceMatches, serviceAccountAccessToken } from './firestore-rules-release.mjs';

const PROJECT = process.env.FIREBASE_PROJECT || 'abocombo';
const RELEASE = 'cloud.firestore';

// The `configstore` package firebase-tools uses does not resolve to one fixed
// location: depending on version and platform it lands under the home
// directory, under APPDATA, or under XDG_CONFIG_HOME. Probe each rather than
// assuming, because guessing wrong reports "not logged in" for a CLI that is
// in fact authenticated.
function configStoreCandidates() {
  const home = process.env.USERPROFILE || process.env.HOME || '';
  const dirs = [
    process.env.XDG_CONFIG_HOME,
    path.join(home, '.config'),
    process.env.APPDATA,
    process.env.LOCALAPPDATA,
    process.platform === 'darwin' ? path.join(home, 'Library', 'Preferences') : null,
  ].filter(Boolean);
  return dirs.map((dir) => path.join(dir, 'configstore', 'firebase-tools.json'));
}

async function accessToken() {
  // A service-account key file (the firebase-deploy workflow) wins, then an
  // explicit CI token, so this also works headless.
  const serviceToken = await serviceAccountAccessToken();
  if (serviceToken) {
    console.log('credentials  : service account (GOOGLE_APPLICATION_CREDENTIALS)');
    return serviceToken;
  }
  if (process.env.FIREBASE_TOKEN) {
    const { getAccessToken } = await import('firebase-tools/lib/auth.js');
    const token = await getAccessToken(process.env.FIREBASE_TOKEN, []);
    return token?.access_token || token;
  }
  const candidates = configStoreCandidates();
  const file = candidates.find((candidate) => fs.existsSync(candidate));
  if (!file) {
    throw new Error(
      `No firebase-tools credentials found. Looked in:\n  ${candidates.join('\n  ')}\nRun: npx firebase login`
    );
  }
  console.log(`credentials  : ${file}`);
  const cfg = JSON.parse(fs.readFileSync(file, 'utf8'));
  const refresh = cfg?.tokens?.refresh_token || cfg?.user?.tokens?.refresh_token;
  if (!refresh) throw new Error('No refresh token in the firebase-tools configstore.');
  const { getAccessToken } = await import('firebase-tools/lib/auth.js');
  // Takes the refresh token STRING, not the tokens object, and extra scopes
  // such as cloud-platform make it fail with "credentials are no longer valid".
  const token = await getAccessToken(refresh, []);
  return token?.access_token || token;
}

async function api(url, token) {
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  const body = await response.json();
  if (!response.ok) {
    throw new Error(`${response.status} ${JSON.stringify(body).slice(0, 300)}`);
  }
  return body;
}

const token = await accessToken();

const release = await api(
  `https://firebaserules.googleapis.com/v1/projects/${PROJECT}/releases/${RELEASE}`,
  token
);
console.log(`live release : ${release.name}`);
console.log(`points at    : ${release.rulesetName}`);
console.log(`updated      : ${release.updateTime}`);

const ruleset = await api(`https://firebaserules.googleapis.com/v1/${release.rulesetName}`, token);
const liveFiles = ruleset.source?.files ?? [];
const repoSource = fs.readFileSync('firestore.rules', 'utf8');

// Compare on normalized line endings: a CRLF checkout would otherwise report a
// difference on every line while the deployed content is identical. The match
// is on the full source, so a multi-file ruleset never counts as a match.
const matches = rulesetSourceMatches(ruleset, [{ name: 'firestore.rules', content: repoSource }]);
const normalize = (text) => text.replace(/\r\n?/g, '\n');
const live = normalize(liveFiles.map((file) => file?.content ?? '').join('\n'));
const repo = normalize(repoSource);

if (liveFiles.length !== 1) console.log(`live files   : ${liveFiles.length}`);
console.log(`live bytes   : ${live.length}`);
console.log(`repo bytes   : ${repo.length}`);

if (matches) {
  console.log('\nRESULT: LIVE MATCHES THIS CHECKOUT — the deploy is done.');
  process.exit(0);
}

console.log('\nRESULT: LIVE DIFFERS FROM THIS CHECKOUT — the deploy did NOT take effect.');

// Name the paths that exist in one and not the other; that is far more useful
// than a line diff of a 2600-line file.
const blocks = (text) => new Set([...text.matchAll(/match\s+(\/[^\s{]+)/g)].map((m) => m[1]));
const liveBlocks = blocks(live);
const repoBlocks = blocks(repo);
const missing = [...repoBlocks].filter((p) => !liveBlocks.has(p));
const extra = [...liveBlocks].filter((p) => !repoBlocks.has(p));

if (missing.length) console.log(`\nIn this checkout but NOT live (${missing.length}):`);
for (const p of missing) console.log(`  - ${p}`);
if (extra.length) console.log(`\nLive but not in this checkout (${extra.length}):`);
for (const p of extra) console.log(`  + ${p}`);
process.exit(1);
