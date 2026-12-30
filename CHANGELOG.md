# Changelog

This is the release history, newest first. Entries describe their release-time behavior and may refer to retired features. For the current toolkit use the [README](README.md); for release rules use [AGENTS.md](AGENTS.md). Documentation and internal cleanup may ship without an application-version change.

## 17.1.2 - 2026-12-30

- Account page: when Google sign-in cannot load on a device, the message now says so and what to try: turn off an ad blocker or VPN, or use email and password. Before, it said the account service was unavailable, as if everyone were locked out.
- Account page: when the browser cannot save a sign-in, for example in private browsing or with full storage, the message says that instead. Any other account failure shows its error code, and error messages stay for 12 seconds instead of 5.

## 17.1.1 - 2026-12-28

- Hero Atlas: the X8 heroes no longer all show 100. Cyrus leads with 90, then Warhammer 88, Warden 87, Bjorn 85, Ragnar 83, Scarlet Reaver 81 and Skanda 80. Before, their scores went over the limit, so the list put them in alphabetical order.
- Every page follows one set of rules for spacing, corners and borders, written down in docs/design-system.md. On a phone, all content now starts at the same distance from the screen edge; Research & Towers and the Eden Hub used to sit further in.
- Heroes & Combos: the filters are no longer boxes inside boxes, the catch-up notes read as notes instead of looking like buttons, and the Manual Builder's bar has one main button, Save, in place of four bright colours.
- Text is easier to read. The whole toolkit uses one font in six sizes, and nothing is smaller than 12px; most text on a phone used to be. Arabic pages have a proper Arabic font, and Russian text has a Cyrillic font that matches the rest.
- Icons are one set, drawn the same way everywhere, and each tool has its own. Strife over Dragon has crossed swords and VTS Admin a padlock; both used to be the same shield.
- The tabs mark what is new with a dot instead of a small label on top of the name. The More menu still spells it out.
- Velo's Rampart fits a phone without sliding sideways, and its theme button no longer shows the sun and the moon at once.
- Admin on a phone: the Pathers summary shows its values again. They sat outside the card.
- A link to the site shared in a chat now shows a wide picture with the name and six heroes, and the icon of the installed app is sharp at every size.

## 17.1.0 - 2026-12-26

- The downloads page is now "PDFs and sharing", with three views: ready-made sheets, build your own, and share a plan. Each sheet shows a picture of its first page, how many pages it has, and buttons to download, open or share it. Old links still work.
- The PDFs tab in the four hubs shows the first page of your PDF and the page count while you choose. Each part has its own switch, and on a phone the Download button always stays on screen. On phones that support it, a Share button sends the file straight to another app.
- Every PDF has the same margins, a footer with page numbers, and text as large as its pages allow. The siege table is no longer cut off at the right edge.
- Fixed: the Honor building PDF showed the discounted costs one column too far to the right, so 27% showed the full price. Each cost now sits under its own discount.
- Fixed: the Eden PDF could not load its map data, so Map structures was switched off. It works again, season by season.
- Fixed: Class PDFs left out "Strengths and watch-outs" and the Yellow follow-up path, and long numbers had no separators.

## 17.0.20 - 2026-12-26

- The Route Planner is built around the list of points. Type a coordinate and press Enter, or paste a whole list at once, and the points join into one route: the first is the start and the last is the end. There is no Start, Waypoint or Destination mode to pick any more.
- Add a point between any two others, change its numbers in place, drag it to another spot in the list, or switch it off to see the route without it. The total shows what each change adds or saves before you commit to it. Undo and redo cover every step.
- "Shortest order" sorts the points in between, "Add gate on the way" picks the gate with the smallest detour, and one team's route can be merged into another's.
- The map is a preview, because it is not complete or to scale: a click on it adds nothing unless "Edit on the map" is switched on.
- Saved plans and shared links from before still open and give the same routes and tile counts. A route holds up to 30 points instead of 16. The PNG export is still there.
- Routes on the Map Planner and the Route Planner are worked out about ten times faster.

## 17.0.19 - 2026-12-25

- The Map Planner opens with the land filling the map and centered, on a phone and on a computer. Before, it opened small and off to one side. Show the structures and the view steps back, so that all of them fit.
- The season board, and past seasons, have one scroll bar instead of two: the page moves the season along. The section buttons, popups and the voting link work as before.
- Artifacts: the "Locked" labels under the circles are no longer cut off.

## 17.0.18 - 2026-12-24

- The Research & Towers Hub has a new bar. Its six sub-tabs, and the four planners that sat hidden under the tech trees, are now five places that always fit the screen: Towers, Research, Artifacts, Castle and Tools, each with its own tools under it. On a phone the tool row stays in reach while you scroll, and the five places come back when you scroll up.
- Presets, Path planner, Castle planner and Stamina each have a page of their own. Older links to them, and to every other tool of the hub, still open the right page.
- Every page of the hub has the same shape: one title size, even margins, one main button per card, and buttons tall enough to tap. The season buttons of the tech trees all fit a phone instead of being cut off.
- Towers: the plan is shorter and names the next upgrade first. On a computer all eight towers sit side by side. The list of node costs starts folded.
- Royal Institute, Artifacts and Upgrade costs use the full width on a computer, and show their numbers in one strip on a phone.
- The new names are translated into every language of the site.

## 17.0.17 - 2026-12-24

- The Map Planner opens on the map. Its eight rows of buttons became one row of tools above the map, zoom buttons on it, and four side panels: Structures, Layers, Mission and Plan. On a phone the map is on the first screen, and the panels sit under it. Every tool, layer and plan option is still there.
- The step-by-step map guide starts folded under the map and opens from the Guide button.
- Route Planner puts the stops first, then the routes, then the saved plans.
- Playbook shows each day's tasks beside its pictures on a computer, and the guide types and days fit the screen on a phone.
- The season board scrolls as one page: the site header moves away as you read, and its section buttons stay above the bottom bar on a phone.

## 17.0.16 - 2026-12-24

- The Eden Hub has a new bar. Ten sub-tabs in one sliding row become five places that always fit the screen: Home, Season, Plan, Map and Guides, each with its own tools under it. On a phone the tool row stays in reach while you scroll, and the five places come back when you scroll up.
- New Eden Home: the season being played, how far you are in your Playbook, and every Eden tool with a line on what it is for. The hub opens here. Every older link into the hub still opens its own page.
- Eden Loyalty is now the Loyalty Calculator, with the live result, the inputs and the upgrade steps in one plain layout. The steps name each camp the way the form does, both poison numbers say what they are, and on a phone there is a second Calculate button after the last input.
- Operations Lab is split in two: a Checklist, and the Planners. The checklist can no longer be left folded away.
- Royal Bounty fits a phone: its right side was cut off, and nothing is cut off now. The badge on Commission Level 6 says "Aiding Skill" instead of showing a piece of code.
- All of it is translated into every language of the site.

## 17.0.15 - 2026-12-23

- Winter on the Heroes & Combos page: snow gathers along the tab bar and a small snowman with a crown, a scarf and a shield is built in the empty strip above it, over about half a minute. It covers no button or text, moves nothing on the page and takes no taps. It runs until January 6, 2027 and then disappears by itself, without a new release.
- Players who ask their device for reduced motion or data saving see the finished snowman standing still.

## 17.0.14 - 2026-12-22

- Eden Loyalty: Production vs Processing now shows two comparisons, in the live summary and in the results. "Whole production" counts all six sources and "Supply units only" counts sources 1, 2, 3 and 6. Each has its own sum, its share of the daily processing as a bar, and its own surplus or deficit.
- Eden Loyalty: a note under the production sources says which ones make supply units for camp upgrades (1, 2, 3 and 6) and which make construction materials (4 and 5). Upgrade times are worked out as before, from supply units alone.

## 17.0.13 - 2026-12-22

- Velo is now version 2.0, with a new voice, a new chat and a new drawing of the same dragon.
- Velo judges lineups and ideas. Give three heroes and it says where they stand on the list, which skills cannot reach, which troop buffs miss, what the lineup lacks and what beats it.
- Velo works through what-ifs: swap a hero, move a row, change a troop, or fight a lineup you name. A drawing under the answer shows the lineup before and after, with its position on the list.
- One or two enemy heroes are enough to ask for a counter; you no longer need the whole lineup.
- New knowledge: 36 dated notes on battle rules, status effects, Eden, medals and seasons from public guides, and skills for 21 heroes the site had none for. Medal budgets, Royal Tech, artifacts, class paths, bounties, throne titles and Eden tiles can be asked about too.
- Every answer says what it rests on: recorded fights, site data, a general rule, or community guides with their month.
- The chat is rebuilt for phones: a one-line header, answers that use the full width and appear as they are written, and starter questions grouped into Ask, What if, Counter, Plan and Write. If you stop an answer, the part you already read stays.

## 17.0.12 - 2026-12-22

- Eden Hub, Operations Lab: the page has its design back. Its stylesheet was never part of the published site, so everyone saw plain text and grey buttons. It now ships with the page itself. On a phone the chosen planner tab stays in view.
- Eden Hub, Eden Loyalty: numbers are no longer cut off, labels no longer break in the middle of a word or touch their boxes, and the pictures are full size, with each production source right under its own picture. The layout follows the room it has, so it fits a phone, a tablet, a computer and a phone browser with "Desktop site" turned on.
- Eden Loyalty: every preset button is visible without scrolling, and the live summary boxes lose their empty space. The h, m and s beside the time boxes now follow the chosen language.
- Phones: the bottom bar shows both lines of "Heroes & Combos Hub" and "Research & Towers Hub" in full.

## 17.0.11 - 2026-12-20

- New Eden signup page (eden-signup.html) for players outside the Competition #13 signup: merging alliances, other states and VTS members who skipped the competition give their game name, state, alliance and the game-time hours they are active in Eden. Total power and a note are optional. Players who signed up for Competition #13 are told they don't need it. It works on a phone in about a minute, shows each hour in the player's own time as well, and a player can come back on the same phone to change their entry.
- VTS Admin → 2027 Signups: a new Eden signups card lists every entry with its hours, marks anyone who is already in the Competition #13 signup (and shows their competition hours when they differ), greys out a second copy sent from another phone, and exports one Eden availability CSV that joins competition building-hit hours with Eden form hours, one row per player.
- Firestore rules: a new eden_signups collection. Anyone signed in can create and correct only their own entry; only admins can list or delete entries. The rules need a deploy before the page can save.

## 17.0.10 - 2026-12-20

- Counters: King Arthur + Theodora + Cleopatra VII, with Cleopatra on Archers, now shows as a counter to every Beowulf lineup, including Warden + Ramses II + Beowulf and Beowulf + Ramses II + Theodora. Lineups that already listed it keep their own reason and now say Cleopatra leads Archers.
- Troop picks for general heroes: a lineup can now say which troop a hero who leads any troop type (such as Cleopatra VII or Isabella I) actually leads. Counter cards and Combo Generator results show the pick as a small coloured tag under that hero. Picks are kept in js/combo-troops.js for ranked lineups and on each counter row in js/counter-db.js.

## 17.0.9 - 2026-12-20

- Screenshot uploads: the two WAEL accounts count as two players. "‼WAEL‼" is one account and "‼WAEL ‼" (with a space before the last marks) is the other; a read that drops that space counts for "‼WAEL‼".
- Q. Immortal is its own account again and no longer counts as blaze banner 2. "Immortal" in banner duty lists still means blaze banner 2.
- Тихий^^ and Тихий58 count as one player.

## 17.0.8 - 2026-12-20

- Screenshot uploads: player names as the game shows them in the Eden X8 guild groups now match the sign-up spelling. General Zodius (small capitals), RaKı (dotless i), Hunter killer (Thai letters), Estim4to, BlackDrag0n09 and Surtiiiiii each count as one player, even when the other spelling is not in the roster.
- Mini Loony, Anne Banner, Roha Banner, FALLEN 2.0 and NallikaRava always stay separate from the main accounts they share letters with.
- Тихий^^ and Тихий58 stay separate until the owner says they are one account.

## 17.0.7 - 2026-12-20

- Phones: a new layout pass across the app. Desktop is unchanged.
- Combo Generator results: each card shows the rank and score on one line, the three heroes share the full card width so the third portrait is no longer cut off, and full names fit under the portraits. The scrollbar that ran under the names and the empty space under closed counters are gone.
- Header: about a third shorter. The logo, name and version share one line with the game clock at its end, and every button sits on one row below. The clock now also shows on the narrowest phones, and the language button shows the full language name.
- Hub sections (Heroes & Combos, Research & Towers): the section buttons size to their names, so Research & Towers needs two rows instead of three.
- Bottom bar: labels are one size and fit on two lines at 360px; the dots sit on their icons.
- More tools: every tool is the same tile, with readable labels and its NEW, BETA or HUB tag.
- Manual Builder: Velo moves above the combo dock instead of covering its Share button.
- Hero Atlas and Hero Tables: the Heroes/Skins switch gets its own line, the hero count is a small chip beside Sort, and Hero Tables shows three facts per line, so a phone screen shows about twice as many heroes.
- Artifacts: all five slots fit on narrow phones instead of losing the first and last.
- VTS Eden Hub: the reward cards no longer break words ("Contrib ution") or hide titles under the step number, and the map's Reset, Fit, Fullscreen and Guide buttons share one full row instead of a cut-off scroller.

## 17.0.6 - 2026-12-17

- Combo Generator, skin mode: Rozen Blade with its skin, plus Ramses II and Beowulf, now ranks above Warden + Ramses II + Beowulf. Only the Rozen Blade skin is needed. Without that skin, Warden + Ramses II + Beowulf stays on top as before.
- Counters: three general rules are added. Cyrus lineups counter Alexander lineups, Alexander lineups counter King Arthur lineups, and Beowulf lineups counter Caesar and Cyrus lineups. Any combo with Alexander, King Arthur, Caesar or Cyrus now lists the two best-ranked lineups for each rule that applies, after any exact counters it already had, labeled "General rule" in all languages.
- The shipped combo ranking (js/combos-db.js) now matches the ranking published live from VTS Admin on 21 November, plus the Rozen Blade change above.

## 17.0.5 - 2026-12-16

- VTS Admin: the Appearance button is no longer hidden behind your account badge. It now sits beside the light/dark button, and the account badge has its own space.
- Arcade and the Eden pages: the account badge of admins no longer covers the links below the language picker.
- VTS Admin on phones and small tablets: the header fills the full width, without the empty gap or the stretched label.

## 17.0.4 - 2026-12-15

- Interface polish with two small animation libraries, Motion (its Web Animations build) and Ola. Every effect is short, runs only while it plays, and is switched off by "reduce motion", Save-Data and background tabs.
- Messages at the bottom of the screen spring in, and the ones already showing slide up to make room instead of jumping; when one leaves, the rest glide into the gap. A message no longer disappears while you point at it or tab into it (for example the Undo button), and screen readers now announce messages as they appear.
- Changing tools in the top bar, the underline travels from the old tab to the new one instead of blinking across. When the bar has to scroll to show the new tab, the underline simply appears as before.
- The main action buttons (Generate, Random, Smart, Download, the selection buttons, the dialog buttons, Save, Image, Clear and the hub's section buttons) spring back with a small bounce when you let go, on top of the press they already had.
- The soft light that follows your mouse over hub cards and the hero detail card, and the card's small tilt, now ease toward the pointer instead of snapping to it.
- The animation code loads after the page is ready, so it never slows the first screen.

## 17.0.3 - 2026-12-15

- Heroes & Combos and Research & Towers: tapping a sub-tab while the page is still loading now opens it. Before, that tap was ignored and the page stayed on the default sub-tab.
- VTS Eden Hub: the same early tap is also kept when you tapped something else on the page first.

## 17.0.2 - 2026-12-14

- Combo Generator: generated combos show up again in the Modern look. The cards were there but stayed invisible, because Modern switched off the animation that fades them in.
- Modern is the default look everywhere, including in browsers that block site storage. If you picked Classic yourself, you keep it.
- New visitors get a small pointer at the Appearance button saying the look, color and spacing can be changed there. It shows once, in all 13 languages.
- VTS Admin, Modern look: the Analysis Terminal is replaced by buttons for the tools used most: Upload Structures, Banners List, Pathers and Suggest Points. The activity log is still there, under Website health. Classic is unchanged.
- VTS Admin: the activity log's sync status reads "Live sync on" instead of "adminTerminalStatusLive", and log entries read as words instead of code names.
- Light theme: every page was checked in both looks for text you couldn't read. Fixed Class Development (dark text on dark cards), combo counters, the Royal Bounty header, accent-colored links, numbers and buttons, the Hero Atlas season and troop tags, and smaller labels in Materials, Towers, Battle Simulator and VTS Admin.
- Artifacts: the MAX button is readable in the Modern dark look.

## 17.0.1 - 2026-12-14

- Royal Institute has its own tab now, next to Research, so the regular research list no longer has it mixed in. This also fixes the Show/Hide button that didn't work: the button is gone, because the tab itself is how you open and leave the Royal Institute.
- Royal Institute is drawn like the game's Royal Tech screen: a golden ring with the four sections as cards around a glowing orb (each with its % done), the two books as cards underneath, and each section as a map of round nodes on a starry background instead of a table. Tap a node to see its effect, set its level and see what the next level and the rest cost. Lines between nodes follow the sheet's node order, since the sheet doesn't record the in-game links.
- Artifacts look more like the game's artifact screen: five round slots at the top (Sword of Judgment with how much you've built, Shield of Trial, and three locked slots) with a gold banner naming the open artifact and its type.
- Shield of Trial is now a node map instead of a table: each stage's emblem node sits on the centre line with its soulstone nodes fanned out beside it, and tapping a node shows what the sheet records for it (name, effect, permanent attribute, cost by level and notes). Nodes the sheet hasn't named yet are dimmed with a "?".
- Everything new is translated into all 13 languages.

## 17.0.0 - 2026-12-14

- Artifacts tab, redesigned: a bar at the top switches between this season's two artifacts, the headings and panels are calmer, and with the Modern look the tab now uses the same colours and accent as the rest of the toolkit (Classic keeps its gold look). The Sword of Judgment planner, its tree, list, hero path and saved progress all work as before.
- Shield of Trial, the season's second artifact, has its own page with everything the community "Shield of Trial" sheet recorded by Raven G shows so far: node names, effects, permanent attributes and level costs, with the totals the sheet gives (232 Sword of Judgment Emblems and 5,720 Artifact Soulstones). The sheet is still being filled in, so nodes it hasn't named yet say "Not recorded yet", blank levels show a dash, and there is no tree or level planner for it until the data is complete.
- Royal Institute, new in the Research tab: the Glorious Gala and Vanguard's Arrival books from the community "Royal Tech + Tech + Artifact + Dragon" workbook by Ivan & CrazyDD (ΜΟΛΩΝ ΛΑΒΕ). Set your level on each node to see what's left per section and per book; every section matches the sheet's totals (Glorious Gala 109,714, Vanguard's Arrival 356,894 Fearless Medals). Progress is saved on this device.
- Vanguard's Arrival shows the SSS unlock path for each troop type: nodes that max at level 5 at level 2, nodes that max at level 10 at level 5, then the unlock node, which is 27,794 Fearless Medals from zero, as the sheet says. One button sets the path without lowering any level you already have. A note explains that SSS units are row-specific and this season's go in the 1st row only.
- The Artifacts tab and the Royal Institute link to the Eden Playbook by Thunder for planning the first tiles of the season.
- The Royal Institute is easy to find your way around: each book is a card showing what's left and how far along you are, Vanguard's Arrival opens with an SSS board (one card per troop type with its cost and a Set unlock path button), a row of section buttons shows one section at a time and remembers your choice, and nodes on the SSS path carry a "SSS needs Lv N" tag.
- Calmer motion: switching artifacts, Royal Institute books or sections, and app tabs now crossfades the old and new view on a spring with one small settle instead of snapping or sliding up. Loaders lose their glow and pulsing, the busy bar glides at a steady speed, card lists no longer replay a slide-up on every redraw, numbers keep a fixed width, and corners inside cards line up with the card around them. Reduced-motion settings still turn all of it off.
- Everything new is translated into all 13 languages; names and effects from the sheets keep their English game terms.

## 16.7.12 - 2026-12-14

- The modern look now also covers VTS Score, Profile, Battle Simulator, Downloads, Specialization Towers and Eden Siege: flat cards, calmer colours, solid accent buttons and quieter headers and footers. Each of these pages gets the Appearance button too, so Modern or Classic, the accent colour and the spacing follow you across the whole toolkit. Classic keeps the previous look exactly.
- Loading screens are simpler: the crest sits in a round tile with a thin spinning arc, the progress bar is a slim accent line, and waiting states slide instead of pulsing. Cards and messages appear with a short, gentle rise, buttons give a small press response, and every outline icon inside buttons and tabs uses one thin line style. With "reduce motion" turned on in your device settings, none of this animates.
- VTS Admin is much less crowded on wide screens: the season workspace and all tools sit in one sticky sidebar, each tool on its own row under its group (Dashboard, Operations, Programs, Alliance Operations, Super Admin), so the work area starts right under the command centre. The status line, cloud notices and OCR state sit together under the title with the actions on the right, the Beta tag stays next to Combos, and phones keep the current layout. Every tool and button is still in the same place in Classic.

## 16.7.11 - 2026-12-14

- Eden Hub: the Eden Playbook is now the first sub-tab and the landing page until the season's board is published. Clicking "Current Season" always opens now: before the public board is up it shows "Eden X8 is underway" (or "coming soon" while the season is still being set up) with shortcuts to the Playbook, Loyalty, Operations Lab and previous seasons, and the tab carries a SOON badge. Once the board is published the tab shows it as before.
- Eden Playbook: tick off each phase's tasks (remembered on this device), a progress ring shows how far you are with a "Continue" button to the next unfinished phase, and every phase has previous/next buttons. A new "Season Strategy" view turns the community Eden guide into a step-by-step plan: a Loyalty finder (enter your Loyalty to see which tile level you can hold cleanly or force at 97%, and the next milestone), the first two weeks, the tile-level ladder (9 → 12 → 15/16), Tank / Fighter / Support playstyles, production, poison and empty plots, full tile and empty-plot tables, and links to the Building Costs and Tiling & Siege tools. Translated in every Eden language.
- Eden Operations Lab: a clear three-step flow (choose your role, start the next operation, fill in the planner). Pick Builder, Tiler or Attacker to see only your operations, an "Up next" card starts the next unfinished one, operations are grouped into Opening, Growth and War columns with a one-line goal each, and the planner opens with a brief of the current operation's steps and a "Next operation" button. Your role and current operation are remembered.

## 16.7.10 - 2026-12-12

- New look across the toolkit, inspired by modern dashboard design: flat cards with thin borders, calmer colours, cleaner headings, quieter header buttons, segmented hub tabs and filter chips that light up softly when selected. The Combo Generator, Heroes, Research, Eden pages, Arcade and VTS Admin all use it, in dark and light themes.
- New Appearance button (palette icon) next to the theme toggle: pick Modern or Classic, choose an accent colour (five presets or any custom colour) and switch between comfortable and compact spacing. Your choice stays on this device; Classic brings back the previous look exactly.

## 16.7.9 - 2026-12-12

- The Heroes & Combos sheet is now just the top combos, in four side-by-side columns: Mixed troops, Archers, Footmen and Cavalry. The roster summary table, the "Any troop" group and the skins pages are gone from the default sheet, Mixed has its own violet colour, and the header names the season range (for example "S0–X12") instead of "All seasons". The hero list and skins can still be added from the form.
- VTS Admin signups list: each player shows their total power with a troops / heroes / tech / buildings / dragon / specialty breakdown, their level and how they signed up; the list is sorted strongest first with a one-line summary (signups, average power, public-board count). Building-hit hours are a compact 24-hour strip instead of a chip per hour, and the "No dead values" flag only appears when the competition's form asks for dead troops (Competition #13 does not).
- Combo Generator: the filter header is tighter. Seasons take one row with their catch-up notes underneath, and Paid/Free, Troops and Skins share the row below instead of leaving large empty boxes.

## 16.7.8 - 2026-12-11

- On desktop Eden season pages, the candidate stats in the vote panel now show two per row instead of five squeezed into the side column, so every tile is readable and each "i" info button can be tapped.

## 16.7.7 - 2026-12-11

- Firestore rules updates are less likely to fail to deploy: 17 sign-up validators that no rule used any more were removed. Nothing changes for members or admins; the live sign-up checks are the same.

## 16.7.6 - 2026-12-11

