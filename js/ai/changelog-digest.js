// GENERATED FILE — do not edit by hand.
// Regenerate with `npm run velo:changelog` (scripts/build-changelog-digest.mjs)
// after every CHANGELOG.md release entry so Velo can answer "what changed?".
export const VELO_CHANGELOG_DIGEST_VERSION = "17.0.16";

export const VELO_CHANGELOG_DIGEST = Object.freeze(
  [
  {
    "version": "17.0.16",
    "date": "2026-12-24",
    "highlights": [
      "The Eden Hub has a new bar. Ten sub-tabs in one sliding row become five places that always fit the screen: Home, Season, Plan, Map and Guides, each with its own tools under it. On a phone the tool row stays in reach while you scroll, and the five places come back when you scroll…",
      "New Eden Home: the season being played, how far you are in your Playbook, and every Eden tool with a line on what it is for. The hub opens here. Every older link into the hub still opens its own page.",
      "Eden Loyalty is now the Loyalty Calculator, with the live result, the inputs and the upgrade steps in one plain layout. The steps name each camp the way the form does, both poison numbers say what they are, and on a phone there is a second Calculate button after the last input.",
      "Operations Lab is split in two: a Checklist, and the Planners. The checklist can no longer be left folded away.",
      "Royal Bounty fits a phone: its right side was cut off, and nothing is cut off now. The badge on Commission Level 6 says \"Aiding Skill\" instead of showing a piece of code.",
      "All of it is translated into every language of the site."
    ]
  },
  {
    "version": "17.0.15",
    "date": "2026-12-23",
    "highlights": [
      "Winter on the Heroes & Combos page: snow gathers along the tab bar and a small snowman with a crown, a scarf and a shield is built in the empty strip above it, over about half a minute. It covers no button or text, moves nothing on the page and takes no taps. It runs until Janua…",
      "Players who ask their device for reduced motion or data saving see the finished snowman standing still."
    ]
  },
  {
    "version": "17.0.14",
    "date": "2026-12-22",
    "highlights": [
      "Eden Loyalty: Production vs Processing now shows two comparisons, in the live summary and in the results. \"Whole production\" counts all six sources and \"Supply units only\" counts sources 1, 2, 3 and 6. Each has its own sum, its share of the daily processing as a bar, and its own…",
      "Eden Loyalty: a note under the production sources says which ones make supply units for camp upgrades (1, 2, 3 and 6) and which make construction materials (4 and 5). Upgrade times are worked out as before, from supply units alone."
    ]
  },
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
  }
].map((release) =>
    Object.freeze({ ...release, highlights: Object.freeze([...release.highlights]) })
  )
);
