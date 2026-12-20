// js/counter-db.js
// Maintains exact 3-hero combo counter matchups.
import { allHeroesData } from './heroes-data.js';
import { baseRankedCombos } from './combos-db.js';
import { normalizeTroopPicks, validateTroopPicks } from './combo-troops.js';

// King Arthur + Cleopatra VII + Theodora into Beowulf lineups runs Cleopatra on Archers.
const CLEO_ARCHERS = Object.freeze({ 'Cleopatra VII': 'Archers' });

/**
 * Each entry: target combo (3 heroes) -> counter lineups.
 * Counter rows can be a hero array OR { heroes, reason, confidence, troops }.
 * `troops` picks the troop a general hero leads in that lineup (js/combo-troops.js).
 */
export const COMBO_COUNTERS = [
  {
    target: ['Alexander', 'Cleopatra VII', 'Theodora'],
    counters: [
      ['King Arthur', 'Theodora', 'Alexander'],
      ['Immortal Guardian', 'Ramses II', 'Beowulf'],
      ['Lawman', 'Lancelot', 'The Avalanche'],
    ],
  },
  {
    target: ['Immortal Guardian', 'Ramses II', 'Beowulf'],
    counters: [
      {
        heroes: ['King Arthur', 'Cleopatra VII', 'Theodora'],
        troops: CLEO_ARCHERS,
        reason: 'Arthur sustain and pressure are favored into Ramses + Beowulf lines',
        confidence: 'Duel screenshot',
      },
      ['King Arthur', 'Cleopatra VII', 'Alexander'],
      ['King Arthur', 'Theodora', 'Alexander'],
      ['Defender', 'Tarantula', 'Sakura'],
      ['Lawman', 'Army Breaker', 'The Avalanche'],
      ['Hunk', 'Spectral Reaper', 'Ramses II'],
    ],
  },
  {
    target: ['King Arthur', 'Cleopatra VII', 'Theodora'],
    counters: [
      {
        heroes: ['Octavius', 'Rozen Blade', 'Caesar'],
        reason:
          'Duel report shows this cavalry line winning into the Arthur/Cleo/Theodora sustain core',
        confidence: 'Duel screenshot',
      },
      ['Lawman', 'Defender', 'The Avalanche'],
    ],
  },
  {
    target: ['King Arthur', 'Cleopatra VII', 'Bleeding Steed'],
    counters: [
      {
        heroes: ['Beowulf', 'Ramses II', 'Theodora'],
        reason:
          'VTS testing favors Beowulf + Ramses + Theodora sustain into this Arthur/Cleo/Bleeding lane',
        confidence: 'VTS testing',
      },
      {
        heroes: ['Octavius', 'Rozen Blade', 'Caesar'],
        reason: 'Octavius + Rozen + Caesar pressure is favored into Arthur/Cleo/Bleeding',
        confidence: 'VTS testing',
      },
    ],
  },
  {
    target: ['King Arthur', 'Rozen Blade', 'Theodora'],
    counters: [
      {
        heroes: ['Octavius', 'Rozen Blade', 'Caesar'],
        reason: 'Duel report shows Octavius/Rozen/Caesar beating the Arthur/Rozen/Theodora variant',
        confidence: 'Duel screenshot',
      },
      ['Immortal Guardian', 'Ramses II', 'Beowulf'],
    ],
  },
  {
    target: ['Ramses II', 'Leonidas', 'Beowulf'],
    counters: [
      {
        heroes: ['King Arthur', 'Cleopatra VII', 'Theodora'],
        troops: CLEO_ARCHERS,
        reason: 'Arthur sustain and pressure are favored into Ramses + Beowulf lines',
      },
      ['King Arthur', 'Cleopatra VII', 'Alexander'],
      ['King Arthur', 'Theodora', 'Alexander'],
      ['Lawman', 'Rozen Blade', 'The Avalanche'],
      ['Immortal Guardian', 'ELK', 'Tarantula'],
    ],
  },
  {
    target: ['Hunk', 'Ramses II', 'Beowulf'],
    counters: [
      {
        heroes: ['King Arthur', 'Cleopatra VII', 'Theodora'],
        troops: CLEO_ARCHERS,
        reason: 'Arthur sustain and pressure are favored into Ramses + Beowulf lines',
      },
      ['King Arthur', 'Cleopatra VII', 'Alexander'],
      ['King Arthur', 'Theodora', 'Alexander'],
    ],
  },
  {
    target: ['Bleeding Steed', 'Ramses II', 'Beowulf'],
    counters: [
      {
        heroes: ['King Arthur', 'Cleopatra VII', 'Theodora'],
        troops: CLEO_ARCHERS,
        reason: 'Arthur sustain and pressure are favored into Ramses + Beowulf lines',
      },
      ['King Arthur', 'Cleopatra VII', 'Alexander'],
      ['King Arthur', 'Theodora', 'Alexander'],
    ],
  },
  {
    target: ['Rozen Blade', 'Ramses II', 'Beowulf'],
    counters: [
      {
        heroes: ['King Arthur', 'Cleopatra VII', 'Theodora'],
        troops: CLEO_ARCHERS,
        reason: 'Arthur sustain and pressure are favored into Ramses + Beowulf lines',
      },
      ['King Arthur', 'Cleopatra VII', 'Alexander'],
      ['King Arthur', 'Theodora', 'Alexander'],
    ],
  },
  {
    target: ['King Arthur', 'Theodora', 'Alexander'],
    counters: [
      {
        heroes: ['Octavius', 'Rozen Blade', 'Caesar'],
        reason: 'Octavius + Rozen + Caesar is favored into King Arthur sustain lines',
      },
    ],
  },
  {
    target: ['King Arthur', 'Cleopatra VII', 'Alexander'],
    counters: [
      {
        heroes: ['Octavius', 'Rozen Blade', 'Caesar'],
        reason: 'Octavius + Rozen + Caesar is favored into King Arthur sustain lines',
      },
    ],
  },
  {
    target: ['Lawman', 'Lancelot', 'The Avalanche'],
    counters: [
      ['Defender', 'Tarantula', 'Sakura'],
      ['Black Prince', 'Lancelot', 'The Avalanche'],
      ['Ramses II', 'Leonidas', 'Jade Eagle'],
    ],
  },
  {
    target: ['Defender', 'Tarantula', 'Sakura'],
    counters: [
      ['Ramses II', 'Leonidas', 'Beowulf'],
      ['Lawman', 'War Lord', 'Jane'],
      ['Immortal Guardian', 'Ramses II', 'Beowulf'],
    ],
  },
  {
    target: ['Octavius', 'Cleopatra VII', 'Caesar'],
    counters: [
      {
        heroes: ['Immortal Guardian', 'Ramses II', 'Beowulf'],
        reason: 'Ramses + Beowulf lineups are favored into Octavius + Caesar cavalry',
      },
      ['Hunk', 'Ramses II', 'Beowulf'],
      ['Bleeding Steed', 'Ramses II', 'Beowulf'],
      ['Rozen Blade', 'Ramses II', 'Beowulf'],
      ['Ramses II', 'Leonidas', 'Beowulf'],
    ],
  },
  {
    target: ['Octavius', 'Rozen Blade', 'Caesar'],
    counters: [
      {
        heroes: ['Beowulf', 'Ramses II', 'Theodora'],
        reason:
          'Current VTS testing favors Beowulf front-row sustain with Theodora healing into Octavius/Rozen/Caesar',
        confidence: 'VTS testing',
      },
      {
        heroes: ['Immortal Guardian', 'Ramses II', 'Beowulf'],
        reason: 'Ramses + Beowulf lineups are favored into Octavius + Rozen + Caesar',
        confidence: 'Duel screenshot',
      },
      {
        heroes: ['Hunk', 'Boudica', 'Sakura'],
        reason:
          'Soft counter option: Hunk/Boudica/Sakura can pressure this line but is not as reliable as the top sustain counters',
        confidence: 'Soft counter',
      },
      ['Hunk', 'Ramses II', 'Beowulf'],
      ['Bleeding Steed', 'Ramses II', 'Beowulf'],
      ['Rozen Blade', 'Ramses II', 'Beowulf'],
      ['Ramses II', 'Leonidas', 'Beowulf'],
    ],
  },
  {
    target: ['Immortal Guardian', 'ELK', 'Tarantula'],
    counters: [
      {
        heroes: ['King Arthur', 'Cleopatra VII', 'Theodora'],
        reason: 'Heavy sustain outlasts their damage output',
      },
      ['Lawman', 'Rozen Blade', 'The Avalanche'],
      ['Defender', 'Sakura', 'Jade Eagle'],
    ],
  },
  {
    target: ['Black Prince', 'Lancelot', 'The Avalanche'],
    counters: [
      {
        heroes: ['Ramses II', 'Leonidas', 'Beowulf'],
        reason: 'Leonidas disrupts their initial burst setup',
      },
      ['Lawman', 'Defender', 'The Avalanche'],
      ['Defender', 'Tarantula', 'Sakura'],
    ],
  },
  {
    target: ['Hunk', 'Spectral Reaper', 'Ramses II'],
    counters: [
      {
        heroes: ['King Arthur', 'Cleopatra VII', 'Alexander'],
        reason: 'Cleo cleanses debuffs and outheals the pressure',
      },
      ['Immortal Guardian', 'Ramses II', 'Beowulf'],
      ['Lawman', 'Lancelot', 'The Avalanche'],
    ],
  },
];

