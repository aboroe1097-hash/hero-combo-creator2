// Tools behind idea feedback, what-if questions and the site data the older tools
// never reached: analyze_lineup, plan_medal_budget and get_game_data.
import { readSelectedHeroState } from './saved-state.js';
import {
  AiToolInputError,
  boolArgument,
  boundedInteger,
  boundedString,
  createHeroResolver,
  finiteNonNegative,
  normalizeLookupToken,
  rejectUnknownArguments,
  requirePlainArguments,
} from './tool-utils.js';

const TROOP_WORDS = Object.freeze({
  archer: 'Archers',
  archers: 'Archers',
  footman: 'Footmen',
  footmen: 'Footmen',
  infantry: 'Footmen',
  cavalry: 'Cavalry',
  cav: 'Cavalry',
});

function fail(message, options) {
  throw new AiToolInputError('malformed_arguments', message, options);
}

/** Three distinct canonical heroes in Front/Middle/Back order. */
function resolveLineup(value, field, resolveHero) {
  if (!Array.isArray(value) || value.length !== 3)
    fail(`${field} needs three heroes in Front, Middle, Back order.`);
  const heroes = value.map((name) => {
    const requested = boundedString(name, field, { maximum: 80 });
    const canonical = resolveHero(requested);
    if (!canonical) fail(`"${requested}" is not a hero in this site's list.`);
    return canonical;
  });
  if (new Set(heroes).size !== 3) fail(`${field} lists the same hero twice.`);
  return heroes;
}

/**
 * Troops arrive as one word per hero slot. Only general heroes can take a pick, so a
 * request to put a fixed-troop hero on another troop comes back as a note.
 */
function resolveTroops(value, heroes, field, combos) {
  if (value === undefined) return { picks: null, notes: [] };
  if (!Array.isArray(value) || value.length !== 3)
    fail(`${field} needs one troop word per hero, or "default".`);
  const picks = {};
  const notes = [];
  value.forEach((word, index) => {
    const token = normalizeLookupToken(word);
    if (!token || token === 'default') return;
    const troop = TROOP_WORDS[token];
    if (!troop) fail(`${field} accepts Archers, Footmen, Cavalry or default.`);
    const hero = heroes[index];
    const own = combos.heroTroopType(hero);
    if (combos.isGeneralHero(hero)) picks[hero] = troop;
    else if (own !== troop) notes.push(`${hero} always leads ${own}, so ${troop} is not possible.`);
  });
  return { picks: Object.keys(picks).length ? picks : null, notes };
}

/**
 * Analysis trimmed to what an answer needs. `brief` is the form used when a result
 * also carries a second lineup or an enemy, because one tool result is capped at 8 KB.
 */
function compactAnalysis(analysis, brief = false) {
  const { rank } = analysis;
  return {
    positions: analysis.positions,
    troops: analysis.troops,
    troopChoiceOpen: analysis.troopChoiceOpen,
    ...(brief ? {} : { seasons: analysis.seasons, acquisition: analysis.acquisition }),
    siteRank: rank.listed
      ? {
          position: rank.rank,
          outOf: rank.outOf,
          ...(rank.sameOrder ? {} : { listedOrder: rank.listedOrder }),
        }
      : 'not on the ranked list',
    suggestedOrder: analysis.suggestedOrder,
    problems: analysis.problems,
    brings: analysis.roles,
    missing: analysis.gaps,
    troopBuffsThatLand: analysis.troopBuffs.working.map(
      (buff) => `${buff.hero} skill ${buff.skill} (${buff.effect}) on ${buff.landsOn.join(', ')}`
    ),
    usualRows: Object.fromEntries(analysis.rows.map((row) => [row.hero, row.usualRow])),
    beatenBy: analysis.beatenBy.slice(0, brief ? 2 : 4),
    ...(brief ? {} : { favoredInto: analysis.favoredInto, oneSwapAway: analysis.nearbyRanked }),
    skillsFromCommunity: analysis.communitySkillHeroes,
    skillsUnknown: analysis.heroesWithoutSkills,
    dataConflicts: analysis.dataConflicts,
  };
}

