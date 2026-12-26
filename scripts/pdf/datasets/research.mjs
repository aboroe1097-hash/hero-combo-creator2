// Research cost export as tree cards. Source: database/codex/research-costs.txt,
// the richest research table in the repo (1,036 rows across 36 trees) and the
// only one that carries gem and time data alongside the medal ladders.
//
// Each tree is one card: its season, medal icon and total, then one small tile
// per node (troop stripe, name, max level, total cost and a bar for its share of
// the tree's dearest node). Per-level ladders live in the site's research planner.

import { parseLevelValues, readCodexDataset } from '../lib/codex.mjs';
import {
  bars,
  escapeHtml,
  formatDuration,
  icon,
  legend,
  medalIcon,
  section,
  shortNumber,
  token,
  TONES,
  troopColor,
} from '../lib/layout.mjs';

const MEDAL_TONE = Object.freeze({ CM: 'cyan', WB: 'fire', FM: 'violet' });

function groupByTree(rows) {
  const trees = new Map();
  rows.forEach((row) => {
    const name = row.treeName || 'Unnamed tree';
    if (!trees.has(name)) {
      trees.set(name, { name, season: row.season || '—', nodes: [] });
    }
    trees.get(name).nodes.push(row);
  });
  return [...trees.values()];
}

// 'CM', 'WB', 'CM_WB', 'WB_CM', 'FM' or '' -> ordered medal codes.
function medalCodes(nodes) {
  const codes = new Set();
  nodes.forEach((node) =>
    String(node.medalType || '')
      .split('_')
      .filter(Boolean)
      .forEach((code) => codes.add(code))
  );
  return [...codes];
}

function medalMarks(codes) {
  return codes
    .map((code) => medalIcon(code, 'ic sm') || token(code, MEDAL_TONE[code] || 'muted', 'tk'))
    .join('');
}

const STYLE = `<style>
.tree { background: ${'#121b2d'}; border: .5pt solid #24314b; border-radius: 2.4mm; padding: 1.8mm 2mm 2mm; margin: 0 0 2mm; break-inside: avoid; }
.tree.long { break-inside: avoid; }
.tree-head { display: flex; align-items: center; gap: 1.6mm; margin: 0 0 1.6mm; }
.tree-head .name { font-family: 'Sora', 'Inter', sans-serif; font-size: 8.6pt; font-weight: 700; color: #fff; }
.tree-head .grow { flex: 1 1 auto; }
.tree-head .total { font-family: 'Sora', 'Inter', sans-serif; font-size: 10pt; font-weight: 700; color: #fff; }
.tree-head small { font-size: 6pt; color: #8fa0bd; }
.nodes { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 1mm; }
.nd { position: relative; background: #172238; border-left: .8mm solid var(--troop); padding: .8mm 1.4mm 1.4mm 1.4mm; break-inside: avoid; }
.nn { display: block; font-size: 6.1pt; line-height: 1.25; color: #eaf0fb; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nv { display: flex; justify-content: space-between; align-items: baseline; font-size: 6pt; color: #8fa0bd; }
.nv b { font-family: 'Sora', 'Inter', sans-serif; font-size: 7.2pt; color: #fff; font-variant-numeric: tabular-nums; }
.nb { position: absolute; left: 1.4mm; bottom: .5mm; height: .5mm; background: var(--tone); }
</style>`;

