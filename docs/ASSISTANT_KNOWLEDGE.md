# What Rukh knows, and how to keep it current

Rukh is the site's assistant (called Velo until 17.0.12). It answers with an outside language model, DeepSeek. That model was not retrained for this site. What it knows about the game comes from three things that live in this repository and can be edited like any other file:

1. **Look-ups.** 28 read-only tools read the site's own data (heroes, ranked lineups, counters, research, towers, artifacts, Eden, competition) and hand the model the facts for one question.
2. **Knowledge entries.** Short, dated notes about how the game works, searched by the guide look-up.
3. **Rules.** The instructions in `workers/ai/prompt.js`: which source wins, how to judge an idea, when to say "I don't know".

## Where things are

| What | File |
| --- | --- |
| Community guides in our own words, each with source and date | `js/ai/community-knowledge.js` |
| Skills and rows for heroes the site has none for, and hero facts that disagree | `js/ai/community-heroes.js` |
| VTS's own guide notes | `js/ai/vts-guide-knowledge.js` (rules in [velo-knowledge-ingestion.md](velo-knowledge-ingestion.md)) |
| Judging a lineup, a change to it, or a fight | `js/ai/lineup-analysis.js` |
| Lineup, medal and site-data look-ups | `js/ai/tool-adapters-reasoning.js` |
| Badges and the lineup drawing under an answer | `js/ai/answer-view.js` |
| Name, version, character line | `js/ai/brand.js` |
| The drawing | `js/assistant-mark.js`, same drawing in `assets/assistant/mark.svg` |

## Which source wins

1. A fight recorded by VTS.
2. The site's own data.
3. General counter rules on the site.
4. Community guides, newest first, always named with their month.

The assistant never changes site data. Where a public source disagrees with the site, the site's value is used and the disagreement is listed below for the owner to settle.

## Adding or correcting knowledge

- Add an entry to `COMMUNITY_KNOWLEDGE` with a `sourceDate`, the source's site name and two to four short guidance lines, written fresh rather than copied. Raise the version constant.
- If a newer source replaces an older one, edit the old entry. Do not keep both.
- Leave out player names, IDs, scores, rosters, anything from Admin, and anything a member posted in private.
- When the site gains real skill text for a hero, delete that hero from `community-heroes.js`. The site's text already wins, so nothing breaks if this waits.
- Run `node scripts/assistant-eval.mjs`, then the unit tests.

Changes to entries, look-ups and the chat go live with the site. Changes under `workers/ai/` need the AI worker deployed as well (`.github/workflows/ai-worker-deploy.yml`).

## Testing with player questions

`tests/fixtures/assistant-questions.mjs` holds 45 questions a player might ask: 23 questions, 6 counters, 5 ideas and 11 what-ifs. Each lists the look-up it needs and the facts that must come back.

```
node scripts/assistant-eval.mjs                       # facts only, free
node scripts/assistant-eval.mjs --baseline ../old     # same questions against an older checkout
DEEPSEEK_API_KEY=... node scripts/assistant-eval.mjs --live --only whatif
```

The first two check that the right facts reach the model. They do not check what the model writes. Only `--live` does that, and it spends API credit. On 2026-12-22 the free run gave 45 of 45, against 4 of 45 for release 17.0.11. **`--live` has not been run.**

The site's Battle Simulator is not used for predictions: it named the recorded winner in 24 of 58 recorded fights.

## Changing the name

`node scripts/set-assistant-name.mjs Aquila` (or `Kestrel`) changes the name in the prompt, the page and all 13 languages. A new name first needs a line in `ASSISTANT_LORE`. Velo the dragon keeps his name in the Arcade game, on loading screens and on the maintenance page.

## Disagreements for the owner to settle

Read on 2026-12-22. Nothing below was changed on the site.

### Release season, this site against l96.app

| Hero | Site | l96.app |
| --- | --- | --- |
| Jeanne d'Arc | S0 | S2 |
| Alfred | S1 | S2 |
| Ramses II | S2 | S3 |
| Che Liu | S3 | X1 |
| Bleeding Steed | S3 | S2 |
| Cleopatra VII | S3 | S2 |
| Theodora | S4 | S3 |
| King Arthur | S4 | S3 |
| Beowulf | X1 | SP |
| Boudica | X1 | S2 |
| Army Breaker | X1 | X2 |
| Lancelot | X2 | S3 |
| Alexander | X2 | SP |
| Lawman, Defender, Spectral Reaper, Valkyrie | X2 | X3 |
| Hellfire | X10 | X9 |
| Arslan, Farah | X12 | X11 |
| Poison Master | X12 | X10 |
| Lilith | X12 | X9 |
| Achilles | X12 | SP |

Rough Rider (S0) is on l96.app and not on the site. Henry II, Attila, Saladin and some other late heroes are not in the site's hero list either.

### Ragnar

The site has him as Cavalry with a second skill of a 50% chance of a 420% hit, next to a note that the screenshot is unconfirmed. rocmeta.com has him leading any troop, with a heal before battle and evasion.

### Specialization Tower totals per column

| Column | Site | ROCAcademy, 2026-05-20 |
| --- | --- | --- |
| II | 26,794 | 31,294 |
| III | 52,191 | 62,588 |
| IV | 69,782 | 125,176 |
| V | 71,854 | 250,352 |
| VI | 92,662 | 500,704 |
| VII | 164,461 | 160,696 |
| VIII | 230,248 | 223,382 |

The site's revision (2026-09-23) is the newer of the two, so the assistant uses it.

### Inside the site's own data

- 169 of the 293 ranked lineups put a hero in a row that the hero's own page does not name. The assistant follows the ranked lineup.
- `js/tech-db.js`: some Archer and Cavalry nodes (around lines 375 to 411) are labelled "Footmen Counter vs ...", which looks like a copy slip.
