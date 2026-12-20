// Eden-only signup: the short form for players who are not in the
// Competition #13 signup (merging alliances, other states, and VTS members who
// skipped the competition). It asks for who the player is and the game-time
// hours they are active in Eden, and nothing else.
//
// One document per signed-in (anonymous) account:
//   eden_signups/{round}/entries/{uid}
// firestore.rules validates the same shape as buildEdenSignupDocument below.
// Members may create and correct their own entry; only admins read the list.

import { COMPETITION_BUILDING_HIT_SLOTS } from './competition-schedule.js';
import { GAME_TIME_UTC_OFFSET_MINUTES } from './game-time.js';

/** The Eden round entries go into. Change it when the next round opens. */
export const EDEN_SIGNUP_ROUND = 'competition-13';
export const EDEN_SIGNUP_ROUND_LABEL = 'Competition #13';
export const EDEN_SIGNUP_COLLECTION = 'eden_signups';
export const EDEN_SIGNUP_SOURCE = 'eden-signup-form';
export const EDEN_SIGNUP_SCHEMA_VERSION = 1;
export const EDEN_SIGNUP_ROUND_PATTERN = /^competition-[1-9][0-9]{0,3}$/u;

/** '+0' … '+23': the same hour keys as Competition #13 building hits. */
export const EDEN_SIGNUP_SLOTS = COMPETITION_BUILDING_HIT_SLOTS;
export const EDEN_SIGNUP_MAX_WINDOWS = 3;

export const EDEN_SIGNUP_LIMITS = Object.freeze({
  gameName: 40,
  alliance: 40,
  note: 200,
  stateMin: 1,
  stateMax: 99999,
  powerMax: 100_000_000_000_000,
});

export const EDEN_SIGNUP_GAME_ID_PATTERN = /^[A-Za-z0-9]{4,20}$/u;

export function edenSignupPath(round, uid) {
  return `${EDEN_SIGNUP_COLLECTION}/${round}/entries/${uid}`;
}

export function edenSignupCollectionPath(round) {
  return `${EDEN_SIGNUP_COLLECTION}/${round}/entries`;
}

// Control characters and zero-width marks never belong in a name; everything
// else (symbols, accents, Arabic, "~Sarafina~") stays as the player typed it.
// eslint-disable-next-line no-control-regex
const INVISIBLE = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2064\ufeff]/gu;

export function cleanEdenText(value, max) {
  const text = String(value ?? '')
    .replace(INVISIBLE, '')
    .replace(/\s+/gu, ' ')
    .trim();
  return Array.from(text).slice(0, max).join('');
}

function hourOf(value) {
  const raw = String(value ?? '')
    .trim()
    .replace(/^\+/u, '');
  if (!/^\d{1,2}$/u.test(raw)) return null;
  const hour = Number(raw);
  return hour >= 0 && hour <= 23 ? hour : null;
}

/**
 * The hours a window covers. `from` is the first active hour and `to` the
 * hour the player stops, so 02:00 → 18:00 is the 16 hours +2 … +17. A window
 * whose end is before its start runs past midnight game time; from == to is
 * the whole day.
 */
export function windowToSlots(from, to) {
  const start = hourOf(from);
  const end = hourOf(to);
  if (start === null || end === null) return [];
  const length = end === start ? 24 : (end - start + 24) % 24;
  return Array.from({ length }, (_, index) => `+${(start + index) % 24}`);
}

/** Every chosen hour across windows, once each, in clock order. */
export function windowsToSlots(windows = [], allDay = false) {
  if (allDay) return [...EDEN_SIGNUP_SLOTS];
  const chosen = new Set();
  for (const window of windows.slice(0, EDEN_SIGNUP_MAX_WINDOWS)) {
    for (const slot of windowToSlots(window?.from, window?.to)) chosen.add(slot);
  }
  return EDEN_SIGNUP_SLOTS.filter((slot) => chosen.has(slot));
}

/**
 * Slots back to readable runs: ['+2', … '+17'] → [{ from: 2, to: 18 }].
 * A run that wraps past +23 comes back as one window.
 */
export function slotsToWindows(slots = []) {
  const hours = new Set();
  for (const slot of Array.isArray(slots) ? slots : []) {
    const hour = hourOf(slot);
    if (hour !== null) hours.add(hour);
  }
  if (hours.size === 0) return [];
  if (hours.size === 24) return [{ from: 0, to: 0, allDay: true }];
  // Start the scan just after a quiet hour so a run over midnight stays whole.
  let first = 0;
  while (hours.has(first)) first += 1;
  const windows = [];
  let current = null;
  for (let step = 1; step <= 24; step += 1) {
    const hour = (first + step) % 24;
    if (hours.has(hour)) {
      if (!current) current = { from: hour, to: (hour + 1) % 24 };
      else current.to = (hour + 1) % 24;
    } else if (current) {
      windows.push(current);
      current = null;
    }
  }
  if (current) windows.push(current);
  return windows.sort((left, right) => left.from - right.from);
}

export function formatHour(hour) {
  return `${String(hour).padStart(2, '0')}:00`;
}

