// Artifact and combo/counter exports.
// Sources: js/artifact-db.js, js/artifact-sword-data.js, js/combos-db.js,
// js/counter-db.js.

import { loadSiteModule } from '../lib/env.mjs';
import {
  callout,
  cards,
  escapeHtml,
  heroGrid,
  icon,
  legend,
  qty,
  section,
  TONES,
  troopColor,
} from '../lib/layout.mjs';

// Node prefix -> artifact id. Only the Sword of Judgment tree is recorded so far;
// an artifact without nodes is shown as such instead of borrowing another's.
const ARTIFACT_NODE_PREFIX = Object.freeze({ sj: 'sword-of-judgment' });
const RESOURCE_ICON = Object.freeze({ AS: 'soulstone', RGE: 'emblem' });
const BRANCH_LABEL = Object.freeze({ root: 'Core', a: 'Might', b: 'Guard' });

const ARTIFACT_STYLE = `<style>
.tier { display: flex; gap: 1.6mm; align-items: stretch; margin: 0 0 1.4mm; break-inside: avoid; }
.tier-num { width: 9mm; flex: none; display: flex; align-items: center; justify-content: center; background: #172238; border-top: .8mm solid #a78bfa; font-family: 'Sora', 'Inter', sans-serif; font-size: 11pt; font-weight: 700; color: #fff; }
.tier-cols { flex: 1 1 auto; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.4mm; }
.tier-col { display: flex; flex-direction: column; gap: 1mm; }
.an { background: #121b2d; border: .5pt solid #24314b; border-left: .8mm solid var(--tone); padding: 1.1mm 1.6mm; }
.an .nm { font-size: 6.6pt; font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.an .row { display: flex; justify-content: space-between; align-items: center; margin-top: .4mm; }
.an .buff { font-size: 6pt; color: #7dd3fc; }
.an .qty { margin: 0; }
.an .qty b { font-size: 7.4pt; }
.an .qty .ic { width: 4mm; height: 4mm; }
</style>`;

export async function artifacts() {
  const db = await loadSiteModule('js/artifact-db.js');
  const nodes = db.getAllArtifactNodes ? db.getAllArtifactNodes() : [];
  const artifactList = Object.values(db.ARTIFACT_DATABASE || {});
  const resources = db.ARTIFACT_RESOURCES || {};
  if (!nodes.length) throw new Error('No artifact nodes found');

  const artifactOf = (node) => ARTIFACT_NODE_PREFIX[String(node.id).split('_')[0]];
  const totalCost = (node) =>
    (node.costs || []).reduce((sum, value) => sum + (Number(value) || 0), 0);
  const resourceTotals = Object.keys(resources).map((code) => ({
    code,
    value: nodes
      .filter((node) => node.resource === code)
      .reduce((sum, node) => sum + totalCost(node), 0),
  }));

  const nodeCard = (node) => {
    const tone = node.resource === 'RGE' ? TONES.gold : TONES.cyan;
    return `<div class="an" style="--tone:${tone}"><div class="nm">${escapeHtml(
      String(node.name).replace(/^Judgment - /, '')
    )}</div><div class="row"><span class="buff">${escapeHtml(node.buff || node.statType || '')}</span>${qty(
      {
        iconId: RESOURCE_ICON[node.resource],
        mark: node.resource,
        color: 'gold',
        value: totalCost(node),
        title: resources[node.resource]?.name,
      }
    )}</div></div>`;
  };

  const artifactSections = artifactList.map((artifact) => {
    const own = nodes.filter((node) => artifactOf(node) === artifact.id);
    if (!own.length) {
      return section(
        artifact.name,
        callout({
          title: 'Not recorded yet',
          body: 'Its node tree has not been transcribed.',
          tone: 'info',
        })
      );
    }
    const tiers = [...new Set(own.map((node) => node.tier))].sort((x, y) => x - y);
    const rows = tiers
      .map((tier) => {
        const cols = ['root', 'a', 'b']
          .map(
            (branch) =>
              `<div class="tier-col">${own
                .filter((node) => node.tier === tier && node.branch === branch)
                .map(nodeCard)
                .join('')}</div>`
          )
          .join('');
        return `<div class="tier"><div class="tier-num">${tier}</div><div class="tier-cols">${cols}</div></div>`;
      })
      .join('');
    const head = `<div class="tier" style="margin-bottom:.8mm"><div style="width:9mm"></div><div class="tier-cols">${[
      'root',
      'a',
      'b',
    ]
      .map((branch) => `<div class="lbl">${BRANCH_LABEL[branch]}</div>`)
      .join('')}</div></div>`;
    return section(`${artifact.name} · ${artifact.subtitle || ''}`, head + rows);
  });

  return {
    filename: 'roc-artifacts.pdf',
    eyebrow: 'Artifacts',
    title: 'Artifact trees and upgrade costs',
    subtitle: 'Every node with its bonus and the total to max it',
    meta: [{ label: 'Artifacts', value: String(artifactList.length) }],
    stats: [
      { label: 'Nodes', value: nodes.length },
      ...resourceTotals.map((entry) => ({
        label: `${entry.code} to max`,
        value: entry.value,
        short: true,
        tone: entry.code === 'RGE' ? 'gold' : 'cyan',
      })),
    ],
    sections: [
      ARTIFACT_STYLE,
      cards(
        Object.values(resources).map(
          (resource) =>
            `<div class="card" style="display:flex;align-items:center;gap:2mm">${icon(
              RESOURCE_ICON[resource.id],
              'ic lg'
            )}<div><div style="font-weight:600;color:#fff">${escapeHtml(resource.name)}</div><div class="muted">${escapeHtml(
              resource.source || ''
            )}</div></div><div style="margin-left:auto;text-align:right"><div class="big">${escapeHtml(
              String(resource.dailyReward ?? '—')
            )}</div><div class="lbl">per day</div></div></div>`
        ),
        { cols: 2 }
      ),
      ...artifactSections,
    ],
  };
}

