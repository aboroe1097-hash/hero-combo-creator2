import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  ROYAL_INSTITUTE_BOOKS,
  calculateRoyalInstituteTotals,
  calculateSssUnlock,
  getRoyalInstituteBook,
  getRoyalInstituteNode,
  getRoyalInstituteNodes,
  getSssUnlockTargets,
  normalizeRoyalInstituteProgress,
  parseRoyalInstituteProgress,
} from '../../js/royal-institute-data.js';
import {
  ROYAL_INSTITUTE_LOCALES,
  auditRoyalInstitutePack,
  resolveRoyalInstituteLocale,
  royalInstituteText,
} from '../../js/i18n/royal-institute.js';

const appSource = readFileSync(new URL('../../js/royal-institute.js', import.meta.url), 'utf8');
const cssSource = readFileSync(
  new URL('../../css/royal-institute-v16.css', import.meta.url),
  'utf8'
);
const researchSource = readFileSync(new URL('../../js/app-research.js', import.meta.url), 'utf8');
const hubSource = readFileSync(new URL('../../js/research-towers-hub.js', import.meta.url), 'utf8');

test('Royal Institute has both books from the community workbook', () => {
  assert.deepEqual(
    ROYAL_INSTITUTE_BOOKS.map((book) => book.name),
    ['Glorious Gala', "Vanguard's Arrival"]
  );
  ROYAL_INSTITUTE_BOOKS.forEach((book) => assert.equal(book.sections.length, 4, book.name));
  assert.equal(getRoyalInstituteBook('missing').id, 'glorious-gala');
});

test('every section adds up to the TOTAL the sheet shows', () => {
  ROYAL_INSTITUTE_BOOKS.forEach((book) => {
    book.sections.forEach((section) => {
      const sum = section.nodes.reduce(
        (total, node) => total + node.costs.reduce((acc, cost) => acc + cost, 0),
        0
      );
      assert.equal(sum, section.sheetTotal, `${book.name} ${section.id}`);
      section.nodes.forEach((node) => {
        assert.equal(node.maxLevel, node.costs.length, node.id);
        node.costs.forEach((cost) => assert.ok(Number.isFinite(cost) && cost >= 0, node.id));
      });
    });
  });
});

test('node ids are unique and resolve back to their node', () => {
  const ids = ROYAL_INSTITUTE_BOOKS.flatMap((book) =>
    getRoyalInstituteNodes(book).map((node) => node.id)
  );
  assert.equal(new Set(ids).size, ids.length);
  ids.forEach((id) => assert.equal(getRoyalInstituteNode(id).id, id));
});

test('progress is clamped to each node and bad input is dropped', () => {
  const [first] = getRoyalInstituteNodes(ROYAL_INSTITUTE_BOOKS[0]);
  const normalized = normalizeRoyalInstituteProgress({
    [first.id]: 999,
    unknown_node: 3,
    gg_s1_02: -4,
  });
  assert.equal(normalized[first.id], first.maxLevel);
  assert.equal(normalized.unknown_node, undefined);
  assert.equal(normalized.gg_s1_02 || 0, 0);
  assert.deepEqual(parseRoyalInstituteProgress('not json'), {});
  assert.deepEqual(parseRoyalInstituteProgress(''), {});
});

test('totals follow the levels that are set', () => {
  const nodes = getRoyalInstituteNodes(ROYAL_INSTITUTE_BOOKS[1]);
  const empty = calculateRoyalInstituteTotals(nodes, {});
  assert.equal(empty.invested, 0);
  assert.equal(empty.remaining, empty.total);
  assert.equal(empty.percent, 0);
  const full = calculateRoyalInstituteTotals(
    nodes,
    Object.fromEntries(nodes.map((node) => [node.id, node.maxLevel]))
  );
  assert.equal(full.remaining, 0);
  assert.equal(full.maxed, nodes.length);
  assert.equal(full.percent, 100);
});

test('Royal Institute copy covers all thirteen app locales', () => {
  assert.equal(ROYAL_INSTITUTE_LOCALES.length, 13);
  ROYAL_INSTITUTE_LOCALES.forEach((locale) => {
    assert.deepEqual(auditRoyalInstitutePack(locale), { missing: [], extra: [] }, locale);
  });
  assert.equal(resolveRoyalInstituteLocale('ko-KR'), 'kr');
  assert.match(royalInstituteText('levels', { done: 2, total: 9 }, 'en'), /2 of 9/);
});

test('Royal Institute has its own hub tab, apart from the research list', () => {
  assert.match(hubSource, /'research',\s*'royal',/);
  assert.match(hubSource, /import\('\.\/royal-institute\.js'\)/);
  assert.doesNotMatch(researchSource, /royal-institute/);
  // The old show/hide toggle is gone, so a saved "hidden" state can't hide the tab.
  assert.doesNotMatch(appSource, /ri-toggle|vts_royal_institute_open_v1/);
});

test('Royal Institute panel is accessible and local-only', () => {
  assert.match(appSource, /aria-pressed/);
  assert.match(appSource, /role="progressbar"/);
  assert.match(appSource, /window\.confirm/);
  assert.match(appSource, /vts:language-change/);
  assert.doesNotMatch(appSource, /queueAccountSync/);
  assert.match(cssSource, /\[data-theme='light'\] \.ri-host/);
  assert.match(cssSource, /:focus-visible/);
  assert.match(cssSource, /prefers-reduced-motion/);
  assert.match(cssSource, /data-ui-style='panelo'/);
  assert.doesNotMatch(cssSource, /transition:\s*all/);
});

test('Royal Institute draws book cards, an orrery, a node map, and an SSS board', () => {
  assert.match(appSource, /data-ri-action="show-section"/);
  assert.match(appSource, /data-ri-action="select-node"/);
  assert.match(appSource, /class="ri-map-links"/);
  assert.match(cssSource, /\.ri-orrery/);
  assert.match(cssSource, /\.ri-map-node/);
  assert.match(appSource, /vts_royal_institute_section_v1/);
  assert.match(appSource, /class="ri-sss-cards"/);
  assert.match(appSource, /data-ri-action="sss-path"/);
  assert.match(appSource, /t\('sssNeed'/);
  assert.match(appSource, /t\('bookTotal'/);
  assert.match(cssSource, /\[dir='rtl'\] \.ri-node\.is-sss-short/);
});

test("Vanguard's Arrival SSS unlock path costs what the sheet says per troop type", () => {
  const book = getRoyalInstituteBook('vanguards-arrival');
  const troopSections = book.sections.filter((section) => getSssUnlockTargets(section));
  assert.equal(troopSections.length, 3);
  troopSections.forEach((section) => {
    const unlock = calculateSssUnlock(section, {});
    assert.equal(unlock.total, 27794, section.id);
    assert.equal(unlock.left, 27794, section.id);
    const targets = getSssUnlockTargets(section);
    const done = calculateSssUnlock(section, targets);
    assert.equal(done.left, 0);
    assert.equal(done.done, true);
  });
  assert.equal(getSssUnlockTargets(getRoyalInstituteBook('glorious-gala').sections[0]), null);
  // The sheet totals behind the "about 100k" and "around 300k" figures.
  const sum = (entry) => entry.sections.reduce((total, section) => total + section.sheetTotal, 0);
  assert.equal(sum(getRoyalInstituteBook('glorious-gala')), 109714);
  assert.equal(sum(book), 356894);
});
