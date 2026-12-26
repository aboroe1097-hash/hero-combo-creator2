// Dragon Master exports: equipment advancement costs and crafting routes.
// Source: js/material-planner-model.js (in-game "Advance Equipment" screen).

import { loadSiteModule } from '../lib/env.mjs';
import {
  callout,
  cards,
  columns,
  chip,
  escapeHtml,
  icon,
  legend,
  qty,
  section,
  table,
  token,
  TONES,
  troopColor,
} from '../lib/layout.mjs';

// Mirrors NORMAL_MATERIALS in js/material-calculator.js, which cannot be imported
// here because it pulls in a stylesheet. Each entry maps a stockpile array index
// (1-4) to the material that occupies it for that troop set.
const SET_MATERIALS = Object.freeze({
  ranger: Object.freeze(['leather', 'cloth', 'rope', 'wood']),
  cavalry: Object.freeze(['coil', 'claw', 'feather', 'ingot']),
  dreadnaught: Object.freeze(['order', 'ebony', 'grindstone', 'iron']),
});

const SET_LABELS = Object.freeze({
  ranger: 'Ranger (archers)',
  cavalry: 'Steel Cavalry (cavalry)',
  dreadnaught: 'Dreadnaught (footmen)',
});

const RESOURCE_LABELS = Object.freeze({
  superDragonCore: 'Super Dragon Core',
  exoticCrystal: 'Exotic Crystal',
  dragonCrystal: 'Dragon Crystal',
  superDragonite: 'Super Dragonite',
  dragonite: 'Dragonite',
  gems: 'Gems',
});

const titleCase = (value) =>
  String(value || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (char) => char.toUpperCase());

// Resources as pictures: the site has icons for the dragonite family and gems;
// the enhancement materials get drawn tokens until crops exist.
const RESOURCE_PICTURE = Object.freeze({
  superDragonite: { iconId: 'super-dragonite', mark: 'SD', color: 'violet' },
  dragonite: { iconId: 'dragonite', mark: 'DR', color: 'cyan' },
  gems: { iconId: 'gems', mark: 'GM', color: 'cyan' },
  superDragonCore: { mark: 'SC', color: 'fire' },
  exoticCrystal: { mark: 'EC', color: 'violet' },
  dragonCrystal: { mark: 'DC', color: 'gold' },
});

// Equipment slots use the site's Dragon Master equipment art
// (see js/battle-simulator-equipment-catalog.js for the slot names).
const SLOT_ICON = Object.freeze({
  armor: 'dm-armor',
  dagger: 'dm-accessory',
  ring: 'dm-amulet',
  sword: 'dm-weapon',
  helmet: 'dm-helmet',
  boots: 'dm-boots',
});

const ROUTE_TONE = Object.freeze({ gold: 'gold', purple: 'violet', blue: 'blue' });

function resourceQty(key, value) {
  return qty({
    ...(RESOURCE_PICTURE[key] || { mark: '?', color: 'muted' }),
    value,
    title: RESOURCE_LABELS[key] || key,
  });
}

function resourceLegend(keys) {
  return legend(
    keys.map((key) => {
      const picture = RESOURCE_PICTURE[key] || {};
      return {
        label: RESOURCE_LABELS[key] || titleCase(key),
        kind: 'icon',
        html:
          (picture.iconId && icon(picture.iconId, 'ic sm')) ||
          token(picture.mark || '?', picture.color || 'muted'),
      };
    })
  );
}

export async function dmEnhancement() {
  const dm = await loadSiteModule('js/material-planner-model.js');
  const resourceKeys = dm.DM_ENHANCE_RESOURCE_KEYS;
  const milestones = dm.DM_ENHANCE_LEVELS.map((level) => ({
    level,
    values: dm.DM_ENHANCE_MILESTONES[String(level)],
  })).filter((entry) => entry.level > 0);
  const top = milestones[milestones.length - 1];

  const ladder = (multiplier) =>
    cards(
      milestones.map(
        (
          entry
        ) => `<div class="card cap" style="--tone:${TONES[entry.level >= 20 ? 'fire' : entry.level >= 11 ? 'violet' : 'cyan']}">
          <div class="big">+${entry.level}</div>
          <div style="margin-top:1.4mm;display:flex;flex-direction:column;gap:.6mm">${resourceKeys
            .map((key) => resourceQty(key, entry.values[key] * multiplier))
            .join('')}</div>
        </div>`
      ),
      { cols: milestones.length }
    );

  return {
    filename: 'roc-dragon-master-enhancement.pdf',
    eyebrow: 'Dragon Master',
    title: 'Equipment advancement costs',
    subtitle: 'Cumulative from +0, one piece and a full set of six',
    meta: [{ label: 'Verified milestones', value: String(milestones.length) }],
    stats: resourceKeys.map((key) => ({
      label: `${{ superDragonCore: 'Core', exoticCrystal: 'Exotic', dragonCrystal: 'Crystal' }[key] || titleCase(key)} +${top.level}`,
      value: top.values[key],
      short: true,
      tone: RESOURCE_PICTURE[key]?.color,
    })),
    sections: [
      resourceLegend(resourceKeys),
      section('One piece', ladder(1), { keep: true }),
      section('Full set ×6', ladder(6), { keep: true }),
      callout({
        title: 'Milestones only',
        body: `Only ${milestones.map((entry) => `+${entry.level}`).join(', ')} are verified; levels in between are not interpolated.`,
      }),
    ],
  };
}