/** "02:00–18:00, 20:00–22:00" (game time). */
export function formatSlotWindows(slots) {
  const windows = slotsToWindows(slots);
  if (windows.length === 1 && windows[0].allDay) return 'All day';
  return windows.map((window) => `${formatHour(window.from)}–${formatHour(window.to)}`).join(', ');
}

/** A game-time hour as the viewer's local clock, e.g. 02:00 game → "06:00". */
export function gameHourToLocalClock(hour, { now = new Date(), locale, timeZone } = {}) {
  const base = new Date(now.getTime() + GAME_TIME_UTC_OFFSET_MINUTES * 60_000);
  const utcMs =
    Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate(), hour, 0) -
    GAME_TIME_UTC_OFFSET_MINUTES * 60_000;
  const options = { hour: '2-digit', minute: '2-digit', hour12: false };
  if (timeZone) options.timeZone = timeZone;
  return new Intl.DateTimeFormat(locale, options).format(new Date(utcMs));
}

function parsePower(value) {
  const digits = String(value ?? '').replace(/[\s,._']/gu, '');
  if (!digits) return { value: null, valid: true };
  if (!/^\d+$/u.test(digits)) return { value: null, valid: false };
  const number = Number(digits);
  if (!Number.isSafeInteger(number) || number > EDEN_SIGNUP_LIMITS.powerMax) {
    return { value: null, valid: false };
  }
  return { value: number, valid: true };
}

/**
 * Check the form values. Returns { values, problems }: problems is a list of
 * field keys ('gameName', 'gameId', 'state', 'alliance', 'activeSlots',
 * 'totalPower', 'windows') and is empty when the entry can be saved.
 */
export function validateEdenSignupInput(input = {}) {
  const problems = [];
  const gameName = cleanEdenText(input.gameName, EDEN_SIGNUP_LIMITS.gameName);
  if (!gameName) problems.push('gameName');

  const gameId = String(input.gameId ?? '')
    .replace(/\s+/gu, '')
    .toUpperCase();
  if (!EDEN_SIGNUP_GAME_ID_PATTERN.test(gameId)) problems.push('gameId');

  const stateText = String(input.state ?? '').replace(/[^\d]/gu, '');
  const state = stateText ? Number(stateText) : NaN;
  if (
    !Number.isSafeInteger(state) ||
    state < EDEN_SIGNUP_LIMITS.stateMin ||
    state > EDEN_SIGNUP_LIMITS.stateMax
  ) {
    problems.push('state');
  }

  const alliance = cleanEdenText(input.alliance, EDEN_SIGNUP_LIMITS.alliance);
  if (!alliance) problems.push('alliance');

  const windows = Array.isArray(input.windows) ? input.windows : [];
  const allDay = input.allDay === true;
  if (!allDay && windows.some((window) => windowToSlots(window?.from, window?.to).length === 0)) {
    problems.push('windows');
  }
  const activeSlots = windowsToSlots(windows, allDay);
  if (activeSlots.length === 0) problems.push('activeSlots');

  const power = parsePower(input.totalPower);
  if (!power.valid) problems.push('totalPower');

  const note = cleanEdenText(input.note, EDEN_SIGNUP_LIMITS.note);

  return {
    values: {
      gameName,
      gameId,
      state: Number.isSafeInteger(state) ? state : null,
      alliance,
      activeSlots,
      totalPower: power.value,
      inCompetition: input.inCompetition === true,
      note,
    },
    problems: [...new Set(problems)],
  };
}

/**
 * The Firestore document. `timestamps` supplies the write-time sentinels:
 * { createdAt, updatedAt } (createdAt is the stored value on an update).
 */
export function buildEdenSignupDocument({ round, uid, values, timestamps }) {
  const document = {
    schemaVersion: EDEN_SIGNUP_SCHEMA_VERSION,
    round,
    uid,
    gameName: values.gameName,
    gameId: values.gameId,
    state: values.state,
    alliance: values.alliance,
    activeSlots: [...values.activeSlots],
    inCompetition: values.inCompetition === true,
    source: EDEN_SIGNUP_SOURCE,
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
  };
  if (Number.isSafeInteger(values.totalPower)) document.totalPower = values.totalPower;
  if (values.note) document.note = values.note;
  return document;
}

/** A saved entry back to form values (for "edit my signup"). */
export function edenSignupToFormValues(entry = {}) {
  const windows = slotsToWindows(entry.activeSlots);
  const allDay = windows.length === 1 && windows[0].allDay === true;
  return {
    gameName: String(entry.gameName || ''),
    gameId: String(entry.gameId || ''),
    state: Number.isSafeInteger(entry.state) ? String(entry.state) : '',
    alliance: String(entry.alliance || ''),
    totalPower: Number.isSafeInteger(entry.totalPower) ? String(entry.totalPower) : '',
    inCompetition: entry.inCompetition === true,
    note: String(entry.note || ''),
    allDay,
    windows: allDay ? [] : windows.map(({ from, to }) => ({ from, to })),
  };
}
