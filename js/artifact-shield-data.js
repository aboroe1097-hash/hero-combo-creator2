// js/artifact-shield-data.js
// Shield of Trial, the second artifact of the season, as recorded so far in the
// community "Shield of Trial" tab (recorded by Raven G), read 2026-12-14
// (spreadsheet 1tYpMxqc78tuS0FtyB_LVVbrm8q0RWxoXWvFzHyp40Ow, gid 1872893010).
//
// The tab is still being filled in. Only what it shows is kept here:
// - names, effects and permanent attributes exactly as written, including the
//   sheet's own wording ("too remove", "Sword basic Sacred Resistance");
// - level costs by the level column they sit in, so a blank level stays blank;
// - rows with no name keep only their code and resource.
// Nothing is filled in. The planner shows this record as a list, not a tree,
// until the max levels, the missing costs and the layout are known.

export const SHIELD_OF_TRIAL_SOURCE = Object.freeze({
  tab: 'Shield of Trial',
  spreadsheetId: '1tYpMxqc78tuS0FtyB_LVVbrm8q0RWxoXWvFzHyp40Ow',
  gid: 1872893010,
  credit: 'Raven G',
  observed: '2026-12-14',
});

// The sheet labels its emblem column "SJE: Sword of judgement Emblem" and gives
// the daily KOP amounts beside it.
export const SHIELD_OF_TRIAL_RESOURCES = Object.freeze({
  SJE: Object.freeze({ id: 'SJE', name: 'Sword of Judgment Emblem', dailyKop: 4 }),
  AS: Object.freeze({ id: 'AS', name: 'Artifact Soulstone', dailyKop: 80 }),
});

const STANDARD_AS_COSTS = Object.freeze({
  1: 20,
  2: 40,
  3: 60,
  4: 80,
  5: 100,
  6: 120,
  7: 140,
  8: 160,
  9: 180,
  10: 200,
});

function row(code, resource, name = null, buff = null, permanent = null, costs = {}, note = null) {
  return Object.freeze({
    code,
    resource,
    name,
    buff,
    permanentAttribute: permanent && permanent !== 'N/A' ? permanent : null,
    // level number -> cost, only for the level columns the sheet fills in
    costsByLevel: Object.freeze({ ...costs }),
    note,
  });
}

export const SHIELD_OF_TRIAL_RECORD = Object.freeze([
  Object.freeze({
    group: 1,
    rows: Object.freeze([
      row(
        '1',
        'SJE',
        'Trial - Solid Empowerment',
        'In Odd Rounds, 50% Chance too remove negative effects imposed by dead enemy heroes on friendly heroes (including Indispellable buffs)',
        'Basic Sacred Might +80',
        { 1: 6, 2: 10, 4: 21, 6: 36 }
      ),
      row('1.1', 'AS', 'Lineage Boost', '+8% HP', 'N/A', STANDARD_AS_COSTS),
      row('1.2', 'AS', 'Burst Boost', '+6% Damage', 'N/A', STANDARD_AS_COSTS),
      row(
        '1.3',
        'AS',
        'Dispelling Amplification',
        'Sword basic Sacred Resistance +50',
        '+10% Resistance Front Row Squad'
      ),
      row('1.4', 'AS', 'Tenacity Boost', '+8% HP', 'N/A', STANDARD_AS_COSTS),
      row('1.5', 'AS', 'Combo Boost', '+6% Damage', 'N/A', STANDARD_AS_COSTS),
      row(
        '1.6',
        'AS',
        'Impact Amplification',
        'Sword basic Sacred Might +50',
        '+10% Might Mid Row Squad'
      ),
    ]),
  }),
  Object.freeze({
    group: 2,
    rows: Object.freeze([
      row(
        '2',
        'SJE',
        'Trial - Smart Empowerment',
        'Increase Sacred Might of Sword by 25 Points, with 22% chance to make an additional strike in each attack.',
        'Artifact Crit Rate 5%',
        {},
        'The sheet shows 75 under Level 10 and a second line with 84 under Level 1, and counts both in its emblem total. Which levels they belong to is not clear yet.'
      ),
      row('2.1', 'AS', 'Suppression Boost', '+15% Might', 'N/A'),
      row('2.2', 'AS', null, null, null, {
        2: 60,
        3: 90,
        4: 120,
        5: 150,
        6: 180,
        7: 210,
        8: 240,
        9: 270,
      }),
      row('2.3', 'AS', 'Selection Boost', '+15% Might', 'N/A'),
      row('2.4', 'AS'),
    ]),
  }),
  Object.freeze({
    group: 3,
    rows: Object.freeze([
      row('3', 'SJE'),
      row('3.1', 'AS'),
      row('3.2', 'AS'),
      row('3.3', 'AS'),
      row('3.4', 'AS'),
    ]),
  }),
  Object.freeze({
    group: 4,
    rows: Object.freeze([
      row('4', 'SJE'),
      row('4.1', 'AS'),
      row('4.2', 'AS'),
      row('4.3', 'AS'),
      row('4.4', 'AS'),
      row('4.5', 'AS'),
      row('4.6', 'AS'),
    ]),
  }),
  Object.freeze({
    group: 5,
    rows: Object.freeze([
      row('5', 'SJE'),
      row('5.1', 'AS'),
      row('5.2', 'AS'),
      row('5.3', 'AS'),
      row('5.4', 'AS'),
      row('5.5', 'AS'),
    ]),
  }),
  Object.freeze({
    group: 6,
    rows: Object.freeze([row('6.1', 'AS'), row('6.2', 'AS')]),
  }),
]);

// The emblem total the sheet shows for node 2 (75 + 84), kept apart because
// those two costs are not placed on a level.
export const SHIELD_OF_TRIAL_UNPLACED_SJE = Object.freeze([75, 84]);

export function getShieldOfTrialRows() {
  return SHIELD_OF_TRIAL_RECORD.flatMap((group) => group.rows);
}

/** What the sheet records so far: named rows, rows with costs, and cost sums. */
export function summarizeShieldOfTrialRecord() {
  const rows = getShieldOfTrialRows();
  const sum = (resource) =>
    rows
      .filter((entry) => entry.resource === resource)
      .reduce(
        (total, entry) =>
          total + Object.values(entry.costsByLevel).reduce((acc, cost) => acc + cost, 0),
        0
      );
  return {
    rows: rows.length,
    named: rows.filter((entry) => entry.name).length,
    withCosts: rows.filter((entry) => Object.keys(entry.costsByLevel).length > 0).length,
    recordedSJE: sum('SJE') + SHIELD_OF_TRIAL_UNPLACED_SJE.reduce((a, b) => a + b, 0),
    recordedAS: sum('AS'),
  };
}