export async function dmCrafting() {
  const dm = await loadSiteModule('js/material-planner-model.js');
  const routes = Object.values(dm.DM_ROUTES);

  const routeCards = routes.map(
    (route) => `<div class="card cap" style="--tone:${TONES[ROUTE_TONE[route.id] || 'cyan']}">
      <h4>${escapeHtml(titleCase(route.id))} route</h4>
      <div style="display:flex;flex-wrap:wrap">${['superDragonite', 'dragonite', 'gems']
        .filter((key) => route.dmPieceResources[key] > 0)
        .map((key) => resourceQty(key, route.dmPieceResources[key]))
        .join('')}</div>
      <div style="margin-top:1mm">${route.stages
        .map((stage) =>
          chip(
            `${stage.count}× ${titleCase(stage.tier)} gear`,
            ROUTE_TONE[stage.tier] === 'gold' ? 'gold' : stage.tier === 'purple' ? 'violet' : 'cyan'
          )
        )
        .join(' ')}</div>
    </div>`
  );

  const slotCards = dm.DM_SLOT_IDS.map((slot) => {
    const recipe = dm.DM_SLOT_RECIPES[slot];
    return `<div class="card" style="text-align:center;padding:2mm 1.4mm">
      ${icon(SLOT_ICON[slot], 'ic lg')}
      <div class="lbl" style="margin:.8mm 0 1mm">${escapeHtml(titleCase(slot))}</div>
      <div style="display:flex;justify-content:center;gap:2mm">${[
        ['archers', 'archer'],
        ['footmen', 'footmen'],
        ['cavalry', 'cavalry'],
      ]
        .map(
          ([key, troopName]) =>
            `<span style="display:inline-flex;align-items:center;gap:.6mm"><span class="dot" style="background:${troopColor(
              troopName
            )};margin:0"></span><b>${recipe[key]}</b></span>`
        )
        .join('')}</div>
    </div>`;
  });

  const gearCards = Object.entries(dm.DM_NORMAL_GEAR_DRAGONITE_PER_ITEM).map(
    ([tier, value]) => `<div class="card cap" style="--tone:${TONES[ROUTE_TONE[tier] || 'cyan']}">
      <div class="lbl">${escapeHtml(titleCase(tier))} gear item</div>
      <div style="margin-top:1mm">${resourceQty('dragonite', value)}</div>
    </div>`
  );

  // Each troop set uses its own material names; the cavalry set has icons.
  const stockpileRows = [];
  Object.entries(dm.DM_MATERIAL_STOCKPILES).forEach(([tier, sets]) => {
    stockpileRows.push({ __subgroup: `${titleCase(tier)} set` });
    Object.entries(sets).forEach(([setId, values]) => {
      const materials = SET_MATERIALS[setId] || [];
      stockpileRows.push([
        SET_LABELS[setId] || titleCase(setId),
        values
          .map((value, index) => {
            const name = materials[index] || `#${index + 1}`;
            return qty({
              iconId: `mat-${name}`,
              mark: name.slice(0, 2).toUpperCase(),
              color: 'muted',
              value,
              title: titleCase(name),
            });
          })
          .join(''),
      ]);
    });
  });

  const slotOrder = (slots) =>
    `<div style="display:flex;align-items:center;gap:1.2mm">${slots
      .map(
        (slot, index) =>
          `${index ? '<span class="muted">›</span>' : ''}${icon(SLOT_ICON[slot], 'ic')}`
      )
      .join('')}</div>`;

  return {
    filename: 'roc-dragon-master-crafting.pdf',
    eyebrow: 'Dragon Master',
    title: 'Crafting routes and materials',
    subtitle: 'Cost per piece, pieces per slot and set materials',
    meta: [{ label: 'Slots', value: String(dm.DM_SLOT_IDS.length) }],
    stats: routes.map((route) => ({
      label: `${titleCase(route.id)} piece`,
      value: route.dmPieceResources.superDragonite,
      short: true,
      tone: ROUTE_TONE[route.id],
    })),
    sections: [
      resourceLegend(['superDragonite', 'dragonite', 'gems']),
      section('Route cost per piece', cards(routeCards, { cols: routes.length }), { keep: true }),
      section(
        'Pieces per slot',
        legend([
          { label: 'Archers', color: troopColor('archer'), kind: 'fill' },
          { label: 'Footmen', color: troopColor('footmen'), kind: 'fill' },
          { label: 'Cavalry', color: troopColor('cavalry'), kind: 'fill' },
        ]) + cards(slotCards, { cols: dm.DM_SLOT_IDS.length }),
        { keep: true }
      ),
      columns([
        section('Normal gear consumed', cards(gearCards, { cols: gearCards.length }), {
          keep: true,
        }),
        section(
          'Unlock order',
          cards(
            [
              `<div class="card"><div class="lbl" style="margin-bottom:1mm">Offensive</div>${slotOrder(dm.DM_EQUIPMENT_PRIORITY.offensive)}</div>`,
              `<div class="card"><div class="lbl" style="margin-bottom:1mm">Defensive</div>${slotOrder(dm.DM_EQUIPMENT_PRIORITY.defensive)}</div>`,
            ],
            { cols: 1 }
          ),
          { keep: true }
        ),
      ]),
      section(
        'Normal materials per set',
        table({
          widths: ['24%', '76%'],
          columns: [
            { label: 'Set', align: 'left' },
            { label: 'Materials', align: 'left', render: (value) => value },
          ],
          rows: stockpileRows,
          dense: true,
        }),
        { keep: true }
      ),
    ],
  };
}
