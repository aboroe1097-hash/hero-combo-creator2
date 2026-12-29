import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const deployDir = path.join(rootDir, 'dist');
const distDir = path.join(deployDir, 'assets');
const indexPath = path.join(rootDir, 'index.html');
const builtIndexPath = path.join(deployDir, 'index.html');
const lockfilePath = path.join(rootDir, 'package-lock.json');

// Every number below is produced by the bundler and the CSS minifier, so a
// working tree whose node_modules has drifted off package-lock.json measures a
// build that will never ship. The failure mode is loud and misleading: running
// this tree's rollup-era vite.config.js under an installed Vite 8 left shared
// modules inside the eden-map chunk, so index.html statically imported it and
// every one of the sixteen route CSS budgets blew at once — indistinguishable
// from a real regression until you check `vite -v` against the lockfile. Fail
// with the fix instead. This compares versions rather than pinning any of them,
// so it stays correct across a deliberate bundler upgrade.
const TOOLCHAIN_PACKAGES = ['vite', 'postcss', 'cssnano'];

function readJsonIfPresent(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function collectToolchainVersions() {
  const lockfile = readJsonIfPresent(lockfilePath);
  const lockPackages = lockfile?.packages || {};
  return TOOLCHAIN_PACKAGES.map((name) => {
    const installed = readJsonIfPresent(path.join(rootDir, 'node_modules', name, 'package.json'));
    return {
      name,
      expected: lockPackages[`node_modules/${name}`]?.version || null,
      installed: installed?.version || null,
    };
  });
}

const toolchainVersions = collectToolchainVersions();
const toolchainMismatches = toolchainVersions.filter(
  ({ expected, installed }) => expected && installed && expected !== installed
);

const LIMITS = {
  // v14 adds the command shell, accessible More navigation, richer metadata,
  // and the Arcade entry. Raw lines are formatter-dependent, so guard the
  // source by bytes and transfer-relevant gzip size instead.
  // The translated public Eden X1 navigation entry adds 0.9 KiB to the
  // checked-in shell. Keep less than 0.5 KiB of raw-source headroom.
  // 16.6.1: the Smart Generate mode row (label, two-mode select, button) adds
  // 0.5 KiB to the checked-in page. Measured 83.5 KiB; keep the same tight
  // raw-source headroom.
  indexBytes: 84 * 1024,
  indexGzipBytes: 16 * 1024,
  entryJsBytes: 300 * 1024,
  // The shared v14 stylesheet measures 390.3 KiB. The previous 300 KiB check
  // matched only index-*.css and never measured the actual shared file.
  // Shared light-theme surfaces and the explicit Generator selection state
  // measure 403.5 KiB after the non-modal Velo drawer fix; retain less than
  // 1.5 KiB of headroom.
  // The audited 14.2.8 shared mobile controls and Specialization palette
  // measure 405.6 KiB; retain less than 1.5 KiB of headroom.
  // The 14.2.18 semantic Specialization controls measure 407.2 KiB.
  // The 14.3.6 thin-tab Specialization planner card measures 408.1 KiB.
  // The 14.3.9 hero-plan bar in the Specialization tab lifts the shared entry
  // stylesheet to 411.3 KiB after minification; retain less than 1 KiB.
  // The 14.3.9 Specialization node glyphs, upgrade pips, and shaped-ring styles
  // re-audit to 416.9 KiB; retain roughly 1 KiB of headroom.
  // The 14.3.9 Heroes & Combos and Research & Towers hubs, the two-path tower
  // planner, and the account chip shipped on every page re-audit to 427.5 KiB;
  // retain roughly 1.5 KiB of headroom.
  // The 16.0.3 Specialization summary bands, season select-all control, and
  // X10/X12 bracket cards measure 429.5 KiB (was 428.5); retain roughly 0.5 KiB.
  // 16.5.0 Phase 0 reclaim (2026-09-23): removing the unconsumed .u-* utilities
  // from css/atmosphere.css and four dead compatibility tokens from
  // css/_tokens.css measured 431,155 -> 428,135 bytes on the locked toolchain.
  // The ceiling drops by the verified reclaim (430 -> 427 KiB) so the reclaim
  // cannot be silently re-spent; the absolute reserve stays roughly 9 KiB.
  // 16.7.10: the Panelo look (css/panelo-v16.css, one cascade layer that
  // restyles every shared surface) measures 445.2 KiB; retain ~1.8 KiB.
  entryCssBytes: 447 * 1024,
  // Specialization Towers, Alliance View, Skin Atlas, and All-Star BoH stay
  // route-isolated behind dynamic imports. The combined graph now includes the
  // canonical tower research corpus, Skin Atlas data, secure BoH client,
  // six-team planner, persistence model, and complete player/Admin locale
  // packs. Velo b0.2, the localized Specialization node inspector, optional
  // All-Star troop OCR review, and the complete 718-node public planner corpus
  // measure 8117.7 KiB after the All-Star participation intake and shared
  // applicant locale additions. The audited Eden reward-family allocation and
  // 14.1.17 release digest measured 8145.8 KiB. The localized admin troop
  // estimate labels and the localized shared-admin protection bring the
  // audited 14.2.0 graph to 8161.7 KiB; retain roughly 14 KiB of aggregate
  // headroom while route and entry budgets remain unchanged. The combined
  // 14.2.3 All-Star scoring and admin-operations release measures 8195.1 KiB;
  // retain roughly 17 KiB while the isolated route caps remain unchanged.
  // The audited 14.2.4 correction editor, score diagnostics, roster CSV, and
  // three-mode team builder measure 8248.9 KiB; retain roughly 17 KiB while
  // every entry and isolated route budget remains unchanged.
  // The 14.2.6 Epic planning controls, persisted overrides, keep-together
  // evaluation, and active CSV export measure 8269.7 KiB; keep roughly 18 KiB
  // while route, CSS, media, and entry budgets remain unchanged.
  // The complete audited 14.2.9 artifact with registration closed, responsive
  // team board, and refined admin controls measures 8289.3 KiB; retain less
  // than 1 KiB of headroom while route, CSS, media, and entry budgets stay fixed.
  // Localized closed-registration gate copy measures 8293.4 KiB; retain less
  // than 2 KiB of aggregate headroom while the route-specific caps stay fixed.
  // The 14.2.10 route-isolated All-Star battlefield plan and independent event
  // schedule measure 8333.8 KiB; retain roughly 16 KiB of aggregate headroom.
  // The audited 14.2.12 graph measures 8940.1 KiB after adding Italian and
  // Korean locale chunks, the profile route, and the battle runtime/catalog.
  // Retain roughly 1% aggregate headroom while entry and route caps stay fixed.
  // The audited 14.2.14 graph measures 9199.3 KiB after adding canonical battle
  // inputs, mapper draft import, and localized account onboarding. Retain roughly
  // 1% aggregate headroom while entry and route caps stay fixed.
  // The v14.2.16 mapper-first Admin and five-phase plan plus independent
  // per-side Battle profiles measure 9300.9 KiB. Retain about 9 KiB while
  // entry and route caps remain unchanged.
  // The 14.2.18 guided builder, event progress, and provider-first account
  // flow measure 9356.6 KiB; retain roughly 13 KiB of aggregate headroom.
  // The 14.3.2 Velo b0.4 model-upgrade release adds live Arcade/BoH/VtsScore
  // tool adapters, retry fallback, table-aware rendering, and the fresh ROC
  // combo imports, measuring 9431.6 KiB after production minification; retain
  // roughly 8 KiB while entry and route caps remain unchanged.
  // The 14.3.9 skill-semantics hero auto-path engine, Eden Hub controller, and
  // Royal Bounty guide measure 9490.3 KiB after production minification;
  // retain roughly 5 KiB while entry and route caps remain unchanged.
  // The 14.3.9 Specialization node glyphs, upgrade pips, and shaped-ring styles
  // re-audit to 9506.1 KiB; retain roughly 5 KiB of headroom.
  // The 14.3.9 Heroes & Combos and Research & Towers hubs, the two-path tower
  // planner, and the account chip shipped on every page re-audit to 9617.3 KiB;
  // retain roughly 7 KiB while entry and route caps remain unchanged. The
  // remaining headroom covers the deterministic Eden Hub activation bridge.
  // Dropping the account chip from the two strict-CSP standalone routes
  // re-splits their shared chunks; the CI build (which injects admin auth config
  // before building, so it measures larger than a bare local build) audits to
  // 9630.2 KiB. Retain roughly 7 KiB.
  // The 15.0.0 release adds the Eden X2 route and workspace contract, the
  // Throne Buffs model and PNG canvas export, Banners catalog and planner model,
  // the Skins gallery and its lazy detail styles, Vialfiend monster data, and
  // Loyalty/Materials polish. Measured 9699.7 KiB of built JS; retain
  // roughly 10 KiB.
  // The superadmin roles system (callable bridge, controller, admin wiring) and
  // the DeepSeek provider adapter measure 9738.0 KiB locally. CI measures
  // larger because it injects admin auth config before building, so retain
  // roughly 20 KiB rather than the usual single-digit margin.
  // Artifact One adds a lazy 17.7 KiB controller, 15.3 KiB canonical dataset,
  // and an 8.4 KiB VII-IX evidence chunk. The audited graph is 9796.0 KiB;
  // retain 14 KiB while entry and route caps remain unchanged.
  // Hero-targeted Artifact scoring reuses the lazy Tower skill-semantics module;
  // the combined graph audits to 9828 KiB locally, with CI injection headroom.
  // Full 13-locale DrThunder playbook translation adds ~125 KiB across the
  // twelve lazy language chunks; the audited graph is now 9953.6 KiB.
  // Translating the Royal Bounty guide adds eleven lazy locale chunks
  // (~107 KiB total, none on the initial path); audited at 10076.5 KiB.
  // 16.5.0 combined release: the Eden Siege arena brings its own lazy
  // eden-siege-engine/eden-siege-three chunks (~676 KiB, loaded only on
  // eden-siege.html and kept out of the service-worker precache), plus the
  // Community Downloads route, the Buildings planner data, the Specialisation
  // workbook costs, and the admin batch-edit and duty-PNG modules (the PNG
  // renderer is a click-time dynamic import). Measured 11094.9 KiB locally;
  // retain ~20 KiB for CI's admin-auth injection.
  // Translating the last 30 English-fallback strings into nine lazy locale
  // chunks (Dragon Master guide, vote delete/redirect) brought CI to
  // 11116.6 KiB; retain ~25 KiB again rather than ship with none.
  // 16.5.2: the Operations Lab task board, checklists and staffing counters
  // (~10 KiB in its lazy chunk), the shared standalone tool shell with its
  // 13-locale strings (~8 KiB, imported by the seven standalone entries), and
  // the per-node Specialization workbook lookup. Measured 11154.9 KiB
  // locally; retain ~20 KiB for CI's admin-auth injection.
  // 16.5.4 combined release: Competition #12 (schedule, growth board and admin
  // panel), Eden Pathing, the motion P2 modules, the per-hub PDF builders with
  // their 12 lazy locale packs, and the Eden Siege fun pass. Measured
  // 11590.8 KiB locally; retain ~20 KiB for CI's admin-auth injection.
  // 16.5.6: the 82 X8 catch-up lanes restored to the combo database, each
  // carrying the tier and source score it was ranked by (+1.3 KiB gzip, ~7 KiB
  // built). CI measured 11612.1 KiB; retain ~20 KiB for CI's admin-auth
  // injection.
  // 16.5.6: the Competition #12 default schedule, the game/local clock line and
  // their strings in the 12 admin locale packs, plus the 16.5.6 Velo changelog
  // digest, add ~10 KiB (gh-pages 16.5.5 measured 11604.0 KiB locally, this
  // release 11614.1 KiB). Retain ~20 KiB again.
  // Both land in one 16.5.6 release (with the Heroes PDF designs, which sit in
  // the lazy hub-pdf chunk): measured 11637.3 KiB locally; retain ~20 KiB.
  // 16.5.13 Velo tools: get_competition_status, get_building_costs,
  // get_eden_operations and get_my_competition, their 13-locale copy pack and
  // the drawer's deadline line. All of it loads only after the drawer opens
  // (the pack and the deadline line after the assistant itself); the drawer's
  // first chunk grows by 4.7 KiB. Measured 11736.8 KiB locally (gh-pages 16.5.13
  // base 11679.4 KiB); the cap moves by that growth and keeps ~20 KiB for CI's
  // admin-auth injection.
  // 16.5.14 Combos planner in VTS Admin (the shared interface, the placement
  // workflow engine, hero-name matching and the live-publish loader): measured
  // 11822.5 KiB on top of 16.5.13; retain ~22 KiB for CI's admin-auth injection.
  // 16.6.1: the dead-troops helper (pure module, render code and its 6-locale
  // copy) and Smart Generate (the selection engine and the 13-locale copy) grow
  // the built JS to 11847.4 KiB; the helper's styles ship as a lazy chunk.
  // 16.6.3: the name-only baseline index, the alive-to-alive comparison, the
  // board detail view, the admin two-player panel and sign-up delete grow the
  // built JS to 11869.2 KiB. Retain ~20 KiB for CI's admin-auth injection.
  // 16.6.5: the three-waypoint growth comparison, the growth board steps and
  // the 13-language VtsScore copy (seven new locale blocks across four consts)
  // grow the built JS to 11969.7 KiB; the cap moves by the measured minimum.
  // 16.6.6: the growth-board terminology across 13 languages, the
  // dead-troop-full totals and the standings layout guard grow it to
  // 11972.2 KiB; the cap moves by the measured minimum.
  // 16.6.9: the competition ranking from sign-up to final upload, the personal
  // growth tracker, the account and loose-name baseline joins, the sign-up
  // name suggestions and the "(you)" picker mark grow it to 11986.4 KiB; the
  // cap moves by the measured minimum.
  // 16.6.14: the Eden Final Top 20 poster (a canvas renderer) and its Hall of
  // Fame, with their copy in 12 languages, grow it to 12005.3 KiB; the cap
  // moves by the measured minimum.
  // 16.6.15: the admin growth-board switch and the re-upload name-search note,
  // with their copy in 12 and 13 languages, grow it to 12015.8 KiB locally and 12016.1 KiB in CI; the cap
  // moves by the measured minimum.
  // 16.6.16: the Artifact planner redesign (tree/list views, per-level
  // effects) with 17 strings in 13 languages, and the DM Materials plan bar,
  // grow it to 12022.7 KiB locally; the cap keeps CI's 0.3 KiB drift.
  // 16.6.17 autonomous seasons, recovery and operations add 37.1 KiB after
  // reusing the built Eden shell instead of duplicating its CSS/module graph.
  // Competition audits, configurable thresholds, vote privacy and shared throne
  // assignments bring the measured total to 12088.1 KiB; retain CI drift headroom.
  // 16.6.19: the audited admin tool picker, keyboard/focus routing and clearer
  // operation forms measure 12095.7 KiB. Reuse existing tab definitions and
  // centralize the settings summary; no duplicated module graph or new asset
  // files. Retain the existing ~3 KiB CI margin; route/media caps stay fixed.
  // The on-behalf editor reuses power validation and adds one lazy chunk.
  // Measured 12104.0 KiB; retain roughly 4 KiB for CI drift.
  // 16.6.20 (2026-11-27 audit fixes): ballot claims and review flags, shared
  // Eden plan sanitising, the Admin OCR ID token, early hub-tap replay and
  // bounded error slots, net of ~130 removed dead bindings, measure 12121.1
  // KiB (CI read 0.3 KiB more at the previous commit). Retain ~6 KiB.
  // 16.7.0: the searchable downloads hub, the PDF builder summary, the admin
  // More menu and data-driven histogram buckets measure 12131.5 KiB; the
  // segmented PDF builder and Velo 1.1 (follow-up chips, creative copy in 13
  // locales) bring it to 12140.4 KiB. Retain ~6 KiB.
  // 16.7.5: the building-hit hours question (page, admin, model, 13-locale
  // copy) measures 12146.1 KiB. Retain ~4 KiB.
  // 16.7.9: the combo sheet's troop columns, the admin signup power/hours view
  // and its 12-locale copy measure 12157.5 KiB. Retain ~4.5 KiB.
  // 16.7.10: the Eden Season Strategy view with its 12 lazy locale packs, the
  // Playbook progress tracker and the Operations Lab flow measure 12306.1 KiB.
  // Retain ~4 KiB.
  // 17.0.0: the Royal Institute books (data, panel and 13-locale pack), the
  // Shield of Trial record and the artifact rail measure 12377.4 KiB.
  // Retain ~4.6 KiB.
  // 17.0.1: the Royal Institute tab with its orrery and node maps, the
  // five-slot artifact rail and the Shield of Trial node map measure
  // 12393.0 KiB. Retain ~4 KiB.
  // 17.0.2: the first-visit appearance pointer measures 12398.0 KiB. Retain ~4 KiB.
  // 17.0.4: the interface polish adds Motion's WAAPI-only animate and spring
  // (one lazy chunk with the toast, press and tab-underline effects) and Ola
  // for the eased card spotlight in the entry: 12419.4 KiB. Retain ~4 KiB.
  // 17.0.6: the hero-level counter rules and their 11-locale strings measure
  // 12426.2 KiB in CI. Retain ~4 KiB.
  // 17.0.11: the Eden-only signup page (eden-signup.html, its model and the
  // lazy admin card) measures 12449.8 KiB in CI on top of 17.0.10. Retain ~4 KiB.
  // 17.0.13: the assistant's lineup, medal and site-data look-ups, its 57 knowledge
  // notes and hero skills, and their 13-locale copy (all lazy, none on first load)
  // measure 12541.2 KiB in CI. Retain ~5 KiB.
  // 17.0.14: the two production comparisons and their 12-locale copy (lazy, with
  // Eden Loyalty) measure 12546.1 KiB. Retain ~5 KiB.
  // 17.0.15: the winter snow and snowman, a lazy chunk fetched only from December 23
  // to January 6, measure 12553.7 KiB. Retain ~4 KiB.
  // 17.0.20: the rebuilt Route Planner (typed and pasted points, undo, merge) and its
  // new copy in 12 languages, all lazy, measure 12618.8 KiB in CI. Retain ~4 KiB.
  // 17.1.0: the PDFs and sharing page, the hub PDF builder with its page picture, and
  // their copy in 12 languages, all lazy, measure 12637.6 KiB in CI. Retain ~4 KiB.
  totalJsBytes: 12642 * 1024,
  // Specialization Towers, Skin Atlas, and the player/Admin All-Star surfaces
  // ship as lazy CSS chunks without changing the primary route's initial CSS
  // graph. The touch-safe Specialization inspector, mobile command view, and
  // Hall of Honor and the mobile All-Star intake lift it to 1303.7 KiB after
  // production minification. The All-Star OCR progress UI measures 1312.1 KiB;
  // retain about 16 KiB of aggregate headroom while route-specific caps remain.
  // The audited 14.2.8 mobile shell, Eden archive, and modal layout measure
  // 1340.4 KiB; retain less than 3 KiB of aggregate headroom.
  // The 14.2.10 touch-safe All-Star map and schedule controls measure 1347.1 KiB;
  // retain less than 5 KiB while every initial-route CSS cap stays unchanged.
  // Profile-route styling brings the audited aggregate to 1364.7 KiB after
  // shell-only account-link rules are kept in app.css. The combined 14.2.15
  // All-Star command view and Battle profile checklist measure 1379.7 KiB;
  // retain less than 1.5 KiB of aggregate headroom.
  // The v14.2.16 mapper-first Admin and deferred embedded Battle Tower editor
  // measure about 1397.0 KiB. Retain about 8 KiB while initial-route caps stay
  // fixed.
  // The 14.2.18 guided admin, timeline, account, and semantic control styles
  // measure 1419.6 KiB; retain roughly 10 KiB of aggregate headroom.
  // The v14.3 VtsScore standings, deadline, progress bar, and mobile styles
  // measure 1440.4 KiB; bump by 1 KiB to restore headroom.
  // The route-isolated BoH mapper stylesheet adds 90 KiB, bringing the audited
  // aggregate to 1530.6 KiB. It loads only on the mapper pages, so every
  // initial-route CSS cap below stays unchanged.
  // The 14.3.2 Velo copy-answer and table-aware reply styling brings the
  // audited aggregate to 1532.4 KiB; retain roughly 3 KiB of headroom.
  // The 14.3.9 Royal Bounty codex styles and the hero-plan bar bring the
  // audited aggregate to 1553.5 KiB; retain roughly 4.5 KiB of headroom.
  // The 14.3.9 Specialization node glyphs, upgrade pips, and shaped-ring styles
  // re-audit to 1559.1 KiB; retain roughly 4 KiB of headroom.
  // The 14.3.9 Heroes & Combos and Research & Towers hubs, the two-path tower
  // planner, and the account chip shipped on every page re-audit to 1605.4 KiB;
  // retain roughly 5 KiB of headroom.
  // The route-isolated Redemption Grail board plus the verified tower-source
  // presentation measure 1616.9 KiB total; retain roughly 8 KiB.
  // The two-flow DrThunder guide and its responsive topic/table layouts audit
  // to 1629.9 KiB; retain roughly 5 KiB without changing entry CSS limits.
  // 16.7.11: the Panelo layer plus the Season Strategy and season card
  // stylesheets measure 1637.4 KiB; retain ~3.6 KiB.
  // 16.7.12: Panelo rules for six more pages, the loaders and the Admin
  // sidebar measure 1715.1 KiB; retain ~3.9 KiB.
  // 17.0.0: the Royal Institute panel and the artifact rail and record styles
  // measure 1727.0 KiB; retain ~4 KiB.
  // 17.0.1: the Royal Tech orrery, node map and book cards, the round artifact
  // slots and the Shield of Trial map measure 1739.2 KiB; retain ~4 KiB.
  // 17.0.2: light-theme text fixes, the pointer and the admin quick tools
  // measure 1747.2 KiB; retain ~4 KiB. Route caps move by the measured minimum.
  // 17.0.7: the phone layout pass (css/mobile-v17.css, phone-only) and the
  // Eden reward-card fix measure 1762.3 KiB; retain ~4 KiB.
  // 17.0.11: the Eden signup page stylesheet and the admin Eden signups card
  // rules measure 1766.6 KiB. Retain ~3.4 KiB.
  // 17.0.12: css/eden-operations.css is built and published for the first time
  // (Operations Lab was unstyled without it): 1790.8 KiB. Retain ~4 KiB.
  // 17.0.17: the Map Planner, routes, Playbook and season styles of the hub, less the map's
  // retired button rows. Retain ~4 KiB.
  // 17.0.18: one shape for every page of the Research & Towers Hub measures
  // 1877.7 KiB in CI before the review fixes. Retain ~4 KiB.
  // 17.1.0: the PDF builder and downloads styles measure 1887.9 KiB. Retain ~4 KiB.
  totalCssBytes: 1892 * 1024,
  // The 16.0.0 token-authority commit retires 39 per-rule light overrides and
  // consolidates the dashboard/Eden token blocks; total CSS measures 1429.6
  // KiB locally. Admin and Eden routes each shed roughly 0.3-0.5 kB while the
  // route ceilings stay unchanged (D1: no re-baseline).
  // The complete Pages artifact matters, not only Vite's top-level chunks.
  // Source-only Eden PNGs are intentionally excluded by post-build; these caps
  // prevent them (or similarly large duplicates) from returning unseen. The
  // combined 14.1.3 artifact measures 26,012.1 KiB after adding four optimized
  // All-Star reference images; retain less than 138 KiB of headroom.
  // The complete public Specialization corpus and shared 33-emblem sprite leave
  // single-digit KiB headroom. Allow deterministic CI build metadata to vary
  // without weakening the route, JS, CSS, media, or file-count budgets below.
  // The 14.1.11 applicant flow measures 26,172.1 KiB with shared locale chunks;
  // retain less than 8 KiB while keeping route and media caps unchanged.
  // The downloadable Top 20 and 21-110 reward cards add one focused Eden bundle feature.
  // The combined 14.2.3 All-Star scoring and admin-operations release measures
  // 26,264.8 KiB and retains roughly 16 KiB of complete-artifact headroom while
  // the tighter CSS, route, media, and file-count budgets remain unchanged.
  // The complete audited 14.2.4 artifact measures 26,327.7 KiB; retain roughly
  // 17 KiB while the tighter route, CSS, media, and file-count caps stay fixed.
  // The formatted multi-account signup note and Locale CSV column added ~0.2
  // KiB of deployed output. Bump by 1 KiB to restore headroom.
  // The 14.2.6 Epic planning controls measure 26,352.9 KiB; retain roughly
  // 17 KiB while the route, media, CSS, and file-count caps stay fixed.
  // The complete audited 14.2.8 artifact measures 26,388.3 KiB; retain less
  // than 3 KiB while the tighter route, media, and file-count caps stay fixed.
  // The complete audited 14.2.9 artifact with registration closed and responsive
  // team board measures 26,405.5 KiB after production minification; retain less
  // than 1.5 KiB of headroom.
  // Localized closed-registration gate copy measures 26,409.6 KiB after a
  // fresh production build; retain less than 2.5 KiB of artifact headroom.
  // The 14.2.10 artifact measures 26,685.1 KiB with one 240.1 KiB lossless
  // battlefield WebP; retain roughly 19 KiB while media and route caps stay fixed.
  // Italian/Korean locales, the profile route, battle runtime/catalog, and
  // their new emitted files measure 27,327.1 KiB; retain roughly 1% headroom.
  // The combined v14.2.15 Account/Profile, All-Star mapper, and Battle profile
  // checklist artifact measures 27,657.1 KiB after production minification;
  // retain less than 8 KiB while route and media caps remain focused.
  // The complete v14.2.16 mapper-first five-phase plan and independent Battle
  // profile editor artifact measures about 27,739.0 KiB with deferred Tower
  // CSS. Retain about 11 KiB while route, entry, media, and file-count caps stay
  // unchanged.
  // The complete 14.2.18 artifact measures 27,824.1 KiB; retain roughly
  // 16 KiB while route, media, and file-count caps remain unchanged.
  // The 14.3.1 VtsScore error-diagnostics artifact measures 27,904.0 KiB;
  // retain roughly 16 KiB while route, media, and file-count caps stay fixed.
  // The BoH mapper route adds the member-gated planner, two map plates, and six
  // team crests, bringing the artifact to 30,020.7 KiB. The crests were shipped
  // at 512x512 (one at 1254x1254) but render at 22-52 px, so they were resized
  // to 160 px and every plate re-encoded losslessly: 5516 KiB of source media
  // became 1466 KiB. Retain roughly 19 KiB of headroom.
  // The 14.3.2 Velo b0.4 and combo-expansion artifact measures 30,049.9 KiB
  // after production minification; retain roughly 10 KiB of headroom.
  // The 14.3.9 auto-path, Eden Hub, and Royal Bounty artifact measures
  // 30,133.8 KiB after production minification; retain roughly 6 KiB.
  // The 14.3.9 Specialization node glyphs, upgrade pips, and shaped-ring styles
  // re-audit to 30,155.1 KiB; retain roughly 7 KiB of headroom.
  // The four Royal Bounty guide figures cropped from the community PDFs
  // (assets/bounty/*.webp, 196 KiB total) bring the artifact to 30,476.1 KiB;
  // retain roughly 14 KiB of headroom.
  // The 15.0.0 release adds the Eden X2 route and workspace contract, the
  // Throne Buffs model, the Skins gallery and its lazy detail styles, and the
  // Loyalty/Materials polish. The artifact measures 30629.5 KiB;
  // retain roughly 70 KiB.
  // The nine Throne title icons (images/throne/*.webp, 62.8 KiB total) bring
  // the artifact to 30692.3 KiB; retain roughly 68 KiB.
  // The Aiding Skill capture lifts the artifact to 30788.1 KiB.
  // Artifact One and the VII-IX evidence chunks bring the optimized Pages
  // artifact to 30886.7 KiB; retain roughly 23 KiB.
  // The exact Redemption Grail game-board capture is a single 54.5 KiB lazy
  // WebP after removing the duplicate static copy. The artifact now measures
  // 30941.0 KiB; retain roughly 14 KiB.
  // The 15.0.8 Eden X2 Aiding Skills reference adds one optimized 55 KiB WebP;
  // retain about 19 KiB of artifact headroom without changing JS or CSS caps.
  // The expanded DrThunder playbook adds 13 contextual optimized visuals and
  // two lazy route chunks; the complete audited artifact is 31766.7 KiB.
  // Localized playbook catalog entries lift the audited artifact to
  // 31897.5 KiB; keep ~23 KiB of headroom without changing per-route caps.
  // The 15.0.12 playbook Day-1 rework and six in-game specialization captures
  // (69 KiB of optimized WebP media) audit to 31968.3 KiB; retain roughly
  // 8 KiB of headroom without changing per-route caps.
  // The #154-#168 audit fixes add light-theme overrides, tap-target floors and
  // localized load-failure copy (CSS and locale text only, no new media); the
  // artifact audits to 31976.6 KiB. Retain roughly 7 KiB of headroom.
  // Translating the Royal Bounty guide adds eleven lazy locale chunks; the
  // artifact audits to 32093.1 KiB. Retain roughly 7 KiB of headroom.
  // Community Downloads adds the 14 PDFs (~1,259 KiB), the downloads.json
  // manifest, and the hub page with its module and stylesheet, taking the
  // artifact to roughly 33,377 KiB. Retain about 7 KiB.
  // 16.6.20 embeds pinned fonts in the PDFs. Before, Chromium embedded the
  // build machine's fonts, so the same exports measured 1,259-1,377 KiB on CI
  // and ~2.4 MiB elsewhere and this cap passed or failed by machine. They now
  // measure 1,695 KiB on every machine and the audited artifact is 33,470.8
  // KiB. Retain roughly 9 KiB.
  // 16.7.2 restyles the 14 PDFs in the site identity (masthead with the crest,
  // Sora headings, navy table heads). Gradients are held to one per file and
  // the crest is a 3.8 KB JPEG, but the PDFs still measure 1,688.7 KiB on CI
  // and the audited artifact is 33,503.2 KiB. Retain roughly 17 KiB.
  // 16.7.3 turns the PDFs into picture sheets: hero portraits (89 vendored 72 px
  // JPEGs, ~2 KB each) and game icons replace names, and the page count drops
  // from 210 to 38. Gradients and clipped boxes were removed to pay for it, but
  // the 14 PDFs measure 1,982.5 KiB and the audited artifact is 33,793.4 KiB.
  // Retain roughly 17 KiB.
  // 16.7.4 vendors the 26 hero portraits that were hot-linked from ImgBB, which
  // stalled for players (blank picker tiles): 160 px WebP, ~5 KB each, 127.6 KB
  // in all, plus the redrawn Dragonite icon. The audited artifact measures
  // 33,916.7 KiB. Retain roughly 13 KiB.
  // 16.7.9 (combo sheet columns, admin signup view): 33,942.8 KiB. Retain ~7 KiB.
  // 16.7.10 (Panelo look and the Appearance panel): 33,982.0 KiB. Retain ~8 KiB.
  // 16.7.11 (Eden Season Strategy, Playbook progress, Operations Lab flow):
  // 34,147.9 KiB. Retain ~4 KiB.
  // 16.7.12 (Panelo look on six more pages, loaders, Admin sidebar):
  // 34,231.6 KiB. Retain ~4 KiB.
  // 17.0.0 (Royal Institute with book cards, SSS board and section switcher,
  // Shield of Trial, artifact rail): 34,322.3 KiB in CI. Retain ~4 KiB.
  // 17.0.1 (Royal Institute tab, Royal Tech node maps, Shield of Trial map,
  // five-slot artifact rail): 34,346.9 KiB in CI. Retain ~4 KiB.
  // 17.0.2 (readable light theme, pointer, admin quick tools): about +15 KiB.
  // 17.0.4 (Motion and Ola interface polish): +22.7 KiB over 17.0.2 measured
  // locally; the ceiling moves by the same amount and keeps 17.0.2's headroom.
  // 17.0.6 (hero-level counter rules, 11-locale strings, Rozen skin lane):
  // 34,405.8 KiB in CI. Retain ~4 KiB.
  // 17.0.7 (phone layout pass): the phone-only stylesheet is 12.9 KiB built,
  // plus the Eden reward-card fix and release notes, about +16 KiB in all.
  // 17.0.11: the Eden signup page (HTML, stylesheet, page script, model and
  // the lazy admin card chunk) measures 34464.5 KiB in CI on top of 17.0.10.
  // Retain ~3.5 KiB.
  // 17.0.12: the Operations Lab stylesheet now ships (about 28 KiB).
  // 17.0.13: the assistant's lazy look-up and knowledge chunks measured 34551.5 KiB in
  // CI on 17.0.11; the Operations Lab stylesheet adds about 28 KiB to that.
  // 17.0.15: the winter scene measures 34594.7 KiB in CI. Retain ~4 KiB.
  // 17.0.17: the second part of the Eden Hub. Retain ~4 KiB.
  // 17.0.18: the Research & Towers Hub revamp measures 34783.9 KiB in CI
  // before the review fixes. Retain ~4 KiB.
  // 17.0.20: the rebuilt Route Planner measures 34832.9 KiB in CI. Retain ~4 KiB.
  // 17.1.0: the PDFs and sharing release measures 34847.5 KiB in CI. Retain ~4 KiB.
  // 17.1.1: the site's own fonts (about 200 KiB) and the sharp app icons and share
  // card (about 280 KiB) bring CI to 35296.5 KiB. The Cyrillic
  // font and its licence add about 21 KiB. Retain ~4 KiB.
  totalDeployBytes: 35324 * 1024,
  // Raised from 16 MiB for the two mapper map plates, which keep their pixel
  // dimensions because stage1-labeled.png carries fine label text that
  // quantisation would smudge. Audited at 17,566.1 KiB.
  // The Royal Bounty figures add 196 KiB of media; audited at 17,760.4 KiB.
  // The nine Throne title icons add 62.8 KiB of media; audited at
  // 17823.2 KiB. Retain roughly 17 KiB of headroom.
  // The Royal Bounty guide gains one in-game capture of the Aiding Skill slot
  // (36.9 KiB JPEG). Media had 12 KiB of headroom, so raise it rather than
  // ship the guide without the illustration its steps describe.
  // The optimized Grail board raises audited media to 17932.4 KiB; retain
  // roughly 12 KiB while keeping the 4 MiB single-file guard unchanged.
  // The replacement Day 0 routes and poison-legion capture audit to
  // 18692.3 KiB of deployed media after removing redundant screenshots.
  // The six in-game specialization captures (69 KiB) audit to 18763.8 KiB;
  // retain roughly 6 KiB of headroom.
  // The eleven X10/X12 hero portraits add 124 KiB of AVIF and audit to
  // 18828.2 KiB. Their 1.3 MiB of PNG sources stay source-only, so only the
  // served format counts here. Raised rather than ship the newest roster on
  // placeholder art; retain roughly 22 KiB.
  // Community Downloads ships 14 generated PDFs. They count as deployed media
  // because the media filter excludes only css/html/js/json/map/md/txt/xml.
  // Measured at 1,258.7 KiB across the 14 documents (largest single file
  // roc-research-costs.pdf at 357.0 KiB, well under the 4 MiB guard), taking
  // audited media to ~20,087 KiB. Retain roughly 15 KiB.
  totalMediaBytes: 20102 * 1024,
  maxMediaFileBytes: 4 * 1024 * 1024,
  // Specialization, All-Star, and the Velo b0.2 changelog digest add route,
  // feature, locale, and reference-image assets. The audited artifact has 581
  // files. Shared player/admin applicant copy brings the audited artifact to
  // 585 files; retain a one-file guard.
  // The audited locale/profile/battle artifact emits 601 files. Keep three
  // files of headroom so unexpected chunk proliferation remains visible.
  // The BoH mapper route adds two entry pages, its stylesheet and core chunk,
  // and ten assets, emitting 625 files. Keep three files of headroom.
  // The 14.3.9 bounty guide fragment and its route chunks emit 631 files;
  // keep two files of headroom so unexpected chunk proliferation stays visible.
  // The four Royal Bounty figures emit 636 files; keep the guard tight so
  // unexpected chunk proliferation still shows up.
  // Dropping the account chip from the two strict-CSP standalone routes
  // re-splits their shared chunks, emitting 639 files; keep two of headroom.
  // The 15.0.0 release adds the Eden X2 route and workspace contract, the
  // Throne Buffs model, the Skins gallery and its lazy detail styles, and the
  // Loyalty/Materials polish. The eden-x2 route and its chunks emit 644
  // files; keep four of headroom.
  // The nine Throne title icons emit nine more files (653 total); keep four
  // of headroom.
  // Artifact and its evidence/localization split emit 663 files; keep two of
  // headroom so unplanned chunk proliferation remains visible.
  // The Royal Bounty guide's eleven locale chunks emit 701 files; keep three of
  // headroom on the same principle.
  // Vite 8 (Rolldown) splits shared modules into more, smaller chunks and
  // emits 726 files. Measured cold-cache on a throttled phone profile (390px,
  // 150 ms latency, 1.6 Mbps, 4x CPU, HTTP/1.1 preview, median of 5) against
  // the Vite 6 build of the same code, first paint improved everywhere and
  // load held: index FCP 3144 -> 2912 ms, load 4220 -> 4145 ms; admin FCP
  // 3016 -> 2920 ms, load 4864 -> 4820 ms; Eden X1 FCP 2984 -> 2540 ms, load
  // 5469 -> 5551 ms. Keep three of headroom.
  // 16.0.19 adds css/player-season.css as its own on-demand chunk (so the Eden
  // pages' initial CSS stays within its budget); the build emits 730 files.
  // 16.5.0 confirmed-success feedback adds one shared chunk
  // (success-feedback-*.js, 5.2 KiB) used by the index, combo save, and Eden
  // vote paths. The merged build emits 731 files; keep three of headroom.
  // The 2027 signup revival shares js/all-star-boh-model.js between the member
  // route (vtsscore), the admin dashboard and the AI public-data adapter, which
  // emits two chunks no single route owned before: all-star-boh-model-*.js and
  // boh-signup-document-*.js. Measured at 733 files, so the cap moves by two to
  // keep the same three files of headroom.
  // 16.5.0 combined release adds the Community Downloads PDFs under
  // dist/downloads/, the Eden Siege route with its isolated chunks, and the
  // lazy duty-export, bulk-select and title modules. Measured 769 files; keep
  // three of headroom.
  // 16.5.3 adds a shared locale-pack timeout helper used by Siege, Downloads,
  // and Building Upgrades. The locked production build emits one 518-byte
  // shared chunk for it (773 deployed files total); retain that measured file.
  // 16.5.4 combined release: the lazy hub-PDF, Competition #12, Eden Pathing,
  // motion and Siege daily/promo chunks. Measured 807 files; keep three of
  // headroom.
  // 16.5.9 raises the cap by the measured minimum (810 -> 814): the admin
  // export model is shared by the dashboard and the lazy R5 bonus export, so
  // Vite emits admin-export-model-*.js and conduct-adjustment-export-*.js, and
  // the export model's game-time parser splits ocr-time-filter-*.js and
  // game-time-*.js out as shared chunks. No headroom is added.
  // 16.5.13 raises the cap by the measured minimum (814 -> 826): the Velo
  // tools lazy-import the Buildings, Eden Pathing, Operations Lab and
  // Competition #12 data modules, so each becomes a chunk shared with its
  // feature instead of being inlined there, and the Velo copy pack, deadline
  // line and competition status load as chunks of their own. No headroom.
  // 16.5.14 Combos planner chunks and the live-publish loader: 831 measured; keep
  // two of headroom.
  // 16.6.17 adds the generic season shell and isolated operations/recovery
  // chunks plus audit/settings and nine throne icon assets: measured 859 files;
  // retain two files of headroom.
  // 16.6.19 adds one shared, lazy Admin member-power editor chunk: 862 measured.
  // 16.7.4 adds the 26 vendored ImgBB hero portraits: 888 measured.
  // 16.7.10 adds js/ui-appearance.js (the Appearance panel), copied as a
  // classic script. 16.7.11 adds the lazy Season Strategy view, its stylesheet
  // and 12 locale packs, and the Eden season card stylesheet: 903 measured.
  // 16.7.12 adds the Admin sidebar script and the hashed Panelo stylesheets
  // that the six newly styled pages share: 906 measured.
  // 17.0.0 adds the lazy Royal Institute chunk and its stylesheet: 908 measured.
  // The 17.0.0 motion pass shares the view-swap helper with the lazy Artifacts
  // and Royal Institute chunks, which splits it and its motion policy into two
  // small chunks of their own: 910 measured.
  // 17.0.4 adds the lazy interface-polish chunk (Motion, Ola and the toast,
  // press and tab-underline effects): 911.
  // 17.0.7 adds the phone-only stylesheet css/mobile-v17.css: 912.
  // 17.0.11 adds the Eden signup page: eden-signup.html, its stylesheet, its
  // script, the shared model chunk and the lazy admin card chunk: 917.
  // 17.0.12 publishes the Operations Lab stylesheet: 918.
  // 17.0.13 adds the assistant's lazy chunks (look-ups, knowledge, answer view, mark): 932.
  // 17.0.15 adds the winter scene's lazy script and stylesheet: 934.
  // 17.0.16 adds the Eden Hub's stylesheet and its Home picture: 936.
  // 17.0.18 adds the Research & Towers Hub's stylesheet: 937.
  // 17.1.0 adds a picture of page one for each of the 14 PDFs, and a chunk shared by
  // the downloads page and the hub PDFs tab: 952.
  // 17.1.1 adds the font files with their licences, two app icons and the share card: 966.
  deployFileCount: 966,
  // 17.1.1 serves Sora and the Arabic font from this site. The @font-face rules in
  // _tokens.css (about 1.5 KiB) replace a Google stylesheet that this check never
  // counted, so the six light pages below rise to their measured size plus ~1 KiB.
  routeCssBytes: {
    'index.html': { desktop: 530 * 1024, mobile: 625 * 1024 },
    // The audited v14.2.15 profile route links 24,013 bytes of responsive
    // Account/Profile CSS; keep a focused 25 KiB ceiling.
    // 16.7.12: the shared Panelo layer, its page rules and the Appearance
    // panel styles (~41 KiB minified) measure 65.7 KiB; retain ~1.3 KiB.
    'profile.html': { desktop: 70 * 1024, mobile: 70 * 1024 },
    // Alliance View reuses the Admin/Eden design system. The shared Strife
    // Hall of Honor and the phone node inspector expand shared app.css. Admin
    // measures 630.8/723.7 KiB and Eden 747.3/840.1 KiB after minification.
    // The audited 14.2.8 shared controls measure 637.2/730.0 KiB on Admin,
    // while the archive and modal layout measure 760.4/853.2 KiB on Eden.
    // The 14.3.6 thin Specialization tab planner card adds 639.7/732.5 KiB
    // on Admin and 439.8/532.5 KiB on Arcade after minification.
    // The 14.3.9 hero-plan bar and Eden Hub additions measure 643.0/735.7 KiB
    // on Admin, 766.2/858.9 KiB on Eden, and 443.0/535.7 KiB on Arcade.
    // Re-audited for the 14.3.9 Specialization node styling: 648.6/741.3 KiB on
    // Admin, 771.8/864.5 KiB on Eden, and 448.6/541.3 KiB on Arcade.
    // The 14.3.9 hubs and the every-page account chip re-audit to 661.1/782.7
    // KiB on Admin, 784.8/906.5 KiB on Eden, and 460.7/582.3 KiB on Arcade.
    // The season-scope strip and grouped Admin rail measure 663.9/759.7 KiB.
    // The compact inline account slot and corrected desktop action grid measure
    // 666.5 KiB; retain about 1.5 KiB without changing the mobile ceiling.
    // Conduct bulk entry, admin suggestions, BoH match results, and the restored
    // standalone VtsScore leader board add route-local Admin UI. The clean CI
    // build measures 677.7 KiB desktop after the VtsScore panel; retain about
    // 2 KiB of headroom without changing the unaffected mobile ceiling.
    // 16.0.0 token authority: 679.1/775.2 KiB after retiring covered light
    // overrides (was 679.4/775.5); ceilings unchanged per D1.
    // 16.0.3 shares app.css, so the Specialization summary and season filter
    // rules land here too: 680.1/776.2 KiB (was 679.1/775.2); lift the desktop
    // ceiling by 1 KiB and leave the unaffected mobile ceiling fixed.
    // 16.0.11 duty scoring weights: the superadmin editor is a dashboard panel,
    // so its styles land on Admin. 681.1/776.2 KiB after trimming token
    // fallbacks out of it; lift desktop by 1 KiB, mobile ceiling untouched.
    // 16.0.14 mobile pass: the admin suggestion filter row shipped in 16.0.9
    // with no styles at all, so this adds the rules it always needed plus the
    // dashboard-wide [hidden] guard. 682.0/785.0 KiB, exactly on both ceilings;
    // lift each by 1 KiB rather than shipping with none.
    // 16.0.15 admin/Eden stylesheet split: admin-only dashboard rules now load
    // from their own chunk, and every rule that keeps an @media wrapper needs
    // that wrapper repeated there. 682.8/779.5 KiB; lift desktop by 1 KiB so
    // Admin keeps some headroom, mobile ceiling untouched.
    // The 2027 Signups tab adds one compact grid for the season picker and the
    // manual-entry form in css/ocr-dashboard-admin.css: 684.7/781.4 KiB. Lift
    // desktop by 1 KiB (mobile keeps its existing ceiling); admin-only panel
    // styles still belong in the admin file, not in shared ocr-dashboard.css.
    // 16.5.0 batch edit (bulk bar, per-card checkboxes) and upload titles
    // (rename form, group chips and filter) add admin-only rules to
    // css/ocr-dashboard-admin.css: 687.0 KiB desktop. Lift desktop by 3 KiB;
    // mobile keeps its existing ceiling.
    // The 16.5.0 QA pass adds phone layouts for the scoring and reward tables,
    // light-theme states and RTL-safe margins: 688.9 KiB. Lift desktop to 690.
    // 16.5.4: the standalone footer's 44px touch targets add ~0.1 KiB to the
    // admin mobile route (786.1 KiB measured); retain ~0.9 KiB.
    // 16.6.2: the Smart Generate button adds shared component styles;
    // measured 691.0 / 787.7 KiB after build, within these narrow ceilings.
    // 16.6.3: the two-player comparison panel adds admin-only rules;
    // measured 691.9 / 788.5 KiB. Raise mobile by the measured minimum.
    // 16.6.11: the "No dead values" admin chip adds two rules; measured
    // 692.1 KiB desktop. Raise desktop by the measured minimum.
    // 16.7.10: the shared Panelo layer measures 716.0 / 812.1 KiB; retain ~2 KiB.
    // 16.7.12: the Admin sidebar stylesheet plus the shared loader, motion and
    // icon rules measure 731.1 / 827.2 KiB; retain ~1.9 KiB.
    // 17.0.10: the combo troop tag rules bring admin to 737.0 / 833.1 KiB; retain ~1 KiB.
    'admin.html': { desktop: 738 * 1024, mobile: 834 * 1024 },
    // Eden used to carry every admin dashboard style, because it imports
    // ocr-dashboard.css for weighted-contribution detail; 16.0.14 had lifted the
    // ceiling to 806/909 KiB for admin-only rules alone. 16.0.15 moves the
    // 1,144 rules no Eden page can match into css/ocr-dashboard-admin.css, which
    // only Admin loads: 663.0/759.7 KiB (was 805.0/901.7). Ceilings keep
    // roughly 1 KiB of headroom. Admin-only dashboard rules belong in the admin
    // file; adding them to ocr-dashboard.css is what this budget now catches.
    // 16.5.4: 44px footer and retry-button touch targets: 664.1 KiB desktop.
    // 16.6.2: the Smart Generate gradient button measures 665.2 / 761.8 KiB
    // on Eden X1 after build. These ceilings retain under 1 KiB of headroom.
    // 16.7.10: the shared Panelo layer measures 687.3 / 783.4 KiB; retain ~1.7 KiB.
    // 16.7.12: the shared Panelo loader, motion and icon rules measure
    // 693.9 / 790.0 KiB; retain ~1 KiB.
    // 17.0.5: the deck header rules that keep the account chip off the controls
    // measure 697.4/793.5 (Eden) and 489.7/585.8 KiB (Arcade); +1 KiB each.
    // 17.0.7: the Eden reward-card phone fix measures 698.2/794.3 KiB; +1 KiB.
    'eden-x1.html': { desktop: 699 * 1024, mobile: 795 * 1024 },
    // Eden X2 is the same page shell and the same module graph as Eden X1, so
    // it inherits the audited Eden budget rather than getting its own.
    // 16.6.2: same shared-stylesheet growth as eden-x1.html.
    'eden-x2.html': { desktop: 699 * 1024, mobile: 795 * 1024 },
    'eden-season.html': { desktop: 699 * 1024, mobile: 795 * 1024 },
    // Arcade measures 437.3/530.0 KiB with the audited 14.2.8 shared graph;
    // retain less than 2 KiB of route-specific headroom.
    // 16.7.10: the shared Panelo layer measures 479.7 KiB desktop; retain ~1.3 KiB.
    // 16.7.12: the shared Panelo loader, motion and icon rules measure 486.3 KiB
    // desktop; retain ~1.7 KiB.
    // 17.0.10: the combo troop tag rules measure 490.0 / 586.1 KiB; retain ~1 KiB.
    'arcade.html': { desktop: 491 * 1024, mobile: 587 * 1024 },
    // The Battle saved-profile checklist lifts the audited standalone route to
    // 54.9 KiB on desktop and mobile; retain roughly 1 KiB of headroom.
    // The account chip stylesheet lifts the standalone Battle route to 57.5 KiB.
    // 16.5.2: the shared standalone footer and tool-shell styles (~7.6 KiB)
    // bring the route to 65.1 KiB; retain roughly 1.5 KiB.
    // 16.7.12: the shared Panelo layer and page rules measure 107.5 KiB;
    // retain ~1.5 KiB.
    'battle-simulator.html': { desktop: 111 * 1024, mobile: 111 * 1024 },
    // Specialization Towers is route-isolated and loads only shared tokens plus
    // its responsive progression workspace. Keep a focused per-route ceiling;
    // aggregate artifact budgets are recalibrated from the production build.
    // 16.5.2: the shared standalone footer and tool-shell styles plus the
    // wrapping desktop header measure 87.8 KiB; retain roughly 1 KiB.
    // 16.7.12: the shared Panelo layer and page rules measure 127.2 KiB;
    // retain ~1.8 KiB.
    'specialization-towers.html': { desktop: 131 * 1024, mobile: 131 * 1024 },
    // VtsScore now hosts the member season registration as well as the score
    // upload, so it gets a budget line of its own: tokens, account chip and
    // css/vts-score.css measure 21.5 KiB on both viewports. The registration
    // form's rules live in that same stylesheet rather than a new one, which is
    // what keeps this route from adding a deploy file. Retain about 1 KiB.
    // 16.5.2: the shared standalone footer and the branded Back-to-tools bar
    // replace the page's own one-line footer: 30.6 KiB. Retain about 1.4 KiB.
    // 16.6.6: the growth board breaks out of the form column on wide windows
    // (min(1100px, 100vw - 48px)) and measures 32.1 KiB; the cap moves by the
    // measured minimum.
    // 16.7.12: the shared Panelo layer and page rules measure 74.6 KiB;
    // retain ~1.4 KiB.
    'vtsscore.html': { desktop: 78.5 * 1024, mobile: 78.5 * 1024 },
    // Community Downloads is a static list page: shared tokens plus the download
    // grid stylesheet, and no game data is loaded. Keep the same focused shape.
    // 16.7.12: the shared Panelo layer and page rules measure 68.9 KiB;
    // retain ~1.1 KiB.
    // 17.1.0: the three views and the cards with a page picture measure 71.1 KiB.
    'downloads.html': { desktop: 73.5 * 1024, mobile: 73.5 * 1024 },
    // Measured from the 16.5.0 production build: 26,810 bytes desktop and
    // 125,788 bytes mobile, including the responsive mobile stylesheet.
    // 16.5.4 fun pass (tower tiers, modes, results screen): 33.5 KiB desktop
    // and 130.2 KiB mobile; retain under 1 KiB.
    // 16.5.10 combat depth (feats panel, wave-omen chooser, phone build-picker
    // fix): 37.1 KiB desktop and 133.8 KiB mobile; retain about 1 KiB.
    // 16.7.12: the shared Panelo layer and page rules measure 79.3 / 175.4 KiB;
    // retain ~1.7 KiB.
    'eden-siege.html': { desktop: 83.5 * 1024, mobile: 177 * 1024 },
  },
  // Measured from the same build, including the route entry and both initial
  // three.js / siege chunks and the two standalone scripts: 698,236 bytes.
  routeJsBytes: {
    // 16.5.2: the shared tool shell (footer link set, 13 locales) measures
    // 691.0 KiB; retain about 1 KiB.
    // 16.5.4 fun pass: 711.0 KiB; retain about 1 KiB.
    // 16.5.9 rename + share card: 715.9 KiB; retain about 4 KiB so the R2
    // combat pass can land before its own measured lift is recorded.
    // 16.5.10 combat depth (roles, omens, aim, feats): 729.2 KiB; retain about
    // 4 KiB for the R3 draft/reactions pass.
    // 16.7.12: the Appearance panel script (16 KiB) measures 752.0 KiB;
    // retain ~2 KiB.
    'eden-siege.html': { desktop: 757 * 1024, mobile: 757 * 1024 },
  },
};

function formatBytes(bytes) {
  return `${(bytes / 1024).toFixed(1)} kB`;
}

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const absolutePath = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(absolutePath, out);
    else if (entry.isFile()) out.push(absolutePath);
  }
  return out;
}

