// What an answer shows besides its words: how solid its facts are, and the lineup it
// talked about. Everything here is read from the tool results, never from the model's
// text, so a badge cannot claim more than the tools returned.

const COUNTER_TOOLS = new Set(['get_combo_counters', 'analyze_lineup']);
const GUIDE_TOOL = 'get_vts_guide_context';
const SOFT_VERDICT = /_(?:soft|listed|rule)$/u;

function toolName(result) {
  return String(result?.name || result?.meta?.tool || '');
}

function newest(first, second) {
  return second && (!first || second > first) ? second : first;
}

function lineupUsesCommunitySkills(lineup) {
  return Boolean(lineup?.skillsFromCommunity?.length);
}

/**
 * The kinds of evidence behind an answer, strongest first:
 * tested (a recorded fight), site (the site's own data), rule (a general rule or an
 * untested list), community (a public guide, with the date of the newest one used).
 */
export function deriveEvidence(results) {
  const kinds = new Set();
  let communityDate = '';
  for (const result of Array.isArray(results) ? results : []) {
    if (!result?.ok) continue;
    const name = toolName(result);
    const data = result.data || {};
    if (name === GUIDE_TOOL) {
      for (const entry of data.entries || []) {
        if (entry.origin === 'community') {
          kinds.add('community');
          communityDate = newest(communityDate, String(entry.sourceDate || ''));
        } else kinds.add('site');
      }
      continue;
    }
    kinds.add('site');
    if (
      Array.isArray(data.heroes) &&
      data.heroes.some((hero) => hero?.skillSource === 'community')
    ) {
      kinds.add('community');
    }
    if (lineupUsesCommunitySkills(data.lineup) || lineupUsesCommunitySkills(data.changedLineup)) {
      kinds.add('community');
    }
    if (!COUNTER_TOOLS.has(name)) continue;
    const verdict = String(data.versusEnemy?.verdict || '');
    if (verdict.endsWith('_recorded')) kinds.add('tested');
    if (SOFT_VERDICT.test(verdict)) kinds.add('rule');
    if (name === 'get_combo_counters') {
      const partial = (data.counteredLineups || []).flatMap((row) => row.counters || []);
      for (const counter of [...(data.counters || []), ...partial]) {
        kinds.add(counter?.evidence === 'recorded_test' ? 'tested' : 'rule');
      }
    }
  }
  return ['tested', 'site', 'rule', 'community']
    .filter((kind) => kinds.has(kind))
    .map((kind) => (kind === 'community' ? { kind, date: communityDate } : { kind }));
}

function side(lineup, label) {
  const rows = ['Front', 'Middle', 'Back'].map((row) => {
    const hero = String(lineup?.positions?.[row] || '');
    return { row: row.toLowerCase(), hero, troop: String(lineup?.troops?.[hero] || '') };
  });
  if (rows.some((entry) => !entry.hero)) return null;
  const rank = Number.isInteger(lineup.siteRank?.position)
    ? { position: lineup.siteRank.position, total: lineup.siteRank.outOf }
    : null;
  return { label, rows, rank, ranked: true };
}

/** The last lineup an answer judged, as one or two sides ready to draw. */
export function deriveLineupCard(results) {
  const checked = (Array.isArray(results) ? results : []).filter(
    (result) => result?.ok && toolName(result) === 'analyze_lineup'
  );
  const data = checked.at(-1)?.data;
  if (!data) return null;
  const changed = data.changedLineup ? side(data.changedLineup, 'after') : null;
  const enemyHeroes = data.enemy?.heroes;
  const hasEnemy = Array.isArray(enemyHeroes) && enemyHeroes.length === 3;
  const own = side(data.lineup, changed ? 'before' : hasEnemy ? 'yours' : '');
  if (!own) return null;
  if (changed) {
    changed.rows.forEach((entry, index) => {
      const previous = own.rows[index];
      entry.changed = entry.hero !== previous.hero || entry.troop !== previous.troop;
    });
    return { sides: [own, changed] };
  }
  if (!hasEnemy) return { sides: [own] };
  const rows = ['front', 'middle', 'back'];
  const enemy = {
    label: 'enemy',
    rows: enemyHeroes.map((hero, index) => ({
      row: rows[index],
      hero: String(hero),
      troop: String(data.enemy.troops?.[hero] || ''),
    })),
    rank: null,
    ranked: false,
  };
  return { sides: [own, enemy] };
}

