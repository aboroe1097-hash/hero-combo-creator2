import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { CURRENT_COMPETITION } from '../../js/competition-current.js';
import {
  COMPETITION_DEFAULT_TITLE,
  COMPETITION_SEASON_ID,
  buildDefaultCompetitionSchedule,
  validateCompetitionScheduleForm,
} from '../../js/competition-schedule-admin.js';

const { number } = CURRENT_COMPETITION;
const previous = number - 1;

test('the admin panel follows the current competition', () => {
  assert.equal(COMPETITION_SEASON_ID, CURRENT_COMPETITION.seasonId);
  assert.equal(COMPETITION_DEFAULT_TITLE, `Competition #${number}`);
  assert.ok(!CURRENT_COMPETITION.previousSeasonIds.includes(COMPETITION_SEASON_ID));
  const page = readFileSync('vtsscore.html', 'utf8');
  assert.match(page, new RegExp(`<title>VtsScore · Competition #${number}</title>`));
  assert.match(
    readFileSync('tabs/admin.html', 'utf8'),
    new RegExp(`value="Competition #${number}"`)
  );
});

// Every localized way the site writes a competition number. A stale number in
// any member-facing string means the last renumbering missed it.
test(`no member-facing string still names Competition ${previous}`, () => {
  const files = execFileSync('git', [
    'ls-files',
    'js/*.js',
    'js/**/*.js',
    'workers/**/*.js',
    '*.html',
    'tabs/*.html',
  ])
    .toString()
    .split('\n')
    .filter((file) => file && file !== 'js/ai/changelog-digest.js');
  const stale = new RegExp(
    [
      `#${previous}(?![0-9A-Fa-f])`,
      `№${previous}(?!\\d)`,
      `(?:n\\.º|N\\.º|nº|Nº|n°|N°|\\bno|\\bNO|\\bNo|Nr\\.|NR\\.|\\bn\\.|\\bN\\.|رقم) ?${previous}(?!\\d)`,
      `第 ?${previous} ?届`,
      `(?<!\\d)${previous}회`,
      `المسابقة ${previous}(?!\\d)`,
    ].join('|'),
    'u'
  );
  const comment = /^\s*(?:\/\/|\*|\/\*|<!--)/u;
  const hits = [];
  for (const file of files) {
    readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, index) => {
        if (!comment.test(line) && stale.test(line)) hits.push(`${file}:${index + 1}`);
      });
  }
  assert.deepEqual(hits, []);
});

test('the one-month default from Monday 14 December is a valid schedule', () => {
  const built = buildDefaultCompetitionSchedule('2026-12-14', { plan: 'month' });
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(built.instants).map(([key, v]) => [key, `${v.date} ${v.time}`])
    ),
    {
      opensAt: '2026-12-14 00:00',
      phase1ClosesAt: '2026-12-15 22:00',
      deadlineAt: '2026-12-17 22:00',
      reuploadOpensAt: '2027-01-11 00:00',
      reuploadClosesAt: '2027-01-12 22:00',
      winnersStartAt: '2027-01-13 00:00',
      winnersEndAt: '2027-01-14 22:00',
    }
  );
  const result = validateCompetitionScheduleForm({
    title: COMPETITION_DEFAULT_TITLE,
    seasonId: COMPETITION_SEASON_ID,
    instants: built.instants,
  });
  assert.equal(result.ok, true);
  // The 2-week default is unchanged.
  assert.equal(
    buildDefaultCompetitionSchedule('2026-12-14').instants.reuploadClosesAt.date,
    '2026-12-27'
  );
});
