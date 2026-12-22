import { VTS_GUIDE_KNOWLEDGE, VTS_GUIDE_KNOWLEDGE_VERSION } from './vts-guide-knowledge.js';
import { COMMUNITY_KNOWLEDGE, COMMUNITY_KNOWLEDGE_VERSION } from './community-knowledge.js';
import {
  boundedInteger,
  boundedString,
  normalizeLookupToken,
  rejectUnknownArguments,
  requirePlainArguments,
} from './tool-utils.js';

// Community shorthand expanded into the canonical dataset vocabulary so slang
// queries ("dm set", "spec towers", "boh signup") still retrieve entries.
const QUERY_ALIASES = Object.freeze({
  dm: ['dragon', 'master'],
  ac: ['alliance', 'center'],
  boh: ['battlefield', 'honor'],
  allstar: ['all', 'star'],
  spec: ['specialization'],
  specs: ['specialization'],
  cop: ['clash', 'provinces'],
  f2p: ['free'],
  p2w: ['paid'],
  roc: ['reign', 'chaos'],
  dok: ['duel', 'kings'],
  newbie: ['beginner'],
  heal: ['healing'],
  heals: ['healing'],
  healing: ['heal'],
  infantry: ['footmen'],
  farms: ['farm'],
  artifact: ['artifacts'],
  runes: ['rune'],
  poisoned: ['poison'],
  silenced: ['silence'],
});

// Question words match almost every entry, so they would drown out the real topic.
const STOP_WORDS = new Set(
  'a about an and any are as at be best but by can do does for from get give has have how i if in into is it me my of on or our should so some tell than that the their them then there they this to up us use want was we what when where which who why will with would you your'.split(
    ' '
  )
);

// VTS guides come first when both match equally well: they are what the alliance
// itself wrote. Everything else is ordered by relevance, then by date.
const KNOWLEDGE = Object.freeze([
  ...VTS_GUIDE_KNOWLEDGE.map((entry) => ({ entry, origin: 'vts_guide' })),
  ...COMMUNITY_KNOWLEDGE.map((entry) => ({ entry, origin: 'community' })),
]);

function queryTokens(value) {
  const base = normalizeLookupToken(value)
    .split(' ')
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
  const expanded = base.flatMap((token) => QUERY_ALIASES[token] || []);
  return [...new Set([...base, ...expanded])];
}

function searchableText(entry) {
  return normalizeLookupToken(
    [
      entry.topic,
      entry.title,
      entry.season,
      entry.phase,
      entry.targetSeason,
      entry.summary,
      ...entry.guidance,
      ...entry.tags,
    ].join(' ')
  );
}

function entrySeasonLabels(entry) {
  const phaseLabels = String(entry.phase || '').match(/\b(?:S|X)\d+\b/giu) || [];
  return new Set(
    [entry.season, entry.targetSeason, ...phaseLabels]
      .filter(Boolean)
      .map((value) => String(value).toUpperCase())
  );
}

function relevance(entry, normalizedQuery, tokens) {
  const haystack = searchableText(entry);
  const haystackTokens = new Set(queryTokens(haystack));
  const titleTokens = new Set(queryTokens(entry.title));
  const tagTokens = new Set(entry.tags.flatMap((tag) => queryTokens(tag)));
  let score = haystack.includes(normalizedQuery) ? 12 : 0;
  for (const token of tokens) {
    if (titleTokens.has(token)) score += 5;
    if (tagTokens.has(token)) score += 4;
    if (haystackTokens.has(token)) score += 1;
  }
  return score;
}

// Seasons run S0 to S4, then X1 onward. As one number line, S0 is 0 and X1 is 5.
function seasonNumber(label) {
  const [, letter, digits] = /^(S|X)(\d+)$/u.exec(label) || [];
  if (!letter) return null;
  return letter === 'S' ? Number(digits) : Number(digits) + 4;
}

