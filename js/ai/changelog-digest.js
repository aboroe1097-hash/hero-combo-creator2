// GENERATED FILE — do not edit by hand.
// Regenerate with `npm run velo:changelog` (scripts/build-changelog-digest.mjs)
// after every CHANGELOG.md release entry so Velo can answer "what changed?".
export const VELO_CHANGELOG_DIGEST_VERSION = "17.1.1";

export const VELO_CHANGELOG_DIGEST = Object.freeze(
  [
  {
    "version": "17.1.1",
    "date": "2026-12-28",
    "highlights": [
      "Hero Atlas: the X8 heroes no longer all show 100. Cyrus leads with 90, then Warhammer 88, Warden 87, Bjorn 85, Ragnar 83, Scarlet Reaver 81 and Skanda 80. Before, their scores went over the limit, so the list put them in alphabetical order.",
      "Every page follows one set of rules for spacing, corners and borders, written down in docs/design-system.md. On a phone, all content now starts at the same distance from the screen edge; Research & Towers and the Eden Hub used to sit further in.",
      "Heroes & Combos: the filters are no longer boxes inside boxes, the catch-up notes read as notes instead of looking like buttons, and the Manual Builder's bar has one main button, Save, in place of four bright colours.",
      "Text is easier to read. The whole toolkit uses one font in six sizes, and nothing is smaller than 12px; most text on a phone used to be. Arabic pages have a proper Arabic font, and Russian text has a Cyrillic font that matches the rest.",
      "Icons are one set, drawn the same way everywhere, and each tool has its own. Strife over Dragon has crossed swords and VTS Admin a padlock; both used to be the same shield.",
      "The tabs mark what is new with a dot instead of a small label on top of the name. The More menu still spells it out."
    ]
  },
  {
    "version": "17.1.0",
    "date": "2026-12-26",
    "highlights": [
      "The downloads page is now \"PDFs and sharing\", with three views: ready-made sheets, build your own, and share a plan. Each sheet shows a picture of its first page, how many pages it has, and buttons to download, open or share it. Old links still work.",
      "The PDFs tab in the four hubs shows the first page of your PDF and the page count while you choose. Each part has its own switch, and on a phone the Download button always stays on screen. On phones that support it, a Share button sends the file straight to another app.",
      "Every PDF has the same margins, a footer with page numbers, and text as large as its pages allow. The siege table is no longer cut off at the right edge.",
      "Fixed: the Honor building PDF showed the discounted costs one column too far to the right, so 27% showed the full price. Each cost now sits under its own discount.",
      "Fixed: the Eden PDF could not load its map data, so Map structures was switched off. It works again, season by season.",
      "Fixed: Class PDFs left out \"Strengths and watch-outs\" and the Yellow follow-up path, and long numbers had no separators."
    ]
  },
  {
    "version": "17.0.20",
    "date": "2026-12-26",
    "highlights": [
      "The Route Planner is built around the list of points. Type a coordinate and press Enter, or paste a whole list at once, and the points join into one route: the first is the start and the last is the end. There is no Start, Waypoint or Destination mode to pick any more.",
      "Add a point between any two others, change its numbers in place, drag it to another spot in the list, or switch it off to see the route without it. The total shows what each change adds or saves before you commit to it. Undo and redo cover every step.",
      "\"Shortest order\" sorts the points in between, \"Add gate on the way\" picks the gate with the smallest detour, and one team's route can be merged into another's.",
      "The map is a preview, because it is not complete or to scale: a click on it adds nothing unless \"Edit on the map\" is switched on.",
      "Saved plans and shared links from before still open and give the same routes and tile counts. A route holds up to 30 points instead of 16. The PNG export is still there.",
      "Routes on the Map Planner and the Route Planner are worked out about ten times faster."
    ]
  },
  {
    "version": "17.0.19",
    "date": "2026-12-25",
    "highlights": [
      "The Map Planner opens with the land filling the map and centered, on a phone and on a computer. Before, it opened small and off to one side. Show the structures and the view steps back, so that all of them fit.",
      "The season board, and past seasons, have one scroll bar instead of two: the page moves the season along. The section buttons, popups and the voting link work as before.",
      "Artifacts: the \"Locked\" labels under the circles are no longer cut off."
    ]
  },
  {
    "version": "17.0.18",
    "date": "2026-12-24",
    "highlights": [
      "The Research & Towers Hub has a new bar. Its six sub-tabs, and the four planners that sat hidden under the tech trees, are now five places that always fit the screen: Towers, Research, Artifacts, Castle and Tools, each with its own tools under it. On a phone the tool row stays i…",
      "Presets, Path planner, Castle planner and Stamina each have a page of their own. Older links to them, and to every other tool of the hub, still open the right page.",
      "Every page of the hub has the same shape: one title size, even margins, one main button per card, and buttons tall enough to tap. The season buttons of the tech trees all fit a phone instead of being cut off.",
      "Towers: the plan is shorter and names the next upgrade first. On a computer all eight towers sit side by side. The list of node costs starts folded.",
      "Royal Institute, Artifacts and Upgrade costs use the full width on a computer, and show their numbers in one strip on a phone.",
      "The new names are translated into every language of the site."
    ]
  },
  {
    "version": "17.0.17",
    "date": "2026-12-24",
    "highlights": [
      "The Map Planner opens on the map. Its eight rows of buttons became one row of tools above the map, zoom buttons on it, and four side panels: Structures, Layers, Mission and Plan. On a phone the map is on the first screen, and the panels sit under it. Every tool, layer and plan o…",
      "The step-by-step map guide starts folded under the map and opens from the Guide button.",
      "Route Planner puts the stops first, then the routes, then the saved plans.",
      "Playbook shows each day's tasks beside its pictures on a computer, and the guide types and days fit the screen on a phone.",
      "The season board scrolls as one page: the site header moves away as you read, and its section buttons stay above the bottom bar on a phone."
    ]
  },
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
  }
].map((release) =>
    Object.freeze({ ...release, highlights: Object.freeze([...release.highlights]) })
  )
);
