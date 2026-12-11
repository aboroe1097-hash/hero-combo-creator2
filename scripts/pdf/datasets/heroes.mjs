// Hero and skin exports as portrait sheets. Sources: js/heroes-data.js and
// js/skins-db.js. Portraits are vendored JPEGs (scripts/pdf/refresh-portraits.mjs).

import { loadSiteModule } from '../lib/env.mjs';
import {
  band,
  cards,
  escapeHtml,
  groups,
  heroGrid,
  icon,
  legend,
  qty,
  section,
  stack,
  token,
  TONES,
} from '../lib/layout.mjs';

// Mirrors HERO_ATLAS_ALL_SEASONS in js/state.js, which cannot be imported here
// because it reads DOM elements at module scope.
const SEASON_ORDER = Object.freeze(['S0', 'S1', 'S2', 'S3', 'S4', 'X1', 'X2', 'X8', 'X10', 'X12']);

// Troop order inside a season band, so each band reads as colour runs.
const TROOP_ORDER = Object.freeze(['Cavalry', 'Footmen', 'Archers', 'All']);
const TROOP_TONE = Object.freeze({
  Cavalry: 'blue',
  Footmen: 'red',
  Archers: 'green',
  All: 'gold',
});

const SEASON_TONES = Object.freeze(['cyan', 'violet', 'fire', 'gold', 'green', 'blue', 'red']);

function troopRank(type) {
  const index = TROOP_ORDER.indexOf(type);
  return index < 0 ? TROOP_ORDER.length : index;
}

export async function heroesBySeason() {
  const { allHeroesData } = await loadSiteModule('js/heroes-data.js');
  const { heroSkins } = await loadSiteModule('js/skins-db.js');
  if (!allHeroesData?.length) throw new Error('No hero data found');

  const seasons = SEASON_ORDER.filter((season) =>
    allHeroesData.some((hero) => hero.season === season)
  );
  const accessOf = (hero) => hero.State || 'Free';
  const skinOf = (hero) => heroSkins[hero.name]?.[0];
  const tileOf = (hero) => ({
    name: hero.name,
    troop: hero.Type,
    paid: accessOf(hero) === 'Paid',
    skin: Boolean(skinOf(hero)),
  });

  const totals = {
    heroes: allHeroesData.length,
    free: allHeroesData.filter((hero) => accessOf(hero) === 'Free').length,
    paid: allHeroesData.filter((hero) => accessOf(hero) === 'Paid').length,
    withSkin: allHeroesData.filter((hero) => skinOf(hero)).length,
  };

  const seasonBands = seasons.map((season, index) => {
    const inSeason = allHeroesData
      .filter((hero) => hero.season === season)
      .sort(
        (a, b) =>
          troopRank(a.Type) - troopRank(b.Type) ||
          Number(accessOf(a) === 'Paid') - Number(accessOf(b) === 'Paid') ||
          a.name.localeCompare(b.name)
      );
    const paid = inSeason.filter((hero) => accessOf(hero) === 'Paid').length;
    return band({
      label: season,
      sub: `${inSeason.length}${paid ? ` · ${paid}$` : ''}`,
      tone: SEASON_TONES[index % SEASON_TONES.length],
      body: heroGrid(inSeason.map(tileOf), { size: '12.6mm' }),
    });
  });

  const troopCounts = TROOP_ORDER.map((type) => ({
    label: `${type} ${allHeroesData.filter((hero) => hero.Type === type).length}`,
    value: allHeroesData.filter((hero) => hero.Type === type).length,
    color: TROOP_TONE[type],
  }));

  return {
    filename: 'roc-heroes-by-season.pdf',
    eyebrow: 'Heroes',
    title: 'Every hero by season',
    meta: [{ label: 'Seasons', value: `${seasons[0]}–${seasons[seasons.length - 1]}` }],
    stats: [
      { label: 'Heroes', value: totals.heroes },
      { label: 'Free', value: totals.free, tone: 'green' },
      { label: 'Paid', value: totals.paid, tone: 'gold' },
      { label: 'Skins', value: totals.withSkin, tone: 'violet' },
    ],
    sections: [
      stack(troopCounts),
      legend([
        ...TROOP_ORDER.map((type) => ({
          label: type,
          color: TONES[TROOP_TONE[type]],
          kind: 'ring',
        })),
        { label: 'Paid', kind: 'coin' },
        { label: 'Skin', kind: 'gem' },
      ]),
      seasonBands.join(''),
    ],
  };
}

