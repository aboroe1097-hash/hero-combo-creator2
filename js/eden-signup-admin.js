// js/eden-signup-admin.js
//
// The admin side of the Eden-only signup (eden-signup.html): a card inside
// VTS Admin → 2027 Signups that lists every Eden entry, marks the ones that
// match a Competition #13 signup, and exports one combined Eden availability
// list (competition building-hit hours plus Eden form hours) for team building.
//
// Entries are read straight from Firestore (`eden_signups/{round}/entries`,
// admin-only list in firestore.rules). Deleting an entry is an admin write.

import { slotToGameClock } from './competition-schedule.js';
import { competitionNameKey } from './competition-growth.js';
import {
  EDEN_SIGNUP_ROUND,
  EDEN_SIGNUP_ROUND_LABEL,
  EDEN_SIGNUP_SLOTS,
  edenSignupCollectionPath,
  edenSignupPath,
  formatSlotWindows,
} from './eden-signup-model.js';

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function slotList(value) {
  return Array.isArray(value) ? value.filter((slot) => EDEN_SIGNUP_SLOTS.includes(slot)) : [];
}

function millis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.seconds === 'number') return value.seconds * 1000;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function compactPower(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return '';
  if (number >= 1e9) return `${Number((number / 1e9).toFixed(2))}B`;
  if (number >= 1e6) return `${Number((number / 1e6).toFixed(1))}M`;
  if (number >= 1e3) return `${Number((number / 1e3).toFixed(1))}K`;
  return String(number);
}

function signupHits(signup) {
  return slotList(signup?.commitment?.buildingHitSlots);
}