export async function analyzeLineupAdapter(rawArguments, context = {}) {
  const args = requirePlainArguments(rawArguments);
  rejectUnknownArguments(args, [
    'heroes',
    'troops',
    'changedHeroes',
    'changedTroops',
    'enemyHeroes',
    'enemyTroops',
    'ownedOnly',
  ]);
  const [{ allHeroesData }, combos, engine] = await Promise.all([
    import('../heroes-data.js'),
    import('../combo-troops.js'),
    import('./lineup-analysis.js'),
  ]);
  const resolveHero = createHeroResolver(allHeroesData);
  const heroes = resolveLineup(args.heroes, 'heroes', resolveHero);
  const own = resolveTroops(args.troops, heroes, 'troops', combos);
  const warnings = [...own.notes];

  let ownedHeroes = null;
  if (boolArgument(args.ownedOnly, false)) {
    const saved = readSelectedHeroState({
      storage: context.storage,
      runtimeState: context.runtimeState,
      validHeroNames: new Set(allHeroesData.map((hero) => hero.name)),
    });
    if (!saved.exists || saved.malformed)
      throw new AiToolInputError('missing_saved_data', 'No saved selected heroes are available.', {
        setupAction: { id: 'open_generator', hash: '#generator' },
      });
    ownedHeroes = new Set(saved.heroes);
  }

  const base = engine.analyzeLineup(heroes, { troops: own.picks, ownedHeroes });
  const comparing =
    args.changedHeroes !== undefined ||
    args.changedTroops !== undefined ||
    args.enemyHeroes !== undefined;
  const data = { lineup: compactAnalysis(base, comparing) };
  let finalHeroes = heroes;
  let finalPicks = own.picks;

  if (args.changedHeroes !== undefined || args.changedTroops !== undefined) {
    const changed =
      args.changedHeroes === undefined
        ? heroes
        : resolveLineup(args.changedHeroes, 'changedHeroes', resolveHero);
    const changedTroops = resolveTroops(args.changedTroops, changed, 'changedTroops', combos);
    // A general hero that stays keeps the troop it was already leading.
    if (args.changedTroops === undefined)
      changedTroops.picks = combos.normalizeTroopPicks(changed, own.picks);
    warnings.push(...changedTroops.notes);
    const after = engine.analyzeLineup(changed, { troops: changedTroops.picks, ownedHeroes });
    data.changedLineup = compactAnalysis(after, true);
    data.whatChanged = engine.compareLineups(base, after);
    finalHeroes = changed;
    finalPicks = changedTroops.picks;
  } else if (args.changedTroops) fail('changedTroops needs heroes.');

  if (args.enemyHeroes !== undefined) {
    const enemy = resolveLineup(args.enemyHeroes, 'enemyHeroes', resolveHero);
    const enemyTroops = resolveTroops(args.enemyTroops, enemy, 'enemyTroops', combos);
    warnings.push(...enemyTroops.notes);
    data.enemy = {
      heroes: enemy,
      troops: Object.fromEntries(
        enemy.map((hero) => [hero, enemyTroops.picks?.[hero] || combos.heroTroopType(hero)])
      ),
    };
    data.versusEnemy = engine.compareMatchup(heroes, enemy, {
      troops: own.picks,
      enemyTroops: enemyTroops.picks,
    });
    if (data.changedLineup) {
      const { bestKnownAnswers: _sameAsAbove, ...versus } = engine.compareMatchup(
        finalHeroes,
        enemy,
        { troops: finalPicks, enemyTroops: enemyTroops.picks }
      );
      data.changedVersusEnemy = versus;
    }
  }

  data.howToRead =
    'siteRank is a list position, never a win chance. evidence "recorded" is a duel or VTS test, "listed" has no note behind it, "soft" is a weaker option and "rule" is a general rule. A lineup nobody recorded has no known threats, which does not make it safer. Nothing here predicts a winner: skins, levels, gear and research decide close fights.';
  if (base.communitySkillHeroes.length)
    warnings.push(
      `Skills for ${base.communitySkillHeroes.join(', ')} come from a community page, not the site's verified data.`
    );
  return {
    data,
    meta: {
      sourceId: 'lineup-analysis',
      filters: { heroes },
      completeness: 'partial',
      warnings,
    },
  };
}

const SPEC_TROOP = Object.freeze({ Archers: 'archer', Footmen: 'footman', Cavalry: 'cavalry' });

function daysFor(amount, perDay) {
  return perDay > 0 && amount > 0 ? Math.ceil(amount / perDay) : null;
}