/**
 * Hero-level counter rules: a lineup built around `counterHero` is generally
 * favored into any lineup that fields one of `targetHeroes`. They apply to every
 * combo, not one exact trio, so the counter lineups shown for them are the
 * best-ranked lineups (in the live normal-mode ranking) that field the counter
 * hero and none of the target heroes. Exact matchups above always list first.
 */
export const HERO_COUNTER_RULES = Object.freeze([
  {
    counterHero: 'Cyrus',
    targetHeroes: ['Alexander'],
    reason: 'Cyrus lineups generally counter Alexander lineups',
    confidence: 'General rule',
  },
  {
    counterHero: 'Alexander',
    targetHeroes: ['King Arthur'],
    reason: 'Alexander lineups counter King Arthur lineups',
    confidence: 'General rule',
  },
  {
    counterHero: 'Beowulf',
    targetHeroes: ['Caesar', 'Cyrus'],
    reason: 'Beowulf lineups usually counter Caesar and Cyrus lineups',
    confidence: 'General rule',
  },
]);

/** How many lineups each hero-level rule contributes to one combo's counters. */
export const HERO_RULE_COUNTER_LIMIT = 2;

/**
 * Lineup-level counter rules: one exact counter lineup (with its troop picks) that
 * is favored into every lineup fielding one of `targetHeroes`. They list after the
 * exact matchups above and before the hero-level rules.
 */