export async function researchCosts() {
  const dataset = readCodexDataset('research-costs');
  if (!dataset.rows.length) {
    throw new Error('research-costs.txt has no data rows; refusing to render an empty table');
  }
  const trees = groupByTree(dataset.rows);

  // The codex file declares its own provenance in the leading `#` comment, e.g.
  // "captureDate: 2026-09-02 ... verificationStatus: current".
  const provenance = Object.fromEntries(
    (dataset.comments || [])
      .join(' | ')
      .split('|')
      .map((part) => part.split(':'))
      .filter((pair) => pair.length === 2)
      .map(([key, value]) => [key.trim(), value.trim()])
  );

  const treeStats = trees.map((tree) => {
    const medals = tree.nodes.reduce((sum, node) => sum + (Number(node.totalMedals) || 0), 0);
    const gemsOf = (node) =>
      parseLevelValues(node.gems).reduce((sum, value) => sum + (value || 0), 0);
    const gems = tree.nodes.reduce((sum, node) => sum + gemsOf(node), 0);
    const seconds = tree.nodes.reduce(
      (sum, node) => sum + parseLevelValues(node.timeSec).reduce((acc, v) => acc + (v || 0), 0),
      0
    );
    return { ...tree, medals, gems, gemsOf, seconds, codes: medalCodes(tree.nodes) };
  });

  const totals = treeStats.reduce(
    (acc, tree) => ({
      nodes: acc.nodes + tree.nodes.length,
      medals: acc.medals + tree.medals,
    }),
    { nodes: 0, medals: 0 }
  );

  const treeCard = (tree) => {
    const tone = TONES[MEDAL_TONE[tree.codes[0]] || 'cyan'];
    const nodeValue = (node) => Number(node.totalMedals) || 0;
    const usesMedals = tree.medals > 0;
    const max = Math.max(
      ...tree.nodes.map((node) => (usesMedals ? nodeValue(node) : tree.gemsOf(node))),
      1
    );
    const tiles = tree.nodes
      .map((node) => {
        const value = usesMedals ? nodeValue(node) : tree.gemsOf(node);
        const width = Math.max((value / max) * 100, value > 0 ? 3 : 0).toFixed(1);
        return `<div class="nd" style="--troop:${troopColor(node.troop)};--tone:${tone}"><span class="nn">${escapeHtml(
          node.nodeName
        )}</span><span class="nv"><span>Lv ${escapeHtml(node.maxLevel || '—')}</span><b>${
          value > 0 ? shortNumber(value) : '—'
        }</b></span><i class="nb" style="width:calc((100% - 2.8mm) * ${width} / 100)"></i></div>`;
      })
      .join('');
    const total = usesMedals
      ? `${medalMarks(tree.codes)}<span class="total">${shortNumber(tree.medals)}</span>`
      : tree.gems > 0
        ? `${icon('gems', 'ic sm')}<span class="total">${shortNumber(tree.gems)}</span>${
            tree.seconds > 0 ? `<small>${formatDuration(tree.seconds)}</small>` : ''
          }`
        : `${medalMarks(tree.codes)}<small>costs not supplied</small>`;
    return `<div class="tree${tree.nodes.length > 40 ? ' long' : ''}"><div class="tree-head"><span class="chip cyan">${escapeHtml(
      tree.season
    )}</span><span class="name">${escapeHtml(tree.name)}</span><small>${
      tree.nodes.length
    } nodes</small><span class="grow"></span>${total}</div><div class="nodes">${tiles}</div></div>`;
  };

  const seasons = [...new Set(treeStats.map((tree) => tree.season))];
  const seasonSections = seasons.map((season) =>
    section(
      season,
      treeStats
        .filter((tree) => tree.season === season)
        .map(treeCard)
        .join('')
    )
  );

  return {
    filename: 'roc-research-costs.pdf',
    eyebrow: 'Research',
    revision: provenance.captureDate ? `codex-${provenance.captureDate}` : undefined,
    verificationStatus: provenance.verificationStatus,
    title: 'Research costs by tree',
    subtitle: 'Every node: troop, max level and total medals',
    meta: [{ label: 'Seasons', value: `${seasons[0]}–${seasons[seasons.length - 1]}` }],
    stats: [
      { label: 'Trees', value: trees.length },
      { label: 'Nodes', value: totals.nodes },
      { label: 'Medals', value: totals.medals, short: true, tone: 'cyan' },
    ],
    sections: [
      STYLE,
      legend([
        { label: 'Courage Medals', kind: 'icon', html: medalIcon('CM', 'ic sm') },
        { label: 'War Badges', kind: 'icon', html: medalIcon('WB', 'ic sm') },
        { label: 'Gems', kind: 'icon', html: icon('gems', 'ic sm') },
        { label: 'Cavalry', color: troopColor('cavalry'), kind: 'fill' },
        { label: 'Footmen', color: troopColor('footmen'), kind: 'fill' },
        { label: 'Archers', color: troopColor('archer'), kind: 'fill' },
        { label: 'All troops', color: troopColor('all'), kind: 'fill' },
      ]),
      section(
        'Dearest trees',
        bars({
          items: treeStats
            .filter((tree) => tree.medals > 0)
            .sort((a, b) => b.medals - a.medals)
            .slice(0, 12)
            .map((tree) => ({
              label: `${tree.season} · ${tree.name}`,
              value: tree.medals,
              color: MEDAL_TONE[tree.codes[0]] || 'cyan',
            })),
        }),
        { keep: true }
      ),
      ...seasonSections,
    ],
  };
}