// Counter entries appear in two shapes: [h1, h2, h3] tuples, or objects with
// { heroes, reason, confidence }.
function counterHeroes(entry) {
  if (Array.isArray(entry)) return entry;
  if (entry && Array.isArray(entry.heroes)) return entry.heroes;
  return [];
}

const COMBO_STYLE = `<style>
.combos { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.4mm; }
.combo { display: flex; align-items: center; gap: 1.2mm; background: #121b2d; border: .5pt solid #24314b; padding: 1.1mm 1.4mm; break-inside: avoid; }
.combo .rank { width: 6.4mm; flex: none; text-align: center; font-family: 'Sora', 'Inter', sans-serif; font-weight: 700; font-size: 8pt; color: #8fa0bd; }
.combo.top .rank { color: #f5c451; }
.combo .heroes { flex-wrap: nowrap; gap: .8mm; }
.vs { display: flex; align-items: center; gap: 2mm; background: #121b2d; border: .5pt solid #24314b; border-radius: 2.4mm; padding: 1.6mm 2mm; margin: 0 0 1.6mm; break-inside: avoid; }
.vs .target { flex: none; padding-right: 2mm; border-right: .5pt solid #24314b; }
.vs .arrow { flex: none; font-family: 'Sora', 'Inter', sans-serif; font-size: 6pt; font-weight: 700; color: #f87171; text-transform: uppercase; letter-spacing: .08em; text-align: center; }
.vs .arrow b { display: block; font-size: 12pt; line-height: 1; }
.vs .answers { display: flex; flex-wrap: wrap; gap: 1.4mm 2.4mm; }
.vs .answers .heroes { flex-wrap: nowrap; gap: .6mm; padding: .6mm; border: .4pt solid #24314b; border-radius: 1.6mm; }
.slots { display: flex; gap: .8mm; font-size: 5.6pt; color: #8fa0bd; }
</style>`;

export async function combosAndCounters() {
  const combos = await loadSiteModule('js/combos-db.js');
  const counters = await loadSiteModule('js/counter-db.js');
  const { allHeroesData } = await loadSiteModule('js/heroes-data.js');
  const ranked = combos.rankedCombos || [];
  const counterRows = counters.COMBO_COUNTERS || [];
  if (!ranked.length) throw new Error('No ranked combos found');
  const troopOf = new Map(allHeroesData.map((hero) => [hero.name, hero.Type]));

  // Skin codes are per slot: 3 = skin required, 2 = recommended, 1 = optional.
  const trio = (heroes, skin = '', size = '10mm') =>
    heroGrid(
      heroes.map((name, slot) => ({
        name,
        troop: troopOf.get(name),
        skin: skin[slot] === '3',
        skinSoft: skin[slot] === '2',
      })),
      { size }
    );

  const comboCards = ranked
    .map(
      (combo, index) =>
        `<div class="combo${index < 10 ? ' top' : ''}"><span class="rank">${index + 1}</span>${trio(
          combo.heroes || [],
          combo.skin || ''
        )}</div>`
    )
    .join('');

  const counterCards = counterRows
    .map((target) => {
      const targetHeroes = target.targetHeroes || target.target || [];
      const list = target.counters || target.entries || target.list || [];
      return `<div class="vs"><div class="target">${trio(
        Array.isArray(targetHeroes) ? targetHeroes : [],
        '',
        '11mm'
      )}</div><div class="arrow"><b>×</b>beaten by</div><div class="answers">${(Array.isArray(list)
        ? list
        : [list]
      )
        .map((entry) => trio(counterHeroes(entry), '', '8.6mm'))
        .join('')}</div></div>`;
    })
    .join('');

  const skinMode = ranked.filter((combo) => combo.skin).length;

  return {
    filename: 'roc-combos-and-counters.pdf',
    eyebrow: 'Heroes',
    title: 'Ranked combos and counters',
    subtitle: 'Front · middle · back, best first',
    meta: [{ label: 'Skin-mode lanes', value: String(skinMode) }],
    stats: [
      { label: 'Combos', value: ranked.length },
      { label: 'Counters', value: counterRows.length, tone: 'red' },
    ],
    sections: [
      COMBO_STYLE,
      legend([
        { label: 'Cavalry', color: troopColor('cavalry'), kind: 'ring' },
        { label: 'Footmen', color: troopColor('footmen'), kind: 'ring' },
        { label: 'Archers', color: troopColor('archers'), kind: 'ring' },
        { label: 'All', color: troopColor('all'), kind: 'ring' },
        { label: 'Skin required', kind: 'gem' },
        { label: 'Skin recommended', kind: 'gem-soft' },
      ]),
      section('Counters', counterCards),
      section('Combo ranking', `<div class="combos">${comboCards}</div>`),
    ],
  };
}