export const LINEUP_COUNTER_RULES = Object.freeze([
  {
    counter: {
      heroes: ['King Arthur', 'Theodora', 'Cleopatra VII'],
      troops: CLEO_ARCHERS,
    },
    targetHeroes: ['Beowulf'],
    reason: 'King Arthur + Theodora + Cleopatra VII on Archers counters Beowulf lineups',
    confidence: 'General rule',
  },
]);

const COUNTER_REASON_IDS = Object.freeze({
  'Arthur sustain and pressure are favored into Ramses + Beowulf lines': 'arthurVsRamses',
  'Duel report shows this cavalry line winning into the Arthur/Cleo/Theodora sustain core':
    'duelArthurCleoTheodora',
  'VTS testing favors Beowulf + Ramses + Theodora sustain into this Arthur/Cleo/Bleeding lane':
    'vtsBeowulfArthurCleoBleeding',
  'Octavius + Rozen + Caesar pressure is favored into Arthur/Cleo/Bleeding':
    'vtsOctaviusArthurCleoBleeding',
  'Duel report shows Octavius/Rozen/Caesar beating the Arthur/Rozen/Theodora variant':
    'duelOctaviusArthurRozenTheodora',
  'Octavius + Rozen + Caesar is favored into King Arthur sustain lines': 'octaviusVsArthurSustain',
  'Ramses + Beowulf lineups are favored into Octavius + Caesar cavalry': 'ramsesVsOctaviusCaesar',
  'Current VTS testing favors Beowulf front-row sustain with Theodora healing into Octavius/Rozen/Caesar':
    'vtsBeowulfVsOctaviusRozenCaesar',
  'Ramses + Beowulf lineups are favored into Octavius + Rozen + Caesar':
    'ramsesVsOctaviusRozenCaesar',
  'Soft counter option: Hunk/Boudica/Sakura can pressure this line but is not as reliable as the top sustain counters':
    'softHunkBoudicaSakura',
  'Heavy sustain outlasts their damage output': 'heavySustainOutlasts',
  'Leonidas disrupts their initial burst setup': 'leonidasDisrupts',
  'Cleo cleanses debuffs and outheals the pressure': 'cleoCleanses',
  'Cyrus lineups generally counter Alexander lineups': 'cyrusVsAlexander',
  'Alexander lineups counter King Arthur lineups': 'alexanderVsArthur',
  'Beowulf lineups usually counter Caesar and Cyrus lineups': 'beowulfVsCaesarCyrus',
  'King Arthur + Theodora + Cleopatra VII on Archers counters Beowulf lineups':
    'arthurTheodoraCleoArchersVsBeowulf',
});

const COUNTER_CONFIDENCE_IDS = Object.freeze({
  'Duel screenshot': 'duelScreenshot',
  'VTS testing': 'vtsTesting',
  'Soft counter': 'softCounter',
  'General rule': 'generalRule',
});

