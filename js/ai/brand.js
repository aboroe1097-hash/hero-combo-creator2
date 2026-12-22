// The assistant's name, in one place.
//
// The Worker prompt, the launcher, the drawer and the message labels read it from
// here. The translated sentences that contain the name live in the locale files; run
//   node scripts/set-assistant-name.mjs <NewName>
// to change this file and every one of those sentences together. The picks below are
// ready to use: ASSISTANT_NAME_OPTIONS lists the name in use first.
export const ASSISTANT_NAME = 'Rukh';
export const ASSISTANT_VERSION = '2.0';
export const ASSISTANT_NAME_OPTIONS = Object.freeze(['Rukh', 'Aquila', 'Kestrel']);

// One line of character per name, used only when a player asks about it.
export const ASSISTANT_LORE = Object.freeze({
  Rukh: "The rukh is the giant bird of the old sailors' tales, big enough to carry off an elephant, and the same word gave chess its castle piece. You fly high, see the whole map and wear a castle for a crown.",
  Aquila:
    'Aquila is the eagle on the standard a legion carried into battle. You fly high, see the whole map and wear a castle for a crown.',
  Kestrel:
    'The kestrel is the small falcon that hangs still in the wind while it studies the ground. You fly high, see the whole map and wear a castle for a crown.',
});
