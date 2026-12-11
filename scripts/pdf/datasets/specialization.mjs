// Unit Specialisation exports: the per-node medal evidence and the tower/research
// structure. Source: js/specialization-towers-v2-data.js.
//
// IMPORTANT: the medal ladder in this file is the community workbook transcription
// (SPECIALIZATION_TROOP_MEDAL_EVIDENCE). It is the authority for per-node costs.
// SPECIALIZATION_COLUMNS[].totalCost is the public planner's figure and was derived
// by scaling column I on earlier revisions, so it is labelled as a planner figure
// and never presented as workbook-verified.

import { loadSiteModule } from '../lib/env.mjs';
import {
  bars,
  callout,
  cards,
  chip,
  escapeHtml,
  icon,
  legend,
  section,
  shortNumber,
  token,
  TONES,
  troopColor,
} from '../lib/layout.mjs';

// Node kinds drawn with the game's node icons. The kind comes from the node's
// effect in SPECIALIZATION_RESEARCH (Might, Resistance, HP, Tactical); any other
// effect is a skill node. Rows without a research mapping fall back to the
// node name and stay neutral when it is not one of the three stat names.
const NAME_KIND = Object.freeze({ Courage: 'courage', Defense: 'defense', Revival: 'revival' });
const STAT_KINDS = new Set(['courage', 'defense', 'revival', 'tactical']);

function kindFromEffect(effect) {
  const text = String(effect || '');
  if (/^Tactical/i.test(text)) return 'tactical';
  if (/^Might/i.test(text)) return 'courage';
  if (/^Resistance/i.test(text)) return 'defense';
  if (/^HP/i.test(text)) return 'revival';
  return 'skill';
}
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const TROOP_ORDER = Object.freeze(['cavalry', 'footman', 'archer']);

function sectionIcon(title) {
  const base = String(title || '')
    .replace(/\s+[IVX]+$/, '')
    .toLowerCase()
    .replace(/[^a-z]+/g, '-')
    .replace(/^-|-$/g, '');
  return (
    icon(`spec-${base}`, 'ic') || token(String(title).match(/\b([IVX]+)\b/)?.[1] || '?', 'violet')
  );
}

const nodeCost = (row) =>
  (Array.isArray(row.costs) ? row.costs : []).reduce((sum, value) => sum + (Number(value) || 0), 0);

// One cell per node: its kind icon (when every troop agrees on it) over its cost.
// `kindOf(entry, row)` resolves a node's kind; `variants` are the troop entries.
function strip(variants, kindOf) {
  const first = variants[0].rows;
  return `<div class="strip">${first
    .map((row, index) => {
      const kinds = new Set(variants.map((entry) => kindOf(entry, entry.rows[index])));
      const kind = kinds.size === 1 ? [...kinds][0] : kinds.has('skill') ? 'skill' : 'plain';
      const picture = STAT_KINDS.has(kind) ? icon(`node-${kind}`, 'ic sm') : '';
      const levels = Array.isArray(row.costs) ? row.costs.length : 0;
      return `<div class="cell ${kind}">${picture}<b>${escapeHtml(shortNumber(nodeCost(row)))}</b>${
        levels > 1 ? `<small>×${levels}</small>` : ''
      }</div>`;
    })
    .join('')}</div>`;
}

const MEDAL_STYLE = `<style>
.tower { background: #121b2d; border: .5pt solid #24314b; border-radius: 2.4mm; padding: 1.8mm 2mm 1.4mm; margin: 0 0 2mm; break-inside: avoid; }
.tower-head { display: flex; align-items: center; gap: 2mm; margin: 0 0 1.4mm; }
.tower-head .num { font-family: 'Sora', 'Inter', sans-serif; font-size: 12pt; font-weight: 700; color: #fff; }
.tower-head .grow { flex: 1 1 auto; }
.tower-head .total { font-family: 'Sora', 'Inter', sans-serif; font-size: 10pt; font-weight: 700; color: #7dd3fc; }
.sec { display: flex; align-items: flex-start; gap: 1.6mm; padding: 1mm 0; border-top: .4pt solid #24314b; }
.sec-meta { width: 24mm; flex: none; display: flex; align-items: center; gap: 1.2mm; }
.sec-meta span { font-size: 6.2pt; line-height: 1.2; color: #eaf0fb; }
.sec-meta small { display: block; color: #8fa0bd; font-size: 5.8pt; }
.sec-body { flex: 1 1 auto; min-width: 0; }
.variant { display: flex; align-items: center; gap: 1mm; }
.variant + .variant { margin-top: .6mm; }
.strip { display: flex; flex-wrap: wrap; gap: .6mm; }
.cell { width: 7.4mm; background: #172238; text-align: center; padding: .3mm 0 .4mm; border-bottom: .5mm solid #24314b; }
.cell .ic.sm { width: 3.4mm; height: 3.4mm; display: block; margin: 0 auto .2mm; }
.cell b { display: block; font-size: 5.6pt; line-height: 1.15; color: #fff; font-variant-numeric: tabular-nums; }
.cell small { display: block; font-size: 4.6pt; color: #8fa0bd; line-height: 1; }
.cell.skill { border-bottom-color: #f5c451; }
.cell.skill b { color: #f5c451; padding-top: 1.2mm; }
.cell.plain b, .cell.neutral b { padding-top: 1.2mm; }
.sec-total { width: 13mm; flex: none; text-align: right; font-family: 'Sora', 'Inter', sans-serif; font-size: 8pt; font-weight: 700; color: #fff; }
</style>`;