export async function skinCatalogue() {
  const skins = await loadSiteModule('js/skins-db.js');
  const { allHeroesData } = await loadSiteModule('js/heroes-data.js');
  const { SKIN_TIERS, heroSkins, getAllSkinHeroEntries } = skins;
  const entries = getAllSkinHeroEntries();
  const pending = entries.filter((entry) => entry.skin?.detailsStatus === 'pending');
  const heroByName = new Map(allHeroesData.map((hero) => [hero.name, hero]));

  // Star-up cost cards: each item as its picture and a quantity. Item names
  // appear once, in the legend.
  const ITEM_TOKENS = {
    'epic-hero-medal': ['EP', 'violet'],
    'legendary-hero-medal': ['LG', 'gold'],
    'seasonal-legendary-hero-medal': ['SL', 'fire'],
    'biography-seal': ['BS', 'cyan'],
    'advanced-biography-seal': ['AB', 'green'],
  };
  const itemQty = (item) => {
    const [mark, color] = ITEM_TOKENS[item.iconId] || [
      item.name.slice(0, 2).toUpperCase(),
      'muted',
    ];
    return qty({ iconId: `skin-${item.iconId}`, mark, color, value: item.qty, title: item.name });
  };
  const items = new Map();
  SKIN_TIERS.forEach((tier) =>
    [tier.star1To2?.items || [], tier.star2To3?.items || []]
      .flat()
      .forEach((item) => items.set(item.iconId, item))
  );
  const tierCards = SKIN_TIERS.map((tier) => {
    const step = (label, list) =>
      `<div style="display:flex;align-items:center;gap:2mm;margin-top:1.6mm"><span class="chip">${escapeHtml(
        label
      )}</span><span>${list.length ? list.map(itemQty).join('') : '<span class="muted">—</span>'}</span></div>`;
    return `<div class="card cap" style="--tone:${escapeHtml(tier.color || TONES.violet)}">
      <h4>${escapeHtml(tier.name)} <span class="muted" style="font-weight:400">· ${escapeHtml(tier.rank || '')}</span></h4>
      ${step('1★→2★', tier.star1To2?.items || [])}
      ${step('2★→3★', tier.star2To3?.items || [])}
    </div>`;
  });
  const itemLegend = legend(
    [...items.values()].map((item) => {
      const [mark, color] = ITEM_TOKENS[item.iconId] || ['?', 'muted'];
      return {
        label: item.name,
        kind: 'icon',
        html: icon(`skin-${item.iconId}`, 'ic sm') || token(mark, color),
      };
    })
  );

  // Skin roster: one band per skin type, the hero's portrait in each.
  const types = [...new Set(entries.map((entry) => entry.skin?.type || '—'))].sort();
  const typeGroups = groups(
    types.map((type, index) => ({
      label: type,
      sub: String(entries.filter((entry) => (entry.skin?.type || '—') === type).length),
      tone: ['violet', 'cyan', 'fire', 'gold', 'green', 'blue'][index % 6],
      body: heroGrid(
        entries
          .filter((entry) => (entry.skin?.type || '—') === type)
          .sort((a, b) => a.heroName.localeCompare(b.heroName))
          .map((entry) => {
            const hero = heroByName.get(entry.heroName) || { name: entry.heroName };
            return {
              name: entry.heroName,
              troop: hero.Type,
              paid: (hero.State || 'Free') === 'Paid',
            };
          }),
        { size: '14mm' }
      ),
    }))
  );

  return {
    filename: 'roc-skin-catalogue.pdf',
    eyebrow: 'Skins',
    title: 'Skins and star-up costs',
    subtitle: 'Items to take each tier from 1★ to 3★, and every skin by type',
    meta: [{ label: 'Details pending', value: String(pending.length) }],
    stats: [
      { label: 'Skins', value: entries.length, tone: 'violet' },
      { label: 'Heroes', value: Object.keys(heroSkins).length },
      { label: 'Tiers', value: SKIN_TIERS.length, tone: 'gold' },
    ],
    sections: [
      section(
        'Star-up cost per tier',
        itemLegend + cards(tierCards, { cols: SKIN_TIERS.length || 3 }),
        {
          keep: true,
        }
      ),
      section('Skins by type', typeGroups),
    ],
  };
}
