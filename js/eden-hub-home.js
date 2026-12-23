// The Eden Hub's first screen: the season being played, where this player is in
// the Playbook, and every tool sorted by the job it does.

import { edenHubText } from './i18n/eden-hub-copy.js';

const ICONS = {
  loyalty:
    '<path d="M12 3l8 3v6c0 4.5-3.2 7.6-8 9-4.8-1.4-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5"/>',
  operations:
    '<path d="M9 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3M9 3.5h6v3H9zM8.5 12l1.5 1.5 2.5-3M8.5 17l1.5 1.5 2.5-3M15 12.5h1.5M15 17.5h1.5"/>',
  map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
  pathing:
    '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3.5 3.5 0 0 0 0-7H9a3 3 0 0 1 0-6h6.5"/>',
  playbook:
    '<path d="M12 6c-2-1.6-4.7-2-8-2v14c3.3 0 6 .4 8 2 2-1.6 4.7-2 8-2V4c-3.3 0-6 .4-8 2zM12 6v14"/>',
  bounty: '<path d="M4 8l4 4 4-7 4 7 4-4-1.5 10h-13zM5.5 21h13"/>',
  pdfs: '<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5M12 11v6M9.5 14.5L12 17l2.5-2.5"/>',
  signup:
    '<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.4-3.6 3-5.5 6.5-5.5 1.3 0 2.5.3 3.5.8M18 14v6M15 17h6"/>',
};

const JOBS = [
  { title: 'plan', tools: ['loyalty', 'operations'] },
  { title: 'map', tools: ['map', 'pathing'] },
  { title: 'guides', tools: ['playbook', 'bounty', 'pdfs'] },
];
// The copy keys each tool uses; "pdfs" takes its name from the main catalog.
const COPY = {
  loyalty: 'loyalty',
  operations: 'operations',
  map: 'map',
  pathing: 'routes',
  playbook: 'playbook',
  bounty: 'bounty',
  pdfs: 'pdfs',
};

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ESCAPES[char]);
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

function row({ id, name, hint, href }) {
  const body = `${icon(id)}<span><strong>${escapeHtml(name)}</strong><small>${escapeHtml(hint)}</small></span><em aria-hidden="true"></em>`;
  return href
    ? `<a class="eh-row eh-signup" href="${href}">${body}</a>`
    : `<button type="button" class="eh-row" data-eden-open="${id}">${body}</button>`;
}

function seasonState({ current, upcoming, checked }, copy, siteText) {
  if (current) return { kicker: copy('seasonUnderway'), title: current.label, line: copy('boardLive') };
  if (upcoming) {
    return {
      kicker: copy(upcoming.state === 'active' ? 'seasonUnderway' : 'comingSoon'),
      title: upcoming.label,
      line: copy('boardSoon'),
    };
  }
  return checked
    ? { kicker: copy('comingSoon'), title: copy('nextSeason'), line: copy('boardSoon') }
    : { kicker: '', title: copy('season'), line: siteText('edenSeasonSoonChecking') };
}

// The Playbook owns its ticks and its phases; ask it instead of copying either.
async function fillPlaybook(host, language, copy, siteText) {
  try {
    const { readPlaybookSummary } = await import('./eden-playbook.js');
    const { done, total, phase } = readPlaybookSummary(language);
    const card = host.querySelector('.eh-next');
    if (!card) return;
    let next = copy('playbookDone');
    if (phase && done) next = siteText('edenPlaybookContinue', { phase });
    else if (phase) next = copy('playbookStart', { phase });
    card.querySelector('i').style.setProperty('--p', String((done / total) * 100));
    card.querySelector('b').textContent = `${done}/${total}`;
    card.querySelector('strong').textContent = next;
  } catch (error) {
    // The card still opens the Playbook; it only cannot say how far it got.
    console.warn('[eden-hub] Playbook progress unavailable', error);
  }
}

export function renderEdenHome(panel, { language, siteText, ...season }) {
  const host = panel?.querySelector('#edenHomeRoot');
  if (!host) return;
  const copy = (key, values) => edenHubText(key, language, values);
  const { kicker, title, line } = seasonState(season, copy, siteText);
  const tool = (id) => ({
    id,
    name: id === 'pdfs' ? siteText('hubPdfsTab') : copy(`${COPY[id]}Name`),
    hint: copy(`${COPY[id]}Hint`),
  });
  host.innerHTML = `
    <section class="eh-season">
      <p>${escapeHtml(kicker)}</p>
      <h2>${escapeHtml(title)}</h2>
      <span>${escapeHtml(line)}</span>
      <div class="eh-season-go">
        <button type="button" class="eh-primary" data-eden-open="season">${escapeHtml(copy('seasonBoard'))}</button>
        <button type="button" class="eh-quiet" data-eden-open="previous">${escapeHtml(copy('pastSeasons'))}</button>
      </div>
    </section>
    <button type="button" class="eh-next" data-eden-open="playbook">
      <i><b></b></i>
      <span><small>${escapeHtml(copy('yourPlaybook'))}</small><strong>${escapeHtml(copy('playbookName'))}</strong></span>
      <em aria-hidden="true"></em>
    </button>
    <div class="eh-jobs">${JOBS.map(
      ({ title: job, tools }) =>
        `<section><h3>${escapeHtml(copy(job))}</h3>${tools.map((id) => row(tool(id))).join('')}</section>`
    ).join('')}</div>
    ${row({ id: 'signup', name: copy('signupName'), hint: copy('signupHint'), href: 'eden-signup.html' })}`;
  void fillPlaybook(host, language, copy, siteText);
}