export async function specializationMedals() {
  const spec = await loadSiteModule('js/specialization-towers-v2-data.js');
  const sections = spec.SPECIALIZATION_TROOP_MEDAL_EVIDENCE || [];
  if (!sections.length) {
    throw new Error('No medal evidence sections found; refusing to render an empty medals table');
  }
  const source = spec.SPECIALIZATION_MEDAL_EVIDENCE_SOURCE || {};
  const research = spec.SPECIALIZATION_RESEARCH || {};
  const kindOf = (entry, row) => {
    const node = research[entry.researchId]?.nodes?.find((item) => item.id === row?.nodeId);
    if (node) return kindFromEffect(node.effect);
    return NAME_KIND[row?.name] || 'plain';
  };

  const incomplete = sections.filter((entry) => entry.complete !== true);
  const towers = [...new Set(sections.map((entry) => entry.tower))].sort((a, b) => a - b);
  const totalRows = sections.reduce((sum, entry) => sum + entry.rows.length, 0);
  const missingTowers = Array.from({ length: 10 }, (_, index) => index + 1).filter(
    (tower) => !towers.includes(tower)
  );

  // Per troop totals are identical in every tower the workbook records, but they
  // are summed per troop all the same so a future difference shows up.
  const troopTotal = (troop) =>
    sections
      .filter((entry) => entry.troop === troop)
      .reduce((sum, entry) => sum + (entry.knownCostTotal || 0), 0);

  const towerCards = towers.map((tower) => {
    const inTower = sections.filter((entry) => entry.tower === tower);
    const sectionIds = [...new Set(inTower.map((entry) => entry.sourceSection))].sort(
      (a, b) => a - b
    );
    const towerTotal = Math.max(
      ...TROOP_ORDER.map((troop) =>
        inTower
          .filter((entry) => entry.troop === troop)
          .reduce((sum, entry) => sum + (entry.knownCostTotal || 0), 0)
      )
    );
    const rows = sectionIds
      .map((sectionId) => {
        const variants = TROOP_ORDER.map((troop) =>
          inTower.find((entry) => entry.sourceSection === sectionId && entry.troop === troop)
        ).filter(Boolean);
        const lead = variants[0];
        const costKey = (entry) => JSON.stringify(entry.rows.map((row) => row.costs));
        const sameCosts = new Set(variants.map(costKey)).size === 1;
        const body = sameCosts
          ? strip(variants, kindOf)
          : variants
              .map(
                (entry) =>
                  `<div class="variant"><span class="dot" style="background:${troopColor(
                    entry.troop
                  )}"></span>${strip([entry], kindOf)}</div>`
              )
              .join('');
        const partial = variants.some((entry) => entry.complete !== true);
        return `<div class="sec"><div class="sec-meta">${sectionIcon(lead.title)}<span>${escapeHtml(
          lead.title
        )}<small>${lead.rows.length} nodes${partial ? ' · partial' : ''}</small></span></div><div class="sec-body">${body}</div><div class="sec-total">${escapeHtml(
          shortNumber(lead.knownCostTotal)
        )}</div></div>`;
      })
      .join('');
    return `<div class="tower"><div class="tower-head"><span class="chip violet">Tower</span><span class="num">${
      ROMAN[tower] || tower
    }</span><span class="grow"></span>${token('VB', 'violet')}<span class="total">${escapeHtml(
      shortNumber(towerTotal)
    )}</span></div>${rows}</div>`;
  });

  return {
    filename: 'roc-unit-specialisation-medals.pdf',
    eyebrow: 'Unit Specialisation',
    revision: spec.SPECIALIZATION_DATA_REVISION,
    title: 'Virtue Badges per node',
    subtitle: 'Every tower, section and node, per troop',
    meta: [
      { label: 'Towers', value: `${towers.length} of 10` },
      { label: 'Workbook', value: source.observedAt || '—' },
    ],
    stats: [
      { label: 'Nodes', value: totalRows / TROOP_ORDER.length },
      { label: 'Per troop', value: troopTotal('archer'), short: true, tone: 'violet' },
      {
        label: 'All troops',
        value: TROOP_ORDER.reduce((sum, troop) => sum + troopTotal(troop), 0),
        short: true,
        tone: 'cyan',
      },
    ],
    sections: [
      MEDAL_STYLE,
      incomplete.length || missingTowers.length
        ? callout({
            title: 'Partial',
            body: `${incomplete.length} sections still being transcribed${
              missingTowers.length ? `; towers ${missingTowers.join(', ')} not yet recorded` : ''
            }.`,
          })
        : '',
      legend([
        { label: 'Courage', kind: 'icon', html: icon('node-courage', 'ic sm') },
        { label: 'Defense', kind: 'icon', html: icon('node-defense', 'ic sm') },
        { label: 'Revival', kind: 'icon', html: icon('node-revival', 'ic sm') },
        { label: 'Tactical', kind: 'icon', html: icon('node-tactical', 'ic sm') },
        { label: 'Skill node', color: TONES.gold, kind: 'fill' },
        { label: '×2 = levels (cost is the sum)', kind: 'icon', html: '' },
        { label: 'Cavalry', color: troopColor('cavalry'), kind: 'fill' },
        { label: 'Footman', color: troopColor('footman'), kind: 'fill' },
        { label: 'Archer', color: troopColor('archer'), kind: 'fill' },
      ]),
      section(
        'Virtue Badges per tower (one troop)',
        bars({
          items: towers.map((tower) => ({
            label: `Tower ${ROMAN[tower] || tower}`,
            value: sections
              .filter((entry) => entry.tower === tower && entry.troop === 'archer')
              .reduce((sum, entry) => sum + (entry.knownCostTotal || 0), 0),
            color: 'violet',
          })),
        }),
        { keep: true }
      ),
      towerCards.join(''),
    ],
  };
}

