// Eden exports: honor building costs, specialty Honor levels, siege structures,
// tile levels. Source: js/eden-operations-data.js (community sheets, l96.app).

import { loadSiteModule } from '../lib/env.mjs';
import {
  bars,
  callout,
  cards,
  columns,
  escapeHtml,
  formatNumber,
  icon,
  legend,
  section,
  shortNumber,
  table,
  TONES,
} from '../lib/layout.mjs';

// Map markers from the site's Eden map (js/eden-map-assets.js).
const STRUCTURE_ICON = Object.freeze({
  Gate: 'eden-gate',
  City: 'eden-town',
  Capital: 'eden-capital',
  Temple: 'eden-capital',
  Stronghold: 'eden-stronghold',
});

const BUILDING_LABELS = Object.freeze({
  workshop: 'Workshop',
  fortress: 'Fortress',
  ac1: 'Assault Camp I',
  ac2: 'Assault Camp II',
  ac3: 'Assault Camp III',
  ac4: 'Assault Camp IV',
});

/** 'gate-1' -> 'Gate 1': the data's ids are not names a player reads. */
const structureName = (id) =>
  String(id)
    .replace(/-/g, ' ')
    .replace(/^./, (letter) => letter.toUpperCase());

function buildingColumns(keys) {
  return [
    { label: 'Level', align: 'left' },
    ...keys.map((key) => ({ label: BUILDING_LABELS[key] || key })),
  ];
}

export async function edenHonorBuildings() {
  const ops = await loadSiteModule('js/eden-operations-data.js');
  const costs = ops.BUILDING_UPGRADE_COSTS;
  const discounts = ops.BUILDING_DISCOUNTS;
  const keys = Object.keys(BUILDING_LABELS).filter((key) => Array.isArray(costs[key]));
  const levelCount = Math.max(...keys.map((key) => costs[key].length));

  const levelRows = [];
  for (let level = 1; level <= levelCount; level += 1) {
    levelRows.push([`Level ${level}`, ...keys.map((key) => costs[key][level - 1] ?? null)]);
  }
  const totals = keys.map((key) => costs[key].reduce((sum, value) => sum + (value || 0), 0));

  const discountRows = keys.map((key, index) => [
    BUILDING_LABELS[key],
    totals[index],
    // The first tier is "no discount", the total already in the second column.
    ...discounts.slice(1).map((discount) => Math.ceil(totals[index] * (1 - discount.rate))),
  ]);

  const missingYields = Object.values(ops.BUILDING_HONOR_YIELDS || {}).every(
    (value) => value === null || value === undefined
  );

  return {
    filename: 'roc-eden-honor-building-costs.pdf',
    eyebrow: 'Eden',
    revision: ops.EDEN_OPERATIONS_DATA_VERSION,
    title: 'Honor building upgrade costs',
    subtitle: `Material cost per level, 1 to ${levelCount}, and what each discount saves`,
    meta: [{ label: 'Buildings', value: String(keys.length) }],
    stats: [
      { label: 'All six', value: totals.reduce((sum, value) => sum + value, 0), short: true },
      {
        label: '56% off',
        value: Math.ceil(totals.reduce((sum, value) => sum + value, 0) * (1 - 0.56)),
        short: true,
        tone: 'green',
      },
    ],
    sections: [
      columns([
        section(
          'Total cost per building',
          bars({
            items: keys.map((key, index) => ({
              label: BUILDING_LABELS[key],
              value: totals[index],
              color: key === 'fortress' ? 'fire' : key === 'workshop' ? 'gold' : 'cyan',
            })),
          }),
          { keep: true }
        ),
        section(
          'Discount tiers',
          cards(
            discounts.map(
              (
                discount
              ) => `<div class="card cap" style="--tone:${TONES[discount.rate ? 'green' : 'muted']}">
              <div class="big">${Math.round(discount.rate * 100)}%</div>
              <div class="lbl">${escapeHtml(discount.label.replace(/ · \d+%$/, ''))}</div>
              <div style="margin-top:1mm"><b style="color:#fff">${escapeHtml(
                shortNumber(
                  Math.ceil(totals.reduce((sum, value) => sum + value, 0) * (1 - discount.rate))
                )
              )}</b> <span class="muted">all six</span></div>
            </div>`
            ),
            { cols: 2 }
          ),
          { keep: true }
        ),
      ]),
      section(
        'Cost to reach each level',
        table({
          columns: buildingColumns(keys),
          rows: levelRows,
          dense: true,
          footer: ['Total', ...totals],
          caption: 'Cost of the upgrade that reaches each level; level 1 is free.',
        }),
        { keep: true }
      ),
      section(
        'Cost after each discount',
        table({
          columns: [
            { label: 'Building', align: 'left' },
            { label: 'No discount' },
            ...discounts.slice(1).map((discount) => ({ label: discount.label })),
          ],
          rows: discountRows,
          dense: true,
          caption: 'Applied to the full level 1–20 total, rounded up.',
        }),
        { keep: true }
      ),
      missingYields
        ? callout({
            title: 'No Honor yields',
            body: 'The sources record material costs only.',
            tone: 'info',
          })
        : '',
    ],
  };
}

