// Eden map structure export. Source: js/eden-datasets.payload.json, which is a
// gzip+base64 envelope around { catalog, sectors, overlays }. The payload is
// decoded here rather than fetched, so the export does not need a browser.

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import {
  callout,
  cards,
  escapeHtml,
  icon,
  section,
  shortNumber,
  table,
  token,
  TONES,
} from '../lib/layout.mjs';

const REPO_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

// Accepts either the gzip envelope or a plain JSON object, matching the loader's
// own tolerance (see tests/unit/eden-season-picker.test.mjs).
function decodePayload(file) {
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (raw && raw.encoding === 'gzip-base64' && typeof raw.payload === 'string') {
    const inflated = zlib.gunzipSync(Buffer.from(raw.payload, 'base64')).toString('utf8');
    return JSON.parse(inflated);
  }
  return raw;
}

/** 'season5' -> 'Season 5', 'wonders_x12' -> 'Wonders X12'. */
const mapName = (id) =>
  String(id)
    .replace(/_/g, ' ')
    .replace(/^season(\d)/, 'season $1')
    .replace(/(^|\s)([a-z])/g, (match, gap, letter) => gap + letter.toUpperCase());

export async function edenMapStructures() {
  const file = path.join(REPO_ROOT, 'js', 'eden-datasets.payload.json');
  if (!fs.existsSync(file)) throw new Error(`Missing Eden dataset payload at ${file}`);
  const store = decodePayload(file);
  const datasets = Object.keys(store.sectors || {});
  if (!datasets.length) throw new Error('Eden payload contains no datasets');

  let totalStructures = 0;
  const perDataset = datasets.map((datasetId) => {
    const sectors = store.sectors[datasetId] || {};
    const sectorEntries = Object.entries(sectors);
    const structures = sectorEntries.flatMap(([, sector]) => sector.structures || []);
    totalStructures += structures.length;

    const points = structures.reduce((sum, item) => sum + (Number(item.points) || 0), 0);
    const typeCounts = new Map();
    structures.forEach((item) => {
      const type = item.type || '—';
      typeCounts.set(type, (typeCounts.get(type) || 0) + 1);
    });

    const catalogEntry = (store.catalog || []).find((entry) => entry.id === datasetId) || {};
    return { datasetId, sectorEntries, structures, points, typeCounts, catalogEntry };
  });

  const catalogRows = (store.catalog || []).map((entry) => [
    mapName(entry.id),
    entry.wonderVersion || '—',
    entry.sectorMode || '—',
    entry.source || '—',
  ]);

  // Structure type -> the Eden map marker the site draws for it (js/eden-map-assets.js).
  const typeIcon = (type) => {
    const code = String(type).toUpperCase();
    if (/^CP/.test(code)) return 'eden-gate';
    if (/^(ST|LT)/.test(code)) return 'eden-town';
    if (/^(STRHD|CS)/.test(code)) return 'eden-stronghold';
    if (/^C\d/.test(code)) return 'eden-capital';
    return '';
  };

  const datasetSections = perDataset.map((dataset) =>
    section(
      `${mapName(dataset.datasetId)} · ${dataset.structures.length} structures · ${shortNumber(dataset.points)} pts`,
      cards(
        [...dataset.typeCounts.entries()]
          .sort((x, y) => y[1] - x[1])
          .map(
            ([type, count]) =>
              `<div class="card" style="display:flex;align-items:center;gap:1.4mm;padding:1.4mm 1.8mm">${
                icon(typeIcon(type), 'ic') || token(String(type).slice(0, 2), 'muted')
              }<div><div class="big" style="font-size:10pt">${count}</div><div class="lbl">${escapeHtml(type)}</div></div></div>`
          ),
        { cols: 6 }
      ) +
        cards(
          dataset.sectorEntries.map(([key, sector]) => {
            const items = sector.structures || [];
            const points = items.reduce((sum, item) => sum + (Number(item.points) || 0), 0);
            return `<div class="card cap" style="--tone:${TONES.violet};padding:1.6mm 1.8mm"><div class="big" style="font-size:11pt">${escapeHtml(
              key
            )}</div><div class="muted" style="font-size:5.8pt;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(
              sector.label || ''
            )}</div><div style="margin-top:.8mm;white-space:nowrap"><b style="color:#fff">${items.length}</b> <span class="muted">·</span> <b style="color:${TONES.gold}">${escapeHtml(
              shortNumber(points)
            )}</b> <span class="muted">pts</span></div></div>`;
          }),
          { cols: 7 }
        ),
      { keep: true }
    )
  );

  return {
    filename: 'roc-eden-map-structures.pdf',
    eyebrow: 'Eden',
    revision: store.builtAt ? `eden-payload-${String(store.builtAt).slice(0, 10)}` : undefined,
    title: 'Map structures by sector',
    subtitle: 'Structure types and points per sector, for each season map',
    meta: [{ label: 'Payload', value: String(store.builtAt || '—').slice(0, 10) }],
    stats: [
      { label: 'Maps', value: datasets.length },
      { label: 'Structures', value: totalStructures },
      {
        label: 'Points',
        value: perDataset.reduce((sum, dataset) => sum + dataset.points, 0),
        short: true,
        tone: 'gold',
      },
    ],
    sections: [
      callout({
        title: 'Coordinates',
        body: 'are plotted in the Eden map planner, not listed here.',
        tone: 'info',
      }),
      ...datasetSections,
      section(
        'Map sources',
        table({
          columns: [
            { label: 'Map', align: 'left' },
            { label: 'Wonder version', align: 'left' },
            { label: 'Sectors', align: 'left' },
            { label: 'Source', align: 'left' },
          ],
          rows: catalogRows,
        }),
        { keep: true }
      ),
    ],
  };
}
