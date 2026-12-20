// Run only against the demo emulator:
// firebase emulators:exec --only firestore --project demo-eden-signup "node scripts/rules-emulator/eden-signup.mjs"
//
// Eden-only signup (eden-signup.html): an anonymous account creates and
// corrects its own entry; nobody else can read, list or change it; admins
// list and delete.
import assert from 'node:assert/strict';
import { initializeApp } from 'firebase/app';
import {
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';

const projectId = 'demo-eden-signup';
const host = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
assert.match(host, /^(127\.0\.0\.1|localhost):\d+$/, 'this check is emulator-only');
const [hostname, port] = host.split(':');
let count = 0;
const client = (uid, claims = {}) => {
  const app = initializeApp({ projectId, apiKey: 'demo' }, `eden-signup-${count++}`);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, hostname, Number(port), {
    mockUserToken: { sub: uid, firebase: { sign_in_provider: 'anonymous' }, ...claims },
  });
  return db;
};
const admin = client('admin', { admin: true });
const guest = client('guest');
const other = client('other');

const round = 'competition-13';
const path = (uid) => `eden_signups/${round}/entries/${uid}`;
const entry = (uid, extra = {}) => ({
  schemaVersion: 1,
  round,
  uid,
  gameName: 'Kika2.0',
  gameId: 'U8EXCA5K',
  state: 1097,
  alliance: 'Veteran Losers',
  activeSlots: ['+2', '+3', '+4'],
  inCompetition: false,
  source: 'eden-signup-form',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...extra,
});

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

await expect('an entry for another account is refused', false, () =>
  setDoc(doc(guest, path('other')), entry('other'))
);
await expect('an unknown field is refused', false, () =>
  setDoc(doc(guest, path('guest')), entry('guest', { admin: true }))
);
await expect('a lower-case player ID is refused', false, () =>
  setDoc(doc(guest, path('guest')), entry('guest', { gameId: 'u8exca5k' }))
);
await expect('an hour outside +0 … +23 is refused', false, () =>
  setDoc(doc(guest, path('guest')), entry('guest', { activeSlots: ['+24'] }))
);
await expect('a repeated hour is refused', false, () =>
  setDoc(doc(guest, path('guest')), entry('guest', { activeSlots: ['+2', '+2'] }))
);
await expect('no hours at all is refused', false, () =>
  setDoc(doc(guest, path('guest')), entry('guest', { activeSlots: [] }))
);
await expect('a state that is not a number is refused', false, () =>
  setDoc(doc(guest, path('guest')), entry('guest', { state: '1097' }))
);
await expect('a round that is not a competition is refused', false, () =>
  setDoc(doc(guest, `eden_signups/admin/entries/guest`), { ...entry('guest'), round: 'admin' })
);
await expect('a valid own entry is accepted', true, () =>
  setDoc(doc(guest, path('guest')), entry('guest', { totalPower: 452446417, note: 'alt' }))
);
await expect('the owner can read their entry', true, () => getDoc(doc(guest, path('guest'))));
await expect('another account cannot read it', false, () => getDoc(doc(other, path('guest'))));
await expect('another account cannot list entries', false, () =>
  getDocs(collection(other, `eden_signups/${round}/entries`))
);
await expect('another account cannot change it', false, () =>
  updateDoc(doc(other, path('guest')), { alliance: 'X', updatedAt: serverTimestamp() })
);
await expect('the owner can correct it and clear the note', true, () =>
  updateDoc(doc(guest, path('guest')), {
    alliance: 'VTS',
    activeSlots: ['+20', '+21', '+22', '+23', '+0'],
    note: deleteField(),
    updatedAt: serverTimestamp(),
  })
);
await expect('the owner cannot rewrite createdAt', false, () =>
  updateDoc(doc(guest, path('guest')), {
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
);
await expect('an update must stamp updatedAt', false, () =>
  updateDoc(doc(guest, path('guest')), { alliance: 'VTS2' })
);
await expect('the owner cannot delete', false, () => deleteDoc(doc(guest, path('guest'))));
await expect('an admin can list entries', true, async () => {
  const snapshot = await getDocs(collection(admin, `eden_signups/${round}/entries`));
  assert.equal(snapshot.size, 1);
});
await expect('an admin can delete', true, () => deleteDoc(doc(admin, path('guest'))));

console.log(`${passed} Eden signup rule checks passed.`);
process.exit(0);