- Competition #13 registrations save again. Since 16.7.5 the save was refused with "Registration is closed right now, or your member access expired" because the new building-hit hours pushed the server's checks over Firebase's limit. The checks are now lighter, with room to spare even for sign-ups filled from a screenshot.
- Reading the Power screenshot works on phones whose browser refused to decode it ("The stats screenshot could not be decoded").
- The VTS Admin exports show each member's building-hit hours and BoH times in game time (for example "00:00, 12:00, 23:00"): the sign-up and competition CSVs have a readable column next to each stored list, and the all-data export fills the Time column of each sign-up.

## 16.7.5 - 2026-12-11

- Competition #13 registration no longer asks the Eden roles, troops and heroes questions or the Epic Showdown times. Instead it asks which hours suit you to join building hits, from +0 to +23 game time; pick as many as you like. The new question is translated in every language, and leaders see and can edit the chosen hours in VTS Admin.

## 16.7.4 - 2026-12-11

- Competition #13 registration uses the new Eden + Competition form: it asks your preferred and second Eden role, availability, level 50 heroes, T9 troop types and ready speed heroes, and leaves out the dead-troops section, since no fighting has happened before Eden.
- Hero portraits that were hosted on an outside image site (26 heroes, including Hunk, Sakura, Beowulf, Lancelot and Valkyrie) now load from the toolkit itself, so the hero picker no longer shows blank tiles when that site is slow or unreachable.
- Dragonite has a clear icon in the Dragon Master calculator, the VtsScore admin export and the PDFs, replacing a picture cut from the edge of a screenshot.

## 16.7.3 - 2026-12-11

- The ready-made PDFs are now picture sheets you can share as they are. Heroes appear as their portraits, with a gold coin for paid heroes and a gem for heroes with a skin. Costs use the game's own icons for Courage Medals, War Badges, gems, Dragonite, Dragon Master gear, materials, soul stones and Eden structures, and big numbers are shortened to 1.2M. Dark full-page sheets put the headline totals at the top, and the 14 files go from 210 pages to 38.
- Research trees show one card per tree with its medal total and a cost bar for each node. Specialization towers fit on 4 pages instead of 95, and troops are listed separately only where their costs differ.
- Research gem totals now count every level of a node, not only nodes with a single cost.
- The artifacts PDF no longer lists Sword of Judgment nodes under the Redemption Grail.

## 16.7.2 - 2026-12-11

- The ready-made PDFs on the downloads page match the site: a dark header with the VTS 1097 crest, the site's heading font, navy table heads with gold labels, coloured troop dots and a "Paid" badge. Text columns line up on the left, repeated tables keep the same column widths, short sections stay on one page, and skin names no longer repeat the hero's name.
- X8 Lofty Legion research costs Courage Medals, not War Badges, and its costs were checked level by level against the community ROE TECH 2.0 sheet: Perfect Cooperation, Enhancement Master and Fighting Back levels 16 and 20, Steel Shield, Horse Armour and Gauntlets levels 28 and 29, and the Grand Expansion level 11 were corrected.
- Dragon Blood Blessing unlocks at the start of Eden SX2; Raider Legion no longer needs to be maxed.

## 16.7.1 - 2026-12-11

- On phones, the Velo button at the bottom of the home tab no longer hides itself as you scroll down to it.

## 16.7.0 - 2026-12-10

- Rework PDF downloads into one searchable page: type to filter, pick a category, and every file shows its size, date and separate Download and Open buttons. Links to a single PDF and the current search are shareable, and an empty search offers a one-tap reset.
- Redesign the PDF builder in every hub: options sit in one tidy card, short choices such as troop, access, detail and theme are one-tap buttons instead of dropdowns, and a "Your PDF" summary beside them updates as you choose. The ready-made PDFs link straight to their file on the downloads page.
- Competition #13's one-month default closes sign-up on Tuesday at 23:59 game time, just before reset.
- Velo 1.1 is easier to talk with and more creative: it reads quick, misspelled or mixed-language messages without asking you to rephrase, replies briefly to casual chat, and writes alliance posts such as rally calls, recruitment posts, welcomes and event reminders (with placeholders instead of invented times). It knows today's date, adds one forward-looking tip when it matters, can offer a clearly labelled wildcard idea, and ends answers with follow-up questions about what you were just discussing.
- VTS Admin moves "Clear Active Workspace" into a "More" menu with a clear warning, away from Upload, Export and Refresh.
- Admin hit-value charts scale to the actual hits instead of putting every million-scale hit in a single "100K+" bar.
- The More menu on phones shows every destination in one consistent style, and update notices no longer cover it.
- Page introductions on Admin, Arcade and Eden no longer cut off mid-word on wide screens.

## 16.6.20 - 2026-11-28

- Prepare Competition #13: VtsScore, the growth board, Velo and VTS Admin name Competition #13 in every language, and a superadmin starts a fresh competition-13 season so #12's signups stay separate. The schedule panel adds a one-month default; members unlock again once the new season starts.
- Require a signed-in Admin for screenshot OCR; the OCR service no longer accepts requests from any visitor, and its rate limit now holds across all servers.
- Shared Eden map links can no longer inject page content through guild, team, time, note or plan names; existing saved plans are cleaned on load.
- Each browser can cast Eden ballots under at most three member names per season, and Admin vote review flags ballots from a browser that voted under several names or whose account plays under a different name.
- Royal Bounty figures and Throne icons now fall back correctly when an image fails to load.
- A hub tab tapped while the page is still starting now opens once the app is ready.
- Community PDFs embed their fonts, so they look the same and are smaller wherever they are built.
- Admin, VtsScore and Profile refuse to load inside other websites; VtsScore, Maintenance and the short links gain a content security policy.
- Error reports are capped per account per hour; Cloud Functions dependencies are updated to clear known vulnerabilities.

## 16.6.19 - 2026-10-11

- Let Admins submit reviewed screenshots or typed powers for existing members in VtsScore and 2027 signup review, preserving signup answers and consent, recording the operator/reason, and requiring explicit late-final approval.

- Make VTS Admin more compact on phones, add a grouped tool picker, retain selected tools in shareable URLs, and clarify season versus alliance-wide records.
- Improve season creation, publication recovery and website-health form spacing in both themes; label working previews accurately and move signups into alliance operations.
- Restore keyboard access to every admin tool group and skip unavailable leadership tabs; require confirmation before removing diagnostic reports.
- Rehearse season creation, management-results import, publication, operation conflicts and ordinary-Admin throne assignments in isolated browser fixtures.

## 16.6.18 - 2026-10-11

- Restore existing X2 management vote results during publication by importing the legacy Sheet once when cloud results are missing; preserve reviewed imports and independent vote-count privacy.
- Stop publication with an actionable error if the import fails, and protect concurrent CSV edits and voting-season changes.

## 16.6.17 - 2026-10-11

- Add a prominent Start X8 season flow that creates isolated draft dashboards, uploads, voting controls and public Eden hubs without a deployment; future seasons use the same routes.
- Reorganize VTS Admin around season work, alliance operations and Super Admin controls, with private previews and explicit publication status.
- Publish complete cloud snapshots atomically, retain immutable publication revisions for rollback, and enforce archived-season protection in Firestore.
- Fix authoritative role listing, Super Admin self-demotion, stale role authorization and session revocation on demotion.
- Add versioned workspace backup/restore coverage, dry-run recovery, concurrent-edit protection, per-season scoring and management-vote CSV imports.
- Add expiring operational notices and pause controls, error triage, durable error-report retries, scheduled availability checks and an administrator handover guide.
- Add complete signup, upload and competition audit exports, reconciliation warnings and editable dragon-tier and growth-review thresholds.
- Redesign winner/category, Eden Top 20 and throne assignment images, including multilingual wrapping and buff icons; publish team and management vote counts independently from winner visibility.
- Give ordinary Admins shared throne assignment history and add VTS competition to the navigation hub's More panel.

## 16.6.16 - 2026-10-09

- **Artifact planner redesigned.** On wide screens the Sword of Judgment lies on its side next to a pinned inspector, so the whole tree fits in one view instead of a tall column of art beside a narrow sidebar; phones keep the upright sword. Nodes are larger and show at a glance whether they are available, in progress, maxed or locked; paths between funded nodes light up, and the recommended next node is highlighted. The inspector shows what a node does at your current level and at the next one, links its prerequisites, and gives the cost of the next level and to max. A new **List** view lists every node by tier with a quick +/− and its cost to max. Permanent bonuses are always visible instead of hidden in a collapsed panel.
- **DM Materials planner reorganized.** The plan settings, overall progress and save/export/share now sit on one bar at the top, followed by the route choice. Below them, the six-piece set and the recipe have the main column, and one sidebar holds the next step, resources and owned pieces. The equipment tips moved into a folded section at the end of the sidebar, and the small text is larger. The planning itself is unchanged.

## 16.6.15 - 2026-10-09

- Admins can hide the Competition growth board. The Signups tab has a **Show the growth board to members** switch (any admin); while it is off the vtsScore function serves no board at all, not even the roster, and the VtsScore page keeps the whole section hidden instead of flashing it first. Uploads keep counting, and the board comes back within a minute of switching it on. **Deploy the Firestore rules and the vtsScore function after this release.**
- The growth re-upload no longer turns away members who signed up on another phone or browser. A sign-up belongs to the browser that filed it, so a member on a new device used to see "You did not register" with no way forward (registration was already closed). The re-upload form now opens for them with a note to search their name: the search ignores capitals and symbols, so typing "ANGEL" finds "Angel". A member whose sign-up is on this browser starts with their own name already chosen.
- The homepage "Vote for the best members" corner card is gone, along with its code, styles and copy. The Arcade's Velo's Rampart banner is unchanged.

## 16.6.14 - 2026-10-06

- The Eden season page's Final Top 20 has a **Download poster** button that draws a designed share image: every winner with their reward group, reward tier (Guild Master or Core), headline score and a short breakdown (support work counts and bonus for Support Work, contribution rank and total for Total Contribution, votes and voting rank for the R4/Management and Team Players picks). It is drawn on a canvas in the page, so it does not depend on the screenshot library and reads the same in every theme.
- A Hall of Fame closes the Final Top 20 card and the poster: the players who gave up their premium reward this season (published forfeit adjustments), so the slot passed to the next player. A rank is shown only for someone who stepped aside inside the contribution reward window.

## 16.6.13 - 2026-09-30

- Fixed the admin dashboard crash when historical OCR leaderboard rows have blank or symbol-only player names. Unresolved rows retain their OCR totals without receiving conduct bonuses; valid player adjustments and strict adjustment-entry validation remain intact.

## 16.6.12 - 2026-09-28

- Anonymous complaints no longer leave any stored record that ties them to an account. Filings go through a new `fileComplaint` Cloud Function instead of being written by the browser: the old path had to stamp a per-account throttle record at the exact moment of the complaint, which let anyone with console access match the two. The function stores nothing per member (its per-member and per-network limits live in memory), keeps only a global daily cap, gives anonymous complaints a day-level timestamp, and hands everything back if a filing fails. Browsers can no longer create complaints or upload screenshots directly, which also closes unmetered Storage uploads, and screenshot types are checked from the file bytes. The daily retention job deletes the retired throttle records. Firebase's own metadata (document and file creation times, Auth activity) still carries exact times, so a project owner with console access could guess by timing when filings are rare. **Deploy the functions, Firestore rules and Storage rules together after this release.**
- The public growth board is cached for a minute in the vtsScore function, and requests that arrive together share one rebuild, so repeated page loads no longer re-read every sign-up and past upload.
- The Competition #12 phase sync can be paused: a future `phaseSyncPausedUntil` on the season config stops it from overwriting a manual open or close for that long, and saving the season form keeps the pause.
- Velo's Rampart accepts `?date=YYYY-MM-DD` to replay a given day (its seed and, for the Daily Siege, its map), and the browser test pins its date, so CI no longer passes or fails depending on the day's seed.

## 16.6.11 - 2026-09-27

- The admin signup table and the VTS Admin growth table flag rows whose dead-troop values were never entered ("No dead values"). An untouched member editor saves an all-zero map and a hand-filed row saves none at all; either way the player's comparison is missing a component worth hundreds of millions, so leadership can see who to chase before the standings matter.

## 16.6.10 - 2026-09-27

