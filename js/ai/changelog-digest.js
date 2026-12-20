// GENERATED FILE — do not edit by hand.
// Regenerate with `npm run velo:changelog` (scripts/build-changelog-digest.mjs)
// after every CHANGELOG.md release entry so Velo can answer "what changed?".
export const VELO_CHANGELOG_DIGEST_VERSION = "17.0.7";

export const VELO_CHANGELOG_DIGEST = Object.freeze(
  [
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
  },
  {
    "version": "17.0.3",
    "date": "2026-12-15",
    "highlights": [
      "Heroes & Combos and Research & Towers: tapping a sub-tab while the page is still loading now opens it. Before, that tap was ignored and the page stayed on the default sub-tab.",
      "VTS Eden Hub: the same early tap is also kept when you tapped something else on the page first."
    ]
  },
  {
    "version": "17.0.2",
    "date": "2026-12-14",
    "highlights": [
      "Combo Generator: generated combos show up again in the Modern look. The cards were there but stayed invisible, because Modern switched off the animation that fades them in.",
      "Modern is the default look everywhere, including in browsers that block site storage. If you picked Classic yourself, you keep it.",
      "New visitors get a small pointer at the Appearance button saying the look, color and spacing can be changed there. It shows once, in all 13 languages.",
      "VTS Admin, Modern look: the Analysis Terminal is replaced by buttons for the tools used most: Upload Structures, Banners List, Pathers and Suggest Points. The activity log is still there, under Website health. Classic is unchanged.",
      "VTS Admin: the activity log's sync status reads \"Live sync on\" instead of \"adminTerminalStatusLive\", and log entries read as words instead of code names.",
      "Light theme: every page was checked in both looks for text you couldn't read. Fixed Class Development (dark text on dark cards), combo counters, the Royal Bounty header, accent-colored links, numbers and buttons, the Hero Atlas season and troop tags, and smaller labels in Materi…"
    ]
  },
  {
    "version": "17.0.1",
    "date": "2026-12-14",
    "highlights": [
      "Royal Institute has its own tab now, next to Research, so the regular research list no longer has it mixed in. This also fixes the Show/Hide button that didn't work: the button is gone, because the tab itself is how you open and leave the Royal Institute.",
      "Royal Institute is drawn like the game's Royal Tech screen: a golden ring with the four sections as cards around a glowing orb (each with its % done), the two books as cards underneath, and each section as a map of round nodes on a starry background instead of a table. Tap a nod…",
      "Artifacts look more like the game's artifact screen: five round slots at the top (Sword of Judgment with how much you've built, Shield of Trial, and three locked slots) with a gold banner naming the open artifact and its type.",
      "Shield of Trial is now a node map instead of a table: each stage's emblem node sits on the centre line with its soulstone nodes fanned out beside it, and tapping a node shows what the sheet records for it (name, effect, permanent attribute, cost by level and notes). Nodes the sh…",
      "Everything new is translated into all 13 languages."
    ]
  },
  {
    "version": "17.0.0",
    "date": "2026-12-14",
    "highlights": [
      "Artifacts tab, redesigned: a bar at the top switches between this season's two artifacts, the headings and panels are calmer, and with the Modern look the tab now uses the same colours and accent as the rest of the toolkit (Classic keeps its gold look). The Sword of Judgment pla…",
      "Shield of Trial, the season's second artifact, has its own page with everything the community \"Shield of Trial\" sheet recorded by Raven G shows so far: node names, effects, permanent attributes and level costs, with the totals the sheet gives (232 Sword of Judgment Emblems and 5…",
      "Royal Institute, new in the Research tab: the Glorious Gala and Vanguard's Arrival books from the community \"Royal Tech + Tech + Artifact + Dragon\" workbook by Ivan & CrazyDD (ΜΟΛΩΝ ΛΑΒΕ). Set your level on each node to see what's left per section and per book; every section mat…",
      "Vanguard's Arrival shows the SSS unlock path for each troop type: nodes that max at level 5 at level 2, nodes that max at level 10 at level 5, then the unlock node, which is 27,794 Fearless Medals from zero, as the sheet says. One button sets the path without lowering any level …",
      "The Artifacts tab and the Royal Institute link to the Eden Playbook by Thunder for planning the first tiles of the season.",
      "The Royal Institute is easy to find your way around: each book is a card showing what's left and how far along you are, Vanguard's Arrival opens with an SSS board (one card per troop type with its cost and a Set unlock path button), a row of section buttons shows one section at …"
    ]
  },
  {
    "version": "16.7.12",
    "date": "2026-12-14",
    "highlights": [
      "The modern look now also covers VTS Score, Profile, Battle Simulator, Downloads, Specialization Towers and Eden Siege: flat cards, calmer colours, solid accent buttons and quieter headers and footers. Each of these pages gets the Appearance button too, so Modern or Classic, the …",
      "Loading screens are simpler: the crest sits in a round tile with a thin spinning arc, the progress bar is a slim accent line, and waiting states slide instead of pulsing. Cards and messages appear with a short, gentle rise, buttons give a small press response, and every outline …",
      "VTS Admin is much less crowded on wide screens: the season workspace and all tools sit in one sticky sidebar, each tool on its own row under its group (Dashboard, Operations, Programs, Alliance Operations, Super Admin), so the work area starts right under the command centre. The…"
    ]
  },
  {
    "version": "16.7.11",
    "date": "2026-12-14",
    "highlights": [
      "Eden Hub: the Eden Playbook is now the first sub-tab and the landing page until the season's board is published. Clicking \"Current Season\" always opens now: before the public board is up it shows \"Eden X8 is underway\" (or \"coming soon\" while the season is still being set up) wit…",
      "Eden Playbook: tick off each phase's tasks (remembered on this device), a progress ring shows how far you are with a \"Continue\" button to the next unfinished phase, and every phase has previous/next buttons. A new \"Season Strategy\" view turns the community Eden guide into a step…",
      "Eden Operations Lab: a clear three-step flow (choose your role, start the next operation, fill in the planner). Pick Builder, Tiler or Attacker to see only your operations, an \"Up next\" card starts the next unfinished one, operations are grouped into Opening, Growth and War colu…"
    ]
  }
].map((release) =>
    Object.freeze({ ...release, highlights: Object.freeze([...release.highlights]) })
  )
);