const indexSource = fs.readFileSync(indexPath, 'utf8');
// Git stores text with LF, while Windows checkouts may use CRLF. Measure the
// checked-in/deployed representation so the same commit has the same budget
// result on developer machines and in CI.
const normalizedIndexSource = indexSource.replace(/\r\n/gu, '\n');
const builtIndexSource = fs.existsSync(builtIndexPath)
  ? fs.readFileSync(builtIndexPath, 'utf8')
  : '';
const forbiddenInitialFeaturePattern =
  /(?:app-builder|ocr-dashboard|eden-map|hero-atlas|arcade|ai-drawer|ai-assistant|app-export|(?:^|[-/])export(?:[-.]|$)|research|materials)/iu;
const initialLinkedFeatureAssets = [...builtIndexSource.matchAll(/<link\b[^>]*>/giu)]
  .map((match) => readTagAttributes(match[0]))
  .filter((attributes) => {
    const rel = (attributes.get('rel') || '').toLowerCase();
    return /(?:modulepreload|preload|stylesheet)/u.test(rel);
  })
  .map((attributes) => attributes.get('href') || '')
  .filter((href) => forbiddenInitialFeaturePattern.test(href));
const indexBytes = Buffer.byteLength(normalizedIndexSource);
const indexGzipBytes = gzipSync(normalizedIndexSource).length;
const indexLines = normalizedIndexSource.split('\n').length;
const assetFiles = fs.existsSync(distDir)
  ? fs
      .readdirSync(distDir, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => path.join(distDir, entry.name))
  : [];