export async function edenSpecialtyHonor() {
  const ops = await loadSiteModule('js/eden-operations-data.js');
  const levels = ops.SPECIALTY_HONOR_LEVELS;
  const missing = levels.filter((row) => row.honor === null || row.honor === undefined);
  const last = levels[levels.length - 1];

  const ROUTE_TONES = { green: 'green', blue: 'blue', red: 'red' };
  const routeCards = Object.entries(ops.SPECIALTY_ROUTE_MILESTONES).flatMap(([tone, routes]) =>
    routes.map(
      (route) => `<div class="card cap" style="--tone:${TONES[ROUTE_TONES[tone]] || TONES.cyan}">
        <h4>${escapeHtml(route.name)}</h4>
        <div style="display:flex;gap:1.4mm">${[
          ['Critical', route.critical],
          ['Essential', route.essential],
          ['Advanced', route.advanced],
        ]
          .map(
            ([label, value]) =>
              `<div style="flex:1;text-align:center;background:#172238;padding:.8mm 0"><div class="big" style="font-size:10pt">${
                value ?? '—'
              }</div><div class="lbl" style="font-size:5.2pt">${label}</div></div>`
          )
          .join('')}</div>
      </div>`
    )
  );
  const routeName = new Map(
    Object.values(ops.SPECIALTY_ROUTE_MILESTONES)
      .flat()
      .map((route) => [route.id, route.name])
  );
  const routeTone = (id) => ROUTE_TONES[String(id).split('-')[0]] || 'cyan';
  const presetCards = ops.SPECIALTY_PRESETS.map(
    (preset) => `<div class="card cap" style="--tone:${TONES[preset.tone] || TONES.cyan}">
      <h4>${escapeHtml(preset.name)} <span class="muted" style="font-weight:400">${preset.critical} · ${preset.essential} · ${
        preset.advanced
      }</span></h4>
      <div style="display:flex;flex-wrap:wrap;gap:.8mm;align-items:center">${preset.routeOrder
        .map(
          (id, index) =>
            `${index ? '<span class="muted">›</span>' : ''}<span class="chip" style="border-color:${
              TONES[routeTone(id)]
            };color:${TONES[routeTone(id)]}">${escapeHtml(routeName.get(id) || id)}</span>`
        )
        .join('')}</div>
    </div>`
  );
  // 143 levels as a three-column list instead of five pages of table.
  const levelList = `<div style="columns:4;column-gap:2.4mm;font-size:7.2pt;line-height:1.55">${levels
    .map(
      (row) =>
        `<div style="display:flex;justify-content:space-between;gap:1mm;padding:.2mm 1.2mm;break-inside:avoid;background:${
          row.level % 2 ? '#121b2d' : '#141f33'
        }"><span class="muted">${row.level}</span><b style="color:#fff">${
          row.honor === null || row.honor === undefined
            ? '<span class="gap">n/a</span>'
            : shortNumber(row.honor)
        }</b><span style="color:#7dd3fc">${
          row.cumulative === null || row.cumulative === undefined
            ? '—'
            : shortNumber(row.cumulative)
        }</span></div>`
    )
    .join('')}</div>`;

  return {
    filename: 'roc-eden-specialty-honor.pdf',
    eyebrow: 'Eden',
    revision: ops.EDEN_OPERATIONS_DATA_VERSION,
    title: 'Specialty Honor levels and routes',
    subtitle: 'Route points, preset builds and the Honor for every level',
    meta: [{ label: 'Levels missing', value: String(missing.length) }],
    stats: [
      { label: 'Top level', value: last.level },
      { label: 'Honor to cap', value: last.cumulative, short: true, tone: 'cyan' },
    ],
    sections: [
      section('Route points', cards(routeCards, { cols: 4 }), { keep: true }),
      section('Preset builds', cards(presetCards, { cols: 2 }), { keep: true }),
      section(
        'Cumulative Honor milestones',
        bars({
          items: levels
            .filter((row) => row.cumulative !== null && row.level % 10 === 0)
            .map((row) => ({ label: `Level ${row.level}`, value: row.cumulative })),
        })
      ),
      `<div class="pagebreak"></div>`,
      section(
        'Honor per level · level / Honor / total',
        (missing.length
          ? callout({
              title: `Levels ${missing[0].level}–${missing[missing.length - 1].level}`,
              body: 'not published, shown as n/a.',
            })
          : '') + levelList
      ),
    ],
  };
}

export async function edenSiegeStructures() {
  const ops = await loadSiteModule('js/eden-operations-data.js');
  const structures = ops.EDEN_STRUCTURES;

  return {
    filename: 'roc-eden-siege-structures.pdf',
    eyebrow: 'Eden',
    revision: ops.EDEN_OPERATIONS_DATA_VERSION,
    title: 'Siege structures reference',
    subtitle: 'Loyalty, durability and how many can attack or support',
    stats: [
      { label: 'Structures', value: structures.length },
      {
        label: 'Top durability',
        value: Math.max(...structures.map((s) => s.durability || 0)),
        short: true,
        tone: 'fire',
      },
    ],
    sections: [
      legend([
        { label: 'Loyalty', color: TONES.cyan, kind: 'fill' },
        { label: 'Durability', color: TONES.fire, kind: 'fill' },
        { label: 'Attackers', color: TONES.red, kind: 'fill' },
        { label: 'Support', color: TONES.green, kind: 'fill' },
      ]),
      cards(
        structures.map((structure) => {
          const stat = (value, color) =>
            `<div style="text-align:center"><div style="font-family:'Sora','Inter',sans-serif;font-weight:700;font-size:8.4pt;color:${TONES[color]}">${escapeHtml(
              shortNumber(value)
            )}</div></div>`;
          return `<div class="card" style="padding:1.6mm 2mm"><div style="display:flex;align-items:center;gap:1.4mm;margin-bottom:1mm">${icon(
            STRUCTURE_ICON[structure.group] || 'eden-town',
            'ic'
          )}<div><div style="font-weight:700;color:#fff;font-size:7.6pt">${escapeHtml(structureName(structure.id))}</div><div class="muted" style="font-size:6pt">${
            structure.level ? `Lv ${escapeHtml(structure.level)}` : '&nbsp;'
          }</div></div></div><div style="display:grid;grid-template-columns:1.25fr 1.25fr .8fr .8fr;gap:.6mm">${stat(
            structure.loyalty,
            'cyan'
          )}${stat(structure.durability, 'fire')}${stat(structure.attackers, 'red')}${stat(structure.support, 'green')}</div></div>`;
        }),
        { cols: 4 }
      ),
      section(
        'Full table',
        table({
          columns: [
            { label: 'Structure', align: 'left' },
            { label: 'Group', align: 'left' },
            { label: 'Lv' },
            { label: 'Occupation' },
            { label: 'Faction pts' },
            { label: 'Loyalty' },
            { label: 'Durability' },
            { label: 'Dmg loyalty' },
            { label: 'Dmg durability' },
            { label: 'Attackers' },
            { label: 'Support' },
            { label: 'Banner atk' },
            { label: 'Banner sup' },
          ],
          rows: structures.map((s) => [
            structureName(s.id),
            s.group,
            s.level,
            s.occupation,
            s.factionPoints,
            s.loyalty,
            s.durability,
            s.damageLoyalty,
            s.damageDurability,
            s.attackers,
            s.support,
            s.bannerAttackers,
            s.bannerSupport,
          ]),
          dense: true,
          caption: 'Damage = loyalty and durability removed per successful siege hit.',
        }),
        { keep: true }
      ),
    ],
  };
}

export async function edenTileLevels() {
  const ops = await loadSiteModule('js/eden-operations-data.js');
  const tiles = ops.TILE_LEVELS;
  const specialty = ops.BLUE_LOYALTY_SPECIALTY;

  return {
    filename: 'roc-eden-tile-levels.pdf',
    eyebrow: 'Eden',
    revision: ops.EDEN_OPERATIONS_DATA_VERSION,
    title: 'Tile levels and Blue Loyalty specialty',
    subtitle: 'What each tile level needs and gives, and the Blue camp-loyalty ranks',
    stats: [
      { label: 'Tile levels', value: tiles.length },
      {
        label: 'Top loyalty',
        value: Math.max(...tiles.map((t) => t.loyalty || 0)),
        short: true,
        tone: 'cyan',
      },
      {
        label: 'Camp bonus',
        value: Math.max(...specialty.map((s) => s.extraLoyalty || 0)),
        short: true,
        tone: 'blue',
      },
    ],
    sections: [
      section(
        'Influence by tile level',
        bars({
          items: tiles.map((tile) => ({
            label: `Level ${tile.level}`,
            value: tile.influence,
            color: 'violet',
          })),
        }),
        { keep: true }
      ),
      columns(
        [
          section(
            'Tile requirements and rewards',
            table({
              columns: [
                { label: 'Level', align: 'left' },
                { label: 'Loyalty' },
                { label: 'Resistance' },
                { label: 'Influence' },
                { label: 'Honor' },
              ],
              rows: tiles.map((tile) => [
                tile.level,
                tile.loyalty,
                tile.resistance,
                tile.influence,
                tile.honor,
              ]),
            }),
            { keep: true }
          ),
          section(
            'Blue Loyalty specialty ranks',
            table({
              columns: [{ label: 'Rank' }, { label: 'Points' }, { label: 'Loyalty per camp' }],
              rows: specialty.map((row) => [row.rank, row.specialtyPoints, row.extraLoyalty]),
              caption: `+${formatNumber(specialty[1] ? specialty[1].extraLoyalty : 60)} per rank after rank 1, for each Coalition Camp.`,
            }),
            { keep: true }
          ),
        ],
        { widths: '3fr 2fr' }
      ),
    ],
  };
}