export function formatEvidenceDate(value, language) {
  const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?/u.exec(String(value || ''));
  if (!match) return '';
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1));
  try {
    return new Intl.DateTimeFormat(language, {
      year: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return `${match[1]}-${match[2]}`;
  }
}

function textElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

/** Which way to set a text: any Arabic or Hebrew letter wins, because hero names are Latin. */
export function textDirection(text) {
  return /[\u0590-\u08FF]/u.test(String(text || '')) ? 'rtl' : 'ltr';
}

export function createEvidence(evidence, sources, translate, language) {
  const group = document.createElement('div');
  group.className = 'ai-trust';
  group.append(textElement('span', 'ai-trust-label', translate('ai.trust.label', 'Based on')));
  for (const { kind, date } of evidence) {
    let label = translate(`ai.trust.${kind}`, kind, {
      date: formatEvidenceDate(date, language),
    });
    // A hero skill read from a public site carries no guide date.
    if (kind === 'community' && !date) label = label.replace(/[,،，、\s]+$/u, '');
    const badge = textElement('span', `ai-trust-badge ai-trust-badge--${kind}`, label);
    group.append(badge);
  }
  for (const source of sources) {
    group.append(textElement('span', 'ai-trust-source', source.label));
  }
  return group;
}

export function createLineupCard(card, translate, portraits = new Map()) {
  const figure = document.createElement('div');
  figure.className = 'ai-lineup';
  figure.dataset.sides = String(card.sides.length);
  card.sides.forEach((entry, sideIndex) => {
    const column = document.createElement('section');
    column.className = `ai-lineup-side${entry.label ? ` ai-lineup-side--${entry.label}` : ''}`;
    if (entry.label) {
      column.append(textElement('h4', 'ai-lineup-title', translate(`ai.lineup.${entry.label}`)));
    }
    const list = document.createElement('ul');
    for (const { row, hero, troop, changed } of entry.rows) {
      const item = document.createElement('li');
      if (changed) item.className = 'is-changed';
      const portrait = portraits.get(hero);
      if (portrait) {
        const image = document.createElement('img');
        image.src = portrait;
        image.alt = '';
        image.width = 40;
        image.height = 40;
        image.loading = 'lazy';
        image.decoding = 'async';
        item.append(image);
      }
      const copy = document.createElement('span');
      copy.className = 'ai-lineup-hero';
      const rowLabel = textElement('span', 'ai-lineup-row', translate(`ai.lineup.${row}`));
      const name = textElement('strong', '', hero);
      name.dir = 'ltr';
      copy.append(rowLabel, name);
      if (troop) copy.append(textElement('small', '', translate(`troop${troop}`, troop)));
      item.append(copy);
      list.append(item);
    }
    column.append(list);
    if (entry.ranked) {
      column.append(
        textElement(
          'p',
          'ai-lineup-rank',
          entry.rank
            ? translate('ai.lineup.rank', undefined, {
                rank: entry.rank.position,
                total: entry.rank.total,
              })
            : translate('ai.lineup.unranked')
        )
      );
    }
    if (entry.label !== 'enemy') {
      const use = textElement(
        'button',
        'ai-answer-action',
        translate('ai.action.useGenerator', 'Use in Generator')
      );
      use.type = 'button';
      use.dataset.aiLineupSide = String(sideIndex);
      use.setAttribute(
        'aria-label',
        `${use.textContent}: ${entry.rows.map((row) => row.hero).join(', ')}`
      );
      column.append(use);
    }
    figure.append(column);
  });
  return figure;
}

let portraitsPromise = null;

/** Hero portraits by name, loaded only once an answer has a lineup to show. */
export function loadHeroPortraits() {
  portraitsPromise ||= import('../heroes-data.js')
    .then(
      ({ allHeroesData }) => new Map(allHeroesData.map((hero) => [hero.name, hero.imageUrl || '']))
    )
    .catch(() => {
      portraitsPromise = null;
      return new Map();
    });
  return portraitsPromise;
}
