// The admin manual-entry path for Eden 2027 signups: the bohSignupAdmin Cloud
// Function's allowlists and auth contract, the admin panel that calls it, and
// the account → guild-row resolution the Eden page uses for My Stats and the
// ballot.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { BOH_SCORING_PROFILES, createBohPlayerId } from '../../js/all-star-boh-model.js';
import {
  BOH_SIGNUP_ADMIN_DEFAULTS,
  BOH_SIGNUP_ADMIN_ENDPOINT,
  BOH_SIGNUP_ADMIN_ERROR_KEYS,
  bohSignupAdminSlotProblem,
  buildBohSignupAdminRequest,
  deleteBohSignup,
  bohSignupAsksDeadTroops,
  compactPower,
  renderBohSignupRows,
  isGrowthBoardVisible,
  saveBohSignupSeasonConfig,
  saveGrowthBoardVisibility,
  toggleOrderedSlot,
} from '../../js/boh-signup-admin.js';
import { CURRENT_COMPETITION } from '../../js/competition-current.js';
import { COMPETITION_BOH_SLOTS } from '../../js/competition-schedule.js';
import {
  BOH_SIGNUP_REQUIRED_DOCUMENT_KEYS,
  buildBohSignupDocument,
} from '../../js/boh-signup-document.js';
import {
  BOH_SIGNUP_ADMIN_COMMITMENT_KEYS,
  BOH_SIGNUP_ADMIN_CREATE_KEYS,
  BOH_SIGNUP_ADMIN_MAX_REQUEST_BYTES,
  BOH_SIGNUP_ADMIN_PROFILE_IDS,
  BOH_SIGNUP_ADMIN_STAT_KEYS,
  BOH_SIGNUP_ADMIN_UPDATE_KEYS,
  createBohManualPlayerId,
  createBohSignupAdminHandler,
} from '../../functions/src/boh-signup-admin.js';
import '../../js/eden-account-link.js';

const SEASON = '2027';
const PROFILE = 'all-star-boh-2027-v1';
const FORM_VALUES = {
  gameName: 'Bil.',
  stats: {
    totalCastlePower: 611_834_544,
    troopPower: 563_479_134,
    buildingPower: 4_216_494,
    technologyPower: 18_361_967,
    heroCombatPower: 19_086_572,
    dragonPower: 4_235_755,
    unitSpecialtyPower: 2_454_600,
    t9TroopTypes: 'Spearman, Archer',
    readySpeedHeroes: '',
    level50HeroCount: '9',
    rocLevel: '61',
  },
  commitment: {
    fightingTimeIds: [],
    bohTimeSlots: ['+14', '+8'],
    epicTimeSlots: ['+19', '+10'],
    publicComparisonConsent: false,
    preferredRole: 'offensive',
    vts1097Member: true,
    notes: 'Sent by DM',
  },
};

/** A request the Function accepts, built the way the admin panel builds one. */
function createBody(overrides = {}) {
  return {
    ...buildBohSignupAdminRequest({
      values: FORM_VALUES,
      seasonId: SEASON,
      scoringProfileId: PROFILE,
    }),
    action: 'create',
    ...overrides,
  };
}

function fakeRequest({
  body = createBody(),
  method = 'POST',
  origin = 'https://roc-vts.com',
} = {}) {
  const raw = typeof body === 'string' ? body : JSON.stringify(body);
  return {
    method,
    headers: {
      origin,
      'content-type': 'application/json',
      authorization: 'Bearer id-token',
      'x-firebase-appcheck': 'app-check-token',
    },
    body: raw,
    rawBody: Buffer.from(raw, 'utf8'),
  };
}