- Reverted the account-id baseline join from 16.6.9: matching is by in-game name again (exact, then the confirmed-alias loose key). One browser or account often files uploads for several people — a member uploading for a friend carries their account id — so a shared account id had bound the wrong history to players (a sign-up compared against a friend's earlier numbers). A same-account upload under a different name is no longer adopted. **Redeploy the vtsScore function after this release.**

## 16.6.9 - 2026-09-27

- Competition #12 ranks sign-up → final upload now: winners and standings use that Total Power growth, and the last-season comparison becomes the personal growth tracker. Until the first final upload lands the tracker ranks the board so the standing stays alive, the projection carries which mode is in force, and the board copy names both sides ("Last season", "Sign-up", "Final upload", Personal/Competition step labels) in every locale.
- Growth baselines join in order of confidence: the account id (the upload document id is the sign-up uid its numbers belong to), the exact in-game name, then a loose key that resolves owner-confirmed aliases and drops decorations ("〽️ Anne〽️", "~Sarafino~"). Accounts the owner separated (Sarafina, Kika alts, RedBull#2) stay apart, and a name claimed twice is refused and shown as ambiguous rather than guessed.
- Sign-up assist: the name field suggests the closest known names (this season's sign-ups and every earlier upload, canonical spellings only) and warns when the typed name is already registered this season. The score picker marks your own row "(you)" so twin names cannot be mixed up.
- Sign-up admin: rows show whether leadership added them or the member filed them (the writer marker, not entryMethod), each chosen time renders as its own badge instead of one "›" string, and the edit form refuses member-filed rows instead of overwriting the fields it cannot show.
- The rules emulator pins the heaviest OCR sign-up (30 known names, 20 warnings, the full confidence map) as a create and an update, and the total JS budget moves by the measured minimum. **Redeploy the vtsScore and bohSignupAdmin functions after this release.**

## 16.6.8 - 2026-09-27

- The Eden X2 hub's invitation card is now the VTS Competition section: the old "Season signup / Sign up for the 2027 season" kicker and title read "Competition / VTS Competition" in every locale, and the copy describes the competition registration — baseline, role, fight times and the linked account — instead of the retired season signup.

## 16.6.7 - 2026-09-27

- The VtsScore language picker offers all thirteen languages. Croatian, Indonesian, Italian, Korean, Russian, Turkish and Chinese were translated in 16.6.5 but never added to the page's selector, so members could not choose them. A unit test now keeps the picker and the translation catalogue in lockstep.

## 16.6.6 - 2026-09-27

- Dead troops stay in the numbers. The Growth Board stripped the dead-troop component out of the sign-up and final upload whenever the baseline had no dead-troop split, hiding the power members had just entered. Troop Power and Total Power now show and compare the full saved totals on every row and every pair. **Redeploy the vtsScore function after this release.**
- Growth board wording and layout: the baseline column reads "Last season data" for earlier uploads, "Final upload" replaces "Re-upload", the sign-up is named as the baseline once that record is what a player is measured from, and the Growth columns no longer get cut off at the right edge of the standings.

## 16.6.5 - 2026-09-27

- The Growth Board compares every waypoint a player has: the earlier season's upload, today's sign-up record and the growth re-upload once its window opens. Each row shows baseline → sign-up, sign-up → re-upload and baseline → re-upload changes for all nine power fields, so a member who uploaded in July and registered today sees real growth right away instead of waiting for the re-upload window; the re-upload replaces the sign-up side when it lands. A legacy baseline still compares alive-to-alive, with the dead-troop split stripped from each later waypoint. **Redeploy the vtsScore function after this release.**
- "I have dead troops to count" starts checked on registration and score review, and the helper opens in thousands.
- VtsScore and the Growth Board speak all 13 site languages: Croatian, Indonesian, Italian, Korean, Russian, Turkish and Chinese join the existing six.

## 16.6.4 - 2026-09-27

- Season registration saves again for members who record dead troops. The submission rules checked all fifteen counts with separate bound clauses, and that chain crossed Firestore's 1,000-expressions-per-request ceiling, so every create or edit carrying a dead-troop breakdown was refused and the page reported closed registration or expired access. The counts now pass the same key, count and value checks in a cheaper form. **Deploy Firestore rules after this release.**
- The dead-troops helper opens in thousands, matching the K counts on the game's dead-troop screen, and each tier row shows its power per troop (×8.2 Lofty, ×7.5 T10, ×7.0 T9). Saved sign-ups reopen in the same unit.
- Lady Zubbs and MalakKiji carry the R4 management tag wherever public player labels render, including Eden X2.

## 16.6.3 - 2026-09-27

- The Competition #12 growth board matches baselines by in-game name alone. Season-2026 uploads from before accounts existed now bind as each player's baseline instead of being skipped for a missing uid or dead-troop split, so the board shows real comparisons rather than "not ranked". A name used by two known accounts stays ambiguous and is still refused.
- A legacy baseline (an upload or sign-up from before the dead-troop split) is the alive reading only, so those rows compare alive-to-alive: the re-upload's dead-troop component is removed from Troop Power and Total Power before growth is computed. A baseline that carries the split is compared as the full competition number, dead troops included. The board notes which basis each row uses. **Deploy the vtsScore function after this release.**
- Every board row opens a full comparison: summary cards for total change, growth without troops and the biggest driver, then a table of baseline, re-upload, change and change % for all nine power fields. A consenting row without a re-upload still shows the baseline it will be measured from.
- VTS Admin → VtsScore gains a two-player comparison that keys on the account, not the name: pick any two sign-ups and read every category side by side, with the higher current value marked.
- VTS Admin → Signups can delete a sign-up and its final upload in one atomic write, for a bad or duplicate entry. The button asks for confirmation and names the player, and both deletes are **superadmin-only** in the rules. **Redeploy Firestore rules after this release.** A published growth board keeps the deleted row until its next rebuild.

## 16.6.2 - 2026-09-26

- The same compact dead-troops editor is shared by Competition #12 registration and score review. It defaults to exact counts and adds temporarily dead troops to the alive power total. Tier counts are stored with sign-ups and final uploads so edits restore the split without counting it twice; historical baselines without that component use the current sign-up baseline.
- The unlocked Growth Board is visible after the registration and score-entry workspace in every phase.
- Smart Generate is a single prominent option before Generate Best Combos and uses the best four of five lineups. The homepage Eden voting callout and Arcade game banner open their intended destinations.
- When a Google linking conflict has no reusable credential, the guest session stays active and the member is directed to the explicit Sign in with Google flow.

## 16.6.1 - 2026-09-26

- The VtsScore power form has a dead-troops helper. Members whose troops died tick "I have dead troops to count", choose Footmen, Cavalry, or Archers using the sword, horseshoe, and target icons in the game's left-to-right order, then enter counts for the five tiers shown on the game screen. Only one troop type is shown at a time; its filled-tier count stays visible when switching types. Each field shows the real troop count and returned power at 8.2 per Lofty troop, 7.5 for T10 and 7.0 for T9, with Enhanced matching its tier. Exact counts from the game screen are the default; thousands and millions remain available, and changing units preserves the actual troop count. The total is added to Troop Power and Total Combat Power when the breakdown is saved.
- The homepage callout now sends members to the Eden page to vote for the best members instead of promoting Velo's Rampart; the Arcade lobby keeps its own Rampart banner.
- Hero info panels start hidden: the "Show Hero Info Panels" toggle is off by default now, and each visitor's choice is still remembered.
- Smart Generate joins the Combo Generator. Unlike Generate Best Combos, which takes the greedily highest lineups, Smart #1 shows five lineups whose best four total as high as possible (the fifth only has to fit) and Smart #2 maximises the total of all five, which can leave the roster without a 100-score lineup but with a higher combined score.
- The VtsScore Growth Board stays hidden until VtsScore is unlocked instead of loading for every visitor.
- The VTS Admin growth preview reads earlier seasons correctly again: the season parents are not documents, so a plain listing saw no prior seasons and every baseline fell back to sign-up values. It now reads the uploads as a collection group and falls back to the 2026 baseline season.

## 16.6.0 - 2026-09-26

- The Combos Planner's queued X8 catch-up lanes are all placed in the main combo ranking now: `js/combos-db.js` ships the finished placements as the base list, and the Combos Generator, the hero season filters and Research open with X8 selected by default alongside the other seasons.
- The VtsScore Growth Board is no longer tied to results. It builds from live uploads in every phase and refreshes as members upload, and every opted-in name lists every upload it ever had — date and values, newest first — including names without a valid re-upload.
- Previous scores are matched by in-game name first. Uploads from before accounts existed carry no uid and used to be skipped; now the name is the join and the account uid is only a last resort for names that changed. When nothing matches a saved, opting-in member's name, the form asks for the name they uploaded under before (a rename or a new account).
- VTS Admin → VtsScore is the window into previous members' values: the Competition #12 table loads every earlier VtsScore season, and each sign-up row shows the full upload history it maps to, values included. **Deploy the vtsScore function after this release.** The OCR Worker is unchanged.

## 16.5.20 - 2026-09-26

- Competition #12 now builds the public growth board directly from saved registrations and current and earlier VtsScore uploads whenever results are available. No admin publish or scheduled board write is needed. Only submitted registrations whose members opted into public sharing appear, and their ranks are recalculated among those members. Legacy published board and manual match documents are no longer readable from the client.
- Previous scores match the same account first. Otherwise, an exact game name is accepted only when it belongs to one earlier account and one current member; ambiguous names use registration stats. A saved, consenting member with a safe prior match sees a friendly comparison-ready hint below the game name. **Deploy the vtsScore function and Firestore rules after this release.** The OCR Worker is unchanged.

## 16.5.19 - 2026-09-26

- The Competition #12 growth board can be built on the server. In VTS Admin → VtsScore, "Build and publish on server" (superadmin) has the vtsScore function build the board from the season's sign-ups and re-uploads plus every earlier VtsScore season, and publish it straight away. The same build runs on its own once, within ten minutes of the re-upload window closing; it never replaces a board already published for the season after the window closed.
- Each player's baseline is their latest upload from any earlier VtsScore season. It is matched automatically when their exact name (ignoring case, spacing and the "(VTS)" prefix) belongs to one account; a name shared by two accounts, or claimed by two players, uses sign-up stats until a superadmin saves a decision, and a saved decision always wins. Otherwise the baseline is the sign-up stats. A baseline from a season other than 2026 shows as "Earlier VtsScore" on the board and in VTS Admin. The "Publish growth board" button keeps its current rules. **Deploy the vtsScore and syncCompetitionPhase functions after this release.**

## 16.5.18 - 2026-09-26

- Registration screenshot OCR now tries DeepSeek (`deepseek-flash`, the V4.1 Flash model that reads images, with thinking turned off) first when the OCR Worker has a `DEEPSEEK_API_KEY`. Qwen stays as the fallback: `qwen-vl-plus`, then `qwen-vl-max`. It moves to the next model when one fails, times out or gives an unusable reply, and only while the next try still fits inside the page's 90 s wait. Without the key, or with `BOH_DEEPSEEK_OCR=off`, OCR works exactly as in 16.5.17. The same checks, blank-on-doubt values and review warnings apply whichever model answers. **Add the key with `npx wrangler secret put DEEPSEEK_API_KEY --name delicate-term-725f`, then redeploy the OCR Worker (`npm run worker:deploy`).**

## 16.5.17 - 2026-09-26

- Registration screenshot OCR still failed for some screenshots because the model kept writing until it hit its length limit, so its reply was cut off mid-way. The OCR Worker now keeps every value the model finished before the cut (the rest stay blank, with a note to check every value), retries once on the fallback model when nothing usable came back, and asks the model for at most three short warnings and nothing outside the JSON. **Redeploy the OCR Worker (`npm run worker:deploy`) after this release.**

## 16.5.16 - 2026-09-25

- The Eden top lists (Most Banners Placed, march paths, shield walls and Most R5 Bonus Team Effort Points) show a linked banner or alt account under the player who runs it. Its banners, paths, shield walls and bonus points add to the owner's total, so ANGEL appears instead of Angel Banner, the same way scoring already credits the owner.
- Registration screenshot OCR no longer fails with "OCR provider response is malformed" when the model wraps its JSON in a sentence or code fence, splits it into parts, returns the power fields without the `extracted` wrapper, or leaves out the confidence block. A reply with no JSON at all still fails, and the Worker now logs why (without the reply text). **Redeploy the OCR Worker (`npm run worker:deploy`) after this release.**

## 16.5.15 - 2026-09-25

- Competition #12 registration no longer asks for the two long optional text answers or an OCR acknowledgment checkbox. Existing answers remain preserved when a member edits a saved registration; signed-in members can start with the game name saved on their account.
- The Competition #12 growth board mount point remains visible throughout the season and checks again for a published board when results are ready. The member-controlled sharing checkbox remains off by default.
- Stats OCR now leaves individually unreadable or out-of-range values blank with a review warning; malformed provider JSON or a missing extracted-data object still fails. Published Combos rankings can be read without signing in; only a superadmin can publish them.

## 16.5.14 - 2026-09-25

- VTS Admin has a Combos tab (Beta) running the Combos Planner: the full ranking with its filters, an overlap check, and every lineup editable (rename heroes or skin, reorder, remove). The same planner runs on a PC with `npm run combos:plan`.
- Placing new X8 lineups is fast: each unplaced lineup gets a suggested slot with its reason (for example "above #58 · shares Lawman + The Avalanche"), learned from similar lineups and from the placements already made, and paid lineups keep their place above free ones. Keys: J/K to move through the queue, Enter to accept, arrows to nudge (Shift for ten rows), a rank number to place above it, U to unplace, Z to undo, Ctrl+S to save.
- The planner shows about 35 compact rows at once, focuses the ranking around the lineup being placed, groups the queue by X8 hero with progress, places several lineups as one block, drafts every suggestion in one undoable step, keeps an automatic draft, accepts a pasted list of lineups, and shows exactly which lines will change before saving. Hero portraits now load in the admin tab.
- A superadmin can publish the ranking live from VTS Admin: players get it on their next page load without a site update, the Combo Generator, Hero Atlas and counter tables follow it, and "Use shipped list" switches back. The site checks every published lineup and keeps the shipped list if anything is wrong. **Deploy firestore.rules after this release**, or publishing is refused.

## 16.5.13 - 2026-09-25

- Velo graduates to **Velo 1.0**. The chat header's "Beta 0.4" badge becomes a plain "Velo 1.0" version mark in every language — a version number needs no translation — and the internal b0.4 build number is retired from the assistant's own answers, the toolkit map, and the system prompt, so asking "what version is this?" gets 1.0 everywhere. **Action for the owner:** run `npm run worker:deploy` — the wording the AI uses about itself lives in the Cloudflare Worker's system prompt, and until that redeploy Velo still calls itself b0.4 in chat even though the site chrome says 1.0.
- The command palette (Ctrl/Cmd+K) now finds **Talk with Velo** and opens the assistant drawer from there through the same lazy loader the floating launcher uses, so no page pays for the drawer until someone asks for it. Closing the drawer returns keyboard focus to the palette trigger. The label was already translated in every language and had no consumer; now it does.
- The chat's copy button and source chips reach the 44-pixel touch target on phones instead of 32-pixel rows that were hard to hit, and answer tables no longer force sideways scrolling on 320-pixel screens — a narrow table now shrinks with its wrapper while wide answers keep their scroll. Both fixes are checked in a real browser at 320px and 390px.
- Velo knows the whole site now. Its toolkit map adds VtsScore / Competition #12, the Buildings planner, Eden Pathing, the Eden Operations Lab, the hub PDF tabs, the current Eden X2 season page and the Issue or Complaint form (the page every footer's "Contact Devs" link opens), and it explains that the X8 catch-up lineups only appear for players who own X8 heroes. A unit test fails if any of these is missing or if any link points at a page, tab or sub-tab that does not exist.
- New read-only answers: Competition #12 phase, next deadline and every phase's open and close time, in game time (UTC−2) and your own time, plus the BoH and Epic slot times; Castle 26–30 resource costs and any building's 26–30 Orichalcum and prerequisites, with blank sheet cells left unknown; how many pathers a route needs (40 tiles per pather, rounded up); and the Operations Lab's shared staffing counters.
- **My Competition #12.** With a new "My Competition #12" permission in Velo's privacy settings, a signed-in member can ask about their own registration: which power fields are filled, ROC level, chosen BoH and Epic times, and their own baseline and growth once the board is published. It reads only the member's own documents and the public board, and a signed-out visitor is told to sign in on VtsScore.
- When the drawer opens and a Competition #12 registration, final check or re-upload closes within 48 hours, a small line under the header says so, for example "Competition #12 re-upload closes in 5h · game 22:00 (UTC−2) · your time 00:00". Tap it to ask Velo, or dismiss it for that deadline. Answers from the new tools end with buttons such as Open VtsScore, Open Buildings planner, Open Eden Pathing, Open Operations Lab and Open the complaint form, all translated in 13 languages. **Action for the owner:** these tools need `npm run worker:deploy` as well; no Firestore rules deploy is needed.

## 16.5.12 - 2026-09-25

- **The War Council.** After the third, sixth and ninth wave — every third wave in Endless War — pick one of three boons for the rest of the run: Ember Heart (fire burns 40% harder), Frost Grip (ice slows bite deeper and hold longer), Swift Wings (faster movement, shorter dash cooldown), Heavy Nova (harder, wider nova), Gold Rush (+35% gold), Long Reach (+15% bolt and tower range), Quick Chain (chains fade 40% slower) or Tower Wall (+40% tower health). The same seed offers the same three boons to every player, so Daily runs stay comparable, and only three of the eight fit in a run.
- **Elemental reactions.** Ice onto a burning foe **shatters** it (bonus damage, armour ignored, the burn is consumed); fire onto a slowed foe **melts** it (double burn, slow cleared); three slows in a row **deep-freeze** a foe in place for a moment; and a burning foe that dies **immolates** its neighbours. Each reaction calls out on screen, so the counter-play is legible.
- Wing swaps now sit on a 2.5-second cooldown and the wing buttons dim while it runs, so committing to an element is a decision rather than a toggle.

## 16.5.11 - 2026-09-25

- **Velo aims where you aim.** Keyboard and mouse players now fire in the direction they aim — the mouse aims at the point under the cursor — instead of the old auto-lock on the nearest enemy. Touch players keep the assist on purpose: shots still bend to a foe inside a narrow cone around the direction they are moving, so a thumb never has to aim precisely. `?aim=free` and `?aim=assist` force either mode for testing or preference.
- **Six enemy roles make waves read as armies.** The shieldwall blocks bolts that hit its front but not splash, fire or a flank; the skirmisher kites and shoots; the saboteur hunts your towers and ignores the stronghold while any tower stands; the herald buffs nearby foes; the hauler pays double gold; and the gate ram — an escort that arrives with the wave-10 warlord — only a slow effect can stop.
- **Wave omens.** From the third wave on (every wave in Endless War), choose the omen the next wave carries, or take none: Iron Tide (every foe armoured, +60% gold), Fog of War (+40% score), Blood Moon (faster foes, slower chains, +50% score) or Mirror Ice (ice barely bites, +80% score).
- **Feats.** Six named one-off challenges — Wingborne, Ashfall, Cold Calculus, Untouched, Warlord's Bane and Architect — are tracked in the browser, listed on the title and results cards, and announced the moment one is earned.
- Fixed: on phones under 560 px wide the tower build picker was pushed below the arena and clipped; it now sits above the thumb controls where it belongs.

## 16.5.10 - 2026-09-25

- The arcade's real-time game is now **Velo's Rampart** — renamed from Eden Siege everywhere it appears, in all 13 languages, so it no longer reads like one of the Eden tools beside Eden Hub and Eden Map. The address stays `eden-siege.html`, so old links keep working. The mode chips read The Siege, Endless Siege and Daily War, and the warlord boss has a name: Kharr.
- The game's ready screen is a living title scene: a slow camera drift over the rampart while Velo waits, with the game title over it. Reduced-motion players get the same scene without the drift.
- **Share run** now makes a share card image — score, stars, wave, seed and a drawn Velo emblem — offered to the phone's share sheet where available and downloaded as a PNG otherwise. The share line still goes to the clipboard.
- The arcade's next releases are planned in `docs/plans/arcade-revival.md`: aim rework with touch assist, enemy roles and wave modifiers, the pick-1-of-3 draft with elemental reactions, hero lineups from the real combo data, ghost replays and share links, the Alliance Daily league with replay-verified scores, and Velo's post-run tips.

## 16.5.9 - 2026-09-25

- Exports no longer carry a "Sources" credit line. CSV, JSON, PNG and the downloadable PDFs name the tool, version and time only. The author byline on the Eden Operations Lab source cards, the author credit on duel-record provenance lines and the other credit lines on the Buildings, Class Development and research pages are removed too.
- The VTS Admin all-data CSV is fixed. Every footer line is one quoted cell, so a comma no longer spills into a second column, and the footer no longer runs into the last data row. Dates stored as Firestore timestamps are written as ISO 8601 instead of raw timestamp code, and a new "Date (ISO)" column at the end gives every dataset a sortable date: game-time dates such as "30/08/2026, Sunday, 22:07 GT" become 2026-08-30T22:07-02:00. The original "Date" column is unchanged. Computed numbers are rounded to at most 2 decimals, so 395064.80000000005 becomes 395064.8. The weighted-contribution rows show the current rank in the Note column instead of Status.
- The all-data CSV now also includes the player registry and account links (owner and account type), taught aliases, "always main" accounts, contribution matches, conduct suggestions (status, suggested by, reviewer), duty point weights and scoring multipliers, reward settings, vote settings, public vote results, votes and vote history, BoH match results, Alliance View rosters, the R5 season and Competition #12 settings, schedule and signups. Each dataset has its own Dataset value. Conduct suggestions and BoH match results are loaded before the export. Votes, Alliance View and Competition #12 are included once their tab has been opened, and a notice names any dataset that was left out. A closing "export_manifest" block lists the row count of every dataset as included, empty or not loaded. The roster, snapshot, banner-assignment and ex-guild datasets were empty because the active season has no saved roster, manual banner assignments were replaced by duty lists, and no ex-guild contributions are stored; they were not skipped. Complaints, PINs, credentials and contact numbers are never exported.
- The duty debug CSV has a "Scored As" column holding the exact name the weighted score credits for each row. When an account link carries the credit to its owner, Match Status reads "linked" and Scored As names the link type (alt/banner or secondary). "Likely" now means only a fuzzy name match. The attack debug CSV quotes every field, including the attack id, structure and level, tolerates a missing player name, and adds "Scored As" and "Counted" columns that match the leaderboard's grouping.
- The duty spelling "q.Immortal" (without the space) now counts for the same account as "q. Immortal", following the owner's earlier answer. Before, duty rows confirmed with that spelling scored to a separate account that no leaderboard row showed.
- Account links: every row in the Linked accounts list has an Edit button. It changes the account name, who runs it and the type in place, refuses duplicates and self-links, and saves and rescores the same way as adding a link.
- R5 Bonus Team Effort Points has "Export image" and "Export CSV" buttons. They export the season's bonus and penalty adjustments grouped by player, with each player's total, sorted by total, and follow the category filter.
- Competition #12 registration: the Power step can read a Lord Info → Power screenshot with the same secured OCR service as the score upload. The numbers fill the fields, which stay editable. A value the OCR cannot read stays blank. The member ticks a box to confirm the numbers before saving, and the image is not stored.
- Competition #12 registration no longer asks for T9 troop types, ready speed heroes, level 50 heroes, preferred and second role, availability, VTS 1097 membership or a contact. ROC level moves into the Power step, and the last step is now "Active times and commitment". A registration saved earlier keeps its stored answers when it is edited.
- "Contact Devs" in every footer now opens the Issue or Complaint form on the Eden page instead of an email draft.
- The Buildings Castle cost source now links to the Google Sheet the figures come from.

## 16.5.8 - 2026-09-25

- Eden Operations Lab counters now sync across members and devices with shared Firestore-backed totals and access rules. Eden Pathing uses the confirmed rule of 40 tiles per pather, with the estimate presented alongside the occupied-tile count.

## 16.5.7 - 2026-09-25

- Community Hub PDFs are one simple screen: pick what to include, the detail level and a dark or light theme, then press Download PDF or Download image. Files download directly, with no print dialog, paper-size or orientation settings. Hero sheets are dense, with small portraits and four combos a row, so all seasons and troops at 10 combos per troop fit in 5 pages instead of 14.

## 16.5.6 - 2026-09-25

- Heroes PDFs now offer three designs — Dark Dashboard, Midnight Briefing and Compact Reference — with landscape defaults, the VTS crest and wordmark in the header, real hero portraits in the top-combo lineups and beside every roster row, troop-coloured group headings, rank badges and a tighter layout that keeps the document to fewer pages. Troop groups with no qualifying combos are left out instead of printing as empty tables, and every value stays in the document as selectable, searchable text.
- The combo database carries the X8 catch-up bracket again: 82 formations that need at least one X8 hero, restored from the name-matched X8 availability set that was dropped when the database was limited to S0-X2. Every lane records the tier and source score it was ranked by, and the lanes sit after the S0-X2 list, so no existing rank or counter badge is renumbered and the Hero Atlas still caps a hero's combos at their own season. X8 stays off in the Combo Generator's season strip until it is ticked, because it is a catch-up bracket rather than a season everybody plays.
- Competition #12 now uses the correct game time. Game time is UTC−2 (06:00 in Dubai is 00:00 game time, the same clock as the site header), but the competition schedule, the VTS Admin schedule panel and the member page's phase countdown were using UTC+2, so every competition time was 4 hours off. All of them now read the game-time offset from the site clock, and the admin help text says UTC−2 in every language. **Action for superadmins:** a schedule saved before this release is 4 hours early. After this release is live, open VTS Admin → 2027 Signups, check every time in the Competition #12 schedule (or refill it), and press Save schedule again. The scheduled registration job needs no redeploy, because it compares absolute times.
- The Competition #12 schedule panel can fill a 2-week default. Pick a start date (the next game day by default) and press **Fill 2-week default**: registration runs days 1–2, the final check until the end of day 4, the growth re-upload on days 13–14 and the winners' display on days 15–16. Every phase opens at 00:00 and closes at 22:00 game time. When no schedule is saved yet the form starts with this default, and nothing is saved until you press Save schedule; the phase preview keeps saying no schedule is saved until then.
- The VTS Admin attack log's Daily and Weekly filters use the same UTC−2 game day. Between 22:00 and midnight game time the Daily filter used to jump to the next day and hide the current day's attacks, and the Weekly filter rolled over on Sunday at 22:00 instead of midnight.
- The schedule panel shows game time next to your own time: each row reads "Game 2026-10-01 00:00 (UTC−2) · Your time: …", and a live line shows the current game time and your time.
- The Artifact Power field on the Competition #12 registration form is marked "(optional)" like the other optional fields, and accepts the same range as the saved signup (up to 10^15). The OCR review rows keep the plain "Artifact Power" label.
- An Eden Hub link with an unknown sub-tab (`#edenHub?subtab=…`) now tidies the address bar to `#edenHub`, matching the landing page it opens.
- The VtsScore page requests its stylesheets and scripts with the same version stamp the offline cache stores. The build left a stale ".3.5" suffix on those stamps, so the page missed the cache and always went to the network.

## 16.5.5 - 2026-09-24

- Eden Pathing now counts the tiles a route actually occupies instead of adding up the length of every leg, so a route that crosses itself or doubles back no longer reports the same ground twice. The panel shows the occupied tiles, how many were walked twice, and an estimated pather count assuming 40 tiles per pather — the assumption is shown beside the figure because it is a planning estimate rather than a game constant. Each step shows the new tiles it adds, with the tiles it walks in parentheses when some of that ground was already counted, so the steps add up to the total. A leg into impassable terrain is filled in tile by tile, so a straight fallback line is counted as the tiles it crosses.
- Filing a complaint no longer asks a signed-in member to retype their name: the in-game name from their account is already in the field, and stays editable because the complaint may be about someone else. Filing anonymously still hides the whole identity block, so nothing is attached to a complaint the member chose to send without a name. The name is only filled in while the field is untouched, so anything the member types or clears during the lookup stays as they left it.
- The Support Work reward quota now covers the guild-master reward instead of sitting under it: with "The R5" chosen and an R5 named, a quota of 6 rewards the R5 plus 5 others, where it used to reward the R5 plus 6 and show 7 rows. The Support Work table, the announced total and the published distribution all follow. A quota of 0 still gives the reward to one player — the R5, or the top support scorer when the top support scorer is chosen or no R5 is named — so a season never ends with nobody holding the reward. Clearing a quota field now keeps that category's default instead of saving 0, and the admin hint now says that an R5 with no support work of their own still holds the reward by name.
- Clicking a reward category on the Eden season view now takes you to its table. The scroll only happened on phones before, so on a laptop the card swapped the table in below the fold and looked like nothing had happened; it now scrolls whenever the table is not already on screen. Clicking the category that is already showing scrolls to it too, instead of doing nothing.
- Reward names on the Eden season view are clickable: the final Top list names the same players as every other table on the page and now opens their detail the same way. On a phone each name is a full-height tap target, and the downloaded announcement image stays without link underlines. An unfilled quota slot keeps its plain placeholder, and so does a name with no season detail to open.
- The recent adjustments list in VTS Admin can now be filtered by which bonus or penalty an adjustment is: Banner help, Connected road, Extra effort, Merit - other, Blocked path, Toxicity, Ignored coordination, Penalty - other, and the two premium flags. Before this, a season of merits and penalties could only be read by scrolling and searching by player name. The localized category filter sits beside player search, and both filters can be combined. When nothing matches, the list says so instead of calling the season empty, and changing category starts the list from its first page.
- The Eden Hub lands on the current season again after you have used the hub. Clicking a sub-tab wrote it into the URL, and that leftover was read back as a request for that sub-tab, so one click on Royal Bounty kept the hub off the season for the rest of the session. On refresh, a leftover non-season sub-tab query is cleared so the hub returns to the season landing; direct season and ballot links and shared sub-tab links still open their named destinations.
- The Competition #12 registration form collects optional Artifact Power, matching the existing signup/rules contract. Blank entries are omitted, while an explicit zero is preserved. The Unit Specialty row now says Towers, because that is where most of it comes from and members were asking which line to read.
- The Hero Atlas **Hero Tables** and **Skins** switches no longer ignore a tap made while the Atlas is still loading: the view you picked opens as soon as it is ready.

## 16.5.4 - 2026-09-24

- VtsScore is now **Competition #12**, a pre-season growth competition. Members sign up with their BoH time slots (+8, +12, +14, +20) and Epic Showdown time slots (+10, +13, +16, +19) in order of preference, all in game time, and can opt in to the public comparison. Each player is compared with their Season 2026 data (28/29 July) once a superadmin confirms the name match; without a match, the sign-up values are the baseline. Winners are ranked by castle power growth between the baseline and the re-upload, and the comparison board shows only players who agreed to it.
- VTS Admin: superadmins set the competition's start, phase-one close, deadline, re-upload window and winners start/end in game time. A scheduled job opens and closes sign-ups and re-uploads at those instants.
- Eden Hub gained **Eden Pathing**, a route planner on the Eden map with PNG export, and Eden Map routes can be played back step by step.
- Heroes & Combos, Research & Towers, Class Development and Eden each have a **PDFs** tab that builds a printable document from your choices (season, troop, focus, paper size, level of detail), with numbered sections, repeated table headers and page numbers. Unknown values print as Unknown, never 0. Research & Towers also gained a **Buildings** sub-tab, and More ▸ Buildings opens it.
- Eden Siege fun pass: five tower tiers, armoured, swift and shielded enemies, warlord boss waves, Velo's dash and ultimate, a training wave, endless mode and a Daily Siege with the same seed for everyone. Runs end on a results screen with stars and recent runs saved in the browser, and touch players can call the next wave early. Arcade features today's Daily Siege, and the homepage shows a dismissible invitation.
- Motion: Specialization Towers draw the connectors between nodes, the research planner shows a cost curve, Arcade gives hit feedback, and combo PNGs carry a background generated from the combos.
- Fixed: setting a Specialization Towers research to 100% now buys both upgrades on the base-attribute nodes instead of stopping at 11/12. The combo PNG's "Generated by" and date lines no longer overlap the branding footer.
- The language button now shows the right language when a page applies a saved or linked language on load, on the main site and on the standalone pages.
- Specialization Towers: the step and milestone controls sit on two rows, so the inspector no longer clips its close button and the 100% preset on wide screens (1440px and up).
- Larger touch targets on phones: the standalone footer links, the tool bar's logo link, Arcade's name and refresh buttons, Eden's retry button, and the Battle Simulator's tower tabs, research nodes, setup toggle and checkboxes all reach 44px.
- VTS Admin: when a superadmin's save or load is refused, the message now says the live security rules are older than the site and names the redeploy and status commands, instead of suggesting the account is wrong. It covers vote settings, reward settings, complaints and the season registry.

## 16.5.3 - 2026-09-24

- Downloads and the Buildings planner now follow the selected site language across all supported locales, and Eden Siege has complete localized game copy for all 13 locales.
- Eden's light theme uses darker frost accents, and the vote countdown is translated instead of showing English day/hour abbreviations.
- Velo stays clear of phone content while scrolling, returns when users scroll up or focus it, and the install prompt controls meet the 44-pixel touch target.
- Velo's Eden guide, scoring and season answers now use the published Eden X2 projection, report requested-season mismatches, and never reuse X1 management-vote data.

## 16.5.2 - 2026-09-24

- One look across the standalone tools: VtsScore, Downloads, Arcade, Eden, Eden Siege, Specialization Towers and Battle Simulator share the same footer and link set, and VtsScore and Downloads gained the branded bar with Back to tools. Eden's deck button now reads Back to Tools, and the account button that was clipped in the Arcade and Eden decks has its own place beside the back link.
- More tools lists PDF downloads and Buildings; Buildings opens Planners ▸ Castle directly (#researchTowers?subtab=research&planner=castle).
- Research planner: a full visual pass — sub-tab pills, cards, styled fields, stat tiles for remaining costs, scrollable tables with sticky headers, and a progress bar per path node — for dark and light themes, phones and right-to-left languages.
- Specialization Towers: every node now shows its medal cost from the community workbook for all three troops (735 nodes each), where it used to say the cost was unknown. Repeated node names at different strengths are matched by the strength the workbook states, and five naming differences between the workbook and the planner are recorded rather than rewritten. The header wraps instead of letting the toolbar cover the page title, and it carries the site logo and name.
- Eden Operations Lab: a task board with six common jobs filtered by season stage and role, a saved three-step checklist per job, one-tap Critical/Essential/Advanced specialty routes, attacker and support counters for the chosen siege objective, links into Eden Map and Loyalty, and the data author's credit on the source cards. Eden Pathing is announced as coming soon, and the Eden Hub sub-tabs are readable in the light theme.
- Duty list PNGs no longer carry a data-sources line: they are the alliance's own records. Exports whose credit list does not fit now point to the site instead of naming only the first contributor.

## 16.5.1 - 2026-09-24

- Fixed: the site could fail to open with "This site can't be reached" in a browser whose offline cache storage was damaged. The offline helper now treats every cache read and write as optional, so the page always loads from the network when the cache cannot be used, and the fixed helper still installs and takes over in such a browser.

## 16.5.0 - 2026-09-23

- Motion and visual-craft release. Hubs gained a one-shot card entry and a pointer spotlight, tab changes cross-fade the incoming panel where the browser supports View Transitions, and the loader settles once when loading really completes.
- Confirmed actions now get a short celebration: a saved combo, a copied or shared link, and a saved Eden vote. Nothing is celebrated until the existing action has already succeeded, and reduced-motion or Save-Data sessions keep the same success text with no particles.
- The top combo result's shimmer runs twice instead of looping forever, and the open hero detail card follows the pointer with a small capped tilt.
- Heroes: the Atlas gained a season timeline. It lists the canonical hero-release seasons with hero counts that reconcile with the season filter, links each season to its shareable deep link, is a vertical list on phones, and stays readable at 320px, in both themes, and under reduced motion.
- Buildings: added Castle 26–30 direct costs across Orichalcum, gold, food, lumber, charcoal, marble and iron, plus a searchable planner for the 43 buildings and their level costs, prerequisites and final-level bonuses. Missing sheet cells remain unknown, and the sheet's mismatched aggregate total is called out.
- Room to breathe: removed unused atmosphere utilities and four dead tokens (about 3 KiB of entry CSS) and lowered the entry CSS ceiling by the measured amount.
- Docs: the 16.5.0 motion plan and its Phase 0 baseline report live in docs/plans.
- Specialization tower medal costs come from the community "Unit Specilization" workbook (Ivan & CrazyDD / ΜΟΛΩΝ ΛΑΒΕ) node by node and level by level, for all three troops and every tower row, instead of the partial transcription that covered archer VII–VIII and footman IX and left three sections incomplete. The planner now prices individual nodes and level-2 upgrades, not only the research total.
- Where the workbook disagreed with the shipped numbers, the workbook wins and the column totals drop to their real values: Column II 31,294 → 26,794, Column III 62,588 → 52,191, Column IV 125,176 → 69,782, Column V 250,352 → 71,854, Column VI 500,704 → 92,662. Column I was already correct and is unchanged, and Columns VII–VIII move by a few percent to the exact values (160,696 → 164,461 and 223,382 → 230,248). Every column total still adds up to its four researches.
- Towers IX and X are recorded from the same workbook with their node rows and totals, ready for a future column, and the source links plus the "With gratitude" panel credit the workbook's maintainers.
- The workbook, its checksum, and a review-friendly snapshot are kept in the repository under `database/`, so the data can be re-derived without touching Google Sheets.
- The site is now **RoC VTS Toolkit**, because it has outgrown the hero combo tool it was named after. Page titles, the installable app name (short name RoC VTS), the search and social metadata, the structured data, the map footer, the export watermark, and the browser tab in every language say the same name; the 11 localized titles that translated the old name now carry the brand unchanged.
- The buildings planner moved into the Planners ▸ Castle panel instead of owning a tab of its own, so the Castle planner and the Castle 26–30 upgrade costs sit together. Its search filters the list as you type, and the tool follows the light theme.
- Community Downloads is reachable from the command palette (Ctrl/Cmd+K) and from Velo, not only by its URL.
- Community prices are shown per troop. Each troop's specialization tab is read on its own, so an archer node lists the archer medal cost instead of the footman one, and a node the workbook already covers offers a "Report a wrong cost" link instead of a submission box. The "nodes with data" count counts distinct nodes rather than every transcribed row.
- Eden Siege consumes keyboard one-shot inputs once, splash hits no longer remove a living bystander, paused and finished runs stop rendering, restored pages and WebGL contexts recover safely, and removed tower rigs release their GPU resources. Its three.js chunks stay out of the shared offline shell; the page has Spanish, Russian, Arabic and Chinese copy, with English fallback for the other supported locales.
- Community Downloads: a downloads page offers English PDFs of every data breakdown — research costs, Specialisation medals, Eden tables, Dragon Master costs and the hero roster by season, kept out of the offline cache so a visit never downloads them unasked.
- Eden 2027 rewards: the reward distribution is a per-season superadmin setting — four support, ten contribution, three management and three team players by default — and the published page, the announcement card and its "Top N" follow it. The R5 always holds the guild-master reward outside the support quota, so support work rewards its full quota from everyone else.
- Eden 2027 scoring: two season multipliers — in-game contribution, and support work, which scales shield walls, pathing, banners and the form's bonus points together — and every breakdown line shows the points it adds, so the lines always sum to the score. Linked accounts gained a third "secondary" class scored at the alt weight by default, teachable nicknames (zubs → Lady Zubbs, kiji → MalakaKiji), a "link all suggestions" action, and an Accounts tab.
- Eden 2027 voting and pages: the members' and the R4/R5 results have separate public switches that work independently; duty counts open to show what each account class did; long admin tables start at ten rows; members can sign up for the season from the page, My Stats opens on their own row and the vote name fills in when their signed-in game name matches exactly.
- The 2027 registration form is back on VtsScore with a superadmin season and scoring-version picker; leadership can add and correct hand-filed signups, never overwrite a member's own.
- Issue or Complaint: members can file a bug, conduct, fair-play, alliance, missing-feature or other report with up to three private screenshots, named or anonymous; only superadmins can read or delete them, and filings are rate-limited.
- Seasons: a superadmin registry records every season. The running season can be registered, renamed, ended (a snapshot downloads first and the workspace freezes in the same write) and browsed afterwards; a snapshot can be recalled behind a dry run that writes only what changed.

## 16.0.19 - 2026-09-23

- Every player in the weighted tables opens a season view, in VTS Admin (Dashboard and Contributions) and on the public Eden page, including players with no structure hits. It shows the final rank, weighted score and reward, a bar of what the score is made of, the itemised score, and every banner, pathing and shield wall duty the player was credited with, newest first, filterable by type, each marked Main or Banner account. Alt and banner accounts open their owner's season.
- The score breakdown (the weighted score popover and the season view) lists each duty type separately for main and alt / banner accounts, with the count, weight and points behind it (for example "4 × weight 3 × 10,000 = 120,000"), shows how the demolition points were counted or that they are switched off, and lists the bonus team effort categories that make up the bonus. A summary line counts main and alt / banner duties and their points.
- Banner, pathing and shield wall cells in the weighted tables show how many of the duties came from alt or banner accounts (for example "11 · 3 alt").
- The public "Top names to review" lists have separate Most Banners Placed and Most Paths & Speed Tiles lists instead of one combined list. On wide screens the six lists sit in two rows of three; on phones they are one swipeable row.
- The Eden season page does less work while loading: on a mid-range phone profile, main-thread blocking fell from about 5.8 s to 2.4 s and the weighted table appears about 2 s sooner. Name matching no longer rebuilds its 300-entry alias table or re-checks a whole attack's player list for every player, and repeated name normalisation is cached. VTS Admin reuses the scored table while you sort, search or page it.

## 16.0.18 - 2026-09-22

- Voting has short links: roc-vts.com/vote opens the Eden X2 ballot directly, and roc-vts.com/eden opens the season. Inside the site, #vote and #season do the same through the Eden Hub.
- The Eden X2 season summary has a Vote now button while voting is open. On phones the ballot now sits right after the summary instead of below the reward tables, the section chips are one swipeable row, and the reward cards are compact.
- The Eden Hub opens the current season as a full-screen pane, lists Current Season first, keeps the open tab in view on phones, and shows one Velo button instead of two. A shared season link now opens the season instead of Royal Bounty.
- Superadmins can count one candidate's team votes for another player, such as a banner account's votes for the player who runs it. Totals, the CSV export, and public results all follow the redirect.
- The vote admin panel and the Eden X2 page title name the active season instead of always saying Eden X1.
- The duty scoring weights panel is a compact table with a points example, and the demolition setting is a clear on/off switch.
- Every uploaded banner, pathing and shield wall row has a Main / Banner switch, pre-filled from the account and the uploaded name ("Roha banner" is a banner even after it is matched to ~Roha~). A row marked Banner scores the player's Alt / secondary weight. Rows saved earlier keep scoring as before until they are edited.
- Account links, on each duty tab: link a banner or alt account to the player who runs it, or accept one of the suggested "banner" accounts with its guessed owner. Linked accounts score for their owner at the Alt / secondary weight, in the admin and on the public Eden page.
- The duty list edit window is card based with no sideways scrolling: status colors, a summary of matched, to-check and banner rows, and a save bar that stays in reach. Saved lists show a Main / Banner column.
- Paste Rows opens a multi-line paste box with a live row count. The old single-line prompt dropped line breaks, which ran pasted rows together.
- Pasted contribution rows keep small totals (646, 361) and ignore digits that belong to a name ("HarDen*2012"); previously such rows were dropped or misread.
- The public Eden page now uses the duty weights and the demolition setting the admin publishes with the season. Seasons published before this keep the page's previous behaviour.
- Team Players Vote is simpler: one status strip, two numbered steps, a check and a clear button inside each confirmed name, and member search that ranks decorated and shorter names correctly ("Kik" finds Kika, "lo" finds LOONY first).

## 16.0.17 - 2026-09-22

- Pather and banner cells now count one duty per player family, so Lady Zubbs and her Zubbs account no longer turn seven duties into ten. The admin list summary follows the same rule.
- Eden X2 management rankings now read the current Google Sheet's `VoteResults` tab. Kiji, Loonly, Redbull, stylized ANGEL, and Victoria/Kika names resolve to their player families.
- Superadmins can choose whether demolition points contribute to dashboard totals while keeping demolition activity visible.
- Superadmins can delete an individual Eden X2 voting ballot from the admin results table. The ballot is removed from totals and a deletion is recorded in the immutable edit history.

## 16.0.16 - 2026-09-18

- Shield Wall lists can now be uploaded as screenshots, the same way Banner and Pather lists are: an Upload Image button, a drop zone and a scanning indicator, in all twelve admin languages. Before this, Shield Wall only took typed or pasted names.
- Shift headings in a Shield Wall list ("Morning", "Evening:", "Night", "Shift 2") now become the row's group instead of being read as a player called "Morning". A player on both shifts keeps a row, and a Shield Wall credit, for each one. The image reader was also told to keep those repeats instead of removing them as duplicates.

## 16.0.15 - 2026-09-17

- The Eden X1 and X2 pages load 142 KiB less CSS (805 to 663 KiB on desktop). Both import the admin dashboard stylesheet for weighted-contribution detail, so they had been downloading every admin panel style as well. The 1,144 rules no Eden page can match now live in css/ocr-dashboard-admin.css, which only VTS Admin loads, in its own chunk directly after the shared rules so the admin cascade is unchanged. A computed-style comparison of more than 23,000 elements on Admin and both Eden pages, at desktop and mobile widths, found no differences beyond animation timing.

## 16.0.14 - 2026-09-16

- Fixed the mobile bottom dock slicing its own labels. "Heroes & Combos Hub" wrapped to three lines inside a pill that hides overflow, so the last line rendered as cut-off letter tops; labels now clamp to two lines with an ellipsis and fit.
- Fixed hero card badges overflowing their card at 375px, where 111px of chips had 82px to sit in and the season chip, skin chip and PAID pill collided over the portrait. The chips shrink below 480px and the paid pill keeps its gem without the word.
- Styled the admin suggestion filter row, which shipped in 16.0.9 with no CSS at all, so the filter pills sat on top of the "Show" label. Show all and Approve all also stayed on screen with nothing to act on, because a dashboard rule outranked the browser's own [hidden] handling; a dashboard-wide guard stops that recurring.
- That guard also restores two hidden states the same specificity bug had been defeating: the superadmin-only dashboard navigation no longer renders for admins who are not superadmins, and Publish and Unpublish no longer appear on an archived workspace that cannot accept either.
- Eden X2 scoring: Kika's two decorated main-account spellings now pool into her family, and Take Ur Shin, the account now named Anne, pools into Anne's family together with its conduct penalty. That leaves no answered name scoring for nobody.
- Banner, Pather and Shield Wall review rows have an "Add name" control for a target that used two banners. It adds a second row for the same target, time and group; when the uploaded cell already holds two names ("Anne, Roha") the row splits between them. Comma-separated cells also credit each named player when scored.
- "She selkie", La Scimmia's Viber name, now resolves to La Scimmia in duty lists.
- Image uploads now fall back to the second Qwen (DashScope) key when the first account is out of balance, instead of failing while a funded key sat unused. The OCR worker is redeployed with the fix.

## 16.0.13 - 2026-09-15

- Added the Class Development Hub: the four L96 class roadmaps (Raider, Farmer, Trader, Craftsman) with a next-reset navigator and each sheet's red reset priorities, all re-read from the source sheets. Farmer's late priorities had been shifted one checkpoint, and Craftsman's carried no reset levels at all.
- Added the Eden Operations Lab to the Eden Hub: specialty route planning, Honor needed for levels 1–143, Honor Boost against Special Training, building material costs with discounts, Coalition Camp tiling and objective staffing, with CSV, PNG and plan exports, in all twelve Eden languages. Fortress costs are transcribed from the sheet rather than derived from Workshop costs, and discounts round up as the sheet does.
- Added DM equipment guidance: offensive and defensive six-piece priorities and the set-bonus do's and don'ts.
- Corrected the Lofty Warrior research data: the final Might tier is 40%, three level-2 costs are 840, and the Archer and Cavalry research names are back on the right troops.
- Eden X2 demolition and duty credit no longer score for nobody. OCR spellings that split one player across contribution and demolition rows now join their account, which returned about 3.5M demolition to weighted scores; one row read twice from overlapping screenshots is counted once; and a duty cell naming two players ("Kika + DVD181", "Kika & loony") credits both. Owner-confirmed X2 duty names and banner owners now score for the right player (Immortal is blaze banner 2, both Blaze banners pool into Blaze, the MasterVj and MalikaZena banner accounts pool into their owners, and "(Zubbs)" notes credit Lady Zubbs), which leaves no X2 duty credit unassigned.
- Banner and Pather uploads in Eden X2 suggest names again, and an operator note in a duty cell earns credit when it names a player the season already knows. Both asked a roster that X2 never had; they now use the names the season already holds.
- Eden X2 no longer shows Eden X1's management winners as its own. The R4/Management names come from a single Google Sheet that covers all of Eden rather than from a season's own documents, and that loader was the one results path not gated on the season's Show public results setting. X2 was displaying X1's winners while holding zero votes of its own. The sheet is now read only once a season publishes its results, so a season stays blank until its vote is actually opened and counted.

## 16.0.12 - 2026-09-08

- Fixed every duty weight save failing with "Missing or insufficient permissions". The weights document shipped without a Firestore rule, so it could be neither written nor read. Admins may now read it and superadmins alone may change it, and its shape is validated rather than trusted, because a number in it multiplies real scores.
- Fixed pathing points missing from Alliance View totals. That table recomputed duty points from the raw counts at a flat value, discarding the weighting it had already been handed, so pathing on a main scored 10,000 instead of 30,000. It now uses the computed points, keeps the flat fallback for rows that predate the weighted model, and still adds bonus team effort at the flat rate.

## 16.0.11 - 2026-09-08

- Duty points are now weighted by activity and by which account performed the duty, replacing a flat value that made a banner from a throwaway alt worth exactly what a main was worth. Defaults are banners 1 for a main and 0.5 for an alt, pathing 3 and 1; shield walls stay at 1 for both until someone decides otherwise.
- Added a superadmin editor for those weights, stored per Eden workspace so retuning the season being played cannot restate a finished season. Saving recalculates the season immediately, past entries included, because duty points are derived at render time rather than stored.

## 16.0.10 - 2026-09-07

- Added the X2 Lobby structure to structure uploads, expected at 700,000. Lobbies are named for a hero, so "Lobby of Beowulf" and any other hero all resolve to Lobby, and like Stronghold they carry no level.
- Corrected the expected durability of a level 4 gate from 2.5M to 1.5M. The wrong figure flagged correct uploads as mismatched on every Lv4 gate.

## 16.0.9 - 2026-09-07

- Admin suggestions now open on the pending queue, ten at a time, with filters for pending, approved, rejected or all, and a control to show the full filtered list. A season of decided suggestions no longer buries the few still waiting on a decision.
- Added Approve all, which approves exactly the suggestions on screen. It asks once, naming the count, reloads once instead of per row, and reports how many succeeded if any fail part-way rather than claiming a clean run.

## 16.0.8 - 2026-09-07

- The VTS Eden Hub season tabs now name their season — "Current Season · Eden X2" and "Previous Seasons · Eden X1" — in all twelve Eden locales. The names come from the workspace registry, so opening a new season is one flag in that registry rather than an edit in every locale pack.
- The season being played is now the hub's landing tab, with the Royal Bounty guide as the fallback when no season is published. The guide opens first and the hub upgrades to the season once the publication check clears, abandoning that upgrade if you have already picked a tab yourself, and the wait is bounded so an unreachable backend simply stays on the guide.

## 16.0.7 - 2026-09-07

- Allowed VTS Admin to reach the setUserRole Cloud Function. With the SDK-instance fix in place the callable finally resolved, and the browser then refused the connection: admin.html's Content-Security-Policy never listed cloudfunctions.net, though index.html has always listed the same origin for the All-Star and VtsScore endpoints. Role grants work end to end now, and a test requires any page that calls a Cloud Function to allow its origin.

## 16.0.6 - 2026-09-07

- Removed the dead Firebase importmap from the Home, VTS Admin and VtsScore pages. It pinned firebase/* to gstatic 11.6.1 and resolved nothing — every page here is a Vite input, so bare specifiers are rewritten at build time — but it stood ready to load a second copy of the SDK beside the bundled one, which is the mismatch that had just broken every role grant. A test now refuses both an importmap in any page and a Firebase SDK fetched over the network from anywhere under js/.

## 16.0.5 - 2026-09-07

- Fixed every role grant in Users & Roles failing with "Service functions is not available". The setUserRole bridge loaded firebase-functions from the gstatic CDN while the app itself is built from the bundled SDK, and a CDN module is a separate instance of @firebase/app: it registered its functions component into its own container, so the lookup against the bundled app found nothing. It now loads through the same firebase-sdk.js door as every other Firebase surface, and a test pins that no module may fetch a Firebase SDK over the network.

## 16.0.4 - 2026-09-07

- Fixed sign-in reporting a failure after it had already succeeded. The profile re-render shared one try/catch with the sign-in call, so a Firestore hiccup while loading the freshly signed-in account announced "Something went wrong. Try again." on the sign-in form. Members read that as a rejected password and reset credentials that were never wrong. The refresh and the post-sign-in navigation now fail independently and only log.
- Unrecognised sign-in errors now name themselves. Every distinct failure used to render as the same bare sentence, so a screenshot could not distinguish a network drop from a permission error. The translated sentence now carries the error code; the raw Firebase message is still never shown.

## 16.0.3 - 2026-09-04

- Documented the X10 and X12 season brackets in the Manual Builder and Combo Generator filters. X10 is an optional intermediate season some Rise of Castles states run and Eden never has, carrying two free heroes, no paid heroes and no new research; X12 gathers the X9 through X12 heroes, and the default ladder still jumps X8 straight to X12.
- Added a Select all control to both season filter strips. It fills every season in one press and returns the strip to its own defaults on the next, so the filter is never left empty.

## 16.0.2 - 2026-09-04

- Rebuilt the Towers Specialization summary as full-width bands. The panel laid its title, button, hero plan and stat tiles out as one wrapping row, so the 478px-tall plan left roughly 460px of empty background beside the 46px title; title, stat bar and plan now each span the panel. The stat tiles share the row instead of hugging its left edge, and the plan's decision strip uses four equal columns instead of three narrow ones and a 971px-wide last cell.

## 16.0.1 - 2026-09-04

- Restored the X12 research season selector. All 30 Charge nodes are editable in a list without invented topology or unlock rules; Defense retains all 29 nodes and now discloses the source's conflicting cost totals.
- Fixed the research planner re-normalizing already normalized families and silently replacing their costs with zero. X12 estimates retain their unverified status while source gaps remain.
- Renamed Codex to Hero Tables across supported languages. Restored hero-detail opening and keyboard return focus, kept deselected season filters reachable, explained combo-derived ratings, and hid empty duel sections.
- Added a shared local portrait-unavailable image for the X10/X12 heroes whose artwork has not yet been supplied, preventing broken images across roster consumers without misidentifying their portraits.

## 16.0.0 - 2026-09-03

- **VTS Player Alias Reconciliation**: Folded decoration, whitespace and case variants of the same account into one identity across leaderboards, contribution matching and weighted scoring, adopting Moldo1313 and D O F F Y as display names. Sixteen owner-confirmed merges join spellings whose letters differ — FALLEN across eight homoglyph forms, Made3110 across nine prefixes, Dobby, пупОк, Shabir and the rest — recovering demolition points that had been stranded on unmatched spellings. Just as importantly, accounts previously folded into their owner are now separated: DvD18 / DvD18 x2, BOiiE / BOiiE BANNER, ANGEL / Angel Banner and the Kika main, alt and banner accounts each score independently. Matching stays exact after normalisation, with no fuzzy or confusable fallback, and new OCR spellings must be confirmed before they resolve. Historical attack rows are unchanged.
- **CSS Token Authority & Theme Refactor**: Established centralized theme token authority across dashboard and Eden surfaces, retiring ~357 redundant override rules while maintaining strict net-negative route CSS budgets. Normalized colliding 768px responsive boundaries and enlarged touch targets. Tokenized the account/profile surface, the command palette, the AI drawer and the Royal Bounty guide so light theme resolves through the token chain rather than hand-written overrides.
- **Seasons & Roster Expansion**: Landed X10 and X12 season scaffolding and integrated the nine free plus two paid heroes into the canonical roster (expanding the roster from 78 to 89 heroes), with tower profiles for the paid pair and synchronized Firestore security rule allowlists and caps. X10 is an intermediate bracket carrying only Healer and Hellfire; the research ladder skips it entirely and runs X8 to X12.
- **Codex Data Platform**: Introduced a scalable dataset pipeline with pipe-delimited source tables, gzipped on-demand payload streaming, strict provenance verification, and hero alias quarantine protection.
- **Hero Atlas Codex & Field Data**: Added unified multi-table Codex browsing (Free, Paid, Skins+Paid), full 1–8 skill drawer inspection, and the Battle Simulator Field Data evidence panel with match resemblance metrics.
- **Progression Planners & Preset Engine**: Shipped the unified Research Cost & Progression Planner, Castle Development Planner, Stamina Projection Calculator with shareable alliance operation cards, and a shared Specialty Preset Engine with cross-tool adapters.
- **X12 Research Trees**: Imported X12 _Melee Legion - Defense_ (with 29/29 screenshot-backed layout positions) and _Charge_ (with explicit absent-tree gap handling) into the tech database, advancing the research season ladder to X12.
- **Localization**: Attained 100% key parity across all 13 supported languages for core, atlas, battle simulator, and planner surfaces.

## 15.0.15 - 2026-09-01

- Restored the missing More action to the fixed mobile navigation so Arcade, Battle Simulator, DM Materials, Strife, YouTube, and VTS Admin remain reachable from phones.
- Compacted the mobile header, kept the inline account control in the utility row, and preserved full-size controls down to 320px without the stray third row.
- Updated the public VTS leadership badge roster: Loony is now R4, while Zubbs no longer receives the R4 badge; Zubbs aliases remain grouped for historical records.
- Added each player's structure demolition to Weighted Total Contribution at a temporary 1:20 rate, so 1,000,000 demolition contributes 50,000 weighted points for every admin role.
- Moved substantive Velo requests to DeepSeek Reasoner with a verification round and a larger shared reasoning/output budget; short standalone questions still use the fast chat model.
- Updated the compatible frontend CSS toolchain to Autoprefixer 10.5.4 while retaining the Node 20-compatible cssnano 8 and Vite 6 build path.

## 15.0.14 - 2026-08-28

- Signing in now returns you to the tool you came from instead of leaving you on the account page, and new accounts finish onboarding before being redirected.
- Fixed the mobile account chip covering the theme and language buttons; on phones a tap on the theme toggle opened the account page instead of switching theme.
- Rating every player is now required when filing a BoH match result, and the scale is shown as "/ 10".
- A refused save now says the server rejected the write and the security rules may be out of date, instead of claiming you are not signed in.
- Fixed the language coverage report claiming 26 missing translations per locale that were in fact already translated.
- Corrected stale version labels on the account, VtsScore and maintenance pages, and gave the 404 page a mobile layout.
- Removed the retired Eden X1 links from the admin header and footer.

## 15.0.13 - 2026-08-26

- Added bulk row pasting to Bonus Team Effort so conduct adjustments can be entered as `player | points | reason` lines in one action.
- Added admin-submitted team conduct suggestions with visible attribution and a super-admin approval or rejection workflow.
- Restored VtsScore as a dedicated super-admin leaderboard tab and replaced the legacy All-Star command center with the focused BoH match-results workflow.

## 15.0.12 - 2026-08-18

- Reworked the playbook Day 1 route around the loyalty build: unlock and build the Assault and Guardian Fortresses before resetting, run the all-Green Frontline Workshop honor setup, then reset into the Blue tree (left & right) for loyalty and processing; tile Farm, Marble, and Ale nodes for Coalition Base Camp upgrades, and stay in the loyalty build for the first weeks before switching to an alliance role.
- Replaced the Eden Tips & Guides screenshots with the actual in-game specialization captures: Demolition, Speed Tiling (main plus the optional 14–20 Blue reference), Structure Honor (40 Green), Tiling Honor, and Fortress Unlock.

## 15.0.11 - 2026-08-18

- Fixed a crash in the Artifact calculator that showed “Artifact Calculator failed to load” whenever heroes were selected in the generator (or synced from an account roster); the Sword path planning now reads the analyzed hero mechanics correctly.
- Fixed the Artifact tree board image on the live site, which loaded from a doubled asset path.

## 15.0.10 - 2026-08-18

- Fixed the Eden Playbook Week 1 “Balancing Income & Production” tool link so it reliably opens the Eden Loyalty subtab instead of staying on the playbook when a stale subtab intent was present.
- Reassigned the DrThunder in-game route screenshots across the playbook timeline: Day 1, Day 2, and Week 1 now share the two route references, and the Role entry no longer repeats them (full routes remain in Eden Tips & Guides).
- Improved the Loyalty Targets layout with centered copy, tighter centered income-jump cards, a gradient card accent, and balanced spacing.

## 15.0.9 - 2026-08-18

- Reworked Artifact node leveling with direct numeric entry, −5/−1/+1/+5 controls, and a one-click prerequisite-aware MAX action that funds only the required path before maxing the selected node.
- Improved the Artifact inspector layout for faster desktop and mobile use while preserving keyboard access, RTL, and dark/light themes.
- Added a hero-targeted Sword path driven by the heroes selected in Heroes & Combos, their analyzed skill mechanics, a prerequisite-valid node order, board step markers, and exact-node share links.
- Added the interactive DrThunder Eden Loyalty Playbook with separate day/week and topic-guide flows, six specialization-role references, a responsive HTML income table, detailed poison strategy, 13 contextual in-game visuals, responsive themes, deep links, and prominent original-author credit.
- Added a global “Share this exact view” control and canonical subtab/section URL state so tool, Artifact-node, and Eden Playbook links can be passed directly to other players.
- Clarified navigation status with Hub badges on primary destinations plus Beta/New badges on Towers, Artifacts, Eden Playbook, and Royal Bounty Eden X2 subtools.

## 15.0.8 - 2026-08-18

- Added the official Royal Bounty Alliance 2.0 Aiding Skills overview to the Eden X2 bounty guide, with responsive sizing, accessible context, and source credit to riseofcastles.net.
- Optimized the reference image for fast mobile loading while preserving the original in-game text and visual detail.

## 15.0.7 - 2026-08-18

- Corrected the X2 Artifact tool to make **Sword of Judgment** the current default instead of the not-yet-available Redemption Grail.
- Added the complete 33-node Sword tree with exact level costs, prerequisites, stage layout, Sword Emblem and Artifact Soulstone totals, node icons, and in-game Sword artwork.
- Kept Redemption Grail data available for a future release without presenting it as current X2 content.

## 15.0.6 - 2026-08-18

- Replaced the Artifact board's synthetic gradient with the exact in-game Redemption Grail capture embedded in the source sheet, including its Grail silhouette, ruins, node rings, and branching frame.
- Refined the mobile tracker into a centered, pannable game board with the board before the inspector, compact two-column resource totals, cleaner actions, and level badges shown only for the selected or upgraded nodes.
- Preserved readable dark and light surfaces, 44px mobile node targets, keyboard focus, and the existing 40-node calculation and account-sync behavior.

## 15.0.5 - 2026-08-18

- Added the new **Artifact Calculator** subtool under the Research & Towers Hub with full support for **Artifact One: Redemption Grail**.
- Transcribed all 40 nodes across 4 tiers directly from the community research database: Skill 1 (Sacred Light, 10 levels RGE), Skill 2 (Sacred Flame, 20 levels RGE), Branch 2a/2b Apex (Holy Grail & Enhanced Grail, 25 levels RGE each), and Skill 4 (Divine Radiance, 50 levels RGE), plus 35 Artifact Soulstone (AS) upgrade nodes with accurate costs (11,707 total RGE, 107,280 total AS).
- Recreated the Redemption Grail's in-game branching board as 40 interactive gold-framed nodes, with exact Emblem and Artifact Soulstone icons, per-node level controls, resource totals, search highlighting, tier shortcuts, permanent-attribute tracking, account sync, and responsive light/dark layouts. ETA estimates are intentionally excluded.
- Added separately sourced Unit Specialisation VII–IX medal evidence without introducing the unrelated Royal Tech Books feature or inventing values for blank spreadsheet cells.
- Localized the complete Artifact interface across all 13 supported languages and added keyboard, focus, touch, reduced-motion, RTL, and screen-reader support.

## 15.0.4 - 2026-08-17

- Fixed the VTS Admin mobile dock covering half the screen. The grouped season rail kept its in-page grid layout inside the fixed bottom dock, stacking every group's buttons and pinning a 400px panel over the content; the dock is now a single scrollable row that keeps the group labels and clears the reserved bottom padding on both the season and Alliance sides.

## 15.0.3 - 2026-08-17

- Renamed Royal Bounty Alliance to Royal Bounty Eden X2 across the Eden Hub: the guide's hero title and credits, the hub sub-tab, the command-palette entry and every locale now carry the season name.
- Removed the admin username and password form. VTS Admin now runs entirely off your VTS account: the gate links into the normal sign-in flow, and access is decided by the admin claim on whichever account you are already signed in with. A shared admin login meant a single identity for everyone who knew it, so no admin action could be attributed to a person.
- A signed-in account without admin access is now told so plainly and pointed at an R5 to request it, instead of being shown a sign-in it has already completed.
- The admin claim is re-read with a forced token refresh at boot, so an account promoted moments ago gets in immediately instead of waiting for its old ID token to expire.

## 15.0.2 - 2026-08-17

- Fixed the reversed typing in Users & Roles: the member search no longer rebuilds its own input on every keystroke, so the caret stays put and characters land where you typed them, and it now shows a live "showing X of Y" count.
- Superadmins can now list every member profile in Users & Roles. The Firestore rules previously limited `users/{uid}` reads to the account owner, which silently emptied the roster; superadmin read access is now granted alongside self-read.
- The account chip now says "Superadmin" with its own violet badge when you hold the higher claim, instead of showing both roles the same gold "Admin".
- Locked the whole Alliance management side of VTS Admin — Alliance View, All-Star BoH, Throne Buffs and Users & Roles — behind the superadmin claim. A plain admin no longer sees a nav row whose tabs would all refuse them.
- Gave the Throne Buffs tab its stylesheet: one compact header row for the week picker, slot badges and actions, a bordered assignment table with the title icons and effects, pill badges for slot counts and duplicate warnings, styled history search results, and a rotation fairness table. It ships as a lazy CSS chunk with the tab instead of padding the dashboard bundle.
- Rebuilt the desktop admin navigation layout: each tab group is now a single compact row of mono label plus content-sized pills instead of three narrow columns of stretched buttons, which had wrapped every group into a tall stack and pushed the page content far below the header.
- Styled the Users & Roles roster: search toolbar with live count, tone-coloured save status, compact member rows with stacked name and account id, and touch-friendly toggle rows on phones.

## 15.0.1 - 2026-08-16

- Split VTS Admin into two sides. Alliance management now holds Alliance View, All-Star BoH and the new Throne Buffs tab, and sits deliberately outside the Eden season scope, so a season rollover never moves or clears it.
- Added the Throne Buffs assignment tab: pick any week, assign the nine throne titles to members with optional reasons, watch the rotation fairness table flag who is overdue, search past weeks, and export the week as a PNG card.
- Added the Banners Planner groundwork: a 19-banner alliance catalog transcribed from the retired planning sheet, plus the pure planning model that normalizes weekly event blocks and tracks banner usage, pilot workload and banners that silently dropped out of a week.
- Added Vialfiend to the Strife monster lab with its four skills verbatim from the game: Death's Aura, Intimidate, Demon Wraith and Power of the Legion.
- Removed the Velo runner sprite that travelled along the loading bar; the loader keeps its identity art and the progress bar still animates.
- Embedded the Eden X2 season page and Previous Seasons into the Eden Hub without their standalone chrome, and fixed the white-on-white workspace select and the cramped admin command strip on mid-width screens.

## 15.0.0 - 2026-08-15

- Added the Eden X2 season workspace. Eden X1 becomes a read-only archive that stays exactly as it was, while X2 starts empty in its own isolated space, so a new season never overwrites the last one.
- Added a public Eden X2 page that only ever shows what an admin has explicitly published. Before publication it says the season is not published yet instead of showing an empty scoreboard, and it appears in the Eden Hub only once it is live.
- Reorganised VTS Admin around what actually changes each season. The Eden workspace switch now governs only the season surfaces; All-Star BoH sits in a separate Standing programs area that a season rollover never touches.
- Added an Eden workspace command strip with the season selector, its draft or published state, and safe publish, unpublish and snapshot actions. The archived X1 season stays viewable and exportable but refuses every change.
- Added the Throne Buffs weekly assignment groundwork: the nine throne titles with their real effects, weekly assignments with optional reasoning, and rotation fairness that tracks who has held which buff and how long ago.
- Shipped the nine Throne title icons in `images/throne/`, cropped from the in-game Province panel. A slot whose icon file is absent still falls back to its two-letter initials, and the Emperor's effect list stays empty until its in-game tab is captured.
- Rebuilt the Towers planner around a path decision card that names the mode, tower, chosen preset and next upgrade at a glance, and moved the long hero mechanics into a collapsed Hero synergies panel.
- Rebuilt the Skins sub-tab with a skin gallery and tier guide, including search, type filters, real skin art, and a jump from any gallery card straight to that hero.
- Reworked Eden Loyalty and DM Materials on phones and tablets: single-column loyalty inputs, readable type, larger tap targets, and an equipment grid that no longer squeezes six columns onto a small screen.
- Removed the VtsScore pill from the navigation rail and promoted DM Materials in its place; the VtsScore page itself is unchanged and every existing link still works.
- Signed-in members now see their account on the admin deck, with a sign-in that returns them to the page they came from.

## 14.3.9 - 2026-08-14

- Combined Manual Builder, Combo Generator, Hero Atlas, and skins into the new Heroes & Combos Hub. The generator is its default view; Heroes and Skins are separate hub sub-tabs, while existing deep links keep working.
- Combined Tech Research and Towers Specialization into the new Research & Towers Hub, opening on the Towers planner by default and preserving both legacy routes.
- Reworked the Towers planner around exactly two paths ? Siege / Rally and Field (Non-Siege) ? with paid-hero presets, owned-hero controls, clear 1/32 path numbering, and full troop coverage.
- Made Royal Bounty the VTS Eden Hub landing page, with its visual 9-hero guide, mission/commission loop, Aiding Skill rules, and a one-click return to the Eden map.
- Completed the public app locale contract across every shipped language and updated Velo?s tower, hero-path, and Royal Bounty guidance.

## 14.3.8 - 2026-08-13

- The Combo Generator now opens in skin mode. Skin icons, skin toggles and skin-aware combos are on by default; the toggle still turns them off.
- Hero cards in the generator now stay in seasonal order (S0 first, X2 last) instead of floating heroes that own a skin to the top, so a hero stays where you expect when you switch skin mode on or off.
- Replaced Beowulf's skin icon with a clean portrait crop, without the level and name overlay from the old capture.

## 14.3.7 - 2026-08-13

- Brought back the full Specialization tool inside the main site. The tab is the interactive planner again, not a summary card that sends you to another page.
- Moved the suggested routes and the easy medal fill onto that tab, so both surfaces now offer the same tools and share the route you pick.
- Fixed the Combo Generator hiding its best combos. A hero with a "recommended" skin no longer removes a combo from the normal list; only a combo that truly requires a skin is held back for skin mode. The top of the list now matches the ranking, starting with Alexander / Bleeding Steed / Theodora.

## 14.3.6 - 2026-08-12

- The Specialization tab on the main site is now a thin summary card that links to the full standalone planner; the duplicate in-tab graph renderer is gone, and the community node-data submission section stays on the main site.
- Added a local Towers dev/test loop: `npm run towers:dev`, `towers:test`, and `towers:check` run only the Specialization Towers unit slice and every Specialization browser spec, so a Towers change can be checked in about half a minute instead of a full smoke run.
- Repaired the hero combos list after recent direct edits: three hero names that do not exist in the roster (Rozen, Jeane, Beast Queen) are corrected, and four combos that had been added twice are back to a single entry each.

## 14.3.5 - 2026-08-11

- Added Spenders and F2P suggested routes to Specialization Towers. Picking one numbers every research in order and marks the next one to take, and the choice is remembered.
- Added an easy medal fill toggle to Specialization Towers, with 25/50/75/100% quick fills so medals can be recorded without stepping through nodes first.
- Node data contributions now require a signed-in account and are credited to it, which also removes the per-node contributor field so a whole column is just one number per row.
- Added the exact in-game node topologies for Encounter Battle IV, Cavalry Training VII and Neat Formation III, including the three battle-row loops that make up Neat Formation III.
- Corrected Army Breaker to season X1 and Defender to the Archers troop type.
- Raised the minimum copies for free X1 and X2 heroes to 22; paid heroes stay at 14 and the maximum is unchanged at 34.
- The Combo Generator now opens with every season from S0 to X2 selected instead of just S0 and S1.
- Ranked the all-skins Rozen Blade / Ramses II / Beowulf lane above the no-skin Immortal Guardian / Ramses II / Beowulf lane.
- Tightened the research calculator tree spacing and replaced the empty inspector panel with a live summary of tree progress, completed nodes and the next available node.

## 14.3.4 - 2026-08-10

- Added a spent total to the research calculator, so each tech tree now reports how many War Badges and Courage Medals you have already invested next to how many are still remaining.
- Kept the tree footer naming its real currencies once a tree is fully maxed, instead of collapsing to a generic resource row when nothing is left to buy.
- Made partially levelled nodes look the same in every tech tree. Trees using the card layout only ever showed "maxed or not", so a half-finished node was indistinguishable from an untouched one; they now use the same idle, in-progress, and complete states as the rest of the trees.

## 14.3.3 - 2026-08-10

- Rebuilt the hero combos database as one plain ranked list. Every entry is now just the three heroes plus an optional skin code and an optional note, replacing the imported tier-and-score format that came from the external combo datasets.
- Limited the combos database to heroes from seasons up to X2 and removed the 82 imported formations that depended on X8 heroes, leaving 203 ranked combos.
- Fixed the two promoted top-rank combos being listed twice, which rendered duplicate "Use this counter" buttons in the counter panels.
- Added database guards so a combo can only use known hero names, can never reintroduce an X8 hero, can only carry the heroes/skin/note fields, and can never be listed twice with the same heroes and skin code.

## 14.3.2 - 2026-08-03

- Upgraded Velo to the smarter gemini-3.5-flash model while keeping the lighter model for short chat turns, so simple questions stay fast and big questions get better answers.
- Added Velo retry support that automatically falls back to the alternate model when the first request is rate-limited or the service is unavailable.
- Gave Velo three new capabilities: live Arcade leaderboards for all five games, All-Star BoH public mechanics and scoring, and the public VtsScore power-field contract.
- Expanded Velo's output limit and tool budget so answers can include compact markdown tables that stay readable on phones.
- Added a copy-answer button to completed Velo replies, plus table-aware rendering for tool-generated data.
- Enabled Velo's active-tab context so follow-up questions know which tool page you are looking at.
- Expanded the hero combos database with 32 curated A/B/S-tier formations from the public Rise of Castles community dataset: 7 new no-skin base combos (led by Alexander / Bleeding Steed / Theodora) enter the shared generator, and 25 skin-mode formations (e.g. the all-skins Alexander / Bleeding Steed / Theodora and Boudica / Jade Eagle / Ramses II lanes) join the skin-mode pool.
- This release requires the Worker deploy (`workers/ai`) to ship together with the browser bundle.

## 14.3.1 - 2026-07-29

- Replaced the generic VtsScore failure banner with specific messages for every secure-service outcome: rate limits (with the wait time), oversized screenshots, service outages, unsupported image types, locked accounts, closed signups, and rejected requests.
- Appended the machine-readable error code to VtsScore failure banners so member screenshots identify the exact failure for support.
- Restored the stable captured sign-in reference for the All-Star secure client on the VtsScore and BoH pages.

## 14.3.0 - 2026-07-28

- Corrected VtsScore to OCR, review, submit, and compare the complete nine-field power breakdown instead of a single Total or Dragon Power value.
- Added editable per-field OCR review with confidence context for Total, Troop, Building, Technology, Hero, Dragon, Unit Specialty, Artifact, and Royal Tech power.
- Added migration-safe VtsScore storage: new uploads use the full versioned contract while earlier one-field uploads remain visible as incomplete and require re-upload.
- Expanded the All-Star admin comparison to show sign-up, final, and growth values for every power category.

## 14.2.20 - 2026-07-27

- Corrected VtsScore OCR and review to submit Total Power rather than Dragon Power while preserving the deployed secured endpoint contract.
- Replaced the browser datalist with ranked closest-name search across every eligible All-Star signup, including keyboard selection.
- Added six complete VtsScore languages, Arabic RTL, and accessible light/dark theme controls with improved form and button contrast.
- Updated the All-Star admin growth table to compare sign-up and final Total Power while retaining the original Dragon-based reward tiers.
- Raised aggregate JavaScript and Pages artifact budgets by 20 kB for the complete VtsScore locale packs.

## 14.2.19 - 2026-07-27

- Added the focused VtsScore page for Competition #11 final Dragon Power re-uploads, with a searchable All-Star signup selector and one-image OCR review.
- Added a secured Auth, App Check, and member-grant verified score endpoint that stores confirmed numbers and bounded OCR audit metadata without retaining screenshots.
- Added an All-Star admin VtsScore stage comparing sign-up and final Dragon Power, growth, percentage, original reward tier, and missing uploads.

## 14.2.18 - 2026-07-27

- Added a guided All-Star admin team builder with semantic action colors.
- Added safe player display-name and total-power corrections, plus reasoned base-score overrides derived from occupied team seats.
- Added atomic import for one to six role-plan files or a complete six-team bundle, plus admin export of every team plan.
- Polished member event progress with a connected timeline, selected-milestone state, accessibility improvements, and reduced-motion behavior.
- Rebuilt account creation as provider-first authentication followed by a focused private-profile confirmation step, with direct Google sign-in, a referral dropdown, and dismissible timed notices.
- Improved Specialization Towers light-theme MAX, UNMAX, zero-progress, and disabled-state contrast with consistent semantic colors.
- This release does not change the Firestore rules or schema; production rules deployment remains separate for the existing UID/playerId 403 fix.

## 14.2.17 - 2026-07-27

- Improved the All-Star BoH Mapper workspace action hierarchy with distinct colors for importing, validating, opening team plans, saving team edits, and publishing.
- Added strict per-team Stage-1 role-plan JSON preview and draft import, with exact player matching and 120 canonical personal instructions.
- Added one explicit publication-scope control for team lists, plan updates, or an atomic combined release.
- Added a draft-only announcement composer and clearer schedule controls for adding, duplicating, reordering, clearing, hiding, and validating public milestones and team times.
- Redesigned the member announcement and event schedule with editable release copy, team accents, a connected animated timeline, accurate next-event countdowns, and reduced-motion support.

## 14.2.16 - 2026-07-26

- Fixed the All-Star published-player Firestore contract so UID and playerId identity fields remain consistent.
- Replaced the Admin All-Star five-stage Team Builder/Plans wizard with a mapper-first workflow.
- Added explicit manual reconciliation from unmatched mapper names to fresh verified signups.
- Added five-phase personal plans with connected 5x5 tower routes, player-specific crystal and Battle Merit assignments, and paired minute-3-or-later substitutions that preserve the ten-player field limit.
- Added private per-team resource, skill, building-buff, and substitution editing without exposing draft-only identities or tactics in player publications.
- Added independent editable Battle Simulator profile drafts for Side A and Side B, including a visual Specialization Towers board, selective source application, and aligned header controls.

## 14.2.15 - 2026-07-26

- Made the approved All-Star BoH mapper exact view the source of truth for ranked team order, role distribution, command roles, and explicit main or backup deployment.
- Added member My Orders, Team Plan, and Map Briefing views with shared four-phase teleport, crystal, roster, duty, and real-map context.
- Reframed the admin team workspace around mapper preview, draft save, review, validation, and announcement while retaining legacy balancing tools as advanced compatibility controls.
- Added a Battle Simulator saved-profile checklist that validates Research, Equipment, and Specialization Towers before explicitly importing those automatic sources into either side.
- Redesigned Account & Profile into responsive Profile, Privacy, and Account settings sections with a clearer create/sign-in flow.
- Added safer dirty/save handling, required-field reveal, localized save and error states, counters, and RTL/mobile safe-area behavior.
- Registered the standalone profile route with the service worker and generated precache inputs.

## 14.2.14 - 2026-07-26

- Fixed the mobile header so the Account control has its own touch-safe slot without displacing the clock, search, theme, or language controls.

## 14.2.13 - 2026-07-26

- Made Battle Simulator hero skills and assignments explicitly canonical and added the verified Cavalry Movement in Unison specialization passive.
- Renamed the team-planning surface to All-Star BoH Hub and added Admin exact-view mapper reconciliation into editable drafts with explicit publication.
- Simplified accounts to one in-game name, restored private state/referral/comments onboarding, localized the full flow across all 13 locales, and recovered Google signup when a guest selects an existing Google account.
- Made Dragon Master completion advance to the next unfinished targeted piece.

## 14.2.12 - 2026-07-26

- Added Velo Beta 0.3 saved-data consent and optional Firebase-backed user profiles.
- Expanded All-Star BoH with a six-team, 12-player roster and schedule, supporting rules, and X8 name-matched formations.
- Completed Italian and Korean localization across the shipped experience.
- Made Battle Simulator scenarios apply Research and Specialization through a deterministic runtime, with upgraded setup/export schemas and diagnostics.
- Expanded Battle Simulator coverage to 78 heroes and 208 skills using conservative modeled effects, plus provisional observed equipment effects; partial or unverified battle clauses fail closed, and Dragon Master catalog stats are never invented.

## 14.2.11 - 2026-07-25

- Restored All-Star BoH member PIN access after registration closes and made the Stage-1 battle mapper the default post-login page, with separate Team Formation and Event Schedule pages.
- Updated All-Star publication to use the six currently approved teams and their occupied seats instead of blocking on unused 72-seat placeholders; captain metadata is optional but validated when present.
- Split the All-Star season switch so closed registration blocks member signup and Epic preference writes without hiding published teams, personal plans, or schedules.

## 14.2.10 - 2026-07-25

- Added an interactive real Stage-1 map to the All-Star BoH plan view, replacing the schematic placeholder.
- Added personal plan behavior for each player, including standby and gather-crystals instruction options.
- Added a member-facing event schedule with a live countdown to the next milestone or team game time.
- Added an admin event-schedule editor for publishing event milestones and per-team game times.
- Added a default Stage-1 plan template so new seasons start from a complete, editable plan.
- Improved mobile layout and accessibility across the All-Star BoH member and admin views.

## 14.2.9 - 2026-07-22

- Closed the public All-Star BoH registration view with a clear “Teams are full” status and notice that team matching is underway and assignments will be announced soon.
- Made the All-Star admin balance configuration collapsible and added a non-persisting “Select highest X” shortcut sized to the currently configured team field.
- Reflowed the six-team admin board into a spacious 3-by-2 desktop grid, two columns on narrower screens, and one column on mobile.

## 14.2.8 - 2026-07-22

- Rebuilt mobile site headers and control grouping so centered branding/version, time/search/theme/language controls, fixed bottom navigation, and Generator action areas no longer overlap or float over content.
- Reduced and repositioned hero-card information controls in Combo Generator and Manual Builder, keeping card content readable and touch targets intentional.
- Harmonized Specialization Towers with the shared site palette and added compact icon-only Cavalry/Archers/Footmen controls on mobile.
- Converted the completed Eden X1 public page into an archive centered on the Final Top 20, player lookup, guild contribution, and analysis while keeping active-season voting/reward machinery reusable behind the season-state switch.
- Fixed Structure Detail modal rows so long multilingual names, rank tags, large scores, and hit badges remain compact and fully visible on mobile.

## 14.2.7 - 2026-07-22

- Fixed the All-Star BoH Team Builder eligible-player pool so checkbox changes immediately update the selected-player count and save-button count before saving, with a compact searchable/filterable manager that starts collapsed when the saved count is already valid.
- Improved All-Star Team Builder outputs with exact team-count columns, leader plus co-leader metadata, ranked role assignment, batch commitment-score helpers, and shareable CSV/PNG team exports for roles or scores/power.

## 14.2.6 - 2026-07-21

- Added persisted Epic Showdown planning controls for excluding secondary accounts, forcing lane assignments, and keeping named or language-based groups together.
- Evaluated every keep-together group as one shared lane, surfaced unresolved or conflicting groups, and showed active-versus-excluded totals in the admin workspace.
- Added a formula-safe active Epic planning CSV with player locale, preferences, lane overrides, effective lanes, and group IDs.

## 14.2.5 - 2026-07-21

- Collapsed Epic Showdown preference summary by default (H1).
- Collapsed player preference details and usable-heroes disclosure by default (H1).
- Persisted Epic Showdown collapse state in sessionStorage (H1).
- Moved review status/actions leftward in the signup table (H2).
- Added sticky leading identity columns with LTR/RTL support (H2).
- Added `data-label` attributes to all `<td>` for card-mode responsive layout (H2).

## 14.2.4 - 2026-07-21

- Added audited All-Star admin corrections across player-entered profile, stats, roster, hero, research, availability, role, and commitment data while preserving the original submission.
- Added reasoned 1-10,000 leadership commitment scores as an additive score component, stored-score diagnostics, and a balanced team-building mode that evaluates scoring points and Total Castle Power independently.
- Expanded All-Star score and review tooling with richer score provenance, sortable audit data, roster-aware CSV export, clearer selection controls, and sequential batch confirmation and deletion.
- Let existing All-Star signups save manual corrections when replacement screenshot OCR fails, with actionable Russian retry and fallback guidance; first-time OCR verification remains required.
- Improved Specialization Towers on mobile and RTL layouts with scroll position cues, focus and modal-scroll preservation, touch accessibility, and explicit provenance that public totals are whole-research totals while per-node medal costs remain unknown.

## 14.2.3 - 2026-07-20

- Added five configurable All-Star scoring components for Unit Specialty Power, RoC level, paid usable heroes, Lofty troops per million, and Enhanced T10 troops per million, all defaulting to zero.
- Derived paid usable hero counts from the canonical hero catalog and preserved all five component weights through scoring-version and admin-draft store round trips.
- Kept legacy scoring totals unchanged until an admin explicitly creates and enables a new scoring version with nonzero weights.
- Made Team Builder support configurable 2–6 12-player teams, an explicit eligible pool, and exact-team forces, with preview/apply balancing by active score or Total Castle Power and both totals visible.
- Made reviewed player names and stats editable and applied those corrections throughout scoring, team building, publication, and export.
- Added compound review filters, stable sorting, and formula-safe CSV export limited to the current visible row order.
- Added sequential batch confirmation for selected visible rows with clear partial-success reporting.

## 14.2.2 - 2026-07-20

- Added actionable VPN, different-network, and Retry guidance when regional or network restrictions prevent access to required Google signup security services, without presenting the failure as an incorrect PIN; semantic validation, authentication, and admin-session errors remain distinct.
- Kept the first paint fail-closed with a visible loader and access gate before CSS and security boot, added an accessible localized PIN visibility control, and accepted hash casing variants.
- Made screenshot OCR a generation-safe single-flight flow with deterministic processing, ready, and error states plus retry support.
- Prevented clipping of the header, logo, and version badge at 375 px and 390 px mobile widths while keeping the safe-area bottom navigation separate.

## 14.2.1 - 2026-07-20

- Fixed All-Star BoH signup validation so RoC specialization levels from 0 through the in-game maximum of 160 can be submitted instead of forcing affected members to leave the field blank.
- Kept the browser, data normalization, and Firestore rules on the same RoC level range so accepted values appear correctly in the admin review panel.
- Prevented non-1097 applicants from exhausting Firestore's rules-expression budget when their required contact number, current state, and join reason are submitted; the client and store continue to require all three values.
- Added a visible screenshot-OCR progress bar, strengthened Unit Specialty Power extraction guidance, and kept duplicate OCR requests disabled while one read is running.
- Sorted research groups chronologically and pinned the verified S1 and X1 trees in regression coverage so those season sections remain visible in the cumulative X1 view.

## 14.2.0 - 2026-07-20

- Completed the shared-admin signup protection by wiring the private-window instruction into the real access gate instead of leaving the error copy undefined.
- Localized the leadership-session warning across all twelve supported site languages and added rendered browser coverage for the exact message.

## 14.1.20 - 2026-07-20

- Blocked the member All-Star signup from inheriting an existing leadership/admin Firebase login, preventing shared admin browsers from opening or overwriting one member submission.
- Added a fail-closed message directing leadership users to open the signup in a private window, where the site creates a separate anonymous member identity.

## 14.1.19 - 2026-07-20

- Restored backward-compatible All-Star signup reads for historical `+8` and `+20` fighting-time selections so one older record cannot prevent the admin dashboard or a player's saved form from loading.
- Kept all new and updated submissions restricted to exactly two current fighting times from `+12`, `+14`, and `+16`.
- Prioritized Research, YouTube, All-Star BoH, and Eden X1 Rankings in the mobile bottom navigation, restored a compact mobile version badge, and fully hid the off-screen skip-link outline until keyboard focus.
- Made shared tab links case-insensitive so common variants such as `#allstarboh` and `#AllStarBoh` open and normalize to the canonical `#allStarBoh` route.

## 14.1.18 - 2026-07-20

- Replaced unreliable multi-image troop OCR with four optional million-based estimates for Lofty (S), enhanced T10, regular T10, and T9 troops; entering `7` records an estimated `7,000,000` troops while preserving legacy reviewed troop rows.
- Limited All-Star fighting-time choices to `+12`, `+14`, and `+16`, with exactly two choices still required; Epic Showdown time choices are unchanged.
- Completed localized All-Star participation, VTS membership, contact, state, reason, and troop-estimate copy across all twelve supported languages instead of falling back to English.
- Verified protected admin signup deletion removes only the selected signup, review, and feedback while preserving independent Epic Showdown preferences.

## 14.1.17 - 2026-07-19

- Audited all 200 Eden contribution entries, 180 duty records, 40 conduct records, management votes, and teammate votes against canonical player families while preserving the published Top 20 order.
- Deduplicated reward families across Support, Contribution, Management, Team Players, and the 90 Power House positions so secondary accounts cannot receive a second season reward.
- Mapped verified public aliases and duty-only workers without letting zero-contribution support accounts enter Contribution or Power House rankings, and retained all 142 banners, 30 pathers, 8 shield walls, and 44 net conduct points.

## 14.1.16 - 2026-07-19

- Added explicit Guild Master and Core reward tiers to the Final Top 20 while preserving each winner's support, contribution, management-vote, or team-vote selection reason.
- Added a deduplicated 90-player Power House ranking for positions 21–110 and one-click PNG downloads for both reward tables.

## 14.1.15 - 2026-07-19

- Added a Final Top 20 announcement view to the Eden X1 reward flow that combines the four support, contribution, management, and team reward lanes into one shareable recipient table with category chips and placeholder rows until each lane is decided.
- Aligned the eden-x1 smoke expectation for the language selector with the Croatian option position shipped in 14.1.13.

## 14.1.14 - 2026-07-19

- Fixed the Croatian language smoke-test contract that blocked #84 deploy verification after the twelfth locale was added.
- Expanded All-Star admin corrections to Unit Specialty, Artifact, and Royal Tech power and reject suspicious OCR `1` placeholders in unreadable extended-power rows.
- Displayed reviewed troop OCR rows in the admin signup panel and widened the combined T10 portraits so they remain distinct on desktop and mobile.
- Added a confirmed admin-only signup deletion action for removing test entries while preserving separate Epic Showdown preferences.

## 14.1.13 - 2026-07-19

- Filled editable power fields directly from account-stat OCR and removed the separate extracted-value confirmation checkbox while retaining third-party processing consent.
- Removed the visible timezone question while preserving the stored submission schema for existing records.
- Replaced the crowded mobile footer with compact centered account links and removed duplicate tool navigation already available in the mobile dock.
- Added Croatian (`hr`) as the twelfth project language with translated core navigation, PWA, and player-facing All-Star signup copy plus explicit canonical-English fallback for specialist catalogs still awaiting reviewed Croatian terminology.
- Restored the visible required marker for Unit Specialty Power and replaced raw Firestore permission errors with a translated PIN-expiry recovery message for signup and Epic Showdown saves.

## 14.1.12 - 2026-07-19

- Reduced All-Star submission security-rule evaluation by caching the active member grant and validating submission submaps through short aliases, preventing valid large signups from exceeding Firestore's 1,000-expression limit.

## 14.1.11 - 2026-07-19

- Defaulted hero and research catalog filters to X1 and added a one-tap "Max all" action for each season's research group.
- Saved the primary All-Star signup before optional Epic Showdown preferences so a rejected signup can no longer leave an Epic-only player record, and visibly marked required Unit Specialty Power.
- Added an opening All-Star participation choice, an Epic-only path, automatic in-game-name sharing with Epic Showdown, and required contact/state/reason details for applicants outside VTS 1097.
- Updated the owner-scoped Firestore signup contract for the new VTS applicant fields and surfaced them in the leadership review panel.
- Fixed the mobile All-Star signup so the optional Troop OCR buttons remain inside their own section instead of floating over manual entry fields.
- Separated the three troop portraits in the “All T10 troop types” selector so each icon remains individually visible on phones.

## 14.1.10 - 2026-07-19

- Added a true top-layer confirmation after successful All-Star signup submissions and edits, clearing stale permission errors only after the write succeeds and keeping delayed listener failures from replacing the confirmed result.
- Moved optional Epic Showdown choices ahead of the single signup action, saving them with the signup only when changed and fixing saved flexibility radio choices so untouched Epic fields never block submission.
- Replaced the first-visit PIN wait with a Velo secure-access loader, limited the mobile Add to Home Screen prompt to 20 seconds, and immediately hid the install prompt, tool dock, Velo launcher, and overlapping controls while a mobile user is writing.

## 14.1.9 - 2026-07-19

- Kept owner-authenticated All-Star signup edits below Firestore's rules-expression limit by removing redundant update checks while preserving the shared schema, path-bound identity, immutable creation timestamp, and exact revision increment.

## 14.1.8 - 2026-07-19

- Preserved the successful All-Star signup confirmation when a delayed realtime-listener permission error arrives after the submission has already been committed, while continuing to report the background error through the controller error hook.

## 14.1.7 - 2026-07-19

- Replaced the expression-heavy All-Star signup write path with bounded, owner-scoped validation that keeps the exact previously denied member payload below Firestore's 1,000-expression limit while requiring Unit Specialty Power at the database boundary.

## 14.1.6 - 2026-07-19

- Reduced All-Star Firestore rule evaluation for short signup lists while preserving validation through the full 60-item troop roster, preventing valid submissions from exceeding the rules expression budget.

## 14.1.5 - 2026-07-18

- Completed the Specialization Towers public planner corpus with all 32 researches, 718 attribute nodes, 384 milestone buffs, 17 passive skills, and 24 troop-specific Legion Skills while keeping unverified prerequisite edges and node medal costs explicitly unknown.
- Added all 33 public research and Legion Skill emblems as locally embedded, size-budgeted WebP assets with source URLs, original hashes, optimized hashes, dimensions, and planner JavaScript provenance.
- Exposed the full 24-node Enhanced Tactics IV catalog in both Specialization renderers, added the public artwork to overview/detail/Legion Skill surfaces, and expanded automated coverage for the complete catalog and asset integrity.
- Rebuilt the README's Specialization documentation and replaced outdated gallery captures with current desktop and mobile planner screenshots.
- Kept the All-Star signup form and member hub intact when Firestore rejects a save, showing the write error inline instead of incorrectly treating every permission denial as an expired PIN grant.

## 14.1.4 - 2026-07-18

- Reworked the All-Star signup OCR panel into a desktop split layout with a much larger full-list example opposite the upload controls while preserving the stacked mobile flow.
- Limited the cumulative hero season filter to S0, S1, S2, S3, S4, X1, X2, and X8; added exact supplied troop portraits to the T10 readiness choices; replaced missing or incorrect research artwork with all 29 exact supplied in-game icon crops; and added an explicit, admin-visible willingness-to-lead planning signal.
- Folded Epic Showdown preferences into the end of Signup, expanded its selectable game times to every two hours from +6 through +20, added a planning-only choice between flexible roles, flexible fight times, or one fixed assignment, and simplified the member journey navigation to Signup, Team Announcement, and My Team Plan without changing the independent Epic preference revision contract.
- Made Unit Specialty Power mandatory, added visible focus-guided submission errors and an explicit Edit my signup action, a safe Lock hub action, and automatic one-time recovery from stale All-Star asset chunks so access happens before private form entry, saved answers remain editable, and valid grants resume without another PIN.
- Added six optional animal team-name concepts with original matching emblems; players can favorite any number for leadership planning without affecting scores or automatic team balance.

## 14.1.3 - 2026-07-18

- Improved Specialization node selection with a clear node guide, stronger selected/focus states, explicit learned/not-learned choices, localized research and column names, and accessible mobile controls.
- Added reversible MAX/UNMAX controls to every Specialization research and an interactive Legion Skill preview that unlocks after all four column researches are complete.
- Rebuilt the All-Star BoH signup around screenshot-first multilingual OCR for the six common power rows plus three optional extended rows, an in-form screenshot example, compact timezone and mobile controls, T10 readiness, portrait-backed hero selection with cumulative seasons through X8, verified in-game research artwork where source evidence exists, and a Red-tree RoC reference.
- Simplified All-Star planning to full/most attendance, two game-required time preferences with a cross-team majority explanation, translated primary and secondary role selection with an inline role guide, and no backup, unavailable-time, level-50, or generic commitment questions; Epic Showdown remains the final optional VTS 1097-only section.
- Removed the All-Star access-gate dismissal path so the private signup form can only be revealed after the seasonal member PIN is successfully verified.
- Added a localized, mobile-ready All-Star signup-window banner that counts down to opening and then closing, shows the exact local dates, and falls back to a clear schedule-pending state until leadership enters the confirmed ISO timestamps.
- Added optional multi-image Troop Details OCR with both supplied in-game examples, editable type/tier/normal-or-enhanced/count review rows, overlap deduplication, S through SSS support, and explicit confirmation before the compact troop inventory reaches leadership.
- Corrected the Velo drawer badge to Beta 0.2 so it matches the already-deployed b0.2 Worker and removed retired contributor names from public credits.

## 14.1.2 - 2026-07-18

- Added four read-only Velo tools so the assistant knows the whole toolkit: `get_toolkit_map` (every tab/page with what it answers and its deep link), `get_whats_new` (recent release notes from a generated changelog digest), `get_specialization_context` (canonical Specialization Towers columns, researches, nodes, milestones, medal costs, and Legion Skills), and `get_skin_tier_details` (the three skin tiers with star-up costs and acquisition paths).
- Added a `velo:changelog` script that generates `js/ai/changelog-digest.js` from CHANGELOG.md; the build runs it automatically and a unit test keeps the digest in sync with the released version.
- Rebranded the assistant build as Velo b0.2 and refreshed Velo's system prompt: the role now covers Specialization Towers, skin tiers, All-Star BoH public mechanics, Battle Simulator context, and app navigation; the helmet gag became occasional and varied; out-of-scope answers now route to the right toolkit tab instead of refusing; and answer shape/wording is instructed to vary between turns.
- Added grounded VTS guide knowledge entries for the All-Star BoH member flow, Specialization Towers structure, skin-tier economy, and the Fordogreen X1 Strife approach, plus community-shorthand aliases (dm, ac, boh, spec, cop, f2p, p2w) in guide retrieval.
- Added an optional `activeTab` breadcrumb to the chat request contract: the Worker schema accepts it and injects an ACTIVE APP TAB section into the model instruction; the client keeps it disabled until the Worker deploy that accepts the field is live.
- Added the verified Cavalry columns I–III evidence overlay with 17 source screenshots, 23 exact icon crops, provenance metadata, and stable research/node records; unknown medal costs, learning order, prerequisites, and ambiguous icon mappings remain explicitly unknown.
- Added the verified Archer columns I–III evidence overlay with 17 hashed source screenshots, 19 exact icon crops, 253 research-node records, observed layouts, provenance metadata, and canonical troop overrides while retaining unknown costs and prerequisite directions as `null`.
- Added the verified Footmen columns I–III evidence corpus with 17 source screenshots, pixel-preserving crop descriptors, completed-graph node counts and visual ordering, and confirmed Legion Skill names/effects without inventing canonical node mappings, costs, or prerequisite directions.
- Added a localized Hall of Honor to the bottom of the integrated Specialization tab for the VTS 1097 Community and every data contributor.
- Separated node inspection from learning changes so selecting a node now shows its name, troop-specific buff, learned state, and an explicit learn/unlearn action.
- Added an unknown-medal help prompt that opens and focuses the selected node's Community Data record, with contribution storage now scoped by research and node instead of colliding numeric node IDs.
- Reworked the Specialization phone layout with touch-safe nodes and controls, compact summary and troop navigation, snap-scrolling towers, responsive contribution records, sticky learning actions, and a two-column mobile Hall of Honor.

## 14.1.1 - 2026-07-18

- Removed public navigation to the legacy standalone Specialization Towers page so the integrated `#specialization` tab is the only advertised destination.
- Cleared the integrated Specialization loading placeholder after the tool mounts successfully.
- Fixed integrated Specialization node selection, Complete Learning, Reset Learning, and recorded-medal changes persisting the model's returned state.
- Added a localized quick-MAX action to every Specialization overview badge so a learning can be completed without opening its node graph.
- Localized the Community Data contributor, medal-cost, reviewer, and completion-count fields across all eleven supported languages.
- Reworked Community Data into compact game-node records with separate contributor and reviewer medal values, preserving earlier saved submissions while supporting partial research updates.

## 14.1.0 - 2026-07-18

- Fixed manually pasted Total Contribution names retaining a separator comma, including previously saved records when they are normalized for display and export.
- Restored contribution snapshot matching when the optional guild field is omitted by applying the VTS X1 default only within the normal contribution comparison, avoiding unnecessary one-off aliases.

## 14.0.20 - 2026-07-17

- Added a Specialization Towers tab inside the main app (index.html) that follows the in-game flow: column banners of circular badges with a Legion Skill crest at the foot, and tapping a badge opens a node graph — an oval ring for most families and a dependency tree for Enhanced Tactics — with milestones, a medal-entry field, and complete/reset. Reuses the verified Specialization dataset, model, store, and eleven-language i18n; no game data is reinvented.
- Added a community contribution form to the Specialization tab with an inline fillable UI: contributor name, per-node medal cost entry, and optional reviewer name — all persisted in localStorage, replacing the previous CSV-download and external-sheet approach.
- Merged Battle Simulator v2 engine with research and equipment source breakdowns, per-stat node UI with source-level breakdown, whole-legion equipment loadouts with set/grade/enhancement selection, full i18n support, and v2 synthetic test fixtures.

## 14.0.19 - 2026-07-17

- Added a VTS-only All-Star BoH member hub with a server-verified seasonal PIN, anonymous Firebase Auth, App Check, expiring server-owned member grants, locked-by-default navigation, and Firestore enforcement instead of exposing another reusable client-side PIN.
- Added manual and screenshot-assisted signup for the full legacy power breakdown, T9 and speed-hero readiness, fieldable hero availability, self-reported research-tree percentages, exactly two preferred All-Star fighting windows, an optional favorite role, non-binding teammate requests, teleport/voice readiness, and plan commitment; searchable hero controls and grouped research quick-fill actions keep the expanded form usable, while OCR screenshots are resized in-browser, processed through a fixed server-owned schema, explicitly reviewed, and never stored.
- Added an independent Epic Showdown Planning section where members can multi-select South, Center, and North lanes plus multiple reset-relative play windows (`+8`, `+10`, and `+12`); updates remain separate from All-Star signup revisions, and admins receive live per-player details and preference counts.
- Added deterministic, versioned strength scoring and an admin-controlled six-team builder that requires exactly 12 unique accounts per team, respects seat and role locks, exposes score breakdowns, and validates all 72 assignments before publication.
- Added the Admin VTS All-Star command center for signup review, formula versions and overrides, team balancing and seat moves, configurable 12-seat role groups, four timed phases, two Legion plans, rotations, loadouts, teleport notes, objectives, and separate Team Announcement and Team Plan releases.
- Adapted the supplied 2025 plan safely: Offensive, Rune, Top, and Bottom roles plus the 0–5, 5–10, 10–15, and 15–30 minute structure and objective codes can be reused, while all 15-seat player names, assignments, and capacities are deliberately excluded from the new 12-seat format.
- Added complete player and admin All-Star copy for all eleven supported languages, revision-safe live persistence, authenticated OCR rate limits, privacy-safe member publications, identity and security contracts, responsive/RTL/keyboard behavior, and focused model, controller, storage, Worker, and integration coverage.
- Bound every member-visible overview, team, and personal-plan read to the current published revision, published team set, and matching announcement/plan state so hidden or stale publication documents cannot be fetched directly.
- Preserved the production AI quota Durable Object bindings, declarative SQLite export, and existing namespace while adding the All-Star rate limiter through the same exports lifecycle, preventing a later Worker deploy from orphaning live quota state.
- Added declarative Firestore TTL cleanup for expired All-Star member grants and security-attempt records; authorization continues to reject expiry synchronously and never depends on delayed cleanup.
- Changed the release workflow for normal additive `gh-pages` PRs: `npm run check` remains mandatory, while `npm run firebase:preview` is reserved for major version upgrades, broad overhauls, or changes that explicitly need Firebase-hosted validation.

## 14.0.18 - 2026-07-17

- Added a Skin Atlas mode to the Hero Atlas: a Heroes/Skins toggle that opens a catalog of the three hero-skin tiers (Mythic, Legendary, Everlasting), each showing the Star 1 activation bonus, the Star 1→2 Inheriting Skill cost, the Star 2→3 Preserving Skill cost, the full maximize total, how to obtain the skin, and known heroes for that tier.
- Encoded the verified per-tier star-up material costs (Biography Seal, Advanced Biography Seal, Epic/Legendary/Seasonal Legendary Hero Medals) with theme-aware styling and complete copy across all eleven supported languages.

## 14.0.17 - 2026-07-17

- Added the public Specialization Towers v2 planner with separate Cavalry, Archers, and Footmen towers; eight game-like columns; four research learnings per column; 25/50/75/100 milestones; and medal-free Legion Skills that unlock only after all four learnings reach 100%.
- Added the canonical X28+ specialization corpus with 32 researches, shared internal-node structures across troop types, troop-specific names and effects, exact full-research badge costs, S3/SX1 availability, portable progress import/export, undo/redo, and persistent local planning state.
- Kept partial medal accounting evidence-based: unknown node costs remain unknown, recorded exact totals are invalidated whenever their selected nodes change, and the community-data panel links to the shared Google Sheet plus a versioned one-row-per-node CSV contribution template.
- Added evidence-backed progressive node revelation for Enhanced Tactics IV: its two screenshot-confirmed roots are available together, the observed final node remains visible and locked, unverified downstream nodes stay hidden, and the contribution template now collects initial visibility, reveal prerequisites, branch identity, and evidence references without inventing an order.
- Added a standalone battle-contribution contract that keeps unit base-point modifiers separate from battle percentages, exports scoped numeric/effect contributions with diagnostics, supports future engine extraction without Battle Simulator imports, and rejects non-finite arithmetic.
- Added the accepted dense dark/light tower-board UI, persistent desktop inspector, scrollable mobile dialogs, keyboard/focus restoration, RTL and eleven-language UI packs, strict local-only CSP-safe rendering, public navigation/command-palette discovery, service-worker coverage, responsive production smoke tests, and route-specific size budgets.

## 14.0.16 - 2026-07-17

- Rebuilt the Strife over Dragon boss Fordogreen as "Fordogreen the Dark Rider" with its current four-skill kit — Preemptive Strike, Broken Promise, Hunt You Down, and Power of the Legion — including timings, targets, counters, and localized copy across all eleven supported languages.
- Added the top X1 pay-to-win recommendation for Fordogreen (Edward the Confessor / Ramses II / Beowulf) alongside the existing formations.
- Added a localized Rank 1 reward callout to the Strife boss intel band that surfaces the exclusive hero icon gifted to the event's top-ranked player, rendering a placeholder badge until the reward artwork is supplied.

## 14.0.15 - 2026-07-16

- Added a simple, case-insensitive search inside the Alliance View Eden account-match editor while preserving the current selection during filtering and live contribution refreshes.
- Added a localized, one-click Alliance merge briefing PNG generated from the current live admin data, comparing a power-ranked full Top 100 against 95 keeps plus 5 reserved incoming seats with alliance composition, power cutoffs, C30 strength, Eden coverage, and manual-match recovery totals.
- Kept the leadership brief honest about uneven Eden tracking coverage by using total power for both cross-alliance routes and labeling accounts outside the keep route as feeder candidates rather than automatic removals.

## 14.0.14 - 2026-07-16

- Fixed Eden X1 weighted-score popovers closing immediately when opened by hover or keyboard focus: the scroll-dismiss grace window now covers every open path, not only click, so the scroll that brings the trigger into view no longer dismisses the popover it just opened.

## 14.0.13 - 2026-07-16

- Added the admin-only Alliance View for the V3S/VTS merge: upload either current roster with a review-before-replace diff, keep every castle/account as its own ranked row, and switch between combined or split All/Top-100 tables.
- Ranked live season data by Extended Weighted, Base, the Eden Votes active admin mode, raw contribution, ex-guild, duties, individual duty types, Bonus Team Effort, or total power, with searchable sortable tables, score/activity/match filters, configurable columns, breakdowns, accessible status bands, and filtered or complete audit exports.
- Added strict account-specific Eden matching through exact source names, unique normalized names, and verified cross-dataset registry aliases; saved manual assignments remain authoritative for reassignment or disambiguation, fuzzy suggestions always require review, one Eden source cannot serve multiple roster accounts, and unmatched accounts remain at zero.
- Added roster import reconciliation and admin editing for additions, removals, updates, possible renames, transfers, confirmed name changes, imported-value resets, and Eden reassignment; relative Last Online values are preserved and converted to absolute timestamps at import.
- Stored only the current V3S and VTS rosters in admin-claim-protected Firestore documents with revision-checked transactions and live subscriptions, and connected Alliance View directly to existing contribution, ex-guild, duty, Bonus Team Effort, season, registry, and active-mode state without another Eden export.
- Added complete Alliance View copy for all eleven supported languages plus model, persistence, security-contract, synthetic 91/98-roster, responsive, keyboard, RTL, export, edit, and live-refresh coverage.

## 14.0.12 - 2026-07-16

- Reworked all ten non-English catalogs with gaming-community wording across the established public tools, Eden X1, Admin, accessibility labels, guidance, and contribution-formula explanations instead of accepting English fallbacks or literal translations as complete; the beta Battle Simulator remains outside this localization pass.
- Added semantic Research localization for tree metadata, node names, buffs, section headings, MAX/complete actions, resource labels, localized-and-English search, and live language switching while keeping canonical IDs, costs, parsing, art matching, and saved progress unchanged.
- Localized the Dragon Master planner and enhancement workflow through stable display IDs for equipment, materials, routes, resources, actions, and the default plan name, without changing crafting calculations or stored plans.
- Added locale-safe display packs for Hero Atlas skills and help, Strife monsters and recommendations, Eden Map structures and sectors, and Manual Builder, Generator, and Counter guidance while preserving canonical game data and saved identifiers.
- Localized the Admin OCR and Eden Votes workflows, Arcade hub and games, standalone/error/maintenance/PWA shells, exports, loyalty time units, accessibility text, and live language refresh behavior; user-facing numbers and dates now follow the selected language where applicable.
- Strengthened translation verification with bidirectional catalog checks, duplicate-key detection, dynamic runtime-key discovery, reviewed per-language gaming terminology contracts, placeholder and numeric-token validation, and complete Research, Hero Atlas, Strife, Eden Map, Admin, and standalone content-pack coverage.

## 14.0.11 - 2026-07-16

- Added the PIN-gated Battle Simulator Beta foundation with three ordered troop rows per side, verified T9/T10 Cavalry, Archers, and Footmen presets, 31,000 troops per row by default, independently editable base Attack/Might, Defense/Resistance, and HP values for every row, and manual entry as either extra-source bonuses or final totals for all seven combat stats.
- Added single and seeded batch simulation modes for 1, 10, 50, 100, or 500 iterations with correct aggregate averages/medians; large batches run in an isolated worker, on-screen logs hydrate only when opened, and full JSON, summary CSV, event CSV, and copied diagnostics retain complete reproducible data.
- Kept Phase 1 intentionally troop-only while exposing round logs and Combat Speed initiative for later calibration before heroes, skills, equipment, dragons, and tactical-skill damage enter the model.

## 14.0.10 - 2026-07-15

- Prevented desktop Eden weighted-score popovers from briefly animating outside the viewport at the 769 px breakpoint by snapping the JavaScript-clamped position immediately while retaining opacity and visibility fades.

## 14.0.9 - 2026-07-15

- Completed Delivery P1 quick wins: Eden Team Player votes now use the native form-submit path exactly once, and the mobile DOM/focus order matches the visible reward, vote, overview, and dashboard flow while preserving the desktop grid.
- Applied the same deterministic cutoff tie-break hierarchy to R4 / Management and published Team Player winners: aggregate votes first, then Bonus Team Effort, the admin-selected contribution score, and canonical member name.
- Made winner detail popovers paint above the voting rail and show localized vote totals, rank, active contribution breakdown, anonymity, and the exact tie-break criterion when one decided a slot; unpublished or wrong-season Team Player results expose nothing.
- Restored the Home navigation contract at the 640/641 and 1439/1440 boundaries, added a localized first-focus Skip to current tool link with hash/Back synchronization, and retained one meaningful mobile page heading.
- Prevented Best and Surprise Me from leaving stale Generator results or downloads, added one neutral result-count announcement, and now show a persistent, focus-managed recovery action whenever no ranked combinations match.
- Added targeted accessible names, contrast, progress text, group semantics, and conditional keyboard access across Admin, Eden Map, Dragon Master, Research, and the public participation heatmap; reduced-motion users no longer receive the known title/shell animations, and the two broad component transitions now list only their intended properties.
- Stabilized the Total Contribution formula selector so its buttons no longer shift between views, and renamed the user-facing Default formula to Base while preserving the existing stored setting and formula behavior.
- Reconciled the July 15 vote export with verified public-member and OCR aliases, hardened non-Latin name matching, canonicalized legacy voter keys at read time, and prevented one ballot from counting multiple spellings of the same player family.
- Consolidated Management and Team winner rankings by verified player family so alias spellings cannot split votes or occupy duplicate reward slots, including recalculated competition ranks for legacy aggregates.
- Added an explicit fail-closed admin action for activating a new vote season, and made the public cache refresh authoritative settings, published results, and Bonus Team Effort sidecars without retaining or indefinitely renewing obsolete season data.

## 14.0.8 - 2026-07-15

- Made R4 / Management assignment transparent by publishing each selected name's management-vote total, competition rank, public Bonus Team Effort Points, and weighted-contribution breakdown while keeping individual ballots anonymous.
- Added deterministic management-vote tie-breaks using Bonus Team Effort Points, then the admin-selected Total Contribution score, then canonical player-name order; the assignment details now identify ties and the criterion that decided a cutoff slot.
- Canonicalized public R4 aliases during reward-priority exclusions so variants such as `Dr Thunder` and `Dr Thunder 293` cannot receive overlapping higher-priority and management assignments.
- Added an admin-only Eden X1 Votes control for choosing the authoritative Total Contribution formula: Extended includes contribution, ex-guild, duty, and Bonus Team Effort weight, while Default ranks contribution plus ex-guild only. Existing settings safely fall back to Extended.
- Added a public Extended/Default comparison switch with active-chain labels and formula-aware score breakdowns; comparison never changes assignments, while the admin choice drives the actual Top 10, R4 / Management exclusions, and Team Players exclusions.

## 14.0.7 - 2026-07-15

- Kept Velo's pending saved-hero request across the Generator handoff so a follow-up such as "I saved them" immediately opens the correct explicit consent, including selections made before the debounced local save completes.
- Made multi-result recommendations from a selected hero roster non-overlapping, matching the Generator by using each hero in at most one returned formation.

## 14.0.6 - 2026-07-15

- Replaced Eden X1's empty Duty Activity marquee metric with the current rank-20 weighted-contribution cutoff, including translated labels and a clear fallback when fewer than 20 contributors are ranked.
- Expanded Complete season activity and the lower Eden X1 dashboard across the full desktop content width after the voting panel ends.

## 14.0.5 - 2026-07-14

- Restored responsive Admin startup by bundling Firebase core as same-origin hashed assets, bounding Auth readiness, binding controls before cached data is revealed, deferring hidden/secondary panels, and caching per-attack identity resolution instead of repeatedly rescanning every player row.
- Added a resilient management-vote transport fallback through the existing allow-listed worker, bounded Eden's complete Auth restore phase, and made cached dashboards treat live refresh timeouts as non-blocking.
- Removed the Quick Tour and all of its activation, navigation, styling, and legacy-storage paths on every device so it can no longer cover the initial mobile view or become the largest-content paint.
- Delayed Analytics until the first real interaction or a ten-second post-load fallback and allowed Google's regional collection endpoint in every public page's Content Security Policy.
- Raised only the Lighthouse-flagged mobile shell, Generator, hero-card, installation, and footer text to a 12 px legibility floor while preserving the existing desktop density and global CSS structure.

## 14.0.4 - 2026-07-14

- Removed the retired Comments and What's New startup surfaces while preserving their Firestore data protections; made Generator the stable first-paint tool and fixed the touched tour, switch, and filter semantics for keyboard and screen-reader users.
- Deferred Arcade, Eden Map, Strife, Loyalty, Research, Dragon Master, export, Analytics, and Velo assistant feature code/styles until their first relevant intent; stopped hidden-tab loaders from creating offscreen artwork; and added smaller launcher/maintenance imagery plus one-shot stale hashed-asset recovery.
- Made Eden management votes start beside dashboard boot, retry the public aggregate sheet once, tolerate late Google JSONP callbacks, wait for the member/reward model before exclusions, preserve cached dashboards on live timeouts, and expose an explicit in-place Retry state after final failure.
- Reopened the toolkit after the maintenance window while retaining the shared hold page for future use.

## 14.0.3 - 2026-07-14

- Enabled a site-wide maintenance hold that redirects the main toolkit, Admin, Eden X1, Arcade, mini-games, and missing routes to a lightweight status page while preserving an explicit local/session bypass for release verification.

## 14.0.2 - 2026-07-14

- Restored Eden X1's immediate full-viewport Velo loader, tied it to real boot progress, and kept it visible until blocking dashboard rendering finishes so Index navigation no longer lands on an apparently frozen page.
- Refined Velo's three-round helmet mishap into a 20-second story: two seconds calm before the first red dodge, three seconds before the stronger second correction, four seconds before the final red-eye burst, and a four-second disappearance before the loop restarts.

## 14.0.1 - 2026-07-14

- Prioritized Eden's cached reward controls ahead of its heavy analytics render so repeat visits show the four reward lanes before background tables and charts finish hydrating.
- Added a translated public Eden X1 Rankings entry to the main desktop and mobile More Tools navigation, separate from authenticated VTS Admin operations.
- Widened and rebalanced the desktop Team Players ballot, placed candidate fields in a compact two-column grid, and replaced the cramped nested rail with normal page scrolling.

## 14.0.0 - 2026-07-11

- Added a privacy-filtered, dated VTS guide knowledge library for Velo covering Eden coordination, progression, hero leveling, and ticket planning, with bounded topic search, historical-plan warnings, and explicit exclusion of expired links, personal results, raw votes, and current war intelligence.
- Added exact Eden upgrade-material tools for Velo, covering T1-T16 loyalty requirements, per-building AC1-AC4 level ranges, and the cheapest material path from current camp levels to a target tile.
- Added Abo giving Velo his oversized slipping helmet as explicit character lore, preventing Velo from confusing Abo with the current user, denying the visible helmet is separate from his scales, or omitting a brief helmet-adjustment beat when someone directly asks him for help.
- Labeled Velo as Beta 0.1, kept his complete walking mascot above shared Admin and Eden X1 loading rails instead of clipping him into the legacy 5px progress bar, and reconciled the July 13 contribution snapshots with verified player-name aliases while leaving unsafe generic banner fragments unmerged.
- Removed the cinematic first-visit entry gate so the toolkit opens directly; protected the game clock across compact Index, Admin, and Eden X1 headers; restored Velo's three-round helmet mishap with correctly seated 2s, 4s, and 6s recovery waits between slips, escalating horn and eye reactions, and a final annoyed burst on visible launchers and chat headers; upgraded the compact mobile chat layout; and replaced the mobile More-menu entry with an always-visible bottom-right Velo icon while keeping a persistent desktop compact toggle.
- Made the Arcade overall leaderboard transparent by listing each played game and raw best score and calculating the overall rating as their direct sum.
- Merged renewed Arcade sessions into one leaderboard identity by normalized player name and state, keeping the highest score from every game while leaving same-name players from different states separate.
- Added searchable, filterable contribution snapshot reconciliation that resolves old OCR spellings to canonical player identities, queues multiple renamed-member matches for one cloud save, distinguishes automatic/OCR aliases from manual matches, preserves both snapshot names for audit, lets admins undo only manually saved contribution aliases, collapses repeated OCR fragments from overlapping screenshots before ranking or comparison, and makes each newly saved snapshot the active contribution/reward source while preserving the choice during edits.
- Made authenticated Admin boot use meaningful local data immediately while cloud, roster, conduct, and retry hydration continue without blocking; empty caches now retain Velo's loader until the primary cloud read completes or times out.
- Added a bounded 24-hour public Eden X1 dashboard cache so repeat visits paint useful rewards data immediately, refresh live data in the background, skip an expensive second render when the cloud revision is unchanged, and keep all four reward-category cards painted without requiring a second click.
- Prevented a different player name entered on the same browser from relabeling the previous player's Arcade rows or inheriting their local bests by assigning a separate score-profile identity on player switches.
- Restored a staged OCR-to-cloud progress bar in Admin Upload Structures and added a live bounded activity log for screenshot reading, retries, validation, merging, upload confirmation, cancellation, and errors.
- Made structure OCR uploads transactionally merge into the newest cloud dashboard so simultaneous mobile/desktop sessions cannot trigger a stale-revision collapse or erase one another; mobile now pins and reveals the live progress block, and Admin tab changes paint before rendering only their visible panel.
- Added an exact static Dragon Master calculator for Velo, including blue/purple/gold routes, already-crafted normal-gear scenarios, and per-piece/per-set diamond, Super Dragonite, and Dragonite totals without requiring personal-data access.
- Taught Velo to resolve Dragon Master route, set-versus-piece scope, and completed normal gear before calculating; ambiguous German terms such as `Rüstung` now receive one concise clarification, while per-piece Purple-route totals are correctly described as producing one final Gold DM piece.
- Made Velo a non-modal side panel on desktop and tablet so users can inspect and edit Research, heroes, and materials while the conversation stays open; phone-width chat remains a focus-contained modal.
- Reconciled the July 13 Eden vote export and latest three structure hits with the player identity authority, adding verified OCR aliases while preventing combined names such as `АЛЕКС & Kika` from being absorbed into another Kika account.
- Fixed Merge Rush's unreachable red-overload state by allowing the tray to reach its 10-piece danger threshold, using real elapsed time when mobile frames are throttled, and labeling safe, building, paused, and critical overload states in every game-shell language.
- Reworked Velo's opening suggestions around personal hero combos, saved Research guidance, and full account reviews; missing setup now produces direct toolkit actions, while the DM planner saves exact owned counts for all six gold pieces so Velo can include equipment inventory in account advice.
- Made saved-Research reviews compact and actionable by returning overall completion, per-tree percentages, maxed/not-maxed status, and only the highest-priority unfinished nodes instead of overflowing Velo with the full catalog.
- Replaced the mobile VTS Admin dock shortcut with Arcade while keeping Admin in More, moved hero-card info actions below troop metadata so portraits remain unobstructed, made Velo's launcher burst escape the compact icon, and replaced the oversized Admin/Eden shield loader with Velo.
- Added a paint-first Velo transition for Eden X1 navigation and reward-category changes, exposed the Friday 23:59 game-time voting cutoff with a direct vote action, renamed the mobile shortcut to My Stats in every language, and restored a narrow vertical scroll lane around mobile reward cards.
- Restored readable light-theme contrast throughout Hero Info popovers, including hero names, placement metadata, skill descriptions, highlighted values, copy counts, targets, and synergy chips on desktop and mobile.
- Fixed light-theme contrast and surface inheritance across every main tool, standalone Arcade cards, research and Dragon Master actions, Eden Map selections, shared footer text, and enlarged hero-detail hit targets while preserving compact icons; selected Generator heroes now use a clearer tinted surface, inset outline, and motion-safe confirmation pulse.
- Added semantic dark- and light-theme accents to Research buff-summary cards so Tactical Might, Might, Resistance, HP, Damage, Speed, and economy buffs are visually distinct while unknown effects retain their season color.
- Added the AI Strategy Assistant as a translated floating launcher and right-side drawer, backed by a dedicated Firebase Auth/App Check protected Cloudflare Worker with Gemini streaming, explicit per-session data consent, bounded tool calls, quotas, and local-only conversation history.
- Fixed Velo's Mary Tudor formation flow by aligning the Worker and browser tool contracts, preserving short follow-up intent such as “yes please,” making unsupported tool requests retryable, and preventing empty failed-response bubbles.
- Reinforced Velo's identity and selected-hero guidance, added read-only public VTS 1097 player context for names such as Abo/MalakAbo, linked Combo Generator setup from relevant answers, and kept private rosters and Eden ballots out of AI access.
- Expanded Velo's grounded strategy scope with combat-first Research priorities, Free/Paid and spender-tier planning, public Eden X1 guides and live leaderboards, player/reward/voting explanations, deterministic loyalty calculations, and an explicitly consented admin summary that is independently gated by the verified Firebase admin claim.
- Restored readable light-theme copy on the cinematic wing boot gate and moved Velo's thinking fire burst to originate at his mouth.
- Fixed AI chat startup and retries by rebuilding only complete history pairs, keeping a single drawer entry point, and aligning Gemini Interactions streaming with the current text, thought-signature, and function-argument event contract.
- Added per-piece decrement controls to Dragon Master full-set enhancement planning and deepened the Purple-route equipment background while preserving route-specific Blue and Gold treatments.
- Added the six exact Orange Dragon Master equipment cards so the Orange merge stage no longer repeats Gold artwork.
- Kept the Velo launcher contained on every main and standalone page, switched chat avatars to Velo's unhelmeted head, buffered streaming replies behind a mini fire-breathing state, fixed quota placeholders and the Charles the Great alias, and added a localized one-tap invitation to challenge the Arcade high scores.
- Propagated language changes across the main app, Velo, Admin, Eden X1, Arcade, and lazy-loaded tools; refreshed the German Dragon Master planner catalog and localized Velo's live response state in all 11 languages.
- Rebranded the VTS Assistant as “Talk with Velo,” with a layered little-dragon mascot, a looping oversized-helmet comedy animation, provider-neutral user copy, coordinated light and dark drawer themes, and Velo walking each shared loading rail from 0% to 100%.
- Unified Velo's motion identity across launchers, chat, loading rails, and Arcade games with calm breathing, delayed helmet inertia, squash-and-stretch landings, thinking and fire-breathing reactions, reduced-motion fallbacks, and a new-high-score celebration.
- Velo now recognizes questions about the user's saved Research status, requests the relevant permission when needed, and reads saved node progress instead of giving a generic game-account refusal; available privacy categories are preselected for one-click consent.
- Velo now consistently speaks as the warm little-dragon mascot and AI teammate of the VTS 1097 community, including more natural responses to affection and team spirit.
- Removed the redundant floating Bug and Data pills so fixed mobile controls no longer compete with the AI launcher and bottom navigation.
- Rebuilt the main shell around the selected 1c direction: compact aurora-glass header, one-row desktop tool rail with More overflow, mobile four-primary navigation plus an accessible More sheet, aligned dark/light/RTL states, and a compact modern footer.
- Reworked Manual Builder, Combo Generator, and Hero Atlas into compact task workspaces with grouped filters/actions, sticky mobile command bars and selection docks, clear empty/selected states, numeric podium styling, consistent squircle crops, and single-scroll Atlas details.
- Kept the Hero Atlas control deck in normal document flow so its search and filter controls no longer cover ranked hero cards on desktop or wide mobile layouts.
- Replaced the staged DM calculator with a mobile-first Dragon Master Command Center covering direct Gold, recommended Purple, and Blue routes; exact six-piece Dragon Master and normal-troop equipment art; verified route totals; normal equipment recipes; tier-by-tier merges; owned/needed/shortfall tracking; completion state; and save/export/share flows.
- Switched every DM equipment view to the captured Blue, Purple, and Gold game cards and removed the synthetic art gradients, tier frames, and hover color filters.
- Refined light-mode hierarchy across Manual Builder, Research, and Dragon Master planning; restored visible Gold recipe quantities, replaced placeholder resource squares with captured in-game icons, and removed the redundant route-comparison entry point.
- Simplified Dragon Master crafting around an always-visible Blue, Purple, or Direct Gold route choice, with complete cost and tier paths up front, a route-aware numbered recipe flow, no hidden equipment, materials, view, or completion controls on mobile, and restored Gold stockpile, normal-gear Dragonite, and final-piece resource inputs.
- Hardened Arcade leaderboard mapping so each game has one canonical score key, duplicate player/game rows cannot skew ratings, and exact overall ties rank deterministically.
- Kept Eden Map compact in the More tools sheet by replacing its expanded construction note with a single Soon badge.
- Rebranded all five Arcade games with a shared VTS/Velo play shell, concise localized instructions, visual control cues, smoother pause/frame handling, and synchronized light/dark themes without changing their score keys.
- Redesigned Research as a responsive catalog and dependency map with clearer tree states, resource/progress summaries, keyboard-safe MAX controls, dialog focus handling, and a viewport calculator.
- Made completed Research season bands collapse automatically, persist each manual open/closed choice across tab reopens and refreshes, collapse immediately after MAX all, and reopen after reset.
- Rebuilt YouTube around an on-demand featured player and selectable playlist rail so no third-party iframe loads until a member asks to watch, with timeout/retry and direct YouTube fallbacks.
- Added a standalone, member-facing Arcade lobby for five lightweight VTS mini-games, with responsive
  cards, shared theme/language controls, production-safe game and asset paths, anonymous cloud
  leaderboards, durable offline retries, automatic migration of existing device bests, and a timed
  Hero Rumble finish that submits its score.
- Added a deterministic, offline Ctrl/Cmd+K navigator for quickly finding every main tool and
  standalone page without sending queries to an external service.
- Polished Strife, Eden Loyalty, and Eden Map with compact mobile selector rails, readable result cards, locally scrolling toolbars, a collapsible map Mission panel, 44px controls, and contained 390px layouts while preserving the intentional Strife S0-X2 scope.
- Added a synchronized, privacy-redacted Admin Activity terminal with a bounded offline outbox, deduplication, filters, copy/export, admin-only Firestore access, immutable events, and 30-day expiry metadata.
- Added an optional admin-scheduled Eden voting deadline with localized datetime controls, autosave/clear actions, a public accessible live countdown, and expiry checks before both editing and cloud submission.
- Fixed the Eden dataset chooser dead end with real hydration/error/retry/dismiss states and saved selection; staged large Eden/Admin lists and corrected duplicate roots, clipped charts, table overflow, and mobile card containment.
- Removed post-X8 heroes such as Achilles, Al-Hawra, and Alberich from the X8 roster while retaining the intentional X8 catch-up pool; standardized squircle portrait framing and restored lightweight skin-card motion with reduced-motion support.
- Expanded all 11 locale packs for Research catalog/calculator actions, Arcade cards, the DM planner, Admin Activity terminal, structured admin logs, and Eden loader failures, with shared locale-safe number/date/percent formatting.
- Restored CSP-safe Research MAX and dynamic VTS Admin controls, removing blocked inline handlers while preserving click, keyboard, change, and input behavior.
- Added revision-fenced admin writes, edit-session protection from modal open, own-revision write queues, record fingerprints, serialized roster saves, conflict backups, and transactional conduct/structure edit/delete checks so concurrent devices cannot silently replace unsent work.
- Made combo and roster share links render their validated payloads, preserve the share URL, reject oversized input, and win over later cloud-profile restoration.
- Hardened service-worker updates and offline fallbacks, revalidated mutable assets, removed more than 4 MiB of source-only files from deployment, corrected entry-CSS enforcement, added gzip, per-page CSS, complete-artifact, media, and file-count budgets, and smoke-tested the built artifact plus service worker.
- Regenerated inline-script CSP hashes from browser-normalized source during each build and made Eden X1 localized startup rendering null-safe, eliminating preview-only console errors before dashboard data arrives.
- Improved accessible labels, status regions, upload-zone keyboard support, validation focus, destructive confirmations, image fallbacks, retry controls, and i18n attribute coverage across the main and admin surfaces.
- Unified PR and production verification under `deploy-verification`, scoped deploy secrets/permissions, blocked non-`gh-pages` manual deploys, added CODEOWNERS and release-version/build-environment checks, restored all test sources to Git, removed unreferenced workspace artifacts and obsolete mutation scripts, and documented the intentional Strife S0-X2 boundary.
- Added a Firebase Hosting preview-channel gate before release commits: the version-derived,
  Hosting-only deploy runs the full local suite, expires after seven days, and smoke-tests the exact
  online URL before the protected GitHub Pages pull-request flow begins.

## 13.1.11 - 2026-07-10

- Eden X1 startup/tap freeze fix: the public Weighted Total Contribution table (200+ players, each with four popovers) now renders the first 50 rows with a "Show all N players" button, and its search is debounced (150ms). This removes the long main-thread block on load and while typing. The reward-flow view tables are capped the same way.
- Combo Generator: on very narrow phones (≤340px) the hero avatars shrink so a 3-hero combo fits without the third avatar clipping.
- Updated a smoke test to allow the new popover X close control in the conduct popover's text (the 13.1.10 popover X button had broken this exact-text assertion, which blocked that deploy). The 13.1.10 Eden X1 popover X button and reward-flow card fixes ship together here.

## 13.1.10 - 2026-07-10

- Eden X1 score/reward/rank/conduct popovers now have an explicit X close button (in addition to click-outside and Escape), so touch users can dismiss them reliably. The mobile bottom-sheet reserves space so the X and drag handle don't overlap the content.
- Fixed Eden X1 reward-flow card titles clipping/overlapping the step badge on mobile — long titles ("Total Contribution", "R4 / Management") now wrap instead of being cut off.

## 13.1.9 - 2026-07-10

- Added an "Export CSV" button (and `window.exportEdenX1Votes()` console helper) to the VTS Admin → Eden X1 Votes panel. It exports the currently loaded Team-Player ballots as one row per candidate selection (season, voter name/key/uid, choice rank, candidate name, candidate key, normalized-name key, updated time, vote id) so names can be audited for typos and near-duplicates in a spreadsheet.
- Moved the destructive-action admin override (Clear All + per-record delete) to build-time secret injection: `scripts/inject-admin-auth-config.mjs` now fills `clearHash`/`deleteHashes` from the `VTS_ADMIN_OVERRIDE_CODE` (raw code, hashed at build) or `VTS_ADMIN_OVERRIDE_HASH` secret, so no override hash is ever committed to the public repo.

## 13.1.8 - 2026-07-10

- Hotfix: Eden X1 showed "Firebase is not configured. Cannot load data." and rendered nothing but the static reward boxes. The 13.1.7 lightweight Firebase split changed `initFirebase()` to return `{ app, auth, configured }` without a Firestore `db`, but the Eden boot code still destructured `db` from it and bailed as unconfigured. The page now creates the Firestore Lite instance from `getFirestore(app)` after auth, as intended. Anonymous auth and voting were untouched.
- Corrected `js/state.js` `APP_VERSION`, which was left at 13.1.6.

## 13.1.7 - 2026-07-10

- Mobile polish: reward-flow step badges no longer overlap card titles and long titles wrap instead of clipping; the fixed bottom quicknav got an opaque blurred backdrop; busy admin buttons show a visible spinner instead of an invisible one; long tab labels and stacked-table labels ("Contributions", "CONTRIBUTION") no longer break mid-word; top-performer names are no longer clipped; the language picker is wide enough to read; the disabled Ex-Guild upload button keeps readable text; long decorated player names in the weighted table no longer spill past the card edge.
- Admin refresh now paints its busy spinner before the heavy dashboard render, and the OCR progress bar moves within each image scan instead of freezing between images.
- OCR screenshots are re-encoded as JPEG (capped at 2200px longest side) before upload — multi-MB PNG scans that took 100s+ on mobile now upload a fraction of the bytes; falls back to original bytes on any error.
- First-time visitors now start in their browser's language when one of the 11 supported translations matches, instead of English.
- Fixed Eden X1 main-thread startup stalls: deferred blocking SDK init and staged the dashboard boot so the page is interactive sooner.
- Synced public version labels, README, changelog, and app constants to 13.1.7.

## 13.1.6 - 2026-07-10

- Allowed the Firebase auth helper iframe (`abocombo.firebaseapp.com`) in the `frame-src` Content-Security-Policy of `index.html` and `admin.html`, matching the Eden X1 fix from 13.1.5 — admin sign-in no longer logs CSP violations.
- Synced public version labels, README, changelog, and app constants to 13.1.6.

## 13.1.5 - 2026-07-10

- Eden X1 page performance overhaul (Lighthouse mobile score was 25). Stylesheets no longer block first paint: critical loading-state CSS is inlined, the seven CSS files are preloaded in `<head>` and applied at the end of `<body>`, and `maintenance-config.js` moved to a deferred body-end script.
- Split the Eden X1 dashboard render into stages: the weighted table paints first, then the browser gets a frame before the heavy public dashboard (analytics, charts, attack history) renders, cutting the main-thread block that froze phones. Off-screen public sections now use `content-visibility: auto` so they render only when scrolled near.
- Fixed layout shift (CLS 0.389) by reserving the weighted-table area while data loads.
- Firebase Analytics now loads in the background instead of blocking every page's Firebase boot on the gtag CDN chain.
- Fixed a Content-Security-Policy error: the Firebase auth helper iframe (`abocombo.firebaseapp.com`) was blocked by `frame-src` on the Eden X1 page, spamming console errors during sign-in.
- Added a `preconnect` hint for `www.gstatic.com` so Firebase SDK downloads start their connection earlier.
- Synced public version labels, README, changelog, and app constants to 13.1.5.

## 13.1.4 - 2026-07-10

- Replaced timestamp-based local restore prompts with revision-guarded cloud sync. A reachable cloud dashboard is now authoritative on every device; a conflicting local snapshot is backed up instead of being offered as an automatic overwrite.
- Full dashboard writes and queued retries now run through Firestore transactions tied to the exact cloud revision they started from. A second device can no longer use a stale cache to replace a newer cloud snapshot.
- Added a required `syncRevision` field to dashboard rules. The first 13.1.4 write safely migrates the existing document; older cached clients are rejected rather than allowed to overwrite current cloud data.
- Made Eden X1 roster, vote-settings, and bonus-team-effort reads optional after a short timeout, so a stalled secondary query no longer leaves public voters frozen at 80% once the main dashboard snapshot has loaded.
- Synced public version labels, README, changelog, and app constants to 13.1.4.

## 13.1.3 - 2026-07-10

- Replaced the Eden X1 loading card's static 72% / `...` placeholder with real progress tied to Firebase imports, anonymous sign-in, Firestore reads, and the public conduct-adjustment load. The progress caps below completion until the dashboard is actually ready, and stale retries cannot update a newer attempt.
- Hardened admin refreshes so a delayed or failed request cannot replace a newer cloud snapshot with its older local fallback. Firestore now requires a timestamp on every dashboard write and rejects timestamp regressions, blocking older cached clients after the first stamped update.
- Added regression coverage for the Eden loader's real initial progress plus the dashboard timestamp and refresh-ordering contracts.
- Synced public version labels, README, changelog, and app constants to 13.1.3.

## 13.1.2 - 2026-07-09

- Fixed dashboard data loss where a stale client could silently overwrite newer cloud data (this erased the Tuesday/Thursday structure uploads, reverting the dashboard to Sunday's snapshot): every full-document cloud write now carries an `updatedAtMs` stamp and is checked against the cloud document's timestamp first.
- Queued offline cloud writes are discarded (with a translated warning) instead of replayed when the cloud already has newer data — a days-old queued snapshot can no longer erase newer uploads at the next admin sign-in.
- Live saves from a session whose cloud view is behind (e.g. it booted from the local fallback while the cloud read stalled) are blocked with a "refresh first" warning instead of overwriting newer data.
- When a device holds newer local dashboard data than the cloud, the admin boot now keeps a local backup snapshot (`vts_ocr_dashboard_backup_v1`) and offers to restore the newer data to the cloud instead of silently discarding it.
- Fixed the Eden X1 public Weighted Total Contribution table so Support Work winners show the same planned final reward as the reward-flow support table.
- Synced public version labels, README, changelog, and app constants to 13.1.2.

## 13.1.1 - 2026-07-09

- Fixed the Eden X1 page getting stuck on the loading panel forever on flaky mobile connections: Firebase CDN imports now retry with backoff, the data load has a 20s timeout, and failures show a translated error with a Retry button instead of an endless spinner.
- Overhauled the service worker: the precache manifest is rebuilt from the actual deploy output (including hashed chunks), HTML/CSS/JS precaching is atomic per version, cache keys keep their `?v=` stamps so old and new assets can never mix, the previous deploy's cache is retained for already-open pages, gstatic Firebase modules are cached for offline use, and forced full re-downloads (`cache: 'reload'`) were removed.
- Fixed service worker registration silently never happening when app startup finished after the window load event.
- Removed the fragile mobile `font-size: 0` + `::after` hack on the seasonal VTS Admin tab that rendered the button blank when cached CSS versions mixed.
- Hardened stale-asset recovery reloads with an in-memory guard so blocked sessionStorage can no longer cause reload loops.
- Synced public version labels, README, changelog, and app constants to 13.1.1.

## 13.1.0 - 2026-07-09

- Aligned version strings to 13.1.0 across package config, HTML pages, README, and JS state modules.
- Performed pre-flight security and layout audit for the roc-vts.com release.
- Verified that Firestore security rules are fully synchronized with all active v13.1.0 schemas and collections.
- Audited responsive utility styles and flex elements for viewport widths down to 360px to prevent overflow or text clipping.
- Confirmed navigation tab switching, hashchange events, and popstate handling prevent CLS and dead ends.

## 13.0.3 - 2026-07-07

- Merged the Eden X1 voting helper's separate banner and pathing cards into one wider "Most Banners & Paths" helper ranked by combined banner/path support.
- Widened Eden X1 helper-card columns and reduced value-column reservation so long player names have more usable room on PC.
- Added translated combined banner/path labels and regression coverage for the five-card helper layout.
- Synced public version labels, README, changelog, app constants, i18n keys, and smoke coverage to 13.0.3.

## 13.0.2 - 2026-07-07

- Fixed the Eden X1 vote settings Firestore document path so public/admin pages no longer throw an invalid document reference before falling back to defaults.
- Kept DM Materials in Coming Soon state, moved its main-nav badge to "Soon", and stopped the staged calculator module from loading in production tabs until launch.
- Added Manual Builder skin mode with translated filter text, localized skin-count badges, skin portraits, and visible skin badges using the existing skin dataset.
- Synced public version labels, README, changelog, app constants, Firestore rules/tests, and smoke coverage to 13.0.2.

## 13.0.1 - 2026-07-06

- Moved Eden X1 Team Players vote admin into its own VTS Admin subtab with voting-open/editing/public-result controls, current ballots, and immutable edit-history review.
- Added Firestore validation for Eden X1 vote history and vote settings documents; these rule changes require a Firebase rules deploy before live cloud vote history/settings work.
- Changed Team Players voting helper UX so the top-name tables are reached from a translated "Need Help With Voting? - View Top Names" jump link; mobile starts helper cards at top 3, then expands to top 5 and top 10.
- Kept saved vote fields quiet on reload so confirmed names do not reopen suggestion panels until the user focuses or types in a field.
- Compressed structure-hit trend x-axis spacing to Eden X1 attack windows only: Sunday, Tuesday, and Thursday game-time windows count; blocked days no longer take visual width.
- Preserved forfeited premium-rank names in the Total Contribution table with a skipped-premium label so generosity is visible while reward slots continue to the next eligible player.
- Synced public version labels, README, changelog, app constants, i18n keys, and regression coverage to 13.0.1.

## 13.0.0 - 2026-07-06

- Added a DM Materials tab as a Coming Soon placeholder while the Dragon Master material calculator remains staged for a later launch.
- Expanded Eden X1 Team Players voting to four teammate picks with resolved roster-name selection, confirmation chips, clear controls, invalid-name nudges, translated saved-vote messages, and a final-results timing note.
- Updated Eden X1 reward slots so R4 / Management and Team Players both expose three reward rows, and tightened Firestore vote validation/tests for four unique candidates.
- Post-push polish: Team Players voting now accepts one to four unique votes, asks for a second confirmation on partial ballots, blocks duplicates without saving, offers a one-click self-vote shortcut, and places the translated "Vote here for Best TeamPlayers" tag on the Team Players reward card.
- Added translated calculation info chips to Eden X1 player stat tiles and clearer helper-card labels with one-line explanations; helper lists show five rows by default and can expand toward the top ten when more data exists.
- Documented that GitHub Pages deploys do not push Firestore rules, so public Team Players vote rule changes require a separate Firebase rules deploy before live cloud writes pass.
- Reworked Total Contribution reward ordering to use current contribution plus ex-guild contribution for final reward rank, while keeping R5 Bonus Team Effort Points visible as support signal data rather than reward-rank input.
- Finalized the post-queue Eden X1 polish: Support Work now ranks the top four by combined support signals, helper cards dropped the separate Shield Wall list, long Kika helper names display as `Kika`, and helper expansion uses compact arrow controls.
- Added MVP on Buildings and R5 Bonus Team Effort Points guidance cards, renamed helper guidance with clearer plain-language labels, added translated helper hints, centered helper headings, and completed the new i18n strings across all 11 languages.
- Improved Eden X1 public/table UX with sortable weighted-contribution columns, better chart x-axis labels, fuller Attack History height usage, tighter dashboard gutters, and consistent card/table start-end alignment.
- Added matched-name confirmation tags to Shield Wall and R5 Bonus Team Effort summary tables so uploaded aliases visibly map back to confirmed roster names.
- Raised the measured CSS size budget for the larger Eden X1 route split: Eden X1 CSS cap 36 KiB -> 52 KiB and total CSS cap 560 KiB -> 576 KiB.
- Reconciled the GitHub Copilot audit: the release keeps the already-resolved admin custom-claim gate and i18n validation improvements, while broader recommendations such as comment rate limiting, Dependabot SLA, CSP hardening, and long-term type/JSDoc coverage remain non-blocking backlog.
- Synced public version labels, README, changelog, handoff notes, and app version constants to 13.0.0.

## 12.4.1 - 2026-07-06

- Marked Wicked Russian with the R4 management badge in Eden X1 management slot rows.
- Revised Eden X1 and VTS Admin consistency scoring so inactive or tiny-sample players no longer appear as perfect steady contributors.
- Added accessible pressed/selected state handling for the main theme toggle and tab pills.
- Tightened comment Firestore rules so reply `parentId` values must be null or bounded safe document-id strings.
- Locked Eden X1 vote documents to each authenticated voter id so duplicate vote documents cannot be created by changing Firestore ids.
- Fixed Eden X1 Support Work rewards so only players with real support points are eligible, preventing raw Guild Master reward overrides from appearing in the support table.
- Kept support reward labels scoped to Support Work rewards and added regression coverage for MalakAbo's forfeited Guild Master reward case.
- Added +1 Bonus Team Effort Points for `Феечка))` and `Obliterated` for helping connect roads to structures.
- Bounded VTS Admin cloud boot and save attempts so Firestore proxy/network failures fall back to local cache instead of leaving the connecting overlay stuck.
- Treated Firebase's known internal Firestore watch-stream assertion as a recoverable local-cache fallback and tightened sign-out listener cleanup.
- Raised the CSS size-check ceiling by 1 KiB for the measured 12.4.1 admin/translation layout baseline.
- Synced public version labels, README, and app version constants to 12.4.1.

## 12.4.0 - 2026-07-05

- Fixed VTS Admin dashboard grid alignment so analytics, insights, attack history, and leaderboard panels keep the tightened gap-free layout.
- Improved Ex-Guild contribution matching by keeping search responsive across the full contribution list and clarifying the dark-theme match controls.
- Expanded VTS OCR player alias handling with confirmed variants from the debug export while preserving protected separate accounts.
- Synced README, changelog, planning notes, public footer labels, and app version constants to 12.4.0.

## 12.2.1 - 2026-07-04

- Broadened ESLint coverage to every JavaScript module and script while keeping the newly covered pass focused on correctness checks.
- Added Autoprefixer to the Vite/PostCSS pipeline so browser prefixes are generated by the build instead of maintained by hand.
- Aligned R5 Bonus Team Effort Points cloud writes with the same shared admin Firestore context used by the dashboard.
- Fixed Eden scout Firestore helpers so the newly widened lint pass catches no undefined Firebase calls.
- Documented the shared Firebase Email/Password admin flow and the one-writer rule for the live `gh-pages` branch.
- Cleaned `.gitignore` so new test files are not accidentally hidden.
- Added visible cloud-sync recovery states and widened dashboard Firestore validation for newer auxiliary records.

## 12.1.1 - 2026-06-26

- Added compact summary tables above Banners and Pathers / Speed Tile Plans so all uploaded duty records can be reviewed before the detailed OCR rows.
- Polished the admin dashboard connecting animation with layered scan, route, particle, and progress motion.

## 12.1.0 - 2026-06-25

- Replaced VTS Admin guest/local-password access with a shared Firebase Email/Password login that maps username `1097` to `1097@abocombo.web.app`.
- Gated OCR dashboard and roster cloud writes behind the Firebase `admin` custom claim, while keeping public toolkit features on anonymous auth.
- Removed the signup/approval request flow and added loud cloud-sync failure states for missing admin auth or permission-denied writes.
- Fixed the Firebase admin-claim helper for the current `firebase-admin` modular import shape.
- Updated smoke/unit coverage for the shared admin login, cloud-stall local fallback, Firestore admin rules, and auxiliary admin list cloud sync.

## 12.0.0 - 2026-06-25

- Added a unified v12 command-center design layer across the main toolkit, hero cards, filters, saved/generated combo panels, research, Eden, loyalty, comments, admin cards, tables, and OCR terminal surfaces.
- Normalized the visual system around compact 8px surfaces, dark-first tactical colors, cyan/amber/green action states, stronger focus rings, and matching light-theme overrides.
- Loaded the v12 redesign stylesheet on both `index.html` and `admin.html`, and updated public version labels and documentation to 12.0.0.

## 11.5.0 - 2026-06-24

- Removed duplicated OCR dashboard CSS from `app.css` and `mobile.css`; dashboard styles now live only in `ocr-dashboard.css`.
- Unified the Analysis Terminal log across all VTS Admin subtabs (Dashboard, Analytics, Contributions, Upload Structures, Pathers, Banners, Shield Wall, Roster).
- Hardened mobile UX: added `viewport-fit=cover`, eliminated iOS input zoom, increased touch targets for info buttons, combo delete, comment actions, and dashboard delete buttons.
- Added keyboard-aware layout via `visualViewport` so fixed bars reposition correctly when the on-screen keyboard opens.
- Replaced emoji/ASCII icons in Eden Map and Loyalty toolbars with consistent inline SVGs; added colored ownership/status dots to replace colored emoji circles.
- Improved dashboard loading feedback: persistent "Last synced" timestamp, refresh button busy state, and cleaner busy overlay styling.
- Removed committed Firebase fallback keys; Firebase browser config now comes from `VITE_FIREBASE_*` environment values during Vite builds.
- Lazy-load Firebase App Check so comments and anonymous auth do not trigger reCAPTCHA/App Check token requests unless OCR explicitly needs them.
- Bumped public version labels to 11.5.0.

## 11.3.3 - 2026-06-23

- Added a VTS Admin Total Contribution subtab for OCR screenshot intake, manual row paste, reviewed contribution tables, top-20 premium reward defaults, per-row reward overrides, and CSV sheet export.
- Added contribution-list smoke coverage so the new admin subtab, panel, and upload dropzone stay wired in future dashboard changes.
- Updated public version labels and documentation for the 11.3.3 release.

## 11.3.2 - 2026-06-23

- Fixed OCR player summaries and player CSV exports so same-target Kika-family duplicate rows with different ranks/values split into separate accounts instead of merging into one reward total.
- Updated dashboard analytics aggregation to use the same context-aware player identity split for player trends, structure MVPs, participation heatmap counts, and at-risk streak checks.
- Added a regression test proving same-upload Kika rows remain separate summaries.

## 11.3.1 - 2026-06-23

- Tightened generated combo result cards with a denser strip layout, normalized portrait sizing, score-relative progress bars, and clearer clickable counter badges.
- Changed generated combo scoring to normalize against the user's buildable candidate pool, so unavailable later-season combos no longer lower earlier-season results.
- Added VTS counter relationships for the current top skin-mode results: Beowulf/Ramses II/Theodora counters the Arthur and Octavius lanes, Octavius/Rozen/Caesar counters Arthur/Cleo/Bleeding Steed, and Hunk/Boudica/Sakura is marked as a soft counter to Octavius/Rozen/Caesar.
- Documented the release cadence: patch releases run through `.19`, then the next release bumps the minor version.

## 11.3.0 - 2026-06-23

- Added Firebase admin-claim tooling and clearer deployed-admin warnings so OCR cloud sync, roster snapshots, and Eden shared intel writes can be configured from the repo instead of failing with generic permission errors.
- Optimized Eden map runtime structure markers by replacing multi-megabyte PNG icons with small WebP marker assets and keeping heavy source art out of the service-worker app shell.
- Fixed Strife Over Dragon recommendations to respect hero release-season progression when selecting S0-X8 availability.
- Reworked boot loading wing timing and service-worker precache behavior from the A-to-Z QA pass.
- Updated README, changelog, session log, and public version labels for 11.3.0; future pushes should increment patch versions.

## 11.2.0 - 2026-06-22

- Split VTS Admin structure uploads into a dedicated Upload Structures tab while keeping the existing structure OCR, recording, and analytics logic unchanged.
- Reworked the visible Banners workflow into a Banners List duty tracker with image/paste intake and roster-name confirmation.
- Added Pathers and Shield Wall duty tracking, including nickname/near-name matching against the existing roster database before records are saved.
- Added shared duty history storage so officers can review repeated Banner, Pather, and Shield Wall appearances by confirmed roster name.
- Synced public version labels and README release notes for 11.2.0.

## 11.0 - 2026-06-22

- Synced the public app version, README, footer, and What's New version key for the 11.0 release.
- Consolidated OCR/admin summary building so player rankings, unique-structure counts, exports, and cached dashboard data use the same canonical calculation.
- Fixed OCR analytics sorting, target-filter behavior, heatmap start-hour bucketing, and persisted log error styling.
- Included the latest Eden live-map/session planning updates and generated map assets from the parallel project sessions.

## 11.0.2 - 2026-06-20

- Added an audit-first importer for public Rise of Castles combo datasets, with S0-X8 filtering, local hero alias mapping, duplicate detection, and review-only candidate output.
- Added attribution for the Rise of Castles Tools team/community in the importer outputs and README.
- Added unit coverage for the combo importer normalization, skin-code conversion, acceptance rules, and duplicate reporting.
- Improved X8 catch-up hero icons with supplied clean AVIF assets and adjusted card image framing.
- Added skin-rank combo support so curated skin combos can use must/recommended/optional slot requirements without replacing the base ranking.

## 11.0.0 - 2026-06-20

- Removed the maintenance splash and startup gate for the live release.
- Bumped the public app version to 11.0.0.
- Added dynamic loading for heavier Research, Hero Atlas, translation, Firebase, and Eden-related modules/assets.
- Expanded the skin database with pending-detail biography skin records and local WebP skin icons for the S0-X1 skin combo pool.
- Improved small-screen Research tab layout and generated combo card sizing.
- Added a What's New version banner, global keyboard shortcuts, undo toasts for destructive actions, and JSON user data import/export.
- Added Firestore-backed client error reporting plus a floating bug report widget with screenshot capture.
- Improved OCR scan feedback with retry/status progress and a cancel action.
- Added Hero Atlas URL filter params and expanded Eden map share links to include the full plan store.
- Added README screenshot previews for the Combo Generator, Eden Map Planner, and OCR Admin entry view.
- Added `CONTRIBUTING.md` with community data-update guidance for heroes, combos, skins, Eden screenshots, OCR examples, and translations.
- Removed overlapping internal maintainer and AI-agent notes so public docs consolidate around README, CONTRIBUTING, and CHANGELOG.
- Added `docs/media/` as the home for README screenshots and future workflow GIFs.
- Moved Eden Python tooling from `database/` to `scripts/eden/`, leaving `database/` for source datasets.
- Removed stale one-off helper scripts and the obsolete Firebase hosting config.

## 10.4.0 - 2026-06-20

- Added the X8 catch-up hero wave covering original X4, X5, X6, X7, X8, and SP heroes.
- Added local in-game hero icon assets cropped from the supplied screenshots.
- Added max-level skill data for the new heroes, plus the missing X1 Ragnar entry.
- Added X8 season filters and catch-up helper notes for X1, X2, and X8 season brackets.
- Added original-release badges so X8 cards can still show their source season.
- Synced app version and service-worker cache versions for the new dataset.

## 10.3.0 - 2026-06-20

- Upgraded the boot splash to use the real Dreamy Wings and Blazing Soul wing assets as layered door art.
- Added lightweight boot particles, parallax tilt, a pulsing gate beam, and smoother status text swaps.
- Reworked the center gate lock into a glowing portal-style emblem without adding extra image dependencies.
- Removed the remaining old gate/deck UI wording from the header and boot label.
- Synced app version and service-worker cache versions for the new boot animation.

## 10.2.0 - 2026-06-20

- Activated the Eden Map planner from the construction gate for the next planning pass.
- Added a user-supplied Strategy Floor layer using the East/West Central base map.
- Highlighted West Central and East Central as the next-week focus sectors on the floor layer.
- Made the Strategy Floor the clean default view, with structure markers available as an optional overlay.
- Added smoke coverage for the live Eden floor layer, construction gate, and default layer state.
- Added translated labels for the new Eden floor controls and focus badges.
- Synced root and build service-worker cache versions for the new map asset.

## 10.1.0 - 2026-06-20

- Moved combo counter data into `js/counter-db.js` with reusable lookup and validation helpers.
- Upgraded counter panels with animated open states, compact matchup cards, reasons, and "Use this counter" actions in the Generator.
- Added Hero Atlas counter sections so each hero can show lineups they counter and lineups that counter them.
- Added smoke coverage for the counter database, Generator counter panels, counter reuse action, and Hero Atlas counter view.
- Started the repo versioning flow with this changelog.
