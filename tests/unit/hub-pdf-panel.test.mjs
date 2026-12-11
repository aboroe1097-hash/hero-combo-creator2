import assert from 'node:assert/strict';
import test from 'node:test';

import en from '../../js/i18n/hub-pdf/en.js';
import { PANEL_SETTINGS, renderPanelHtml, sheetFileName } from '../../js/hub-pdf/panel-view.js';
import { defaultHeroChoices, heroesPdf } from '../../js/hub-pdf/heroes.js';
import { researchPdf } from '../../js/hub-pdf/research.js';
import { classPdf } from '../../js/hub-pdf/class.js';
import { edenPdf } from '../../js/hub-pdf/eden.js';

const HUBS = [
  ['heroes', heroesPdf],
  ['research', researchPdf],
  ['class', classPdf],
  ['eden', edenPdf],
];

function stateFor(hub, def, choices = def.defaults()) {
  const ctx = { language: 'en' };
  return {
    hub,
    def,
    copy: en,
    choices,
    settings: { ...PANEL_SETTINGS },
    ctx,
    language: 'en',
    fields: def.form(en, choices, ctx),
  };
}

test('the panel is scope, detail, theme and exactly two downloads', () => {
  const html = renderPanelHtml(stateFor('heroes', heroesPdf));
  assert.match(html, /data-setting="detail"/);
  assert.match(html, /data-setting="theme"/);
  assert.equal((html.match(/data-download=/g) || []).length, 2, 'two download buttons');
  assert.match(html, /data-download="pdf"/);
  assert.match(html, /data-download="png"/);
  assert.equal((html.match(/<form/g) || []).length, 1, 'one screen, one form');
});

test('the print-era controls and the three designs are gone', () => {
  const html = renderPanelHtml(stateFor('heroes', heroesPdf));
  for (const gone of [
    'name="paper"',
    'name="orientation"',
    'name="sources"',
    'data-setting="paper"',
    'data-setting="orientation"',
    'data-setting="sources"',
    'data-setting="design"',
    'data-doc-print',
  ]) {
    assert.ok(!html.includes(gone), `${gone} is not part of the panel`);
  }
  for (const gone of [
    'designDashboard',
    'designMidnight',
    'designReference',
    'Midnight',
    'Compact',
  ]) {
    assert.ok(!html.includes(gone), `${gone} is not part of the panel`);
  }
});

test('the theme setting offers a dark and a light sheet only', () => {
  const html = renderPanelHtml(stateFor('heroes', heroesPdf));
  const theme = html.match(/<input type="radio" name="theme" value="[a-z]+"/g) || [];
  assert.deepEqual(
    theme.map((input) => /value="([a-z]+)"/.exec(input)[1]),
    ['dark', 'light'],
    'two themes, no more'
  );
  const detail = html.match(/<input type="radio" name="detail"/g) || [];
  assert.equal(detail.length, 2, 'summary or full, no more');
});

test('every hub keeps its own scope form beside the same settings', () => {
  for (const [hub, def] of HUBS) {
    const html = renderPanelHtml(stateFor(hub, def));
    assert.match(html, new RegExp(`data-hub="${hub}"`));
    assert.match(html, /class="hub-pdf-scope"/);
    assert.ok(html.includes('data-field='), `${hub} still offers its scope choices`);
    assert.match(html, /hub-pdf-actions/);
  }
});

test('filenames carry the hub, the scope and the theme', () => {
  const state = stateFor('heroes', heroesPdf);
  assert.equal(sheetFileName(state, 'pdf'), 'roc-heroes-all-seasons-all-troops-dark.pdf');
  assert.equal(sheetFileName(state, 'png'), 'roc-heroes-all-seasons-all-troops-dark.png');
  const light = { ...state, settings: { detail: 'full', theme: 'light' } };
  assert.equal(sheetFileName(light, 'pdf'), 'roc-heroes-all-seasons-all-troops-light.pdf');
  // One season and one troop narrow the name down.
  const narrow = stateFor('heroes', heroesPdf, {
    ...defaultHeroChoices(),
    seasons: ['S1'],
    troop: 'cavalry',
  });
  assert.equal(sheetFileName(narrow, 'pdf'), 'roc-heroes-s1-cavalry-dark.pdf');
});