export function comboKey(heroes) {
  return [...heroes].sort().join('|');
}

export function normalizeCounter(raw) {
  if (Array.isArray(raw) && raw.length === 3) {
    return { heroes: [...raw], reason: null, confidence: null };
  }
  if (raw && Array.isArray(raw.heroes) && raw.heroes.length === 3) {
    const reason = typeof raw.reason === 'string' ? raw.reason.trim() : '';
    const confidence = typeof raw.confidence === 'string' ? raw.confidence.trim() : '';
    const normalized = {
      heroes: [...raw.heroes],
      reason: reason || null,
      confidence: confidence || null,
    };
    const reasonId = raw.reasonId || COUNTER_REASON_IDS[reason] || null;
    const confidenceId = raw.confidenceId || COUNTER_CONFIDENCE_IDS[confidence] || null;
    if (reasonId) normalized.reasonId = reasonId;
    if (confidenceId) normalized.confidenceId = confidenceId;
    const troops = normalizeTroopPicks(raw.heroes, raw.troops);
    if (troops) normalized.troops = troops;
    return normalized;
  }
  return null;
}

const _lookup = new Map(
  COMBO_COUNTERS.map((entry) => {
    const counters = (entry.counters || []).map(normalizeCounter).filter(Boolean);
    return [comboKey(entry.target), counters];
  })
);

/**
 * Counter lineups the hero-level rules give one combo: for each rule whose target
 * hero is in the combo (and whose counter hero is not), the best-ranked lineups
 * that field the counter hero and none of the rule's target heroes.
 */
export function getHeroRuleCounters(
  heroes,
  { exclude = new Set(), ranking = baseRankedCombos } = {}
) {
  if (!Array.isArray(heroes) || heroes.length !== 3) return [];
  const inCombo = new Set(heroes);
  const seen = new Set(exclude);
  seen.add(comboKey(heroes));
  const out = [];
  for (const rule of HERO_COUNTER_RULES) {
    if (inCombo.has(rule.counterHero)) continue;
    if (!rule.targetHeroes.some((name) => inCombo.has(name))) continue;
    let added = 0;
    for (const combo of ranking || []) {
      if (added >= HERO_RULE_COUNTER_LIMIT) break;
      const lineup = combo?.heroes;
      if (!Array.isArray(lineup) || lineup.length !== 3) continue;
      if (!lineup.includes(rule.counterHero)) continue;
      if (lineup.some((name) => rule.targetHeroes.includes(name))) continue;
      const key = comboKey(lineup);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(
        normalizeCounter({ heroes: lineup, reason: rule.reason, confidence: rule.confidence })
      );
      added += 1;
    }
  }
  return out;
}

/**
 * Counter lineups the lineup-level rules give one combo: each rule's lineup when
 * the combo fields one of its target heroes and is not that lineup itself.
 */
export function getLineupRuleCounters(heroes, { exclude = new Set() } = {}) {
  if (!Array.isArray(heroes) || heroes.length !== 3) return [];
  const inCombo = new Set(heroes);
  const seen = new Set(exclude);
  seen.add(comboKey(heroes));
  const out = [];
  for (const rule of LINEUP_COUNTER_RULES) {
    if (!rule.targetHeroes.some((name) => inCombo.has(name))) continue;
    const key = comboKey(rule.counter.heroes);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(
      normalizeCounter({
        heroes: rule.counter.heroes,
        troops: rule.counter.troops,
        reason: rule.reason,
        confidence: rule.confidence,
      })
    );
  }
  return out;
}

function copyCounter(counter) {
  return {
    ...counter,
    heroes: [...counter.heroes],
    ...(counter.troops ? { troops: { ...counter.troops } } : {}),
  };
}

export function getCountersForCombo(heroes) {
  if (!Array.isArray(heroes) || heroes.length !== 3) return [];
  const exact = (_lookup.get(comboKey(heroes)) || []).map(copyCounter);
  const exclude = new Set(exact.map((counter) => comboKey(counter.heroes)));
  const lineups = getLineupRuleCounters(heroes, { exclude });
  lineups.forEach((counter) => exclude.add(comboKey(counter.heroes)));
  const ruled = getHeroRuleCounters(heroes, { exclude });
  return [...exact, ...lineups, ...ruled];
}

export function getAllCounterMatchups() {
  return COMBO_COUNTERS.map((entry) => ({
    target: [...entry.target],
    counters: (entry.counters || []).map(normalizeCounter).filter(Boolean),
  }));
}

