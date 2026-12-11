// Run only against the demo emulator:
// firebase emulators:exec --only firestore --project demo-ballot-claims "node scripts/rules-emulator/ballot-claims.mjs"
//
// Ballot claims (2026-11-27 audit, M7) and the hourly client-error slots (L1).
import assert from 'node:assert/strict';
import { initializeApp } from 'firebase/app';
import {
  connectFirestoreEmulator,
  doc,
  getFirestore,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';

const projectId = 'demo-ballot-claims';
const host = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
assert.match(host, /^(127\.0\.0\.1|localhost):\d+$/, 'this check is emulator-only');
const [hostname, port] = host.split(':');
let count = 0;
const client = (uid, claims = {}) => {
  const app = initializeApp({ projectId, apiKey: 'demo' }, `ballot-${count++}`);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, hostname, Number(port), { mockUserToken: { sub: uid, ...claims } });
  return db;
};
const admin = client('admin', { admin: true });
const guest = client('guest');
const other = client('other');

const season = 'season-2027';
const VOTES = 'vts_admin/eden_x2_votes/records';
const CLAIMS = 'vts_admin/eden_x2_vote_claims/records';
const vote = (uid, voterKey) => ({
  id: `${season}__team_players__${voterKey}`,
  season,
  category: 'team_players',
  voterKey,
  voterName: voterKey,
  candidateKey: 'cand',
  candidateName: 'Cand',
  candidateKeys: ['cand'],
  candidateNames: ['Cand'],
  voterAuthUid: uid,
  updatedAt: serverTimestamp(),
});
const claim = (uid, voterKeys) => ({
  id: `${season}__${uid}`,
  season,
  voterAuthUid: uid,
  voterKeys,
  updatedAt: serverTimestamp(),
});
const castWithClaim = (db, uid, voterKey, voterKeys) => {
  const batch = writeBatch(db);
  batch.set(doc(db, CLAIMS, `${season}__${uid}`), claim(uid, voterKeys));
  batch.set(doc(db, VOTES, `${season}__team_players__${voterKey}`), vote(uid, voterKey));
  return batch.commit();
};

let passed = 0;
const expect = async (label, allowed, action) => {
  try {
    await action();
    assert.equal(allowed, true, `${label}: unexpectedly allowed`);
  } catch (error) {
    if (allowed || error.code !== 'permission-denied') throw error;
  }
  passed += 1;
  console.log(`PASS ${label}`);
};

await expect('a vote without its claim is refused', false, () =>
  setDoc(doc(guest, VOTES, `${season}__team_players__alpha`), vote('guest', 'alpha'))
);
await expect('a vote written with its claim is accepted', true, () =>
  castWithClaim(guest, 'guest', 'alpha', ['alpha'])
);
await expect('the same session may add alts up to three names', true, () =>
  castWithClaim(guest, 'guest', 'bravo', ['alpha', 'bravo'])
);
await expect('a third name is still allowed', true, () =>
  castWithClaim(guest, 'guest', 'charlie', ['alpha', 'bravo', 'charlie'])
);
await expect('a fourth name is refused', false, () =>
  castWithClaim(guest, 'guest', 'delta', ['alpha', 'bravo', 'charlie', 'delta'])
);
await expect('a claim cannot drop names to free a slot', false, () =>
  castWithClaim(guest, 'guest', 'delta', ['bravo', 'charlie', 'delta'])
);
await expect('a vote for a name missing from the claim is refused', false, async () => {
  const batch = writeBatch(guest);
  batch.set(doc(guest, VOTES, `${season}__team_players__echo`), vote('guest', 'echo'));
  await batch.commit();
});
await expect('another session cannot overwrite a claimed ballot', false, () =>
  castWithClaim(other, 'other', 'alpha', ['alpha'])
);
await expect('another session cannot write a claim for someone else', false, () =>
  setDoc(doc(other, CLAIMS, `${season}__guest`), claim('guest', ['zulu']))
);
await expect('the owner can still change their own ballot', true, () =>
  castWithClaim(guest, 'guest', 'alpha', ['alpha', 'bravo', 'charlie'])
);
await expect('admins moderate ballots without a claim', true, () =>
  setDoc(doc(admin, VOTES, `${season}__team_players__alpha`), vote('admin', 'alpha'))
);

const hour = Math.floor(Date.now() / 3600000);
const report = (uid) => ({
  source: 'emulator',
  error: { name: 'Error', message: 'x', stack: '' },
  extra: {},
  path: '/',
  userAgent: 'emulator',
  createdAt: new Date().toISOString(),
  authorId: uid,
  receivedAt: serverTimestamp(),
});
await expect('an error report in its hourly slot is accepted', true, () =>
  setDoc(doc(guest, 'errors', `guest__${hour}__0`), report('guest'))
);
await expect('an occupied error slot cannot be reused', false, () =>
  setDoc(doc(guest, 'errors', `guest__${hour}__0`), report('guest'))
);
await expect('an error report outside the ten slots is refused', false, () =>
  setDoc(doc(guest, 'errors', `guest__${hour}__10`), report('guest'))
);
await expect('an error report with a random id is refused', false, () =>
  setDoc(doc(guest, 'errors', 'random-id'), report('guest'))
);
await expect("an error report in another account's slot is refused", false, () =>
  setDoc(doc(guest, 'errors', `other__${hour}__0`), report('guest'))
);

console.log(`${passed} ballot claim and error slot checks passed.`);
process.exit(0);
