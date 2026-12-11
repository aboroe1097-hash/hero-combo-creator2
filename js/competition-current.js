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
  // Which sign-up template the member form shows (see SIGNUP_FORMATS).
  // Competition #13 runs before Eden: it asks for the best times to join
  // building hits, has no Epic Showdown times and no dead troops, since no
  // fighting has happened yet.
  signupFormat: 'eden-competition',
});

// Sign-up templates for the VtsScore member form. Each lists the optional
// parts of the form it shows; the power numbers and the BoH active times are
// always asked.
// - epic: the Epic Showdown active times.
// - buildingHits: the hours (+0 … +23 game time) a member can join building
//   hits, as a multi-select.
// - deadTroops: the dead-troops helper that adds lost troops back to power.
export const SIGNUP_FORMATS = Object.freeze({
  competition: Object.freeze({ epic: true, buildingHits: false, deadTroops: true }),
  'eden-competition': Object.freeze({ epic: false, buildingHits: true, deadTroops: false }),
});

/** The template for `formatId`, falling back to the plain competition form. */
export function signupFormat(formatId = CURRENT_COMPETITION.signupFormat) {
  return SIGNUP_FORMATS[formatId] || SIGNUP_FORMATS.competition;
}

/**
 * Applies a template to the sign-up form: removes the parts it does not show,
 * so their fields are never read or sent. Returns the template.
 */
export function applySignupFormat(root, formatId = CURRENT_COMPETITION.signupFormat) {
  const format = signupFormat(formatId);
  if (!root?.querySelectorAll) return format;
  for (const section of root.querySelectorAll('[data-signup-section]')) {
    if (!format[section.dataset.signupSection]) section.remove();
  }
  return format;
}