test('the status line starts empty and names its states', () => {
  const html = renderPanelHtml(stateFor('heroes', heroesPdf));
  assert.match(html, /class="hub-pdf-status" role="status" aria-live="polite"><\/p>/);
  for (const key of ['preparing', 'downloaded', 'buildFailed', 'emptySelection']) {
    assert.ok(typeof en[key] === 'string' && en[key].length, `the copy has ${key}`);
  }
});

test('the panel markup escapes the copy it prints', () => {
  const state = stateFor('heroes', heroesPdf);
  const html = renderPanelHtml({
    ...state,
    copy: { ...en, panelTitle: '<img src=x onerror=alert(1)>' },
  });
  assert.ok(!html.includes('<img src=x'), 'a hostile title cannot become markup');
  assert.match(html, /&lt;img src=x/);
});

test('the Your PDF card summarises the current choices next to the download buttons', async () => {
  const { summaryItems, renderPanelHtml } = await import('../../js/hub-pdf/panel-view.js');
  const copy = {
    summaryNone: 'Nothing selected',
    summaryAll: 'All',
    summaryIncludes: 'Includes',
  };
  const fields = [
    {
      type: 'checks',
      name: 'seasons',
      label: 'Seasons',
      options: ['S0', 'S1', 'S2', 'S3', 'S4'].map((value) => ({ value, label: value })),
    },
    {
      type: 'select',
      name: 'troop',
      label: 'Troop',
      options: [
        { value: 'all', label: 'All troops' },
        { value: 'archer', label: 'Archers' },
      ],
    },
    { type: 'range', label: 'Levels', fromName: 'from', toName: 'to', min: 1, max: 20 },
    { type: 'toggle', name: 'skins', label: 'Skins' },
    { type: 'toggle', name: 'combos', label: 'Top combos' },
  ];
  const summarise = (choices) =>
    Object.fromEntries(summaryItems(fields, choices, copy).map((item) => [item.label, item.value]));
  assert.deepEqual(
    summarise({ seasons: ['S0', 'S1', 'S2', 'S3', 'S4'], troop: 'archer', skins: true }),
    { Seasons: 'All', Troop: 'Archers', Levels: '1–20', Includes: 'Skins' }
  );
  assert.equal(summarise({ seasons: ['S1', 'S3'] }).Seasons, 'S1, S3');
  assert.equal(summarise({ seasons: ['S0', 'S1', 'S2', 'S3'] }).Seasons, '4 / 5');
  assert.equal(summarise({ seasons: [] }).Seasons, 'Nothing selected');

  // The whole panel is one form wrapped in the two-column .hub-pdf grid.
  const html = renderPanelHtml({
    hub: 'heroes',
    copy: {
      ...copy,
      panelTitle: 'Build a PDF',
      summaryTitle: 'Your PDF',
      downloadPdf: 'Download PDF',
      downloadImage: 'Download image',
      detail: 'Detail',
      detailSummary: 'Summary',
      detailFull: 'Full',
      theme: 'Theme',
      themeDark: 'Dark',
      themeLight: 'Light',
      quickTitle: 'Quick downloads',
      quickAll: 'All downloads',
    },
    def: { form: () => fields, quick: [['roc-heroes-by-season.pdf', 'Heroes by season']] },
    choices: { seasons: ['S0'] },
    settings: { detail: 'summary', theme: 'dark' },
    fields,
  });
  assert.match(html, /^<form class="hub-pdf hub-pdf-form"/u);
  assert.match(html, /<aside class="hub-pdf-side">/u);
  assert.match(html, /href="downloads\.html#doc-heroes-by-season"/u);
});

test('short choices are one-tap segmented buttons; the scope form is one card of rows', () => {
  const html = renderPanelHtml(stateFor('heroes', heroesPdf));
  // Troop and Access are short lists: radio rows, not dropdowns.
  assert.match(html, /role="radiogroup"[^>]*data-field="troop"/);
  assert.match(html, /<input type="radio" name="access" value="free" data-field="access"/);
  assert.doesNotMatch(html, /<select[^>]*name="troop"/);
  // Exactly one option per radio group starts checked.
  for (const name of ['troop', 'access', 'detail', 'theme']) {
    const checked = html.match(
      new RegExp(`name="${name}" value="[^"]*" data-[a-z]+="${name}" checked`, 'g')
    );
    assert.equal(checked?.length, 1, `${name} has one checked option`);
  }
  assert.match(
    html,
    /<div class="hub-pdf-row" role="group" aria-labelledby="hubPdf-heroes-seasons-label" data-field="seasons">/
  );
});
