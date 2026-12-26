import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allHeroesData } from '../../js/heroes-data.js';
import { ICON_SOURCES } from '../../scripts/pdf/lib/icons.mjs';
import {
  chip,
  heroTile,
  qty,
  renderDocument,
  section,
  shortNumber,
  table,
  troop,
} from '../../scripts/pdf/lib/layout.mjs';
import { portraitSlug } from '../../scripts/pdf/lib/portraits.mjs';

const repoRoot = fileURLToPath(new URL('../..', import.meta.url));

const branding = {
  displayName: 'RoC VTS Toolkit — VTS 1097',
  siteName: 'RoC VTS Toolkit',
  siteUrl: 'https://roc-vts.com',
  appVersion: '1.2.3',
  generatedAt: '2026-12-11T00:00:00.000Z',
  datasetRevision: '',
  verificationStatus: '',
};

test('text columns are left aligned and only numeric columns align right', () => {
  const html = table({
    columns: [
      { label: 'Hero', align: 'left' },
      { label: 'Troop', align: 'left' },
      { label: 'Total' },
    ],
    rows: [['Arthur', 'Footmen', 1200]],
  });
  assert.match(html, /<th class="">Hero<\/th><th class="">Troop<\/th><th class="num">Total<\/th>/);
  assert.match(html, /<td class="">Footmen<\/td><td class="num">1,200<\/td>/);
});

test('fixed column widths keep repeated tables lined up', () => {
  const html = table({
    widths: ['40%', '60%'],
    columns: [
      { label: 'A', align: 'left' },
      { label: 'B', align: 'left' },
    ],
    rows: [['x', 'y']],
  });
  assert.match(
    html,
    /<table class="fixed"><colgroup><col style="width:40%"><col style="width:60%"><\/colgroup>/
  );
});

test('short sections can be kept on one page', () => {
  assert.match(section('S0', '<p>x</p>', { keep: true }), /^<section class="keep"><h2>S0<\/h2>/);
  assert.match(section('S0', '<p>x</p>'), /^<section><h2>S0<\/h2>/);
});

test('chips and troop dots escape their text', () => {
  assert.equal(chip('<b>', 'gold'), '<span class="chip gold">&lt;b&gt;</span>');
  assert.match(troop('Cavalry'), /class="dot" style="background:#60a5fa"><\/span>Cavalry$/);
  assert.equal(troop('<x>'), '&lt;x&gt;');
});

test('the masthead carries the crest, site fonts and no empty revision', () => {
  const html = renderDocument({ branding, eyebrow: 'Heroes', title: 'T', sections: [] });
  assert.match(html, /<header class="masthead">/);
  assert.match(html, /<img class="crest" src="data:image\/jpeg;base64,/);
  assert.match(html, /font-family: 'Sora'/);
  assert.doesNotMatch(html, /unversioned/);
  assert.match(html, /dataset\.<\/li>/);
  // Chromium writes each gradient as a ~30 KB shading pattern: the masthead
  // rule is three solid blocks instead.
  assert.equal((html.match(/gradient\(/g) || []).length, 0);
  assert.match(html, /<div class="rule"><i style="background:#7dd3fc"><\/i>/);
});

test('every page has the same margins, a dark background and a numbered footer', () => {
  const html = renderDocument({ branding, title: 'T', sections: [] });
  assert.match(html, /@page \{\s*size: A4;\s*margin: 10mm 10mm 14mm;\s*background: #0b1220;/);
  assert.match(html, /counter\(page\) " \/ " counter\(pages\)/);
  assert.match(html, /@bottom-center \{ content: "[^"]*roc-vts\.com"/);
  const render = readFileSync(join(repoRoot, 'scripts/pdf/lib/render.mjs'), 'utf8');
  assert.match(render, /preferCSSPageSize: true/);
  assert.doesNotMatch(render, /displayHeaderFooter: true/);
});

test('Honor building costs sit under their own discount', async () => {
  const { EXPORTS } = await import('../../scripts/pdf/manifest.mjs');
  const doc = await EXPORTS.find((entry) => entry.id === 'eden-honor-buildings').build();
  const table = doc.sections.join('').split('Cost after each discount')[1];
  const workshop = table.match(/<tr[^>]*>(?:(?!<\/tr>)[\s\S])*Workshop[\s\S]*?<\/tr>/)[0];
  const numbers = workshop.match(/\d{1,3}(?:,\d{3})+/g);
  assert.deepEqual(numbers, ['6,850,515', '5,000,876', '4,384,330', '3,014,227']);
});

test('headline stats sit in the masthead', () => {
  const html = renderDocument({
    branding,
    title: 'T',
    stats: [{ label: 'Medals', value: 36377132, short: true, tone: 'cyan' }],
    sections: [],
  });
  assert.match(
    html,
    /<div class="mast-stat" style="--tone:#7dd3fc"><b>36\.4M<\/b><small>Medals<\/small><\/div>/
  );
});

test('big numbers are shortened to three significant figures', () => {
  assert.equal(shortNumber(1073920), '1.07M');
  assert.equal(shortNumber(51200), '51.2K');
  assert.equal(shortNumber(913130), '913K');
  assert.equal(shortNumber(9999), '9,999');
  assert.equal(shortNumber(null), '—');
});

test('every hero has a vendored portrait and tiles carry no rounded clip', () => {
  const missing = allHeroesData.filter(
    (hero) =>
      !existsSync(join(repoRoot, 'scripts/pdf/assets/heroes', `${portraitSlug(hero.name)}.jpg`))
  );
  assert.deepEqual(
    missing.map((hero) => hero.name),
    [],
    'run node scripts/pdf/refresh-portraits.mjs'
  );
  const tile = heroTile({ name: allHeroesData[0].name, troop: 'Cavalry', paid: true, skin: true });
  assert.match(tile, /<img src="data:image\/jpeg;base64,/);
  assert.match(tile, /class="coin">\$<\/i>/);
  assert.match(tile, /class="gem"/);
  // Without a portrait the tile names the hero instead.
  assert.match(heroTile({ name: 'Nobody <x>' }), /<span class="ini">Nobody &lt;x&gt;<\/span>/);
  // A rounded, clipped frame per tile made the combos sheet 1 MB.
  const html = renderDocument({ branding, title: 'T', sections: [] });
  const pf = html.match(/\.pf \{[^}]*\}/)[0];
  assert.doesNotMatch(pf, /overflow: hidden|border-radius/);
});

test('every game icon is vendored and cost lines fall back to a drawn token', () => {
  const missing = Object.keys(ICON_SOURCES).filter(
    (id) => !existsSync(join(repoRoot, 'scripts/pdf/assets/icons', `${id}.jpg`))
  );
  assert.deepEqual(missing, [], 'run node scripts/pdf/refresh-icons.mjs');
  assert.match(
    qty({ iconId: 'gems', value: 545600 }),
    /<img class="ic" src="data:image\/jpeg;base64,[^"]+" alt=""><b>546K<\/b>/
  );
  assert.match(
    qty({ iconId: 'skin-not-vendored', mark: 'EP', color: 'violet', value: 18 }),
    /<span class="tk" style="--c:#a78bfa">EP<\/span><b>18<\/b>/
  );
});
