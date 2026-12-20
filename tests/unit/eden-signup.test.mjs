import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildEdenSignupDocument,
  edenSignupToFormValues,
  formatSlotWindows,
  slotsToWindows,
  validateEdenSignupInput,
  windowToSlots,
  windowsToSlots,
} from '../../js/eden-signup-model.js';
import {
  buildEdenAvailability,
  buildEdenSignupRoster,
  edenAvailabilityCsv,
} from '../../js/eden-signup-admin.js';

const base = {
  gameName: '  Kika2.0 ',
  gameId: 'u8exca5k',
  state: '1097',
  alliance: 'Veteran Losers',
  windows: [{ from: 2, to: 18 }],
};

test('a window runs from its first hour up to the hour it ends', () => {
  assert.deepEqual(windowToSlots(2, 6), ['+2', '+3', '+4', '+5']);
  assert.equal(windowToSlots(2, 18).length, 16);
  // Past midnight game time.
  assert.deepEqual(windowToSlots(22, 2), ['+22', '+23', '+0', '+1']);
  // Same start and end is the whole day.
  assert.equal(windowToSlots(5, 5).length, 24);
  assert.deepEqual(windowToSlots('x', 3), []);
});

test('windows merge into clock-ordered unique slots', () => {
  assert.deepEqual(
    windowsToSlots([
      { from: 4, to: 8 },
      { from: 6, to: 10 },
    ]),
    ['+4', '+5', '+6', '+7', '+8', '+9']
  );
  assert.equal(windowsToSlots([], true).length, 24);
});

test('slots read back as windows, including one over midnight', () => {
  assert.deepEqual(slotsToWindows(windowToSlots(2, 18)), [{ from: 2, to: 18 }]);
  assert.deepEqual(slotsToWindows(windowToSlots(20, 4)), [{ from: 20, to: 4 }]);
  assert.deepEqual(slotsToWindows([...windowToSlots(4, 8), ...windowToSlots(16, 20)]), [
    { from: 4, to: 8 },
    { from: 16, to: 20 },
  ]);
  assert.equal(formatSlotWindows(windowToSlots(2, 18)), '02:00–18:00');
  assert.equal(formatSlotWindows(windowsToSlots([], true)), 'All day');
});

test('validation cleans the values and lists every problem', () => {
  const { values, problems } = validateEdenSignupInput({ ...base, totalPower: '452,446,417' });
  assert.deepEqual(problems, []);
  assert.equal(values.gameName, 'Kika2.0');
  assert.equal(values.gameId, 'U8EXCA5K');
  assert.equal(values.state, 1097);
  assert.equal(values.totalPower, 452446417);
  assert.equal(values.activeSlots.length, 16);

  const empty = validateEdenSignupInput({ windows: [] });
  assert.deepEqual(empty.problems.sort(), [
    'activeSlots',
    'alliance',
    'gameId',
    'gameName',
    'state',
  ]);
  assert.deepEqual(validateEdenSignupInput({ ...base, totalPower: '12abc' }).problems, [
    'totalPower',
  ]);
  assert.deepEqual(validateEdenSignupInput({ ...base, gameId: 'U2-VP' }).problems, ['gameId']);
  assert.deepEqual(validateEdenSignupInput({ ...base, state: '0' }).problems, ['state']);
});

test('the document carries only the fields the rules allow', () => {
  const { values } = validateEdenSignupInput(base);
  const document = buildEdenSignupDocument({
    round: 'competition-13',
    uid: 'abc',
    values,
    timestamps: { createdAt: 'C', updatedAt: 'U' },
  });
  assert.deepEqual(Object.keys(document).sort(), [
    'activeSlots',
    'alliance',
    'createdAt',
    'gameId',
    'gameName',
    'inCompetition',
    'round',
    'schemaVersion',
    'source',
    'state',
    'uid',
    'updatedAt',
  ]);
  const back = edenSignupToFormValues(document);
  assert.deepEqual(back.windows, [{ from: 2, to: 18 }]);
  assert.equal(back.state, '1097');
});

test('the admin roster links competition signups and marks a second copy', () => {
  const signups = [
    {
      gameName: 'Kika2.0',
      stats: { totalCastlePower: 452446417 },
      commitment: { buildingHitSlots: windowToSlots(2, 19) },
    },
    { gameName: 'Roha', commitment: { buildingHitSlots: windowToSlots(8, 12) } },
    { gameName: 'NoHours', commitment: {} },
  ];
  const entries = [
    {
      uid: 'a',
      gameName: 'Kika2.0',
      gameId: 'U8EXCA5K',
      state: 1097,
      alliance: 'VTS',
      activeSlots: windowToSlots(2, 18),
      updatedAt: 2,
    },
    {
      uid: 'b',
      gameName: 'Outsider',
      gameId: 'ZZZZ1111',
      state: 2001,
      alliance: 'NEW',
      activeSlots: windowToSlots(20, 2),
      updatedAt: 5,
    },
    {
      uid: 'c',
      gameName: 'outsider',
      gameId: 'ZZZZ1111',
      state: 2001,
      alliance: 'NEW',
      activeSlots: windowToSlots(20, 1),
      updatedAt: 1,
    },
  ];
  const roster = buildEdenSignupRoster({ entries, signups });
  const kika = roster.find((row) => row.entry.uid === 'a');
  assert.equal(kika.competition, signups[0]);
  const older = roster.find((row) => row.entry.uid === 'c');
  assert.equal(older.duplicateOf.uid, 'b');
  assert.equal(roster.at(-1).entry.uid, 'c');

  const available = buildEdenAvailability({ entries, signups });
  assert.deepEqual(
    available.map((row) => [row.gameName, row.source, row.hours.length]),
    [
      ['Kika2.0', 'Eden form + Competition', 16],
      ['Outsider', 'Eden form', 6],
      ['Roha', 'Competition', 4],
    ]
  );
  assert.equal(available[0].totalPower, 452446417);

  const csv = edenAvailabilityCsv([{ ...available[1], note: '=HYPERLINK("x")' }]);
  assert.match(csv, /^Game name,Player ID/u);
  assert.match(csv, /"'=HYPERLINK\(""x""\)"/u);
});