export function getCombosCounteredByHero(heroName) {
  return getAllCounterMatchups().flatMap((matchup) =>
    matchup.counters
      .filter((counter) => counter.heroes.includes(heroName))
      .map((counter) => ({
        target: [...matchup.target],
        counter: [...counter.heroes],
        reason: counter.reason,
        reasonId: counter.reasonId,
        confidence: counter.confidence,
        confidenceId: counter.confidenceId,
        ...(counter.troops ? { troops: { ...counter.troops } } : {}),
      }))
  );
}

export function getCountersAgainstHero(heroName) {
  return getAllCounterMatchups()
    .filter((matchup) => matchup.target.includes(heroName))
    .flatMap((matchup) =>
      matchup.counters.map((counter) => ({
        target: [...matchup.target],
        counter: [...counter.heroes],
        reason: counter.reason,
        reasonId: counter.reasonId,
        confidence: counter.confidence,
        confidenceId: counter.confidenceId,
        ...(counter.troops ? { troops: { ...counter.troops } } : {}),
      }))
    );
}

export function validateCounterDatabase() {
  const heroNames = new Set(allHeroesData.map((hero) => hero.name));
  const issues = [];

  COMBO_COUNTERS.forEach((entry, entryIndex) => {
    if (!Array.isArray(entry.target) || entry.target.length !== 3) {
      issues.push(`Entry ${entryIndex + 1} has an invalid target combo.`);
    }
    (entry.target || []).forEach((name) => {
      if (!heroNames.has(name))
        issues.push(`Unknown target hero "${name}" in entry ${entryIndex + 1}.`);
    });

    (entry.counters || []).forEach((rawCounter, counterIndex) => {
      const counter = normalizeCounter(rawCounter);
      if (!counter) {
        issues.push(`Entry ${entryIndex + 1}, counter ${counterIndex + 1} is invalid.`);
        return;
      }
      counter.heroes.forEach((name) => {
        if (!heroNames.has(name)) {
          issues.push(
            `Unknown counter hero "${name}" in entry ${entryIndex + 1}, counter ${counterIndex + 1}.`
          );
        }
      });
      if (counter.reason && !counter.reasonId) {
        issues.push(
          `Entry ${entryIndex + 1}, counter ${counterIndex + 1} has no stable reason display ID.`
        );
      }
      if (rawCounter && !Array.isArray(rawCounter) && rawCounter.troops) {
        issues.push(
          ...validateTroopPicks(
            [rawCounter],
            `Entry ${entryIndex + 1}, counter ${counterIndex + 1}`,
            {
              single: true,
            }
          )
        );
      }
      if (counter.confidence && !counter.confidenceId) {
        issues.push(
          `Entry ${entryIndex + 1}, counter ${counterIndex + 1} has no stable confidence display ID.`
        );
      }
    });
  });

  HERO_COUNTER_RULES.forEach((rule, ruleIndex) => {
    [rule.counterHero, ...(rule.targetHeroes || [])].forEach((name) => {
      if (!heroNames.has(name))
        issues.push(`Unknown hero "${name}" in hero rule ${ruleIndex + 1}.`);
    });
    if (!COUNTER_REASON_IDS[rule.reason])
      issues.push(`Hero rule ${ruleIndex + 1} has no stable reason display ID.`);
    if (!COUNTER_CONFIDENCE_IDS[rule.confidence])
      issues.push(`Hero rule ${ruleIndex + 1} has no stable confidence display ID.`);
  });

  LINEUP_COUNTER_RULES.forEach((rule, ruleIndex) => {
    [...(rule.counter?.heroes || []), ...(rule.targetHeroes || [])].forEach((name) => {
      if (!heroNames.has(name))
        issues.push(`Unknown hero "${name}" in lineup rule ${ruleIndex + 1}.`);
    });
    issues.push(
      ...validateTroopPicks([rule.counter], `Lineup rule ${ruleIndex + 1}`, { single: true })
    );
    if (rule.targetHeroes?.some((name) => rule.counter?.heroes?.includes(name)))
      issues.push(`Lineup rule ${ruleIndex + 1} fields one of its own target heroes.`);
    if (!COUNTER_REASON_IDS[rule.reason])
      issues.push(`Lineup rule ${ruleIndex + 1} has no stable reason display ID.`);
    if (!COUNTER_CONFIDENCE_IDS[rule.confidence])
      issues.push(`Lineup rule ${ruleIndex + 1} has no stable confidence display ID.`);
  });

  return issues;
}

const counterValidationIssues = validateCounterDatabase();
if (counterValidationIssues.length) {
  console.warn('Counter database validation issues:', counterValidationIssues);
}