export async function specializationTowers() {
  const spec = await loadSiteModule('js/specialization-towers-v2-data.js');
  const research = spec.SPECIALIZATION_RESEARCH;
  const columns = spec.SPECIALIZATION_COLUMNS;
  const legionSkills = spec.SPECIALIZATION_LEGION_SKILLS || {};

  const columnIds = Object.keys(columns).sort((a, b) => Number(a) - Number(b));
  const researchIds = Object.keys(research);
  const totalNodes = researchIds.reduce((sum, id) => sum + (research[id].nodes?.length || 0), 0);
  const plannerTotal = columnIds.reduce((sum, id) => sum + (columns[id].totalCost || 0), 0);
  const brief = (text, limit = 96) => {
    const value = String(text || '').trim();
    return value.length > limit ? `${value.slice(0, limit - 1)}…` : value;
  };

  const columnCards = columnIds.map((columnId) => {
    const column = columns[columnId];
    const nodes = column.researches.reduce(
      (sum, researchId) => sum + (research[researchId]?.nodes?.length || 0),
      0
    );
    const researchRows = column.researches
      .map((researchId) => {
        const entry = research[researchId] || {};
        return `<div style="display:flex;align-items:center;gap:1.2mm;margin-bottom:.6mm">${sectionIcon(
          entry.name || researchId
        )}<span style="font-size:6.6pt;color:#fff">${escapeHtml(entry.name || researchId)}</span><span class="muted" style="margin-left:auto;font-size:6pt">${
          entry.nodes?.length || 0
        }</span></div>`;
      })
      .join('');
    const skills = TROOP_ORDER.map((troop) => {
      const skill = legionSkills[columnId]?.[troop];
      if (!skill) return '';
      return `<div style="margin-top:.8mm;font-size:6pt;line-height:1.3"><span class="dot" style="background:${troopColor(
        troop
      )}"></span><b style="color:#fff">${escapeHtml(skill.name)}</b> <span class="muted">${escapeHtml(
        brief(skill.desc)
      )}</span></div>`;
    }).join('');
    return `<div class="card cap" style="--tone:${TONES.violet}">
      <div style="display:flex;align-items:baseline;gap:1.6mm;margin-bottom:1.2mm"><span class="big">${escapeHtml(
        String(column.name).replace(/^Column\s+/, '')
      )}</span>${chip(column.unlockSeason || '—', 'cyan')}<span class="muted" style="margin-left:auto">${nodes} nodes · ${token(
        'VB',
        'violet'
      )} <b style="color:#fff">${escapeHtml(shortNumber(column.totalCost))}</b></span></div>
      ${researchRows}
      ${skills ? `<div style="border-top:.4pt solid #24314b;margin-top:1mm;padding-top:.6mm"><div class="lbl">Legion skill</div>${skills}</div>` : ''}
    </div>`;
  });

  return {
    filename: 'roc-specialisation-towers.pdf',
    eyebrow: 'Unit Specialisation',
    revision: spec.SPECIALIZATION_DATA_REVISION,
    title: 'Towers, researches and legion skills',
    subtitle: 'Each column: unlock season, its four researches and the free legion skill per troop',
    meta: [{ label: 'Medal totals', value: 'public planner' }],
    stats: [
      { label: 'Columns', value: columnIds.length },
      { label: 'Nodes', value: totalNodes },
      { label: 'Planner VB', value: plannerTotal, short: true, tone: 'violet' },
    ],
    sections: [
      legend([
        { label: 'Cavalry', color: troopColor('cavalry'), kind: 'fill' },
        { label: 'Footman', color: troopColor('footman'), kind: 'fill' },
        { label: 'Archer', color: troopColor('archer'), kind: 'fill' },
        { label: 'Virtue Badges (planner figure)', kind: 'icon', html: token('VB', 'violet') },
      ]),
      cards(columnCards, { cols: 2 }),
    ],
  };
}
