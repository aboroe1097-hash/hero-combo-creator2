// Competition rollover (#12 -> #13) against the Firestore emulator.
// Run: npx firebase emulators:exec --only firestore --project demo-comp-rollover \
//   "node scripts/rules-emulator/competition-rollover.mjs"
//
// Rehearses exactly what the owner does for a new competition: a superadmin
// starts the next competition's season and saves its schedule, members whose
// grant belongs to the previous season must unlock again, the fresh grant lets
// them register, and the previous competition's records stay intact.
import { initializeApp } from 'firebase/app';
import {
  connectFirestoreEmulator,
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { buildBohSignupDocument } from '../../js/boh-signup-document.js';
import { CURRENT_COMPETITION } from '../../js/competition-current.js';
import {
  buildCompetitionSeasonStart,
  buildDefaultCompetitionSchedule,
  validateCompetitionScheduleForm,
} from '../../js/competition-schedule-admin.js';
import { gameTimeToMillis, millisToGameTime } from '../../js/competition-schedule.js';
import { DEAD_TROOP_COUNT_KEYS } from '../../js/dead-troops.js';

const PROJECT = 'demo-comp-rollover';
const BASE = `http://127.0.0.1:8080/v1/projects/${PROJECT}/databases/(default)/documents`;
const OLD = 'competition-12';
const NEW = CURRENT_COMPETITION.seasonId;
const H = 60 * 60 * 1000;
let n = 0;

function client(claims) {
  const app = initializeApp({ projectId: PROJECT, apiKey: 'x' }, `c${n++}`);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, '127.0.0.1', 8080, { mockUserToken: claims });
  return db;
}
function val(v) {
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (Number.isInteger(v)) return { integerValue: String(v) };
  return { stringValue: String(v) };
}
// Seeds as the server (Admin SDK) would: the unlock Function writes grants.
async function seed(path, data) {
  const fields = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, val(v)]));
  const res = await fetch(`${BASE}/${path}`, {
    method: 'PATCH',
    headers: { Authorization: 'Bearer owner', 'content-type': 'application/json' },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) throw new Error(`seed ${path}: ${res.status} ${await res.text()}`);
}
const grant = (uid, seasonId) =>
  seed(`boh_allstar_member_grants/${uid}`, {
    schemaVersion: 1,
    uid,
    seasonId,
    issuedAt: new Date(Date.now() - H),
    expiresAt: new Date(Date.now() + 5 * H),
  });

