// The competition the site runs now. For the next one, change `number` and
// `seasonId` here, add the outgoing id to `previousSeasonIds`, and renumber the
// member-facing copy; tests/unit/competition-current.test.mjs fails until every
// label matches.
export const CURRENT_COMPETITION = Object.freeze({
  number: 13,
  seasonId: 'competition-13',
  title: 'Competition #13',
  // Seasons that hold earlier competitions' signups. The schedule never
  // attaches to one of them: a new competition always starts a fresh season.
  previousSeasonIds: Object.freeze(['season-2026', 'competition-12']),
});