/** Whether an entry applies to a season: "All", "X seasons", "SX+", "S3+" or "X28-X30". */
function matchesSeason(entry, season) {
  if (entry.season === 'All' || entrySeasonLabels(entry).has(season)) return true;
  const wanted = seasonNumber(season);
  if (wanted === null) return false;
  if (entry.season === 'X seasons' || entry.season === 'SX+') return wanted >= 5;
  const [, from, to] = /^([SX]\d+)(?:\+|-([SX]\d+))$/u.exec(entry.season) || [];
  if (!from) return false;
  return wanted >= seasonNumber(from) && (!to || wanted <= seasonNumber(to));
}

function publicEntry({ entry, origin }) {
  return {
    id: entry.id,
    origin,
    ...(origin === 'community'
      ? {
          sources: [...entry.sources],
          ...(entry.sourceNote ? { sourceNote: entry.sourceNote } : {}),
        }
      : {}),
    topic: entry.topic,
    title: entry.title,
    season: entry.season,
    phase: entry.phase || null,
    targetSeason: entry.targetSeason || null,
    sourceDate: entry.sourceDate,
    status: entry.status,
    requiresCurrentConfirmation: entry.requiresCurrentConfirmation,
    summary: entry.summary,
    guidance: [...entry.guidance],
  };
}

// One tool result is capped at 8 KB; drop the least relevant entries before that.
const MAX_ENTRY_BYTES = 6500;
function withinSize(selected) {
  let used = 0;
  return selected.filter((entry, index) => {
    used += new TextEncoder().encode(JSON.stringify(entry)).length;
    return index === 0 || used <= MAX_ENTRY_BYTES;
  });
}

export function getVtsGuideContextAdapter(rawArguments) {
  const args = requirePlainArguments(rawArguments);
  rejectUnknownArguments(args, ['query', 'season', 'limit']);
  const query = boundedString(args.query, 'query', { maximum: 120 });
  const normalizedQuery = normalizeLookupToken(query);
  const tokens = queryTokens(query);
  const season =
    args.season === undefined
      ? null
      : boundedString(args.season, 'season', { maximum: 20 }).toUpperCase().replace(/^SX/u, 'X');
  const limit =
    args.limit === undefined ? 3 : boundedInteger(args.limit, 'limit', { minimum: 1, maximum: 5 });

  const ranked = KNOWLEDGE.map(({ entry, origin }, index) => ({
    entry,
    origin,
    index,
    score: relevance(entry, normalizedQuery, tokens),
  }))
    .filter(({ entry, score }) => score > 0 && (!season || matchesSeason(entry, season)))
    .sort(
      (left, right) =>
        right.score - left.score ||
        (left.origin === right.origin ? 0 : left.origin === 'vts_guide' ? -1 : 1) ||
        right.entry.sourceDate.localeCompare(left.entry.sourceDate) ||
        left.index - right.index
    );
  const selected = withinSize(ranked.slice(0, limit).map(publicEntry));
  const warnings = [
    'Guide entries are curated public extracts, not live orders.',
    ...(selected.some((entry) => entry.origin === 'community')
      ? [
          'Entries with origin community come from public guides VTS has not tested. Name the source and date.',
        ]
      : []),
    ...(selected.some((entry) => entry.requiresCurrentConfirmation)
      ? [
          'Confirm dated strategy or policy against the latest in-game mail or leadership announcement.',
        ]
      : []),
  ];

  return {
    data: {
      query,
      season,
      knowledgeVersion: VTS_GUIDE_KNOWLEDGE_VERSION,
      communityKnowledgeVersion: COMMUNITY_KNOWLEDGE_VERSION,
      entries: selected,
      noMatch: selected.length === 0,
      // Only worth its size when nothing matched and another search is needed.
      ...(selected.length ? {} : { availableTopics: KNOWLEDGE.map(({ entry }) => entry.topic) }),
    },
    meta: {
      sourceId: 'vts-curated-guide-knowledge',
      asOf: selected.reduce(
        (latest, entry) => (!latest || entry.sourceDate > latest ? entry.sourceDate : latest),
        null
      ),
      filters: { query, season, limit },
      truncated: ranked.length > selected.length,
      completeness: selected.length > 0 ? 'partial' : 'unknown',
      warnings,
    },
  };
}