const DEAD_TROOP_COUNTS = Object.fromEntries(DEAD_TROOP_COUNT_KEYS.map((key) => [key, 0]));
const values = {
  gameName: 'RolloverMember',
  stats: {
    totalCastlePower: 1_112_481_395,
    troopPower: 999_084_338,
    deadTroopCounts: DEAD_TROOP_COUNTS,
    buildingPower: 6_477_467,
    technologyPower: 38_902_234,
    heroCombatPower: 30_585_714,
    dragonPower: 16_306_050,
    unitSpecialtyPower: 21_125_570,
    t9TroopTypes: ['Spearman'],
    readySpeedHeroes: [],
    level50HeroCount: 12,
    rocLevel: 55,
  },
  commitment: {
    availability: 'all',
    preferredRole: 'offensive',
    bohTimeSlots: ['+20', '+8'],
    epicTimeSlots: ['+10'],
    publicComparisonConsent: true,
    vts1097Member: true,
  },
};
const signup = (uid, seasonId) => {
  const d = buildBohSignupDocument({
    uid,
    seasonId,
    values,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  d.revision = 1;
  return d;
};

const results = [];
async function expectOk(label, fn) {
  try {
    await fn();
    results.push(`PASS allow  ${label}`);
  } catch (e) {
    results.push(`FAIL allow  ${label}: ${e.code} ${String(e.message).slice(0, 400)}`);
  }
}
async function expectDenied(label, fn) {
  try {
    await fn();
    results.push(`FAIL deny   ${label}: was allowed`);
  } catch (e) {
    results.push(
      e.code === 'permission-denied'
        ? `PASS deny   ${label}`
        : `FAIL deny   ${label}: ${e.code || e.message}`
    );
  }
}

const member = client({ sub: 'm1', firebase: { sign_in_provider: 'anonymous' } });
const superadmin = client({
  sub: 'sup',
  admin: true,
  superadmin: true,
  firebase: { sign_in_provider: 'password' },
});
const configRef = doc(superadmin, 'boh_allstar_config/current');

// --- Competition #12 is live and m1 has registered for it -----------------
await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, {
  method: 'DELETE',
});
await seed('boh_allstar_config/current', {
  activeSeason: OLD,
  open: true,
  acceptNewSignups: true,
  grantDurationMinutes: 720,
  scoringProfileId: 'all-star-boh-2027-v1',
});
await grant('m1', OLD);
await expectOk('member registers for #12 while it is live', () =>
  setDoc(doc(member, `boh_allstar/${OLD}/submissions/m1`), signup('m1', OLD))
);

// --- Superadmin starts the new competition's season ------------------------
const stored = (await getDoc(configRef)).data();
const startConfig = buildCompetitionSeasonStart(stored, {});
if (startConfig.activeSeason !== NEW) results.push(`FAIL season start targets ${NEW}`);
await expectOk(`superadmin starts the ${NEW} season`, () => setDoc(configRef, startConfig));

// The one-month default from today, saved the way the admin panel saves it.
const startDate = millisToGameTime(Date.now() - 2 * H).date;
const built = buildDefaultCompetitionSchedule(startDate, { plan: 'month' });
const form = validateCompetitionScheduleForm({
  title: CURRENT_COMPETITION.title,
  seasonId: NEW,
  instants: built.instants,
});
if (!form.ok) results.push(`FAIL month schedule validates: ${JSON.stringify(form.error)}`);
const at = (key) =>
  Timestamp.fromMillis(gameTimeToMillis(built.instants[key].date, built.instants[key].time));
await expectOk('superadmin saves the one-month schedule for the new season', () =>
  setDoc(doc(superadmin, 'boh_allstar_competition/current'), {
    seasonId: NEW,
    title: CURRENT_COMPETITION.title,
    opensAt: at('opensAt'),
    phase1ClosesAt: at('phase1ClosesAt'),
    deadlineAt: at('deadlineAt'),
    reuploadOpensAt: at('reuploadOpensAt'),
    reuploadClosesAt: at('reuploadClosesAt'),
    winnersStartAt: at('winnersStartAt'),
    winnersEndAt: at('winnersEndAt'),
    updatedAt: serverTimestamp(),
    updatedBy: 'sup',
  })
);
// The phase sync Function opens registration within ~10 minutes.
await seed('boh_allstar_config/current', {
  ...startConfig,
  open: true,
  acceptNewSignups: true,
});

// --- Members unlock again; the old grant no longer counts -------------------
await expectDenied("a member's #12 grant can no longer be read (the page asks for the PIN)", () =>
  getDoc(doc(member, 'boh_allstar_member_grants/m1'))
);
await expectDenied(`registering for ${NEW} with only a #12 grant is refused`, () =>
  setDoc(doc(member, `boh_allstar/${NEW}/submissions/m1`), signup('m1', NEW))
);
await grant('m1', NEW);
await expectOk('after unlocking again, the new grant is readable', () =>
  getDoc(doc(member, 'boh_allstar_member_grants/m1'))
);
await expectOk(`the member registers for ${NEW}`, () =>
  setDoc(doc(member, `boh_allstar/${NEW}/submissions/m1`), signup('m1', NEW))
);
await expectDenied("a #13 sign-up cannot be written into #12's season", () =>
  setDoc(doc(member, `boh_allstar/${OLD}/submissions/m1`), signup('m1', OLD))
);

// --- The previous competition's record is untouched ---------------------------
const oldRecord = await getDoc(doc(superadmin, `boh_allstar/${OLD}/submissions/m1`));
results.push(
  oldRecord.exists() && oldRecord.data().seasonId === OLD
    ? `PASS ${OLD} sign-up is still stored under its own season`
    : `FAIL ${OLD} sign-up was lost or rewritten`
);

console.log(results.join('\n'));
process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