const jsFiles = assetFiles.filter((file) => file.endsWith('.js'));
const cssFiles = assetFiles.filter((file) => file.endsWith('.css'));
const mediaFiles = assetFiles.filter(
  (file) => !file.endsWith('.js') && !file.endsWith('.css') && !file.endsWith('.map')
);
const deployFiles = walkFiles(deployDir);
const deployMediaFiles = deployFiles.filter(
  (file) => !/\.(?:css|html?|js|json|map|md|txt|xml)$/i.test(file)
);
const totalDeployBytes = deployFiles.reduce((sum, file) => sum + fs.statSync(file).size, 0);
const deployedMediaBytes = deployMediaFiles.reduce((sum, file) => sum + fs.statSync(file).size, 0);
const largestMediaFile = deployMediaFiles
  .slice()
  .sort((a, b) => fs.statSync(b).size - fs.statSync(a).size)[0];
const totalJsBytes = jsFiles.reduce((sum, file) => sum + fs.statSync(file).size, 0);
const totalCssBytes = cssFiles.reduce((sum, file) => sum + fs.statSync(file).size, 0);
const totalMediaBytes = mediaFiles.reduce((sum, file) => sum + fs.statSync(file).size, 0);
function readTagAttributes(tagSource) {
  return new Map(
    [...tagSource.matchAll(/\b([^\s=/>]+)\s*=\s*(["'])(.*?)\2/gis)].map((match) => [
      match[1].toLowerCase(),
      match[3],
    ])
  );
}

function resolveBuiltIndexAssets({ tagName, attribute, extension, rel = null }) {
  const tagPattern = new RegExp(`<${tagName}\\b[^>]*>`, 'gi');
  return [...builtIndexSource.matchAll(tagPattern)]
    .map((match) => readTagAttributes(match[0]))
    .filter((attributes) => {
      if (!rel) return true;
      return (attributes.get('rel') || '')
        .split(/\s+/)
        .some((value) => value.toLowerCase() === rel);
    })
    .map((attributes) => attributes.get(attribute) || '')
    .filter((assetPath) => new RegExp(`\\.${extension}(?:[?#]|$)`, 'i').test(assetPath))
    .map((assetPath) => assetPath.split(/[?#]/, 1)[0].replace(/^\/+/, ''))
    .filter((assetPath) => assetPath.startsWith('assets/'))
    .map((assetPath) => path.join(deployDir, assetPath))
    .filter((assetPath) => fs.existsSync(assetPath))
    .sort((a, b) => fs.statSync(b).size - fs.statSync(a).size);
}

function mediaMatchesWidth(media, viewportWidth) {
  const normalized = String(media || '')
    .trim()
    .toLowerCase();
  if (!normalized || normalized === 'all' || normalized === 'screen') return true;
  const maxWidth = normalized.match(/max-width\s*:\s*([\d.]+)px/u);
  if (maxWidth && viewportWidth > Number(maxWidth[1])) return false;
  const minWidth = normalized.match(/min-width\s*:\s*([\d.]+)px/u);
  if (minWidth && viewportWidth < Number(minWidth[1])) return false;
  return !/\bprint\b/u.test(normalized);
}

function resolveBuiltRouteCssAssets(htmlFile, viewportWidth) {
  const htmlPath = path.join(deployDir, htmlFile);
  if (!fs.existsSync(htmlPath)) return [];
  const html = fs.readFileSync(htmlPath, 'utf8').replace(/<noscript\b[\s\S]*?<\/noscript>/giu, '');
  const assets = new Set();
  for (const match of html.matchAll(/<link\b[^>]*>/giu)) {
    const attributes = readTagAttributes(match[0]);
    const relValues = (attributes.get('rel') || '')
      .split(/\s+/u)
      .map((value) => value.toLowerCase());
    if (!relValues.includes('stylesheet')) continue;
    if (!mediaMatchesWidth(attributes.get('media'), viewportWidth)) continue;
    const assetPath = (attributes.get('href') || '').split(/[?#]/u, 1)[0].replace(/^\/+/, '');
    if (!assetPath.startsWith('assets/') || !assetPath.endsWith('.css')) continue;
    const absolutePath = path.join(deployDir, assetPath);
    if (fs.existsSync(absolutePath)) assets.add(absolutePath);
  }
  return [...assets];
}

function resolveBuiltRouteJsAssets(htmlFile) {
  const htmlPath = path.join(deployDir, htmlFile);
  if (!fs.existsSync(htmlPath)) return [];
  const html = fs.readFileSync(htmlPath, 'utf8').replace(/<noscript\b[\s\S]*?<\/noscript>/giu, '');
  const assets = new Set();
  for (const match of html.matchAll(/<(?:script|link)\b[^>]*>/giu)) {
    const tag = match[0];
    const attributes = readTagAttributes(tag);
    const isScript = /^<script\b/iu.test(tag);
    const relValues = (attributes.get('rel') || '')
      .split(/\s+/u)
      .map((value) => value.toLowerCase());
    if (!isScript && !relValues.includes('modulepreload')) continue;
    const source = (attributes.get(isScript ? 'src' : 'href') || '').split(/[?#]/u, 1)[0];
    if (!/\.js$/iu.test(source) || /^(?:https?:|data:|#)/iu.test(source)) continue;
    const absolutePath = path.join(deployDir, source.replace(/^\/+/, ''));
    if (fs.existsSync(absolutePath)) assets.add(absolutePath);
  }
  return [...assets];
}

const entryJs = resolveBuiltIndexAssets({
  tagName: 'script',
  attribute: 'src',
  extension: 'js',
})[0];
const entryCss = resolveBuiltIndexAssets({
  tagName: 'link',
  attribute: 'href',
  extension: 'css',
  rel: 'stylesheet',
})[0];
const missingBuildOutputs = [];
if (!builtIndexSource) missingBuildOutputs.push('dist/index.html');
if (!entryJs) missingBuildOutputs.push('entry JavaScript linked by dist/index.html');
if (!entryCss) missingBuildOutputs.push('entry CSS linked by dist/index.html');
if (initialLinkedFeatureAssets.length) {
  missingBuildOutputs.push(
    `dist/index.html unexpectedly preloads optional feature assets: ${initialLinkedFeatureAssets.join(', ')}`
  );
}

const routeCssMetrics = new Map();
for (const htmlFile of Object.keys(LIMITS.routeCssBytes)) {
  const htmlPath = path.join(deployDir, htmlFile);
  if (!fs.existsSync(htmlPath)) {
    missingBuildOutputs.push(`dist/${htmlFile}`);
    continue;
  }
  const desktopFiles = resolveBuiltRouteCssAssets(htmlFile, 1280);
  const mobileFiles = resolveBuiltRouteCssAssets(htmlFile, 390);
  if (!desktopFiles.length) missingBuildOutputs.push(`desktop CSS linked by dist/${htmlFile}`);
  if (!mobileFiles.length) missingBuildOutputs.push(`mobile CSS linked by dist/${htmlFile}`);
  routeCssMetrics.set(htmlFile, {
    desktop: desktopFiles.reduce((sum, file) => sum + fs.statSync(file).size, 0),
    mobile: mobileFiles.reduce((sum, file) => sum + fs.statSync(file).size, 0),
  });
}

const routeJsMetrics = new Map();
for (const htmlFile of Object.keys(LIMITS.routeJsBytes || {})) {
  const htmlPath = path.join(deployDir, htmlFile);
  if (!fs.existsSync(htmlPath)) {
    missingBuildOutputs.push(`dist/${htmlFile}`);
    continue;
  }
  const files = resolveBuiltRouteJsAssets(htmlFile);
  if (!files.length) missingBuildOutputs.push(`initial JavaScript linked by dist/${htmlFile}`);
  const bytes = files.reduce((sum, file) => sum + fs.statSync(file).size, 0);
  routeJsMetrics.set(htmlFile, { desktop: bytes, mobile: bytes });
}

const checks = [
  ['source index.html bytes', indexBytes, LIMITS.indexBytes],
  ['source index.html gzip bytes', indexGzipBytes, LIMITS.indexGzipBytes],
  ['largest built index JS', entryJs ? fs.statSync(entryJs).size : 0, LIMITS.entryJsBytes],
  ['largest built index CSS', entryCss ? fs.statSync(entryCss).size : 0, LIMITS.entryCssBytes],
  ['total built JS bytes', totalJsBytes, LIMITS.totalJsBytes],
  ['total built CSS bytes', totalCssBytes, LIMITS.totalCssBytes],
  ['total deployed bytes', totalDeployBytes, LIMITS.totalDeployBytes],
  ['total deployed media bytes', deployedMediaBytes, LIMITS.totalMediaBytes],
  [
    'largest deployed media file',
    largestMediaFile ? fs.statSync(largestMediaFile).size : 0,
    LIMITS.maxMediaFileBytes,
  ],
  ['deployed file count', deployFiles.length, LIMITS.deployFileCount],
];

for (const [htmlFile, limits] of Object.entries(LIMITS.routeCssBytes)) {
  const metrics = routeCssMetrics.get(htmlFile);
  if (!metrics) continue;
  checks.push([`${htmlFile} desktop initial CSS`, metrics.desktop, limits.desktop]);
  checks.push([`${htmlFile} mobile initial CSS`, metrics.mobile, limits.mobile]);
}

for (const [htmlFile, limits] of Object.entries(LIMITS.routeJsBytes || {})) {
  const metrics = routeJsMetrics.get(htmlFile);
  if (!metrics) continue;
  checks.push([`${htmlFile} desktop initial JS`, metrics.desktop, limits.desktop]);
  checks.push([`${htmlFile} mobile initial JS`, metrics.mobile, limits.mobile]);
}

const failures = checks.filter(([, actual, limit]) => actual > limit);

console.log('Size check:');
console.log(
  `- toolchain: ${toolchainVersions
    .filter(({ installed }) => installed)
    .map(({ name, installed }) => `${name} ${installed}`)
    .join(', ')}`
);
console.log(
  `- index.html: ${formatBytes(indexBytes)} raw, ${formatBytes(indexGzipBytes)} gzip, ${indexLines} lines (informational)`
);
console.log(
  `- entry JS: ${entryJs ? `${path.basename(entryJs)} ${formatBytes(fs.statSync(entryJs).size)}` : 'not found'}`
);
console.log(
  `- entry CSS: ${entryCss ? `${path.basename(entryCss)} ${formatBytes(fs.statSync(entryCss).size)}` : 'not found'}`
);
console.log(`- total JS: ${formatBytes(totalJsBytes)}`);
console.log(`- total CSS: ${formatBytes(totalCssBytes)}`);
console.log(`- top-level media: ${formatBytes(totalMediaBytes)}`);
console.log(
  `- complete Pages artifact: ${formatBytes(totalDeployBytes)}, ${deployFiles.length} files`
);
console.log(`- deployed media: ${formatBytes(deployedMediaBytes)}`);
console.log(
  `- largest deployed media: ${largestMediaFile ? `${path.relative(deployDir, largestMediaFile)} ${formatBytes(fs.statSync(largestMediaFile).size)}` : 'not found'}`
);
for (const [htmlFile, metrics] of routeCssMetrics) {
  console.log(
    `- ${htmlFile} initial CSS: ${formatBytes(metrics.desktop)} desktop, ${formatBytes(metrics.mobile)} mobile`
  );
}
for (const [htmlFile, metrics] of routeJsMetrics) {
  console.log(
    `- ${htmlFile} initial JS: ${formatBytes(metrics.desktop)} desktop, ${formatBytes(metrics.mobile)} mobile`
  );
}

if (toolchainMismatches.length || missingBuildOutputs.length || failures.length) {
  console.error('Size check failed:');
  for (const { name, expected, installed } of toolchainMismatches) {
    console.error(
      `- installed ${name} ${installed} does not match package-lock.json's ${expected}; ` +
        'these budgets are calibrated on the locked toolchain, so run `npm ci` and rebuild'
    );
  }
  for (const output of missingBuildOutputs) {
    console.error(`- missing required build output: ${output}`);
  }
  for (const [label, actual, limit] of failures) {
    const isCount = label.includes('file count');
    const value = isCount ? actual : formatBytes(actual);
    const max = isCount ? limit : formatBytes(limit);
    console.error(`- ${label}: ${value} > ${max}`);
  }
  process.exit(1);
}

console.log('Size check passed.');
