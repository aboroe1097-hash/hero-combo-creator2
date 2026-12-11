import assert from 'node:assert/strict';
import test from 'node:test';
import { chip, renderDocument, section, table, troop } from '../../scripts/pdf/lib/layout.mjs';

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
  assert.match(troop('Cavalry'), /class="dot" style="background:#1f6ea8"><\/span>Cavalry$/);
  assert.equal(troop('<x>'), '&lt;x&gt;');
});

test('the masthead carries the crest, site fonts and no empty revision', () => {
  const html = renderDocument({ branding, eyebrow: 'Heroes', title: 'T', sections: [] });
  assert.match(html, /<header class="masthead">/);
  assert.match(html, /<img class="crest" src="data:image\/jpeg;base64,/);
  assert.match(html, /font-family: 'Sora'/);
  assert.doesNotMatch(html, /unversioned/);
  assert.match(html, /dataset\.<\/li>/);
  // Gradients become one shading object per use in Chromium's PDF output, so
  // only the masthead rule may use one.
  assert.equal((html.match(/linear-gradient\(/g) || []).length, 1);
});