export async function planMedalBudgetAdapter(rawArguments) {
  const args = requirePlainArguments(rawArguments);
  rejectUnknownArguments(args, [
    'target',
    'troop',
    'routeId',
    'budget',
    'dailyIncome',
    'completed',
  ]);
  const target = boundedString(args.target, 'target', { maximum: 30 });
  if (!['specialization', 'royal_institute_sss'].includes(target))
    fail('target must be specialization or royal_institute_sss.');
  const troop = TROOP_WORDS[normalizeLookupToken(args.troop)];
  if (!troop) fail('troop must be archers, footmen or cavalry.');
  const budget = finiteNonNegative(args.budget, 'budget');
  const perDay = args.dailyIncome === undefined ? 0 : finiteNonNegative(args.dailyIncome, 'income');

  if (target === 'royal_institute_sss') {
    const institute = await import('../royal-institute-data.js');
    const book = institute.getRoyalInstituteBook('vanguards-arrival');
    const label = SPEC_TROOP[troop];
    const section = book.sections.find(
      (entry) => normalizeLookupToken(entry.sheetLabel).replace(/s$/u, '') === label
    );
    const cost = institute.calculateSssUnlock(section);
    const left = Math.max(0, cost.total - budget);
    return {
      data: {
        target,
        troop,
        currency: book.currency,
        costFromZero: cost.total,
        budget,
        enough: left === 0,
        leftOver: Math.max(0, budget - cost.total),
        stillNeeded: left,
        daysAtIncome: daysFor(left, perDay),
        rule: 'Nodes that go to level 5 need level 2, nodes that go to level 10 need level 5, then the unlock node.',
        wholeSectionCost: section.sheetTotal,
      },
      meta: {
        sourceId: 'royal-institute-data',
        asOf: institute.ROYAL_INSTITUTE_SOURCE.observed,
        filters: { target, troop, budget },
        completeness: 'complete',
        warnings: [
          'Counted from zero. Levels already bought lower the cost; the Royal Institute tab counts those.',
        ],
      },
    };
  }

  const [routes, spec] = await Promise.all([
    import('../specialization-routes.js'),
    import('../specialization-towers-v2-data.js'),
  ]);
  const routeId = args.routeId === undefined ? 'f2p' : boundedString(args.routeId, 'routeId');
  if (!routes.SPECIALIZATION_ROUTE_IDS.includes(routeId)) fail('routeId must be spender or f2p.');
  const troopId = SPEC_TROOP[troop];
  const order = routes.getRouteOrder(routeId, troopId);
  const curated = routes.getCuratedLength(routeId, troopId);
  const done = new Set();
  const unknown = [];
  if (args.completed !== undefined) {
    if (!Array.isArray(args.completed) || args.completed.length > 32)
      fail('completed must be a list of up to 32 research names.');
    for (const name of args.completed) {
      const token = normalizeLookupToken(name);
      const match = Object.values(spec.SPECIALIZATION_RESEARCH).find(
        (entry) =>
          normalizeLookupToken(entry.name) === token || normalizeLookupToken(entry.id) === token
      );
      if (match) done.add(match.id);
      else unknown.push(String(name).slice(0, 60));
    }
  }
  let left = budget;
  const buys = [];
  let next = null;
  for (const id of order) {
    if (done.has(id)) continue;
    const research = spec.SPECIALIZATION_RESEARCH[id];
    const step = {
      research: research.name,
      column: research.column,
      cost: research.cost,
      from: order.indexOf(id) < curated ? 'community plan' : 'cheapest first',
      why: routes.getRouteRationale(id, troopId) || null,
    };
    // The plan is an order, so stop at the first step the budget cannot finish.
    if (!Number.isFinite(research.cost) || research.cost > left) {
      next = {
        ...step,
        medalsTowardIt: left,
        stillNeeded: Number.isFinite(research.cost) ? research.cost - left : null,
        daysAtIncome: Number.isFinite(research.cost) ? daysFor(research.cost - left, perDay) : null,
      };
      break;
    }
    left -= research.cost;
    buys.push(step);
  }
  return {
    data: {
      target,
      troop,
      routeId,
      budget,
      finishes: buys.slice(0, 16),
      finishedCount: buys.length,
      spent: budget - left,
      leftOver: left,
      next,
      unknownCompleted: unknown,
    },
    meta: {
      sourceId: 'specialization-routes',
      filters: { target, troop, routeId, budget },
      completeness: 'complete',
      warnings: [
        'Only columns I to IV follow a captured community plan; later steps are ordered by cost.',
        ...(unknown.length ? [`Not recognised as researches: ${unknown.join(', ')}.`] : []),
      ],
    },
  };
}

