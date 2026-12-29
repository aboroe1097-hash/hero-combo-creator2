import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(path, 'utf8');

test('late main-tool rules cannot re-darken light-theme controls and surfaces', () => {
  const css = read('css/app.css');
  const components = read('css/components.css');
  const heroTooltip = read('js/app-hero-tooltip.js');
  const mobile = read('css/mobile.css');

  assert.match(
    css,
    /\[data-theme='light'\] #comboFooterBar\s*\{[\s\S]*?background: rgba\(255, 255, 255, 0\.97\) !important/
  );
  assert.match(
    css,
    /\[data-theme='light'\] #saveComboBtn,[\s\S]*?linear-gradient\(135deg, #047857, #166534\) !important/
  );
  assert.match(
    css,
    /\[data-theme='light'\] #generateRandomBtn\s*\{[\s\S]*?linear-gradient\(135deg, #92400e, #9a3412\) !important/
  );
  assert.match(
    css,
    /\[data-theme='light'\] #feedbackMailBtn\s*\{[\s\S]*?background: #fffbeb !important/
  );
  assert.match(
    css,
    /@media \(min-width: 769px\)[\s\S]*?\.hero-card \.info-btn\s*\{[\s\S]*?width: 36px !important/
  );
  assert.match(
    mobile,
    /\[data-theme='light'\] #generatorSection #generateCombosBtn\s*\{[\s\S]*?linear-gradient\(135deg, #047857, #166534\) !important/
  );
  assert.match(
    mobile,
    /#heroesSortSelect,[\s\S]*?\.arcade-leaderboard-tab[\s\S]*?min-height: 44px !important/
  );
  assert.match(
    components,
    /\[data-theme='light'\] \.hero-tooltip-title\s*\{[\s\S]*?color: #0f172a;[\s\S]*?text-shadow: none/
  );
  assert.match(components, /\[data-theme='light'\] \.hero-tooltip-desc\s*\{[\s\S]*?color: #334155/);
  assert.match(
    components,
    /\.hero-tooltip-desc \.skill-value--percent[\s\S]*?background: #e0f2fe;[\s\S]*?color: #075985/
  );
  assert.match(
    heroTooltip,
    /window\.addEventListener\([\s\S]*?'resize'[\s\S]*?moveHeroTooltip\(\{[\s\S]*?window\.innerWidth \/ 2/
  );
  assert.match(heroTooltip, /aria-label="\$\{escapeHtml\(heroUi\('closeHeroInfo'\)\)\}"/);
  assert.match(
    components,
    /\[data-theme='light'\] \[data-core-tool\] \.generator-card\.generator-card-selected\s*\{[\s\S]*?border-color: #0284c7 !important;[\s\S]*?background:[\s\S]*?#ecfeff !important;[\s\S]*?generator-light-selection-pulse/
  );
  assert.match(
    components,
    /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.generator-card\.generator-card-selected\s*\{[\s\S]*?animation: none !important/
  );
});

test('the retired cinematic entry gate cannot block the app shell', () => {
  const index = read('index.html');
  const loading = read('js/app-loading.js');
  assert.match(index, /<body>/);
  assert.doesNotMatch(index, /id="appBootSplash"|id="firstVisitIntro"|dreamy-wing|blazing-wing/);
  assert.match(index, /id="app" class="app-shell app-shell--revealed"/);
  assert.match(loading, /export function initAppLoading\(\) \{\s*revealAppShell\(\);/);
  assert.doesNotMatch(loading, /introPreview|vts_intro_v1_seen|setTimeout/);
});

test('the retired Quick Tour cannot activate on any device', () => {
  const runtime = [
    read('js/app.js'),
    read('js/app-shortcuts.js'),
    read('js/shell-v14.js'),
    read('css/app.css'),
    read('css/shell-v14.css'),
  ].join('\n');
  assert.doesNotMatch(runtime, /quickTour|quick-tour|vts_quick_tour_done/);
});

test('feature-owned light themes use readable action colors', () => {
  const shell = read('css/shell-v14.css');
  const research = read('css/research-v14.css');
  const materials = read('css/materials.css');
  const secondary = read('css/secondary-tools-v14.css');

  assert.match(
    shell,
    /\[data-theme='light'\] #app #tabNavScroll \.tab-pill\.tab-pill-active,[\s\S]*?color: #075985 !important/
  );
  assert.match(
    research,
    /research-season-max\s*\{\s*color: color-mix\(in srgb, var\(--season-color\) 36%, #10243b\)/
  );
  assert.match(materials, /dm-route-card\[data-dm-tier\][\s\S]*?color: var\(--dm-tier-ink\)/);
  assert.match(
    secondary,
    /\[data-theme='light'\] :is\(\.eden-layer-btn, \.eden-quick-btn\)\.active,[\s\S]*?color: #ffffff !important/
  );
  assert.match(
    secondary,
    /\.eden-guide-step-pill,[\s\S]*?\.eden-guide-done-btn,[\s\S]*?\.eden-guide-nav-btn[\s\S]*?min-height: 32px/
  );
  assert.match(
    secondary,
    /@media \(max-width: 768px\)[\s\S]*?#edenMapSection \.eden-tool-btn,[\s\S]*?min-height: 44px !important/
  );
  assert.match(
    materials,
    /button\[data-dm-focus-set\],[\s\S]*?button\[data-dm-view\][\s\S]*?min-height: 44px/
  );
  assert.match(
    materials,
    /button\[data-dm-complete-location='mobile'\][\s\S]*?color: var\(--ff-on-accent, #ffffff\) !important/
  );
});

test('standalone lobby and footer have explicit light surfaces', () => {
  const arcade = read('css/arcade.css');
  const dashboard = read('css/ocr-dashboard.css') + read('css/ocr-dashboard-admin.css');
  const footer = read('css/standalone-footer-v14.css');
  const eden = read('tabs/eden-map.html');

  assert.match(
    arcade,
    /\[data-theme='light'\] \.arcade-panel \.arcade-card\s*\{[\s\S]*?background: rgba\(255, 255, 255, 0\.94\)/
  );
  assert.match(
    arcade,
    /@media \(max-width: 768px\)[\s\S]*?\.arcade-leaderboard-tab\s*\{[\s\S]*?min-height: 44px/
  );
  assert.match(
    footer,
    /\[data-theme='light'\] \.standalone-footer-legal \.disclaimer\s*\{[\s\S]*?color: #52657b !important/
  );
  assert.match(
    dashboard,
    /:root\[data-theme='light'\] #ocrDashboardRoot\s*\{[\s\S]*?--ff-text: #0f172a;[\s\S]*?--ff-text-dim: #64748b;/
  );
  assert.match(
    dashboard,
    /:root:not\(\[data-theme='light'\]\) #ocrDashboardRoot\s*\{[\s\S]*?--ff-text: #eef4ff;/
  );
  assert.match(eden, /id="edenZoomOut"[^>]*data-i18n-aria="edenZoomOutTitle"/);
  assert.match(eden, /id="edenZoomIn"[^>]*data-i18n-aria="edenZoomInTitle"/);
});

test('aggregate CSS budget records the current route-isolated feature baseline', () => {
  const sizeCheck = read('scripts/check-size.mjs');

  assert.match(sizeCheck, /Specialization Towers, Alliance View, Skin Atlas, and All-Star BoH/);
  assert.match(sizeCheck, /8117\.7 KiB/);
  assert.match(sizeCheck, /1312\.1 KiB/);
  // 11987 since 16.6.9: the competition ranking from sign-up to final upload,
  // the personal growth tracker, the account/loose-name joins and the sign-up
  // name suggestions grow the built JS to 11986.4 KiB; the cap moves by the
  // measured minimum. 12006 since 16.6.14: the Eden Final Top 20 poster and its
  // Hall of Fame grow it to 12005.3 KiB. 12017 since 16.6.15: the admin
  // growth-board switch and the re-upload name-search note grow it to 12015.8-12016.1 KiB (CI measures 0.3 KiB more).
  // 12024 since 16.6.16: the Artifact and DM Materials redesign grows it to 12022.7 KiB.
  // 12108 since 16.6.19: audited admin navigation and on-behalf member editor measure
  // 12104.0 KiB, retaining approximately 4 KiB for CI drift.
  // 12128 since 16.6.20: the audit fixes measure 12121.1 KiB net of dead-code removal.
  // 12146 since 16.7.0: the downloads, PDF builder, admin and Velo 1.1 work measure 12140.4 KiB.
  // 12150 since 16.7.5: the building-hit hours question measures 12146.1 KiB.
  // 12310 since 16.7.10: the Eden Season Strategy view and its locale packs measure 12306.1 KiB.
  // 12382 since 17.0.0: the Royal Institute books and the Shield of Trial record measure 12377.4 KiB.
  // 12397 since 17.0.1: the Royal Institute tab, its maps and the Shield of Trial map measure 12393.0 KiB.
  // 12402 since 17.0.2: the first-visit appearance pointer measures 12398.0 KiB.
  // 12423 since 17.0.4: the Motion and Ola interface polish measures 12419.4 KiB.
  // 12430 since 17.0.6: the hero-level counter rules and their strings measure 12426.2 KiB.
  // 12546 since 17.0.13: the assistant's lazy look-ups and knowledge measure 12541.2 KiB.
  // 12454 since 17.0.11: the Eden-only signup page and its admin card measure 12449.8 KiB.
  // 12551 since 17.0.14: the two production comparisons on Eden Loyalty measure 12546.1 KiB.
  // 12558 since 17.0.15: the lazy winter scene measures 12553.7 KiB.
  // 12580 since 17.0.16: the Eden Hub's Home and its copy in 13 languages measure 12574.8 KiB.
  // 12623 since 17.0.20: the rebuilt Route Planner and its copy measure 12618.8 KiB.
  // 12642 since 17.1.0: PDFs and sharing and its copy measure 12637.6 KiB.
  assert.match(sizeCheck, /totalJsBytes: 12642 \* 1024/);
  // 427 since 16.5.0 Phase 0: removing the unconsumed .u-* utilities from
  // atmosphere.css and four dead compatibility tokens from _tokens.css measured
  // 431,155 -> 428,135 bytes, so the ceiling drops by the verified reclaim.
  // 447 since 16.7.10: the Panelo look's shared layer measures 445.2 KiB.
  assert.match(sizeCheck, /entryCssBytes: 447 \* 1024/);
  // 1641 since 16.7.11: the Panelo layer and Season Strategy styles measure 1637.4 KiB.
  // 1719 since 16.7.12: Panelo on six more pages, loaders and the Admin sidebar measure 1715.1 KiB.
  // 1731 since 17.0.0: the Royal Institute panel and artifact rail measure 1727.0 KiB.
  // 1743 since 17.0.1: the Royal Tech and artifact game-style screens measure 1739.2 KiB.
  // 1751 since 17.0.2: the light-theme text fixes measure 1747.2 KiB.
  // 1766 since 17.0.7: the phone layout pass measures 1762.3 KiB.
  // 1770 since 17.0.11: the Eden signup page and admin card styles measure 1766.6 KiB.
  // 1795 since 17.0.12: the Operations Lab stylesheet ships at last; 1790.8 KiB.
  // 1822 since 17.0.16: the Eden Hub's one stylesheet measures 1817.2 KiB.
  // 1834 since 17.0.17: the second part of the Eden Hub, less the map's retired button rows.
  // 1885 since 17.0.19: the Research & Towers Hub's one stylesheet.
  // 1892 since 17.1.0: the PDF builder and downloads styles measure 1887.9 KiB.
  assert.match(sizeCheck, /totalCssBytes: 1892 \* 1024/);
  // 33480 since 16.6.20: PDFs embed pinned fonts and measure the same everywhere.
  // 33990 since 16.7.10: the Panelo look and Appearance panel measure 33,982.0 KiB.
  // 34152 since 16.7.11: the Eden Season Strategy release measures 34,147.9 KiB.
  // 34236 since 16.7.12: the wider Panelo look and Admin sidebar measure 34,231.6 KiB.
  // 34326 since 17.0.0: the season-start release measures 34,322.3 KiB in CI.
  // 34351 since 17.0.1: the Royal Tech and artifact game-style screens measure 34,346.9 KiB in CI.
  // 34372 since 17.0.2: light-theme fixes, pointer and admin quick tools add about 15 KiB.
  // 34395 since 17.0.4: the interface polish adds 22.7 KiB over 17.0.2.
  // 34410 since 17.0.6: the counter rules measure 34,405.8 KiB in CI.
  // 34426 since 17.0.7: the phone layout pass adds about 16 KiB.
  // 34585 since 17.0.13: the assistant's lazy chunks, on top of the Operations Lab stylesheet.
  // 34468 since 17.0.11: the Eden signup page measures 34464.5 KiB.
  // 34496 since 17.0.12: the Operations Lab stylesheet adds about 28 KiB.
  // 34599 since 17.0.15: the winter scene measures 34594.7 KiB.
  // 34725 since 17.0.16: the Eden Hub revamp and its Home picture measure 34719.7 KiB.
  // 34740 since 17.0.17: the second part of the Eden Hub.
  // 34792 since 17.0.19: the Research & Towers Hub revamp.
  // 34837 since 17.0.20: the rebuilt Route Planner measures 34832.9 KiB.
  // 34852 since 17.1.0: the PDFs and sharing release measures 34847.5 KiB.
  // 35301 since 17.1.1: our own fonts, app icons and share card measure 35296.5 KiB.
  assert.match(sizeCheck, /totalDeployBytes: 35301 \* 1024/);
  // 736 since the 2027 signup revival: sharing js/all-star-boh-model.js between
  // the member route, the admin dashboard and the AI public-data adapter emits
  // two chunks no single route owned before (measured 733 files, three spare).
  // 16.5.3 adds one measured 518-byte shared locale-pack timeout chunk.
  // 16.5.9: +4 measured chunks for the admin export model, the R5 bonus export
  // and the shared game-time parser; raised by the minimum.
  // 16.5.13: +12 measured chunks for the lazy Velo tools, raised by the minimum.
  // 16.6.19 adds one shared lazy member-power editor chunk (862 measured);
  // 16.7.4 adds the 26 vendored ImgBB hero portraits (888 measured).
  // 16.7.10 adds js/ui-appearance.js (889 measured).
  // 16.7.11 adds the lazy Season Strategy view and its locale packs (903 measured).
  // 16.7.12 adds the Admin sidebar script and the shared Panelo page stylesheets (906 measured).
  // 17.0.0 adds the lazy Royal Institute chunk and its stylesheet (908), and the
  // motion pass splits the shared view-swap helper into two chunks (910 measured).
  // 17.0.4 adds the lazy interface-polish chunk (911).
  // 17.0.7 adds the phone-only stylesheet (912).
  // 17.0.11 adds the Eden signup page's five files (917).
  // 17.0.12 publishes the Operations Lab stylesheet (918).
  // 17.0.13 adds the assistant's lazy chunks and answer view (932).
  // 934 since 17.0.15: the winter scene's lazy script and stylesheet.
  // 936 since 17.0.16: the Eden Hub's stylesheet and Home picture.
  // 937 since 17.0.19: the Research & Towers Hub's stylesheet.
  // 964 since 17.1.1: fonts and their licences, app icons and the share card.
  assert.match(sizeCheck, /deployFileCount: 964/);
  // 16.7.12: the six standalone pages load the Panelo layer and its page rules.
  assert.match(sizeCheck, /'profile\.html': \{ desktop: 70 \* 1024, mobile: 70 \* 1024 \}/);
  assert.match(sizeCheck, /'arcade\.html': \{ desktop: 491 \* 1024, mobile: 587 \* 1024 \}/);
  assert.match(
    sizeCheck,
    /'battle-simulator\.html': \{ desktop: 111 \* 1024, mobile: 111 \* 1024 \}/
  );
  assert.match(
    sizeCheck,
    /'specialization-towers\.html': \{ desktop: 131 \* 1024, mobile: 131 \* 1024 \}/
  );
  // The member registration route now has a measured line of its own: it hosts
  // the signup form, so its stylesheet can no longer grow unmeasured.
  assert.match(sizeCheck, /'vtsscore\.html': \{ desktop: 78\.5 \* 1024, mobile: 78\.5 \* 1024 \}/);
});