function fakeResponse() {
  const response = {
    statusCode: 0,
    headers: {},
    payload: null,
    set(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
    send(payload) {
      this.payload = payload;
      return this;
    },
  };
  return response;
}

function snapshotOf(data) {
  return {
    exists: Boolean(data),
    data: () => data,
  };
}

/**
 * The smallest Firestore the handler uses: `doc(path).get()` for the season
 * config and one transaction over the submission document.
 */
function fakeDb({ docs = {}, config = { activeSeason: SEASON, scoringProfileId: PROFILE } } = {}) {
  const state = { docs: { ...docs }, writes: [], transactions: 0 };
  const db = {
    doc(path) {
      return { path };
    },
    collection(path) {
      return { path };
    },
    async runTransaction(updateFunction) {
      state.transactions += 1;
      return updateFunction({
        async get(ref) {
          return snapshotOf(state.docs[ref.path]);
        },
        set(ref, data) {
          state.writes.push({ path: ref.path, data });
          state.docs[ref.path] = data;
        },
      });
    },
  };
  const originalDoc = db.doc;
  db.doc = (path) => {
    const ref = originalDoc(path);
    if (path === 'boh_allstar_config/current') {
      return { ...ref, get: async () => snapshotOf(config) };
    }
    return ref;
  };
  return { db, state };
}

function handlerWith({ admin = true, docs = {}, config } = {}) {
  const { db, state } = fakeDb({ docs, ...(config ? { config } : {}) });
  const handler = createBohSignupAdminHandler({
    auth: {
      verifyIdToken: async () => ({ uid: 'admin-uid-1', admin, superadmin: admin }),
    },
    appCheck: { verifyToken: async () => ({ app: 'test' }) },
    db,
    serverTimestamp: () => ({ serverTimestamp: true }),
    now: () => 1_700_000_000_000,
  });
  return { handler, state };
}

test('the manual-entry Function pins every key it accepts', async () => {
  assert.deepEqual(BOH_SIGNUP_ADMIN_CREATE_KEYS, [
    'action',
    'commitment',
    'gameName',
    'scoringProfileId',
    'seasonId',
    'stats',
  ]);
  assert.deepEqual(BOH_SIGNUP_ADMIN_UPDATE_KEYS, [
    ...BOH_SIGNUP_ADMIN_CREATE_KEYS,
    'submissionUid',
  ]);
  assert.ok(BOH_SIGNUP_ADMIN_STAT_KEYS.length >= 11);
  assert.deepEqual([...BOH_SIGNUP_ADMIN_STAT_KEYS].sort(), BOH_SIGNUP_ADMIN_STAT_KEYS);
  assert.deepEqual([...BOH_SIGNUP_ADMIN_COMMITMENT_KEYS].sort(), BOH_SIGNUP_ADMIN_COMMITMENT_KEYS);
  // The scoring versions the Function accepts are the model's registry: a new
  // season adds one entry to each list, and this test fails until both agree.
  assert.deepEqual(
    [...BOH_SIGNUP_ADMIN_PROFILE_IDS].sort(),
    BOH_SCORING_PROFILES.map((profile) => profile.id).sort()
  );
  assert.equal(BOH_SIGNUP_ADMIN_ENDPOINT.endsWith('/bohSignupAdmin'), true);

  const { handler, state } = handlerWith();
  const rejected = async (body, expected) => {
    const response = fakeResponse();
    await handler(fakeRequest({ body }), response);
    assert.equal(response.payload?.error, expected, JSON.stringify(body).slice(0, 120));
  };
  // An extra key is a typo, not something to drop on the floor.
  await rejected({ ...createBody(), createdBy: 'me' }, 'invalid_request');
  // A missing key inside stats or commitment is invalid, not defaulted.
  const missingStat = createBody();
  delete missingStat.stats.rocLevel;
  await rejected(missingStat, 'invalid_request');
  const missingCommitment = createBody();
  delete missingCommitment.commitment.vts1097Member;
  await rejected(missingCommitment, 'invalid_request');
  await rejected(createBody({ scoringProfileId: 'all-star-boh-2026-v1' }), 'unknown_version');
  await rejected(createBody({ action: 'delete' }), 'invalid_request');
  await rejected(
    createBody({ commitment: { ...createBody().commitment, fightingTimeIds: ['+12', '+12'] } }),
    'invalid_request'
  );
  await rejected(
    createBody({ commitment: { ...createBody().commitment, fightingTimeIds: ['+12'] } }),
    'invalid_request'
  );
  await rejected(createBody({ gameName: '   ' }), 'invalid_request');
  await rejected(
    createBody({ stats: { ...createBody().stats, troopPower: -5 } }),
    'invalid_request'
  );
  await rejected(
    createBody({ stats: { ...createBody().stats, level50HeroCount: 501 } }),
    'invalid_request'
  );
  const withHits = (buildingHitSlots, extra = {}) =>
    createBody({ commitment: { ...createBody().commitment, ...extra, buildingHitSlots } });
  await rejected(withHits(['+24']), 'invalid_request');
  await rejected(withHits('+5'), 'invalid_request');
  await rejected(withHits(['+5'], { bohTimeSlots: [] }), 'invalid_request');
  assert.equal(state.writes.length, 0, 'a rejected request writes nothing');
});

test('the manual-entry Function stores Competition #13 building-hit hours', async () => {
  const { handler, state } = handlerWith();
  const response = fakeResponse();
  const body = createBody();
  body.commitment.epicTimeSlots = [];
  body.commitment.buildingHitSlots = ['+0', '+12', '+23'];
  await handler(fakeRequest({ body }), response);
  assert.equal(response.statusCode, 200, JSON.stringify(response.payload));
  const stored = state.writes.at(-1)?.data;
  assert.deepEqual(stored.commitment.buildingHitSlots, ['+0', '+12', '+23']);
  assert.deepEqual(stored.commitment.epicTimeSlots, []);
});

test('the manual-entry Function verifies origin, ID token, App Check, and the admin claim', async () => {
  const { handler, state } = handlerWith();

  const deniedOrigin = fakeResponse();
  await handler(fakeRequest({ origin: 'https://example.com' }), deniedOrigin);
  assert.equal(deniedOrigin.statusCode, 403);
  assert.equal(deniedOrigin.payload.error, 'origin_denied');

  const wrongMethod = fakeResponse();
  await handler(fakeRequest({ method: 'GET' }), wrongMethod);
  assert.equal(wrongMethod.statusCode, 405);
  assert.equal(wrongMethod.payload.error, 'method_not_allowed');

  const wrongType = fakeResponse();
  await handler(
    {
      ...fakeRequest(),
      headers: {
        ...fakeRequest().headers,
        'content-type': 'text/plain',
      },
    },
    wrongType
  );
  assert.equal(wrongType.statusCode, 415);
  assert.equal(wrongType.payload.error, 'unsupported_media_type');

  const tooLarge = fakeResponse();
  await handler(
    fakeRequest({ body: 'x'.repeat(BOH_SIGNUP_ADMIN_MAX_REQUEST_BYTES + 1) }),
    tooLarge
  );
  assert.equal(tooLarge.statusCode, 413);

  const options = fakeResponse();
  await handler(fakeRequest({ method: 'OPTIONS' }), options);
  assert.equal(options.statusCode, 204);

  // The admin claim is the whole boundary: without it nothing is written, even
  // though the caller is a verified, App-Check'd signed-in user.
  const { handler: nonAdmin, state: nonAdminState } = handlerWith({ admin: false });
  const forbidden = fakeResponse();
  await nonAdmin(fakeRequest(), forbidden);
  assert.equal(forbidden.statusCode, 403);
  assert.equal(forbidden.payload.error, 'admin_required');
  assert.equal(nonAdminState.writes.length, 0);

  const noAuth = fakeResponse();
  await handler(
    {
      ...fakeRequest(),
      headers: { origin: 'https://roc-vts.com', 'content-type': 'application/json' },
    },
    noAuth
  );
  assert.equal(noAuth.statusCode, 401);
  assert.equal(noAuth.payload.error, 'auth_required');

  const noAppCheck = fakeResponse();
  await handler(
    {
      ...fakeRequest(),
      headers: {
        origin: 'https://roc-vts.com',
        'content-type': 'application/json',
        authorization: 'Bearer id-token',
      },
    },
    noAppCheck
  );
  assert.equal(noAppCheck.statusCode, 401);
  assert.equal(noAppCheck.payload.error, 'app_check_required');
  assert.equal(state.writes.length, 0);
});

test('create derives the account id and writes the pinned document', async () => {
  const { handler, state } = handlerWith();
  const response = fakeResponse();
  await handler(fakeRequest(), response);
  assert.equal(response.statusCode, 200);
  assert.equal(response.payload.scoringProfileId, PROFILE);
  assert.equal(response.payload.signup.created, true);
  assert.equal(response.payload.signup.gameName, 'Bil.');
  assert.equal(response.payload.signup.revision, 1);
  assert.equal(state.transactions, 1);
  assert.equal(state.writes.length, 1);

  const written = state.writes[0];
  assert.equal(
    written.path,
    `boh_allstar/${SEASON}/submissions/${response.payload.signup.submissionUid}`
  );
  const document = written.data;
  assert.deepEqual(
    Object.keys(document).sort(),
    [...BOH_SIGNUP_REQUIRED_DOCUMENT_KEYS, 'preferredTeammates'].sort()
  );
  assert.equal(document.uid, document.playerId);
  assert.equal(document.entryMethod, 'manual');
  assert.equal(document.status, 'submitted');
  assert.equal(document.revision, 1);
  // A Competition #12 entry names BoH and Epic Showdown slots in order, not
  // the two classic fighting times.
  assert.deepEqual(document.commitment.fightingTimeIds, []);
  assert.deepEqual(document.commitment.bohTimeSlots, ['+14', '+8']);
  assert.deepEqual(document.commitment.epicTimeSlots, ['+19', '+10']);
  assert.equal(document.commitment.notes, 'Sent by DM');
  assert.equal(document.commitment.availability, BOH_SIGNUP_ADMIN_DEFAULTS.commitment.availability);
  assert.equal(
    document.stats.artifactPower,
    undefined,
    'null optionals stay absent, as rules allow'
  );
  assert.deepEqual(document.createdAt, { serverTimestamp: true });
  assert.deepEqual(document.updatedAt, { serverTimestamp: true });
  assert.equal(document.updatedBy, 'admin-uid-1');

  // Parity with the browser builder: same input, same key set. The member form
  // and the admin form must never drift into two document shapes.
  const browserDocument = buildBohSignupDocument({
    uid: document.uid,
    seasonId: SEASON,
    createdAt: 'browser-created',
    updatedAt: 'browser-updated',
    values: {
      gameName: 'Bil.',
      stats: {
        totalCastlePower: 611_834_544,
        troopPower: 563_479_134,
        buildingPower: 4_216_494,
        technologyPower: 18_361_967,
        heroCombatPower: 19_086_572,
        dragonPower: 4_235_755,
        unitSpecialtyPower: 2_454_600,
        t9TroopTypes: ['Spearman', 'Archer'],
        readySpeedHeroes: [],
        level50HeroCount: 9,
        rocLevel: 61,
      },
      commitment: {
        availability: 'all',
        preferredRole: 'offensive',
        fightingTimeIds: [],
        bohTimeSlots: ['+14', '+8'],
        epicTimeSlots: ['+19', '+10'],
        publicComparisonConsent: false,
        vts1097Member: true,
        notes: 'Sent by DM',
      },
    },
  });
  assert.deepEqual(Object.keys(browserDocument).sort(), Object.keys(document).sort());
  for (const key of [
    'gameName',
    'stats',
    'rolePreferences',
    'commitment',
    'ocr',
    'submittedAtMs',
  ]) {
    assert.deepEqual(document[key], browserDocument[key], `${key} must match the member form`);
  }
});

test('create refuses a duplicate name and a season leadership has not published', async () => {
  const accountId = createBohManualPlayerId('Bil.');
  const existingPath = `boh_allstar/${SEASON}/submissions/${accountId}`;
  const { handler } = handlerWith({ docs: { [existingPath]: { uid: accountId, revision: 3 } } });
  const duplicate = fakeResponse();
  await handler(fakeRequest(), duplicate);
  assert.equal(duplicate.statusCode, 409);
  assert.equal(duplicate.payload.error, 'already_exists');

  const { handler: otherSeason } = handlerWith({
    config: { activeSeason: '2026', scoringProfileId: PROFILE },
  });
  const seasonMismatch = fakeResponse();
  await otherSeason(fakeRequest(), seasonMismatch);
  assert.equal(seasonMismatch.statusCode, 409);
  assert.equal(seasonMismatch.payload.error, 'season_not_active');

  const { handler: otherVersion } = handlerWith({
    config: { activeSeason: SEASON, scoringProfileId: 'all-star-boh-2025-v1' },
  });
  const versionMismatch = fakeResponse();
  await otherVersion(fakeRequest(), versionMismatch);
  assert.equal(versionMismatch.statusCode, 409);
  assert.equal(versionMismatch.payload.error, 'version_mismatch');
});

test('update bumps the revision and keeps the stored createdAt', async () => {
  const accountId = createBohManualPlayerId('Bil.');
  const createdAt = { seconds: 1_600_000_000 };
  const path = `boh_allstar/${SEASON}/submissions/${accountId}`;
  const { handler, state } = handlerWith({
    docs: {
      [path]: {
        uid: accountId,
        revision: 4,
        createdAt,
        entryMethod: 'manual',
        updatedBy: 'admin-uid-1',
      },
    },
  });
  const body = {
    ...buildBohSignupAdminRequest({
      values: { ...FORM_VALUES, commitment: { ...FORM_VALUES.commitment, notes: 'Corrected' } },
      seasonId: SEASON,
      scoringProfileId: PROFILE,
      submissionUid: accountId,
    }),
    action: 'update',
  };
  const response = fakeResponse();
  await handler(fakeRequest({ body }), response);
  assert.equal(response.statusCode, 200);
  assert.equal(response.payload.signup.created, false);
  assert.equal(response.payload.signup.revision, 5);
  const written = state.writes[0].data;
  assert.equal(written.revision, 5);
  assert.deepEqual(written.createdAt, createdAt);
  assert.deepEqual(written.updatedAt, { serverTimestamp: true });
  assert.equal(written.commitment.notes, 'Corrected');

  const missingPath = `boh_allstar/${SEASON}/submissions/${createBohManualPlayerId('Nobody')}`;
  const missing = { ...body, submissionUid: missingPath.split('/').pop() };
  const missingResponse = fakeResponse();
  await handler(fakeRequest({ body: missing }), missingResponse);
  assert.equal(missingResponse.statusCode, 404);
  assert.equal(missingResponse.payload.error, 'not_found');
});

test('update refuses a member-filed signup instead of wiping its fields', async () => {
  const accountId = createBohManualPlayerId('MalakAbo');
  const path = `boh_allstar/${SEASON}/submissions/${accountId}`;
  const { handler, state } = handlerWith({
    docs: {
      [path]: {
        uid: accountId,
        revision: 2,
        entryMethod: 'ocr',
        updatedBy: accountId,
        stats: { heroes: 9 },
      },
    },
  });
  const body = {
    ...buildBohSignupAdminRequest({
      values: FORM_VALUES,
      seasonId: SEASON,
      scoringProfileId: PROFILE,
      submissionUid: accountId,
    }),
    action: 'update',
  };
  const response = fakeResponse();
  await handler(fakeRequest({ body }), response);
  assert.equal(response.statusCode, 409);
  assert.equal(response.payload.error, 'member_owned');
  assert.equal(state.writes.length, 0, 'nothing is written over the member’s signup');
});

test('manual ids are stable and match the model’s player ids', () => {
  for (const name of ['Bil.', 'old man war', '꧁༺ Kika ༻꧂', 'MalakAbo']) {
    const manual = createBohManualPlayerId(name);
    assert.match(manual, /^boh-player-[a-z0-9]{14}$/);
    assert.equal(manual, createBohManualPlayerId(name), 'stable for one name');
    assert.equal(manual, createBohManualPlayerId(`  ${name}  `), 'whitespace-insensitive');
    // The model hashes the same key, so a member who later registers with the
    // same name lands on the same id rather than producing a second row.
    assert.equal(manual, createBohPlayerId(name));
  }
  assert.notEqual(createBohManualPlayerId('Bil.'), createBohManualPlayerId('Bil'));
});

test('the admin panel request carries every key the Function pins', () => {
  const create = buildBohSignupAdminRequest({
    values: FORM_VALUES,
    seasonId: SEASON,
    scoringProfileId: PROFILE,
  });
  assert.deepEqual(Object.keys(create).sort(), [...BOH_SIGNUP_ADMIN_CREATE_KEYS].sort());
  assert.deepEqual(Object.keys(create.stats).sort(), [...BOH_SIGNUP_ADMIN_STAT_KEYS].sort());
  assert.deepEqual(
    Object.keys(create.commitment).sort(),
    [...BOH_SIGNUP_ADMIN_COMMITMENT_KEYS].sort()
  );
  assert.equal(create.action, 'create');
  assert.equal(create.stats.artifactPower, null);
  assert.equal(create.stats.troopPower, 563_479_134);
  assert.equal(create.stats.level50HeroCount, 9);
  assert.deepEqual(create.stats.t9TroopTypes, ['Spearman', 'Archer']);
  assert.deepEqual(create.stats.readySpeedHeroes, []);
  assert.equal(create.commitment.fightingTimeIds.length, 0);
  assert.deepEqual(create.commitment.bohTimeSlots, ['+14', '+8']);
  assert.equal(create.commitment.availability, BOH_SIGNUP_ADMIN_DEFAULTS.commitment.availability);
  assert.equal(create.commitment.vts1097Member, true);

  const update = buildBohSignupAdminRequest({
    values: FORM_VALUES,
    seasonId: SEASON,
    scoringProfileId: PROFILE,
    submissionUid: 'boh-player-abc1234567890',
  });
  assert.deepEqual(Object.keys(update).sort(), [...BOH_SIGNUP_ADMIN_UPDATE_KEYS].sort());
  assert.equal(update.action, 'update');
  assert.equal(update.submissionUid, 'boh-player-abc1234567890');

  // Empty inputs become explicit defaults instead of missing keys.
  const sparse = buildBohSignupAdminRequest({ seasonId: SEASON, scoringProfileId: PROFILE });
  assert.equal(sparse.gameName, '');
  assert.equal(sparse.stats.troopPower, 0);
  assert.equal(sparse.commitment.notes, '');
  assert.equal(sparse.commitment.vts1097Member, false);
});

test('the season picker writes exactly the keys the rules validator allows', async () => {
  const writes = [];
  let stored = null;
  const context = {
    db: { kind: 'test' },
    firestore: {
      doc: (_db, path) => ({ path }),
      getDoc: async () => ({ exists: () => stored !== null, data: () => ({ ...stored }) }),
      setDoc: async (ref, payload) => writes.push({ path: ref.path, payload }),
    },
  };
  const saved = await saveBohSignupSeasonConfig(
    { activeSeason: SEASON, scoringProfileId: PROFILE, open: true, grantDurationMinutes: 720 },
    context
  );
  assert.equal(writes.length, 1);
  assert.equal(writes[0].path, 'boh_allstar_config/current');
  assert.deepEqual(Object.keys(writes[0].payload).sort(), [
    'activeSeason',
    'grantDurationMinutes',
    'open',
    'scoringProfileId',
  ]);
  assert.deepEqual(writes[0].payload, saved);

  // The optional fifth key, `acceptNewSignups`, belongs to the schedule
  // Function: a season save carries the stored value forward unchanged and
  // never invents one.
  stored = { activeSeason: SEASON, open: false, acceptNewSignups: false };
  const preserved = await saveBohSignupSeasonConfig(
    {
      activeSeason: SEASON,
      scoringProfileId: PROFILE,
      open: true,
      grantDurationMinutes: 720,
      acceptNewSignups: true,
    },
    context
  );
  assert.equal(writes.length, 2);
  assert.deepEqual(Object.keys(writes[1].payload).sort(), [
    'acceptNewSignups',
    'activeSeason',
    'grantDurationMinutes',
    'open',
    'scoringProfileId',
  ]);
  assert.equal(preserved.acceptNewSignups, false, 'the stored flag wins over a stale copy');

  // A console-set pause of the phase sync survives a save of the season form.
  stored = { activeSeason: SEASON, phaseSyncPausedUntil: '2026-10-01T12:00:00.000Z' };
  const paused = await saveBohSignupSeasonConfig(
    { activeSeason: SEASON, scoringProfileId: PROFILE, open: false, grantDurationMinutes: 720 },
    context
  );
  assert.equal(paused.phaseSyncPausedUntil, '2026-10-01T12:00:00.000Z');

  // The growth-board switch has its own control; a season save keeps it.
  stored = { activeSeason: SEASON, growthBoardVisible: false };
  const boardKept = await saveBohSignupSeasonConfig(
    { activeSeason: SEASON, scoringProfileId: PROFILE, open: false, grantDurationMinutes: 720 },
    context
  );
  assert.equal(boardKept.growthBoardVisible, false);
  const rules = readFileSync('firestore.rules', 'utf8');
  const validator = rules.match(/function validAllStarBohConfig\(\) \{[\s\S]*?\n {4}\}/)[0];
  const allowed = validator
    .match(/hasOnly\(\[([\s\S]*?)\]\)/)[1]
    .match(/'([A-Za-z0-9]+)'/g)
    .map((key) => key.slice(1, -1))
    .sort();
  // Every written key must be allowed by the rules; optional fields like
  // phaseSyncPausedUntil need not be present in every write.
  for (const key of [...Object.keys(writes[1].payload), ...Object.keys(boardKept)]) {
    assert.ok(allowed.includes(key), `written key ${key} is not allowed by rules`);
  }
  stored = null;
  writes.length = 1;

  // Without a readable context the caller's copy is carried instead.
  const offline = await saveBohSignupSeasonConfig(
    {
      activeSeason: SEASON,
      scoringProfileId: PROFILE,
      open: true,
      grantDurationMinutes: 720,
      acceptNewSignups: true,
    },
    { db: context.db, firestore: { doc: context.firestore.doc, setDoc: async () => {} } }
  );
  assert.equal(offline.acceptNewSignups, true);
  await assert.rejects(
    saveBohSignupSeasonConfig(
      {
        activeSeason: 'not a season',
        scoringProfileId: PROFILE,
        open: true,
        grantDurationMinutes: 720,
      },
      context
    ),
    (error) => error.code === 'invalid_season_setting' && error.field === 'activeSeason'
  );
  await assert.rejects(
    saveBohSignupSeasonConfig(
      { activeSeason: SEASON, scoringProfileId: 'nope', open: true, grantDurationMinutes: 720 },
      context
    ),
    (error) => error.field === 'scoringProfileId'
  );
  await assert.rejects(
    saveBohSignupSeasonConfig(
      { activeSeason: SEASON, scoringProfileId: PROFILE, open: true, grantDurationMinutes: 2 },
      context
    ),
    (error) => error.field === 'grantDurationMinutes'
  );
  assert.equal(writes.length, 1, 'a rejected setting never reaches Firestore');
});

test('deleting a sign-up removes its document and its final upload in one batch', async () => {
  const deleted = [];
  let commits = 0;
  const batch = {
    delete: (ref) => deleted.push(ref.path),
    commit: async () => {
      commits += 1;
    },
  };
  const context = {
    db: { kind: 'test' },
    firestore: {
      doc: (_db, path) => ({ path }),
      writeBatch: () => batch,
    },
  };
  await deleteBohSignup({ seasonId: SEASON, submissionUid: 'uid-1' }, context);
  assert.deepEqual(deleted, [
    `boh_allstar/${SEASON}/submissions/uid-1`,
    `boh_allstar/${SEASON}/raceScores/uid-1`,
  ]);
  assert.equal(commits, 1, 'both deletes commit together: never one without the other');
  await assert.rejects(
    deleteBohSignup({ seasonId: 'not a season', submissionUid: 'uid-1' }, context),
    (error) => error.code === 'invalid_signup_delete'
  );
  await assert.rejects(
    deleteBohSignup({ seasonId: SEASON, submissionUid: '' }, context),
    (error) => error.code === 'invalid_signup_delete'
  );
  assert.equal(deleted.length, 2, 'a rejected request never reaches Firestore');
  assert.equal(commits, 1);
  // Both deletes are prize-relevant: the rules reserve them to a superadmin,
  // like publishing the board or setting the active season.
  const rules = readFileSync('firestore.rules', 'utf8');
  const submissions = rules.match(/match \/submissions\/\{uid\} \{[\s\S]*?\n {6}\}/)[0];
  assert.match(
    submissions,
    /allow delete: if operationalWritesAllowed\('competition'\) && \(isSuperAdmin\(\)\);/
  );
  assert.doesNotMatch(submissions, /allow delete: if isAdmin\(\);/);
  const raceScores = rules.match(/match \/raceScores\/\{submissionUid\} \{[\s\S]*?\n {6}\}/)[0];
  assert.match(raceScores, /allow read: if isAdmin\(\);/);
  assert.match(
    raceScores,
    /allow create, update: if operationalWritesAllowed\('competition'\) && \(isAdmin\(\)\);/
  );
  assert.match(
    raceScores,
    /allow delete: if operationalWritesAllowed\('competition'\) && \(isSuperAdmin\(\)\);/
  );
  assert.doesNotMatch(raceScores, /allow read, write:/);
});

test('the admin tab is wired into the dashboard and the nav', () => {
  const dashboard = readFileSync('js/ocr-dashboard.js', 'utf8');
  assert.match(dashboard, /if \(name === 'bohSignups'\) renderBohSignupsPanel\(\);/);
  assert.match(dashboard, /import \{\s*BOH_SIGNUP_ADMIN_ENDPOINT,/);
  assert.match(dashboard, /await window\.getVtsAdminFirestoreContext\(\)/);
  assert.match(dashboard, /await submitBohSignupAdminRequest\(payload\)/);
  assert.match(dashboard, /boh_allstar\/\$\{season\}\/submissions/);
  // The submissions collection stays owner-written: this tab never talks to it
  // directly, and the guard test that pins that rule is untouched.
  assert.doesNotMatch(dashboard, /setDoc\(doc\(db, `boh_allstar/);
  const rules = readFileSync('firestore.rules', 'utf8');
  const submissions = rules.match(/match \/submissions\/\{uid\} \{[\s\S]*?\n {6}\}/)[0];
  assert.doesNotMatch(submissions, /allow (?:create|update): if isAdmin/);

  const admin = readFileSync('tabs/admin.html', 'utf8');
  assert.match(admin, /data-subtab="bohSignups"/);
  assert.match(admin, /id="dashSubtabBohSignups"/);
  assert.match(admin, /id="dashBohSignupsSeasonForm"[\s\S]*data-requires-superadmin/);
  assert.match(admin, /id="dashBohSignupForm"/);
  // Competition #12: the two classic fighting-time selects are replaced by
  // ordered BoH / Epic Showdown slot pickers and the growth-board consent.
  const form = admin.match(/<form id="dashBohSignupForm"[\s\S]*?<\/form>/)[0];
  assert.doesNotMatch(form, /<select[^>]*data-boh-field="commitment\.fightingTimeIds"/);
  assert.match(
    form,
    /<input type="hidden" data-boh-field="commitment\.fightingTimeIds" data-boh-list="true"/
  );
  for (const [path, slots] of [
    ['commitment.bohTimeSlots', ['+8', '+12', '+14', '+20']],
    ['commitment.epicTimeSlots', ['+10', '+13', '+16', '+19']],
  ]) {
    const picker = form.match(
      new RegExp(`<fieldset[^>]*data-boh-slot-picker="${path}"[\\s\\S]*?</fieldset>`)
    )[0];
    assert.match(
      picker,
      new RegExp(`<input type="hidden" data-boh-field="${path}" data-boh-list="true"`)
    );
    assert.deepEqual(
      [...picker.matchAll(/data-boh-slot="([^"]+)"/g)].map((match) => match[1]),
      slots
    );
  }
  assert.match(
    form,
    /<input type="checkbox" data-boh-field="commitment\.publicComparisonConsent" \/>/
  );
  assert.match(admin, /id="dashBohSignupsList"/);
  assert.match(admin, /data-i18n="adminBohSignupsTab"/);
  // The picker is superadmin-only and the tab itself is reachable by any admin,
  // which is who files entries by hand.
  const superadminTabs = dashboard.match(
    /const SUPERADMIN_DASH_SUBTABS = new Set\(\[[\s\S]*?\]\)/
  )[0];
  assert.doesNotMatch(superadminTabs, /bohSignups/);
});

test('the slot pickers keep the tap order and the request needs BoH times', () => {
  let list = [];
  list = toggleOrderedSlot(list, '+20', COMPETITION_BOH_SLOTS);
  list = toggleOrderedSlot(list.join(','), '+8', COMPETITION_BOH_SLOTS);
  assert.deepEqual(list, ['+20', '+8']);
  assert.deepEqual(toggleOrderedSlot(list, '+20', COMPETITION_BOH_SLOTS), ['+8']);
  assert.deepEqual(toggleOrderedSlot(list, '+10', COMPETITION_BOH_SLOTS), ['+20', '+8']);

  const request = (commitment) =>
    buildBohSignupAdminRequest({
      values: { ...FORM_VALUES, commitment: { ...FORM_VALUES.commitment, ...commitment } },
      seasonId: SEASON,
      scoringProfileId: PROFILE,
    });
  assert.equal(bohSignupAdminSlotProblem(request({})), '');
  assert.equal(
    bohSignupAdminSlotProblem(request({ bohTimeSlots: [] })),
    'adminBohSignupErrorSlots'
  );
  // Competition #13 asks no Epic Showdown times; its building-hit hours ride
  // along only when the form carries them.
  const hits = request({ epicTimeSlots: [], buildingHitSlots: '+0,+12,+23' });
  assert.equal(bohSignupAdminSlotProblem(hits), '');
  assert.deepEqual(hits.commitment.buildingHitSlots, ['+0', '+12', '+23']);
  assert.equal('buildingHitSlots' in request({}).commitment, false);
  const legacy = request({ fightingTimeIds: ['+12', '+16'] });
  delete legacy.commitment.bohTimeSlots;
  delete legacy.commitment.epicTimeSlots;
  assert.equal(bohSignupAdminSlotProblem(legacy), '', 'a 2026 record keeps its fighting times');
  legacy.commitment.fightingTimeIds = [];
  assert.equal(bohSignupAdminSlotProblem(legacy), 'adminBohSignupErrorSlots');
});

test('the signup list shows each signup’s slots in order and its consent', () => {
  const html = renderBohSignupRows(
    [
      {
        submissionUid: 'uid-1',
        uid: 'uid-1',
        updatedBy: 'admin-1',
        gameName: 'Bil.',
        revision: 1,
        entryMethod: 'manual',
        commitment: {
          bohTimeSlots: ['+20', '+8'],
          epicTimeSlots: ['+10'],
          publicComparisonConsent: true,
        },
      },
      {
        submissionUid: 'uid-2',
        uid: 'uid-2',
        updatedBy: 'uid-2',
        gameName: 'Old',
        revision: 1,
        entryMethod: 'ocr',
        commitment: { fightingTimeIds: ['+12', '+16'] },
      },
      {
        submissionUid: 'uid-3',
        uid: 'uid-3',
        updatedBy: 'uid-3',
        gameName: 'Quiet',
        revision: 1,
        entryMethod: 'ocr',
        commitment: {
          bohTimeSlots: ['+14'],
          epicTimeSlots: ['+19'],
          publicComparisonConsent: false,
        },
      },
    ],
    (key, _vars, fallback) => fallback || key
  );
  // One badge per slot, no joined "›" string.
  assert.match(html, /class="dash-boh-slot-badge">BoH 20:00</);
  assert.match(html, /class="dash-boh-slot-badge">BoH 08:00</);
  assert.match(html, /class="dash-boh-slot-badge">Epic 10:00</);
  assert.match(html, /class="dash-boh-slot-badge">Classic \+12</);
  assert.match(html, /class="dash-boh-slot-badge">Classic \+16</);
  assert.doesNotMatch(html, /›/);
  // The source chip follows who wrote the row, not the entry method: uid-1 is
  // hand-filed (updatedBy is the admin), the other two are member rows.
  assert.equal((html.match(/Added by leadership/g) || []).length, 1);
  assert.equal((html.match(/Member form/g) || []).length, 2);
  assert.match(html, /class="dash-boh-consent is-public">Public board</);
  assert.match(html, /class="dash-boh-consent">Private</);
  assert.match(html, /Times \(game time\)/);
  assert.match(html, />Power</);
});

test('the signup list renders an edit action per row', () => {
  const signups = [
    {
      submissionUid: 'uid-1',
      uid: 'uid-1',
      updatedBy: 'admin-1',
      gameName: 'Bil.',
      revision: 2,
      entryMethod: 'manual',
    },
    {
      submissionUid: 'uid-2',
      uid: 'uid-2',
      updatedBy: 'uid-2',
      gameName: 'MalakAbo',
      revision: 1,
      entryMethod: 'manual',
    },
  ];
  const t = (key, _vars, fallback) => fallback || key;
  const html = renderBohSignupRows(signups, t, { superadmin: true });
  assert.match(html, /data-boh-signup-edit="uid-1"/);
  // A member's manual row is not editable here even though entryMethod says
  // 'manual': the marker is who wrote it.
  assert.doesNotMatch(html, /data-boh-signup-edit="uid-2"/, 'member signups are read-only here');
  // Delete is offered on every row to a superadmin: a bad or duplicate entry
  // must be removable.
  assert.match(html, /data-boh-signup-delete="uid-1"/);
  assert.match(html, /data-boh-signup-delete="uid-2"/);
  // A plain admin sees no Delete button; the rules would refuse the write.
  assert.doesNotMatch(renderBohSignupRows(signups, t), /data-boh-signup-delete/);
  assert.match(html, /Bil\./);
  assert.match(html, /MalakAbo/);
  assert.match(html, /Rev\. 2/);
  assert.equal(
    renderBohSignupRows([], (key) => key).includes('dash-empty'),
    true,
    'an empty season says so instead of rendering an empty table'
  );
  // Every server error code maps to a catalogue key, and every mapped key is
  // distinct enough to explain what happened.
  for (const [code, key] of Object.entries(BOH_SIGNUP_ADMIN_ERROR_KEYS)) {
    assert.match(key, /^adminBohSignupError[A-Z]/);
    assert.ok(code, 'codes are non-empty');
  }
  assert.equal(
    BOH_SIGNUP_ADMIN_ERROR_KEYS.admin_required,
    BOH_SIGNUP_ADMIN_ERROR_KEYS.invalid_auth
  );
});

test('the Function accepts both the 2026 shape and Competition #12 slots, and nothing else', async () => {
  const { handler } = handlerWith();
  const post = async (body) => {
    const response = fakeResponse();
    await handler(fakeRequest({ body }), response);
    return response;
  };
  const base = createBody();
  const legacyCommitment = { ...base.commitment, fightingTimeIds: ['+12', '+16'] };
  delete legacyCommitment.bohTimeSlots;
  delete legacyCommitment.epicTimeSlots;
  delete legacyCommitment.publicComparisonConsent;
  const legacy = await post({ ...base, gameName: 'Legacy', commitment: legacyCommitment });
  assert.equal(legacy.statusCode, 200, JSON.stringify(legacy.payload));

  for (const commitment of [
    { ...base.commitment, bohTimeSlots: ['+10'] },
    { ...base.commitment, bohTimeSlots: [] },
    { ...base.commitment, epicTimeSlots: ['+8'] },
    { ...base.commitment, epicTimeSlots: ['+10', '+13', '+16', '+19', '+22'] },
  ]) {
    const response = await post({ ...base, gameName: 'Bad Slots', commitment });
    assert.equal(response.payload?.error, 'invalid_request', JSON.stringify(commitment));
  }
});

test('the signup list flags rows whose dead-troop values were never entered', () => {
  const html = renderBohSignupRows(
    [
      { submissionUid: 'u1', uid: 'u1', gameName: 'NoDead', revision: 1 },
      {
        submissionUid: 'u2',
        uid: 'u2',
        gameName: 'HasDead',
        revision: 1,
        stats: { deadTroopCounts: { FootmenLofty: 100 } },
      },
    ],
    (key, _vars, fallback) => fallback || key
  );
  // The untouched editor saves an all-zero map and a hand-filed row saves
  // none: both understate the player, so both are flagged.
  const rowOf = (markup, name) =>
    markup.split('<tr>').find((row) => row.includes(`>${name}</span>`)) || '';
  assert.match(rowOf(html, 'NoDead'), /class="dash-boh-dead-missing">No dead values</);
  assert.doesNotMatch(rowOf(html, 'HasDead'), /dash-boh-dead-missing/);
  // A template that never asks for dead troops (Competition #13) shows no flag.
  const quiet = renderBohSignupRows(
    [{ submissionUid: 'u1', uid: 'u1', gameName: 'NoDead', revision: 1 }],
    (key, _vars, fallback) => fallback || key,
    { deadTroops: false }
  );
  assert.doesNotMatch(quiet, /dash-boh-dead-missing/);
  assert.equal(bohSignupAsksDeadTroops(CURRENT_COMPETITION.seasonId), false);
  assert.equal(bohSignupAsksDeadTroops('competition-12'), true);
});

test('the signup list shows powers, sorts by total power and draws the building-hit hours', () => {
  const t = (key, _vars, fallback) => fallback || key;
  const html = renderBohSignupRows(
    [
      {
        submissionUid: 'weak',
        uid: 'weak',
        gameName: 'Weak',
        revision: 1,
        stats: { totalCastlePower: 412_345_678, troopPower: 150_000_000, rocLevel: 28 },
        commitment: { bohTimeSlots: ['+8'], buildingHitSlots: ['+0', '+12', '+23'] },
      },
      { submissionUid: 'none', uid: 'none', gameName: 'NoPowers', revision: 1 },
      {
        submissionUid: 'strong',
        uid: 'strong',
        gameName: 'Strong',
        revision: 3,
        stats: { totalCastlePower: 1_234_567_890, heroCombatPower: 220_000_000 },
        commitment: { publicComparisonConsent: true },
      },
    ],
    t
  );
  const order = ['Strong', 'Weak', 'NoPowers'].map((name) => html.indexOf(`>${name}</span>`));
  assert.ok(order.every((index) => index > 0));
  assert.deepEqual(
    [...order].sort((a, b) => a - b),
    order,
    'strongest first, no powers last'
  );
  assert.match(html, /class="dash-boh-power-total"[^>]*>1\.23B</);
  assert.match(html, /class="dash-boh-power-total"[^>]*>412\.3M</);
  assert.match(html, /<span>Troops<\/span><b>150M<\/b>/);
  assert.match(html, /<span>Heroes<\/span><b>220M<\/b>/);
  assert.match(html, /No powers yet/);
  assert.match(html, /Lv 28 · Member form · Rev\. 1/);
  // 24 hour cells per strip, the chosen ones lit, in game time.
  const strip = html.slice(html.indexOf('dash-boh-hours'));
  assert.equal((strip.match(/class="dash-boh-hour/g) || []).length, 24);
  assert.equal((strip.match(/class="dash-boh-hour is-on"/g) || []).length, 3);
  assert.match(html, /aria-label="Building hits · 3 h: 00:00, 12:00, 23:00"/);
  assert.doesNotMatch(html, /Hits 00:00/, 'the hours are a strip, not one chip each');
  assert.match(html, /3 signups · average power 823\.5M · 1 on the public board/);
  assert.equal(compactPower(999), '999');
  assert.equal(compactPower(15_500), '15.5K');
  assert.equal(compactPower(0), '');
});

test('the growth-board switch merges one flag and defaults to shown', async () => {
  const writes = [];
  const context = {
    db: { kind: 'test' },
    firestore: {
      doc: (_db, path) => ({ path }),
      setDoc: async (ref, payload, options) => writes.push({ path: ref.path, payload, options }),
    },
  };
  await saveGrowthBoardVisibility(false, context);
  assert.deepEqual(writes, [
    {
      path: 'boh_allstar_config/current',
      payload: { growthBoardVisible: false },
      options: { merge: true },
    },
  ]);
  assert.equal(isGrowthBoardVisible({}), true);
  assert.equal(isGrowthBoardVisible({ growthBoardVisible: true }), true);
  assert.equal(isGrowthBoardVisible({ growthBoardVisible: false }), false);
});

test('power corrections keep member signups out of the destructive full editor', () => {
  const html = renderBohSignupRows(
    [
      {
        submissionUid: 'member',
        uid: 'member',
        gameName: 'Member',
        updatedBy: 'admin',
        adminEntry: { memberOwned: true },
      },
    ],
    (_key, _vars, fallback) => fallback
  );
  assert.match(html, /data-boh-signup-power="member"/);
  assert.doesNotMatch(html, /data-boh-signup-edit/);
  assert.match(html, /Member form/);
});
