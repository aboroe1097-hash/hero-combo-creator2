# Full repository audit — 2026-11-27 (v16.6.19)

> Snapshot of `origin/gh-pages` at `763e76b` (Release 16.6.19). Findings were checked against code and, where marked, reproduced. This is a point-in-time review, not a security certification. Recheck the cited lines before acting.

## Resolution status (16.6.20, 2026-11-28)

All findings were addressed in release 16.6.20 except where the table says otherwise. Worker, Functions and rules changes take effect only after the owner deploys them (see the PR's "Separate backend deployment" section).

| Finding | Status |
|---|---|
| H1 Admin OCR open to visitors | Fixed. The generic route requires a Firebase ID token with the `admin` claim, and the BohOcrRateLimiter Durable Object admits requests under its own coordinator. Needs a Worker deploy. |
| H2 Functions advisories | Fixed: `npm audit --omit=dev` reports 0, with `firebase-admin` at 14.5.1. Dependabot now watches `/functions`. Needs a Functions deploy. |
| M1 Eden share-link injection | Fixed. Plans are cleaned on import, load and scout merge, and every sink escapes. Reproduction rerun: no injected element. |
| M2 Inline `onerror` handlers | Fixed. They are now bound listeners, and `production-smoke` passes on Chromium 158. |
| M3 X1 public read scope | By design. The X2 public projection publishes the same dashboard and roster, and X1 is archived and read-only. The rules document this, and `tests/unit/eden-public-read-scope.test.mjs` pins it. |
| M4 Machine-dependent PDFs | Fixed. Inter and Noto Sans Math are embedded from the lockfile, and the PDFs measure 1,695 KiB on every machine. Budgets re-audited. |
| M5 Visual suite | Fixed. Baselines are re-rendered in the locked Playwright image, and the `visual-regression` CI job compares them there. |
| M6 Rules not executed in CI | Fixed. `npm run rules:emulator:all` runs five suites, in the `rules-emulator` CI job. |
| M7 Ballot impersonation | Mitigated per the owner's choice ("Flag + cap"). Each browser session may vote under at most three names per season, and Admin vote review flags suspicious ballots. Identity is still self-declared; ballot codes or required sign-in remain the stronger options. Needs a rules deploy after the site. |
| L1 Error-log flood | Fixed. Ten deterministic report slots per account per hour, enforced by rules. A Firestore TTL policy on `errors` is still recommended (console setting). |
| L2 Page hardening | Fixed. Frame guard on Admin, VtsScore and Profile, and a CSP on VtsScore, Maintenance and the short links. |
| L3 Quality gates | `no-unused-vars` is enforced after ~130 removals, Node globals are scoped out of `js/`, and Functions are linted. **Not done:** blanket Prettier formatting of the ~167 unlisted files, which CLAUDE.md asks to avoid as an unrelated rewrite. |
| L4 Dead code | Removed the five orphan modules. The test-only models (banners planner, gift estimator, preset adapters) are kept as tested work for planned features. |
| L5 Docs and SEO drift | Fixed. Correction: arcade, battle simulator and the Eden pages are deliberately `noindex`, so the sitemap now lists the three indexable pages only. |
| L6 Croatian | README now says "partial". Not translated: 3,133 strings need a translator. |
| L7 Workflow hygiene | Fixed. Retired PIN secrets removed, one CI run per PR, actions on Node 24 majors. SHA pinning is not done; Dependabot manages action versions. |
| L8 Conduct pause | By design. The rules now document that feature `''` pauses only under global read-only. |
| L9 S0 buff values | Not done. Values need sourced data; none were invented. |
| L10 Dev-tool advisories | `npm audit fix` applied. The rest need breaking upgrades of dev tools, plus `@grpc/grpc-js` under the Firebase SDK, which the browser bundle does not include. |
| L11 Override hash | The build warns when the code is shorter than 12 characters. |
| L12 Heavy initial CSS | Not done. `css/app.css` is a 517 kB monolith, and splitting it per feature is its own refactor. The new visual-regression job makes that safer to attempt. |
| L13 Early taps lost | Fixed. Early hub taps are recorded and replayed after boot; the cold-start test passes 3 of 3. |

## Scope and method

- **Automated gates.** I ran every gate locally on Node 22.23.5 after `npm ci`: version, lint, format, unit, i18n, build, size, production smoke and app smoke. I also ran `npm audit` for the root and Functions packages.
- **Static review:**
  - `firestore.rules` (3,667 lines).
  - All Functions in `functions/`.
  - The OCR and AI Cloudflare Workers.
  - CI and deploy workflows.
  - The service worker and page CSPs.
  - Docs and links.
- **Custom scans:**
  - An AST scan of 407 `innerHTML`/`insertAdjacentHTML` sinks for unescaped interpolation.
  - A stricter ESLint pass (`no-unused-vars`, `no-undef`).
  - An orphan-module search.
  - A Markdown link and anchor check.
  - A secret scan of tracked files.
- **Browser reproduction.** I used Chromium 158 via Playwright 1.63 for the Eden map injection and the CSP violations.

## Gate results

| Gate | Result |
|---|---|
| `version:check` | Pass (16.6.19) |
| `lint` | Pass |
| `format:check` | Pass, but it covers only a whitelist (see L3) |
| `test:unit` | Pass: 2,309 / 2,310, 1 skipped |
| `i18n:check` | Pass. hr falls back to English for 3,133 of 3,462 keys |
| `build` | Pass. Warning: 88 S0 multi-level research nodes have no quantitative buff values |
| `size:check` | **Fail locally**: 34,214 KiB deployed vs 33,384 KiB budget. Machine-dependent (M4) |
| `smoke:prod` | **Fail**: 3 / 4. CSP inline-handler violations on `#edenHub` (M2) |
| `smoke` | 160 / 184 pass. 21 visual snapshots fail (expected; skipped in CI, M5). 3 functional failures: 2 pass on rerun (load flakes), 1 cold-start race (L13) |
| Secret scan | Clean. Only `.env.example` is tracked; no keys or private keys found |

The last production deploy (run 521, Oct 11) passed CI. The local failures come from code that newer Chromium exposes (M2) and from dependence on the build machine (M4, M5).

---

## High

### H1. The admin OCR proxy route is open to any site visitor

`workers/qwen-cors-proxy.js:2259-2290` handles the generic OCR `POST /`, which is the route used by `js/ocr-shared.js:319`. Its only identity check is a valid Firebase App Check token. App Check tokens are issued to every browser that loads roc-vts.com through reCAPTCHA. The route never checks a Firebase ID token or an `admin` claim. The only throttle is `checkRateLimit`, and `RATE_LIMIT_KV` is not bound in `wrangler.jsonc:40`. That leaves the in-memory `Map` fallback, which is per isolate and resets whenever the isolate recycles. The Origin check doesn't help either, because non-browser clients can set any Origin.

**Impact:** anyone can copy an App Check token from devtools and spend the DashScope (Qwen-VL) quota and budget behind `DASHSCOPE_API_KEY`.

**Fix:** require `Authorization: Bearer <ID token>` with `admin == true` on this route, the same way `/boh/stats-ocr` already verifies a member grant. Move its limiter onto the existing `BohOcrRateLimiter` Durable Object.

### H2. Functions runtime dependencies: 11 advisories, including 1 critical

`cd functions && npm audit --omit=dev` reports 1 critical, 4 high, 5 moderate and 1 low. All of them are transitive and all are fixable by refreshing the lockfile:

- **Critical:** `proxy-addr` (IP spoofing via IPv4-mapped IPv6). This matters here because `fileComplaint` uses `request.rawRequest.ip` as its rate-limit key (`functions/index.js:220`).
- **High:** `@grpc/grpc-js`, `body-parser`, `@fastify/busboy`, `brace-expansion`.

The lockfile pins `firebase-admin` 14.2.0 while the root uses 14.5.0. The cause is `.github/dependabot.yml`, which only watches `/` and GitHub Actions, never `/functions`.

**Fix:** run `npm audit fix` (or bump `firebase-admin` and `firebase-functions`) in `functions/`, redeploy Functions according to the runbook, and add a `directory: '/functions'` npm entry to Dependabot.

## Medium

### M1. Eden map share links inject HTML into the sidebar (reproduced)

`loadPlanFromHash()` (`js/eden-map.js:735-757`) decodes `#eden=` and `#edenStore=` into a plan with no field sanitizing: `normalizePlan` only spreads it. It saves the result to localStorage, so the injection persists across visits.

`renderSidebar` then interpolates these fields raw:

- `value="${selected.guild}"` (`js/eden-map-sidebar.js:218`)
- the team name in `<option>` (`:191`)
- `tm.gameTime` (`:231`)
- `tm.note` (`:234`)

Eden scout intel is merged into the same `guilds` map (`js/eden-map-scout.js:94`).

In Chromium, a `guilds` value of `"><b id=injected>…<img onerror=…>` produced the injected element. The page CSP blocked the inline handler, so this is HTML injection (fake UI, phishing links, CSS), not script execution. The CSP is the only thing preventing XSS.

**Fix:** pass these four values through `escapeHtml`, and validate them in `normalizePlan` (type, length and charset).

### M2. Inline `onerror` handlers break under the site's own CSP

`js/bounty-guide.js:312` and `js/admin-throne-buffs.js:197` use `onerror="…"` attributes. `script-src` has no `'unsafe-inline'`/`'unsafe-hashes'`, so these handlers can never run:

- A broken Royal Bounty figure is never removed.
- A throne icon that fails to load never shows its fallback.

Chromium 158 reports a `script-src-attr` violation as soon as the markup is created. As a result, `tests/production-smoke.spec.js:182` fails here with 4 violations on `#edenHub`. CI passes today only because its browser is older. **The next Playwright bump (1.65 is out) will turn CI red.**

**Fix:** attach the fallbacks with `addEventListener('error', …)` after rendering.

### M3. Eden X1 admin data is readable by any anonymous visitor

`signedIn()` is `request.auth != null`, and every page signs visitors in anonymously (`js/firebase.js:306`, `js/firebase-eden.js:83`). These X1 documents are therefore world-readable:

- `vts_admin/dashboard_data` and `roster_data` (`firestore.rules:2949, 2971`)
- `conduct_adjustments/records` (`:3037`, the per-player bonus and penalty records)
- `eden_x1_vote_settings` (`:3127`)

The X2 equivalents are all `isAdmin()` (`:3199-3327`). The July audit (`docs/audit-report-roc-vts.md`, P2) raised the same exposure for dashboard and roster, and it is still open.

**Fix:** decide whether X1 is meant to be public now that it is the archived season. If it isn't, use `isAdmin()` and serve public views from a published projection, as `eden_x2_public_projection` already does.

### M4. The build output depends on the machine, so `size:check` can't pass locally

The PDF exports use a system font stack (`scripts/pdf/lib/layout.mjs:57`: `-apple-system, … Roboto …`). Chromium embeds whatever fonts the build machine has installed. In this container the 14 PDFs total **2,492 KiB**, against the 1,259 KiB the budget was audited at (`scripts/check-size.mjs`). The deployed total overshoots the budget by about 830 KiB. CI passes only because its runner image happens to have the right fonts.

`npm run check` therefore can't be trusted on a contributor's machine, and a runner-image change could break production deploys without any code change.

**Fix:** bundle a WOFF2 font into the PDF templates and reference it with `@font-face`. That also makes the PDFs consistent for readers.

### M5. The visual regression suite has no gate and stale baselines

Every `visual regression` describe block calls `test.skip(!!process.env.CI)` (`tests/app-smoke.spec.js:967, 1000`). The baselines were captured on Windows, and the snapshot directory was last updated in 16.5.3 (Sep 24). That predates the 16.6.17–16.6.19 Admin redesign.

Locally, every header, combo and admin snapshot fails, and the admin diffs show genuine layout changes, not only font antialiasing. In practice the project has no visual regression coverage.

**Fix:** capture Linux baselines inside the Playwright Docker image and run them in CI, or delete the suite.

### M6. Firestore rules aren't executed in CI

The 3,667-line rules file is close to the 1,000-expression limit (as noted in `firestore.rules:17-21`). In CI it is covered only by text and structure assertions in `tests/unit/*-rules.test.mjs`. Four emulator suites exist (`scripts/rules-emulator/`: competition12, combos-plan, eden-autonomy and throne-buffs), but `rules:emulator*` isn't part of `check` or of either workflow. A rules regression shows up only after the owner deploys.

**Fix:** add a CI job that runs `firebase emulators:exec` for those suites. It needs Java and has no secret requirements.

### M7. Ballot identity is self-declared, so the first session to claim a name owns that vote

Eden X1 and X2 votes (`firestore.rules:3065-3075`, `:3283-3293`) take the document ID `season__team_players__<voterKey>` and require `voterAuthUid == request.auth.uid`. The `voterKey` itself is only checked as a string of 1–120 characters (`:686-688`), and the ballot fills it from a name the visitor types or picks (`js/eden-x1.js:2522`, `#edenX1VoterName`).

As a result, any anonymous session can write directly to Firestore and cast the ballot of any roster member who hasn't voted yet. Repeating this across fresh anonymous sessions claims many names. Once a name is claimed, the real member can't correct it, because `update` requires the original uid; only an admin can delete the vote. Deterministic IDs fixed the July "unlimited votes" P0, but not impersonation.

**Fix:** bind `voterKey` to something the server issues. One option is a link-account claim (`users/{uid}.linkedPlayerKey`, set by an admin or a Function) checked in the rule. Another is a one-time ballot code checked by a Function. At minimum, surface ballots whose `voterAuthUid` isn't linked to the named player to the admins who moderate.

## Low

- **L1. The `errors` collection can be flooded.** Any anonymous visitor can create documents without limit (`firestore.rules:2708`). This was raised as P3 in July and is still open. A server-side sampler or rate limit, or a TTL policy, would cap storage and read costs.
- **L2. Missing page hardening.**
  - `vtsscore.html` (a signed-in member tool), `maintenance.html` and the `vote/`, `eden/` and `vtsscore/` redirect pages ship without a CSP meta tag.
  - No page defends against framing. A meta CSP can't carry `frame-ancestors`, and GitHub Pages can't set headers, so `admin.html` can be framed for clickjacking. A small frame-busting check in the shared bootstrap would cover this.
- **L3. Quality gates cover less than they appear to.**
  - `format:check` only lists about 40 files: 167 of 482 JS files aren't Prettier-clean.
  - ESLint disables `no-unused-vars` (98 hits) and applies Node globals to browser modules (`eslint.config.js:52-58`), which hides `process`/`Buffer` misuse. The current uses are guarded (`js/firebase-config.js:16`, `js/eden-operations-model.js:452`).
  - `functions/` isn't linted, although it passes cleanly when it is.
- **L4. Dead code.**
  - Five modules with no consumers at all: `js/bug-widget.js`, `js/combo-counter-lookup.js`, `js/research-advanced.js`, `js/research-node-icons.js` and `js/user-data-portability.js` (about 520 lines).
  - Test-only models from unfinished features: `banners-planner-model`, `gift-level-estimator`, `class-card-preset-adapter` and `eden-preset-adapter`.
- **L5. Docs and SEO drift.**
  - `docs/README.md` still lists the README as "v16.0.3".
  - `../README.md#local-setup` (in `docs/README.md:9` and `docs/architecture.md:3`) points to a heading that no longer exists; it is now "Quick start".
  - `sitemap.xml` lists only `/` with `lastmod 2026-06-11`. The public tools (battle simulator, towers, downloads, arcade, Eden season) aren't listed.
- **L6. Croatian is advertised but mostly untranslated.** The README lists hr among "13 languages", but 90% of its strings fall back to English.
- **L7. Workflow hygiene.**
  - The deploy still passes `VTS_EDEN_VOTES_PIN`/`_HASH`, which `scripts/inject-admin-auth-config.mjs` no longer reads.
  - CI triggers on both `push` and `pull_request`, so PR branches build twice.
  - Actions are pinned by tag, not SHA, and `actions/checkout@v4` is mixed with v7 setup actions.
- **L8. Conduct writes can't be paused per feature.** They call `operationalWritesAllowed('')` (`firestore.rules:3039-3055`), so only the global read-only switch pauses them.
- **L9. Data gaps.** 88 S0 multi-level research nodes have no quantitative buff values (build warning from `scripts/check-tech-db.mjs`).
- **L10. Dev-tool advisories.** The root tree has 44 advisories (1 critical, 21 high), almost all through `firebase-tools` and `eslint`, which are dev-only and never shipped. `firebase` (client) 13.x and Playwright 1.65 are available.
- **L11. The destructive-action override is a plain SHA-256 shipped to the browser.** `js/admin-auth-config.js` gets an unsalted digest injected at build time. It is only a UI confirmation, because rules require `isAdmin()` for the deletes. Still, a short override code can be brute-forced offline from the public bundle, so it shouldn't be treated as a secret.
- **L12. Heavy initial CSS.** On first paint, `index.html` loads 472 KB (desktop) or 569 KB (mobile) of stylesheets; the entry bundle `ai-launcher-*.css` alone is 421 KB. `admin.html`, `eden-x1`, `eden-x2` and `eden-season` load 660–790 KB. These figures come from `size:check` and sit inside budget, but on the 1.6 Mbps profile used in `scripts/check-size.mjs` that is several seconds of render-blocking download. Splitting the Velo launcher styles out of the critical path would give the biggest win.

- **L13. Clicks before app init are lost.** `tests/p1-specialization-contrib.spec.js:12` clicks `#tabResearchTowers` straight after `domcontentloaded`. On a cold dev server the click lands before the hub handlers are bound, and the page stays on Combo Generator (it failed 1 of 3 runs, then passed once warm). Users who tap a hub button during the first second of load see the same thing. The test should wait for an app-ready signal, and the shell could queue early hub clicks.

## Smoke run

The full `npm run smoke` run took 9.4 minutes: 160 passed and 24 failed. 21 failures are header, combo and admin visual snapshots, which are skipped in CI (M5).

I reran the remaining 3 with `CI=1`:

- `app-smoke.spec.js:5902`, Cyrillic mobile overflow (a popover 6 px past the viewport bottom): passed in isolation. The overflow is font-metric dependent.
- `p1-eden-navigation-runtime.spec.js:183`, nav loader still visible after 3 s: passed in isolation. Load flake.
- `p1-specialization-contrib.spec.js:3`: the cold-start race in L13.

`smoke:prod` failed only on the CSP inline-handler violations described in M2.

## What is in good shape

- **Functions.** Every HTTP handler verifies ID tokens with revocation checks and App Check, and checks Origin against an allowlist. PIN unlock uses `timingSafeEqual` and needs a 12+ character PIN. Lockout is keyed by uid and by IP, using HMAC with a pepper. `setUserRole` re-reads the caller's live claims, blocks self-demotion, revokes refresh tokens on demotion and writes an audit record. Internal errors aren't leaked.
- **Rules.** Ownership checks, `hasOnly` schemas, revision counters for optimistic concurrency, an operations pause switch, and server-only collections for complaints and throttling. The July P0 (unlimited duplicate votes) and P1 (comment deletion) findings are fixed; vote impersonation remains open (M7).
- **Velo AI Worker.** It requires a Firebase ID token and App Check, and enforces a per-user daily quota (40 turns) and global daily caps through a Durable Object, plus a per-IP Cloudflare rate limiter. It's the model H1 should follow. One residual risk: anonymous accounts are accepted, so a user with many IPs could use up the 500-turn global cap for the day.
- **Release tooling.** Version consistency checks, build-time secret injection that restores the source file, a size-budget ledger with documented reasons, and a service worker that caches only same-origin public assets.
- **Tests and i18n.** The 2,310 unit tests run in about 8 s. i18n coverage is enforced for 13 locales plus 31 research trees.

## Suggested order of work

1. H1 (OCR auth): Worker deploy only.
2. M2 (inline handlers): a small frontend fix that also un-breaks the smoke gate before the next Playwright bump.
3. M1 (Eden escaping).
4. H2 (Functions lockfile and Dependabot): a Functions deploy.
5. M3 and M7 (X1 read scope and ballot identity binding): a rules deploy, plus a Function for M7 if needed.
6. M4, M5 and M6 (reproducible PDFs, a Linux visual baseline, rules emulator in CI): tooling.
7. The Low items as cleanup PRs.