const GAME_DATA_TOPICS = Object.freeze([
  'season_heroes',
  'royal_institute',
  'artifacts',
  'class_development',
  'royal_bounty',
  'throne_buffs',
  'eden_tiles',
]);

function matches(query, ...values) {
  const tokens = normalizeLookupToken(query).split(' ').filter(Boolean);
  const text = normalizeLookupToken(values.filter(Boolean).join(' '));
  return tokens.length > 0 && tokens.every((token) => text.includes(token));
}

const sum = (values) => values.reduce((total, value) => total + value, 0);

const GAME_DATA_READERS = {
  async season_heroes({ query }) {
    const { allHeroesData } = await import('../heroes-data.js');
    const release = (hero) => hero.releaseSeason || hero.season;
    const seasons = [...new Set(allHeroesData.map(release))];
    const wanted = String(query || '')
      .toUpperCase()
      .replace(/^SX/u, 'X')
      .replace(/^SEASON\s*/u, 'S')
      .trim();
    const list = seasons.includes(wanted)
      ? allHeroesData
          .filter((hero) => release(hero) === wanted)
          .map((hero) => ({ name: hero.name, troop: hero.Type, acquisition: hero.State }))
      : null;
    return {
      sourceId: 'heroes-db',
      data: {
        seasons: Object.fromEntries(
          seasons.map((season) => [
            season,
            allHeroesData.filter((hero) => release(hero) === season).length,
          ])
        ),
        season: list ? wanted : null,
        heroes: list,
        total: allHeroesData.length,
      },
      warnings: ["This is the site's list. Newer heroes exist in later seasons and are not in it."],
    };
  },
  async royal_institute({ query }) {
    const m = await import('../royal-institute-data.js');
    const nodes = m.ROYAL_INSTITUTE_BOOKS.flatMap((book) =>
      book.sections.flatMap((section) =>
        section.nodes.map((node) => ({ book: book.name, section, node }))
      )
    );
    const found = query
      ? nodes.filter(({ node, section }) =>
          matches(query, node.name, node.buff, section.sheetLabel)
        )
      : [];
    return {
      sourceId: 'royal-institute-data',
      asOf: m.ROYAL_INSTITUTE_SOURCE.observed,
      truncated: found.length > 10,
      data: {
        books: m.ROYAL_INSTITUTE_BOOKS.map((book) => ({
          name: book.name,
          currency: book.currency || 'not named in the source',
          sections: book.sections.map((section) => ({
            name: section.sheetLabel || `Section ${section.section}`,
            cost: section.sheetTotal,
            sssUnlockFromZero: m.calculateSssUnlock(section)?.total ?? null,
          })),
        })),
        matches: found.slice(0, 10).map(({ book, section, node }) => ({
          book,
          section: section.sheetLabel || `Section ${section.section}`,
          name: node.name,
          effect: node.buff,
          maxLevel: node.maxLevel,
          costToMax: sum(node.costs),
          costPerLevel: node.costs,
        })),
      },
      warnings: [],
    };
  },
  async artifacts({ query }) {
    const m = await import('../artifact-db.js');
    const found = query
      ? m.ARTIFACT_DATABASE.flatMap((artifact) =>
          m
            .getAllArtifactNodes(artifact)
            .filter((node) => matches(query, node.name, node.buff, node.permanentAttribute))
            .map((node) => ({ artifact: artifact.name, node }))
        )
      : [];
    return {
      sourceId: 'artifact-db',
      truncated: found.length > 8,
      data: {
        artifacts: m.ARTIFACT_DATABASE.map((artifact) => {
          const totals = m.calculateArtifactMetrics(artifact);
          return {
            name: artifact.name,
            about: artifact.description,
            emblemsToMax: totals.totalRGE,
            soulstonesToMax: totals.totalAS,
            nodes: totals.totalNodes,
          };
        }),
        dailyFromCopChests: {
          emblems: m.ARTIFACT_RESOURCES.RGE.dailyReward,
          soulstones: m.ARTIFACT_RESOURCES.AS.dailyReward,
        },
        matches: found.slice(0, 8).map(({ artifact, node }) => ({
          artifact,
          name: node.name,
          effect: node.buff,
          permanent: node.permanentAttribute,
          resource: node.resource === 'RGE' ? 'emblems' : 'soulstones',
          maxLevel: node.maxLevel,
          costToMax: sum(node.costs),
        })),
      },
      warnings: ['Shield of Trial is only partly recorded, so it has no totals here.'],
    };
  },
  async class_development({ query }) {
    const { CLASS_DEVELOPMENT_PROFILES } = await import('../class-development-data.js');
    const chosen = CLASS_DEVELOPMENT_PROFILES.filter(
      (profile) => !query || matches(profile.name, query) || matches(query, profile.name)
    );
    return {
      sourceId: 'class-development',
      data: {
        classes: (chosen.length ? chosen : CLASS_DEVELOPMENT_PROFILES).map((profile) => ({
          name: profile.name,
          role: profile.role,
          finalLevel: profile.finalLevel,
          strengths: profile.strengths,
          tradeoffs: profile.tradeoffs,
          ...(chosen.length === 1
            ? {
                priorities: profile.priorities,
                followUps: profile.followUps,
                targets: profile.targets,
              }
            : {}),
        })),
      },
      warnings: ['The skill order is one public example path, not the only good one.'],
    };
  },
  async royal_bounty({ query }) {
    const m = await import('../bounty-guide-data.js');
    const found = m.BOUNTY_HEROES.filter((hero) => !query || matches(query, hero.appName));
    return {
      sourceId: 'royal-bounty',
      asOf: m.BOUNTY_GUIDE_SOURCE_DATE,
      data: {
        rules: m.BOUNTY_QUICK_RULES,
        aidingRules: m.BOUNTY_AIDING_RULES,
        heroes: (found.length ? found : m.BOUNTY_HEROES).map((hero) => ({
          name: hero.appName,
          opens: hero.unlockLabel,
          skill: hero.skillName,
          ...(found.length <= 2 ? { effect: hero.effect } : {}),
        })),
      },
      warnings: ['Lobby opening days come from a 2024 roster. Read the timer in game.'],
    };
  },
  async throne_buffs({ query }) {
    const { THRONE_BUFFS } = await import('../throne-buffs-data.js');
    const found = THRONE_BUFFS.filter(
      (buff) => !query || matches(query, buff.name, ...buff.effects.map((effect) => effect.label))
    );
    return {
      sourceId: 'throne-buffs',
      data: {
        titles: (found.length ? found : THRONE_BUFFS).map((buff) => ({
          title: buff.name,
          effects: buff.effects.map((effect) => `${effect.label} ${effect.value}`),
        })),
      },
      warnings: [],
    };
  },
  async eden_tiles({ amount }) {
    const m = await import('../eden-strategy-data.js');
    const next = amount === null ? null : m.nextLoyaltyMilestone(amount);
    return {
      sourceId: 'eden-strategy',
      data: {
        loyalty: amount,
        highestTile: amount === null ? null : m.tilesForLoyalty(amount),
        nextStep: next && { loyalty: next.loyalty, missing: next.missing },
        tiles: m.TILE_TABLE.map((row) => ({
          level: row.level,
          loyaltyClean: row.loyalty,
          loyaltyForced: row.force,
          honor: row.honor,
          production: row.production,
        })),
      },
      warnings: ['"Forced" means taking the tile through 97% poison.'],
    };
  },
};

export async function getGameDataAdapter(rawArguments) {
  const args = requirePlainArguments(rawArguments);
  rejectUnknownArguments(args, ['topic', 'query', 'amount']);
  const topic = boundedString(args.topic, 'topic', { maximum: 30 });
  if (!GAME_DATA_TOPICS.includes(topic))
    fail(`topic must be one of ${GAME_DATA_TOPICS.join(', ')}.`);
  const query =
    args.query === undefined ? null : boundedString(args.query, 'query', { maximum: 80 });
  const amount =
    args.amount === undefined
      ? null
      : boundedInteger(args.amount, 'amount', { minimum: 0, maximum: 1_000_000 });
  const read = await GAME_DATA_READERS[topic]({ query, amount });
  return {
    data: { topic, ...read.data },
    meta: {
      sourceId: read.sourceId,
      asOf: read.asOf || null,
      filters: { topic, query, amount },
      truncated: read.truncated === true,
      completeness: 'complete',
      warnings: read.warnings,
    },
  };
}