function signupPower(signup) {
  const value = Number(signup?.stats?.totalCastlePower);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Eden entries matched against the season's Competition #13 signups.
 *
 * - An entry whose name (aliases resolved, case and "(VTS)" ignored) equals a
 *   competition signup gets `competition` set to that signup.
 * - Two entries with the same player ID, or the same name, are one player who
 *   sent the form twice (another phone, cleared data): the newest stays the
 *   entry, the older ones are marked `duplicateOf`.
 */
export function buildEdenSignupRoster({ entries = [], signups = [] } = {}) {
  const byName = new Map();
  for (const signup of signups) {
    const key = competitionNameKey(signup?.gameName);
    if (key && !byName.has(key)) byName.set(key, signup);
  }
  const sorted = [...entries].sort(
    (left, right) => millis(right.updatedAt) - millis(left.updatedAt)
  );
  const seen = new Map();
  const rows = sorted.map((entry) => {
    const nameKey = competitionNameKey(entry.gameName);
    const idKey = String(entry.gameId || '').toUpperCase();
    const keys = [idKey && `id:${idKey}`, nameKey && `name:${nameKey}`].filter(Boolean);
    const original = keys.map((key) => seen.get(key)).find(Boolean) || null;
    if (!original) for (const key of keys) seen.set(key, entry);
    return {
      entry,
      nameKey,
      competition: (nameKey && byName.get(nameKey)) || null,
      duplicateOf: original,
    };
  });
  return rows.sort(
    (left, right) =>
      Number(Boolean(left.duplicateOf)) - Number(Boolean(right.duplicateOf)) ||
      String(left.entry.gameName || '').localeCompare(String(right.entry.gameName || ''), 'en', {
        sensitivity: 'base',
      })
  );
}

/**
 * One row per player who is available for Eden: every Competition #13 signup
 * with building-hit hours, plus every Eden entry. A player in both keeps one
 * row; their Eden form hours win, because that form asked about Eden.
 */
export function buildEdenAvailability({ entries = [], signups = [] } = {}) {
  const roster = buildEdenSignupRoster({ entries, signups });
  const rows = [];
  const covered = new Set();
  for (const row of roster) {
    if (row.duplicateOf) continue;
    const { entry, competition } = row;
    if (competition) covered.add(competition);
    rows.push({
      gameName: entry.gameName || '',
      gameId: entry.gameId || '',
      state: entry.state ?? '',
      alliance: entry.alliance || '',
      source: competition ? 'Eden form + Competition' : 'Eden form',
      hours: slotList(entry.activeSlots),
      totalPower: Number.isSafeInteger(entry.totalPower)
        ? entry.totalPower
        : signupPower(competition),
      note: entry.note || '',
    });
  }
  for (const signup of signups) {
    if (covered.has(signup)) continue;
    const hours = signupHits(signup);
    if (!hours.length) continue;
    rows.push({
      gameName: signup.gameName || '',
      gameId: '',
      state: signup?.commitment?.currentState || '1097',
      alliance: 'VTS',
      source: 'Competition',
      hours,
      totalPower: signupPower(signup),
      note: '',
    });
  }
  return rows.sort((left, right) =>
    String(left.gameName).localeCompare(String(right.gameName), 'en', { sensitivity: 'base' })
  );
}

function csvCell(value) {
  let text = String(value ?? '');
  // A leading = + - @ would run as a formula in a spreadsheet.
  if (/^[=+\-@\t\r]/u.test(text)) text = `'${text}`;
  return /[",\n\r]/u.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function edenAvailabilityCsv(rows) {
  const header = [
    'Game name',
    'Player ID',
    'State',
    'Alliance',
    'Source',
    'Eden hours (game time)',
    'Hours',
    'Active slots',
    'Total power',
    'Note',
  ];
  const lines = rows.map((row) =>
    [
      row.gameName,
      row.gameId,
      row.state,
      row.alliance,
      row.source,
      formatSlotWindows(row.hours),
      row.hours.length,
      row.hours.join(' '),
      row.totalPower ?? '',
      row.note,
    ]
      .map(csvCell)
      .join(',')
  );
  return [header.map(csvCell).join(','), ...lines].join('\r\n');
}

function hourStrip(slots) {
  const chosen = new Set(slotList(slots));
  if (!chosen.size) return '—';
  const cells = EDEN_SIGNUP_SLOTS.map((slot) => {
    const clock = slotToGameClock(slot);
    return `<span class="dash-boh-hour${chosen.has(slot) ? ' is-on' : ''}" title="${esc(
      clock
    )}">${esc(clock.slice(0, 2))}</span>`;
  }).join('');
  const label = `${formatSlotWindows([...chosen])} · ${chosen.size} h`;
  return `<div class="dash-boh-hits" role="img" aria-label="${esc(
    `Eden hours: ${label}`
  )}"><span class="dash-boh-hits-label">${esc(label)}</span><span class="dash-boh-hours">${cells}</span></div>`;
}

function statusChip(row) {
  if (row.duplicateOf) {
    return `<span class="dash-eden-signup-chip is-muted">Sent again · older copy</span>`;
  }
  if (row.competition) {
    const hits = signupHits(row.competition);
    const same =
      hits.length &&
      hits.length === slotList(row.entry.activeSlots).length &&
      hits.every((slot) => row.entry.activeSlots.includes(slot));
    return `<span class="dash-eden-signup-chip is-linked">Also in ${esc(
      EDEN_SIGNUP_ROUND_LABEL
    )}</span>${
      hits.length && !same
        ? `<span class="dash-eden-signup-chip is-warn">Competition hours: ${esc(
            formatSlotWindows(hits)
          )}</span>`
        : ''
    }`;
  }
  if (row.entry.inCompetition) {
    return `<span class="dash-eden-signup-chip is-warn">Says they joined the competition, no match found</span>`;
  }
  return `<span class="dash-eden-signup-chip">Eden only</span>`;
}

export function renderEdenSignupRows(roster, { canDelete = false } = {}) {
  if (!roster.length) {
    return `<div class="dash-empty">No Eden signups yet. Share eden-signup.html with the alliances joining Eden.</div>`;
  }
  // A list of compact rows rather than a wide table, so a phone shows the
  // name, chips and the 24-hour strip without sideways scrolling.
  const rows = roster
    .map((row) => {
      const { entry } = row;
      const where = [
        entry.state ? `State ${entry.state}` : '',
        entry.alliance || '',
        entry.gameId ? `ID ${entry.gameId}` : '',
      ].filter(Boolean);
      const power = compactPower(entry.totalPower) || compactPower(signupPower(row.competition));
      return `<li class="dash-eden-signup-row${row.duplicateOf ? ' is-duplicate' : ''}">
        <div class="dash-eden-signup-head">
          <strong class="dash-eden-signup-name">${esc(entry.gameName || entry.uid)}</strong>${
            power ? `<span class="dash-eden-signup-power">${esc(power)}</span>` : ''
          }${
            canDelete
              ? `<button class="dash-btn dash-btn-danger dash-eden-signup-delete" type="button" data-eden-signup-delete="${esc(
                  entry.uid
                )}" data-eden-signup-name="${esc(entry.gameName || '')}">Delete</button>`
              : ''
          }
        </div>
        <div class="dash-eden-signup-meta">${esc(where.join(' · '))}</div>
        <div class="dash-eden-signup-chips">${statusChip(row)}</div>
        ${hourStrip(entry.activeSlots)}
        ${entry.note ? `<div class="dash-eden-signup-meta">“${esc(entry.note)}”</div>` : ''}
      </li>`;
    })
    .join('');
  return `<ul class="dash-eden-signup-list">${rows}</ul>`;
}

function summary(roster, availability) {
  const live = roster.filter((row) => !row.duplicateOf);
  const linked = live.filter((row) => row.competition).length;
  const outside = live.filter((row) => Number(row.entry.state) !== 1097).length;
  return `<p class="dash-card-subtitle">${esc(
    `${live.length} Eden signups · ${linked} also in the competition · ${outside} from other states · ${availability.length} players available for Eden in total`
  )}</p>`;
}

/**
 * Draws the card into `host`. `snapshot` is the 2027 Signups snapshot with
 * `edenSignups` ({ round, entries } or { error }) added.
 */
export function renderEdenSignupsCard(host, snapshot = {}, { canDelete = false } = {}) {
  if (!host) return;
  const eden = snapshot.edenSignups || {};
  const signups = Array.isArray(snapshot.signups) ? snapshot.signups : [];
  const body = host.querySelector('[data-eden-signups-body]');
  if (!body) return;
  if (eden.error) {
    body.innerHTML = `<div class="dash-empty" role="alert">Eden signups could not be read. If this is the first time, the Firestore rules for eden_signups may not be deployed yet.</div>`;
    return;
  }
  const entries = Array.isArray(eden.entries) ? eden.entries : [];
  const roster = buildEdenSignupRoster({ entries, signups });
  const availability = buildEdenAvailability({ entries, signups });
  body.innerHTML = `${summary(roster, availability)}${renderEdenSignupRows(roster, { canDelete })}`;
  host.edenAvailability = availability;
}

export async function loadEdenSignups({ firestore, db }, round = EDEN_SIGNUP_ROUND) {
  const snapshot = await firestore.getDocs(
    firestore.collection(db, edenSignupCollectionPath(round))
  );
  return {
    round,
    entries: snapshot.docs.map((doc) => ({ uid: doc.id, ...doc.data() })),
  };
}

export async function deleteEdenSignup({ firestore, db }, uid, round = EDEN_SIGNUP_ROUND) {
  const id = String(uid || '').trim();
  if (!id || id.includes('/')) throw new Error('An entry is required.');
  await firestore.deleteDoc(firestore.doc(db, edenSignupPath(round, id)));
}

export function downloadEdenAvailabilityCsv(rows, round = EDEN_SIGNUP_ROUND) {
  const blob = new Blob([`\ufeff${edenAvailabilityCsv(rows)}`], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `eden-availability-${round}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
