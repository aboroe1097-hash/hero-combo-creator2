// GENERATED FILE — do not edit by hand.
// Regenerate with `npm run velo:changelog` (scripts/build-changelog-digest.mjs)
// after every CHANGELOG.md release entry so Velo can answer "what changed?".
export const VELO_CHANGELOG_DIGEST_VERSION = "17.0.13";

export const VELO_CHANGELOG_DIGEST = Object.freeze(
  [
  {
    "version": "17.0.13",
    "date": "2026-12-22",
    "highlights": [
      "Velo is now version 2.0, with a new voice, a new chat and a new drawing of the same dragon.",
      "Velo judges lineups and ideas. Give three heroes and it says where they stand on the list, which skills cannot reach, which troop buffs miss, what the lineup lacks and what beats it.",
      "Velo works through what-ifs: swap a hero, move a row, change a troop, or fight a lineup you name. A drawing under the answer shows the lineup before and after, with its position on the list.",
      "One or two enemy heroes are enough to ask for a counter; you no longer need the whole lineup.",
      "New knowledge: 36 dated notes on battle rules, status effects, Eden, medals and seasons from public guides, and skills for 21 heroes the site had none for. Medal budgets, Royal Tech, artifacts, class paths, bounties, throne titles and Eden tiles can be asked about too.",
      "Every answer says what it rests on: recorded fights, site data, a general rule, or community guides with their month."
    ]
  },
  {
    "version": "17.0.12",
    "date": "2026-12-22",
    "highlights": [
      "Eden Hub, Operations Lab: the page has its design back. Its stylesheet was never part of the published site, so everyone saw plain text and grey buttons. It now ships with the page itself. On a phone the chosen planner tab stays in view.",
      "Eden Hub, Eden Loyalty: numbers are no longer cut off, labels no longer break in the middle of a word or touch their boxes, and the pictures are full size, with each production source right under its own picture. The layout follows the room it has, so it fits a phone, a tablet, …",
      "Eden Loyalty: every preset button is visible without scrolling, and the live summary boxes lose their empty space. The h, m and s beside the time boxes now follow the chosen language.",
      "Phones: the bottom bar shows both lines of \"Heroes & Combos Hub\" and \"Research & Towers Hub\" in full."
    ]
  },
  {
    "version": "17.0.11",
    "date": "2026-12-20",
    "highlights": [
      "New Eden signup page (eden-signup.html) for players outside the Competition #13 signup: merging alliances, other states and VTS members who skipped the competition give their game name, state, alliance and the game-time hours they are active in Eden. Total power and a note are o…",
      "VTS Admin → 2027 Signups: a new Eden signups card lists every entry with its hours, marks anyone who is already in the Competition #13 signup (and shows their competition hours when they differ), greys out a second copy sent from another phone, and exports one Eden availability …",
      "Firestore rules: a new eden_signups collection. Anyone signed in can create and correct only their own entry; only admins can list or delete entries. The rules need a deploy before the page can save."
    ]
  },
  {
    "version": "17.0.10",
    "date": "2026-12-20",
    "highlights": [
      "Counters: King Arthur + Theodora + Cleopatra VII, with Cleopatra on Archers, now shows as a counter to every Beowulf lineup, including Warden + Ramses II + Beowulf and Beowulf + Ramses II + Theodora. Lineups that already listed it keep their own reason and now say Cleopatra lead…",
      "Troop picks for general heroes: a lineup can now say which troop a hero who leads any troop type (such as Cleopatra VII or Isabella I) actually leads. Counter cards and Combo Generator results show the pick as a small coloured tag under that hero. Picks are kept in js/combo-troo…"
    ]
  },
  {
    "version": "17.0.9",
    "date": "2026-12-20",
    "highlights": [
      "Screenshot uploads: the two WAEL accounts count as two players. \"‼WAEL‼\" is one account and \"‼WAEL ‼\" (with a space before the last marks) is the other; a read that drops that space counts for \"‼WAEL‼\".",
      "Q. Immortal is its own account again and no longer counts as blaze banner 2. \"Immortal\" in banner duty lists still means blaze banner 2.",
      "Тихий^^ and Тихий58 count as one player."
    ]
  },
  {
    "version": "17.0.8",
    "date": "2026-12-20",
    "highlights": [
      "Screenshot uploads: player names as the game shows them in the Eden X8 guild groups now match the sign-up spelling. General Zodius (small capitals), RaKı (dotless i), Hunter killer (Thai letters), Estim4to, BlackDrag0n09 and Surtiiiiii each count as one player, even when the oth…",
      "Mini Loony, Anne Banner, Roha Banner, FALLEN 2.0 and NallikaRava always stay separate from the main accounts they share letters with.",
      "Тихий^^ and Тихий58 stay separate until the owner says they are one account."
    ]
  },
  {
    "version": "17.0.7",
    "date": "2026-12-20",
    "highlights": [
      "Phones: a new layout pass across the app. Desktop is unchanged.",
      "Combo Generator results: each card shows the rank and score on one line, the three heroes share the full card width so the third portrait is no longer cut off, and full names fit under the portraits. The scrollbar that ran under the names and the empty space under closed counter…",
      "Header: about a third shorter. The logo, name and version share one line with the game clock at its end, and every button sits on one row below. The clock now also shows on the narrowest phones, and the language button shows the full language name.",
      "Hub sections (Heroes & Combos, Research & Towers): the section buttons size to their names, so Research & Towers needs two rows instead of three.",
      "Bottom bar: labels are one size and fit on two lines at 360px; the dots sit on their icons.",
      "More tools: every tool is the same tile, with readable labels and its NEW, BETA or HUB tag."
    ]
  },
  {
    "version": "17.0.6",
    "date": "2026-12-17",
    "highlights": [
      "Combo Generator, skin mode: Rozen Blade with its skin, plus Ramses II and Beowulf, now ranks above Warden + Ramses II + Beowulf. Only the Rozen Blade skin is needed. Without that skin, Warden + Ramses II + Beowulf stays on top as before.",
      "Counters: three general rules are added. Cyrus lineups counter Alexander lineups, Alexander lineups counter King Arthur lineups, and Beowulf lineups counter Caesar and Cyrus lineups. Any combo with Alexander, King Arthur, Caesar or Cyrus now lists the two best-ranked lineups for…",
      "The shipped combo ranking (js/combos-db.js) now matches the ranking published live from VTS Admin on 21 November, plus the Rozen Blade change above."
    ]
  },
  {
    "version": "17.0.5",
    "date": "2026-12-16",
    "highlights": [
      "VTS Admin: the Appearance button is no longer hidden behind your account badge. It now sits beside the light/dark button, and the account badge has its own space.",
      "Arcade and the Eden pages: the account badge of admins no longer covers the links below the language picker.",
      "VTS Admin on phones and small tablets: the header fills the full width, without the empty gap or the stretched label."
    ]
  },
  {
    "version": "17.0.4",
    "date": "2026-12-15",
    "highlights": [
      "Interface polish with two small animation libraries, Motion (its Web Animations build) and Ola. Every effect is short, runs only while it plays, and is switched off by \"reduce motion\", Save-Data and background tabs.",
      "Messages at the bottom of the screen spring in, and the ones already showing slide up to make room instead of jumping; when one leaves, the rest glide into the gap. A message no longer disappears while you point at it or tab into it (for example the Undo button), and screen read…",
      "Changing tools in the top bar, the underline travels from the old tab to the new one instead of blinking across. When the bar has to scroll to show the new tab, the underline simply appears as before.",
      "The main action buttons (Generate, Random, Smart, Download, the selection buttons, the dialog buttons, Save, Image, Clear and the hub's section buttons) spring back with a small bounce when you let go, on top of the press they already had.",
      "The soft light that follows your mouse over hub cards and the hero detail card, and the card's small tilt, now ease toward the pointer instead of snapping to it.",
      "The animation code loads after the page is ready, so it never slows the first screen."
    ]
  }
].map((release) =>
    Object.freeze({ ...release, highlights: Object.freeze([...release.highlights]) })
  )
);
