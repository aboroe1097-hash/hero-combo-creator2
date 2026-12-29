// Eden / ROC game time — 06:00 UAE (Asia/Dubai) = 00:00 game time
export const GAME_DAY_START_UAE_HOUR = 6;
export const UAE_TIMEZONE = 'Asia/Dubai';
// Dubai is a fixed UTC+4 (no daylight saving time).
export const UAE_UTC_OFFSET_MINUTES = 4 * 60;
// Game midnight is 06:00 in Dubai, so game time is UTC+4 minus 6 h = UTC−2.
// This is the single source of truth for the game-time offset; the
// Competition #12 schedule (js/competition-schedule.js) and the member page
// (js/vts-score-competition.js) derive their conversions from it.
export const GAME_TIME_UTC_OFFSET_MINUTES =
  UAE_UTC_OFFSET_MINUTES - GAME_DAY_START_UAE_HOUR * 60;

/** The game-time zone as a label, e.g. "UTC−2" (with a true minus sign). */
export function formatGameClockZone(offsetMinutes = GAME_TIME_UTC_OFFSET_MINUTES) {
  const sign = offsetMinutes < 0 ? '\u2212' : '+';
  const abs = Math.abs(offsetMinutes);
  const hours = Math.floor(abs / 60);
  const minutes = abs % 60;
  return `UTC${sign}${hours}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''}`;
}

// Cache the formatter at module level — created once, reused on every tick
const uaeDateFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: UAE_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

export function getUaeDateParts(date = new Date()) {
  const parts = Object.fromEntries(
    uaeDateFormatter.formatToParts(date)
      .filter((p) => p.type !== 'literal')
      .map((p) => [p.type, p.value]),
  );
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function uaeInstantMs(uae) {
  const iso = `${uae.year}-${pad2(uae.month)}-${pad2(uae.day)}T${pad2(uae.hour)}:${pad2(uae.minute)}:${pad2(uae.second)}+04:00`;
  return new Date(iso).getTime();
}

function gameDayStartMs(uae) {
  const startToday = new Date(`${uae.year}-${pad2(uae.month)}-${pad2(uae.day)}T0${GAME_DAY_START_UAE_HOUR}:00:00+04:00`).getTime();
  const now = uaeInstantMs(uae);
  if (now >= startToday) return startToday;
  return startToday - 24 * 60 * 60 * 1000;
}

/** @returns {{ gameHour: number, gameMinute: number, gameSecond: number, gameDayKey: string, formatted: string, formattedFull: string, uaeFormatted: string, uaeFull: string, minutesSinceMidnight: number }} */
export function getGameTimeState(date = new Date()) {
  const uae = getUaeDateParts(date);
  const startMs = gameDayStartMs(uae);
  const nowMs = uaeInstantMs(uae);
  const elapsedMs = Math.max(0, nowMs - startMs);
  const totalSec = Math.floor(elapsedMs / 1000);
  const gameHour = Math.floor(totalSec / 3600) % 24;
  const gameMinute = Math.floor((totalSec % 3600) / 60);
  const gameSecond = totalSec % 60;

  const startDate = new Date(startMs);
  const startUae = getUaeDateParts(startDate);
  const gameDayKey = `${startUae.year}-${pad2(startUae.month)}-${pad2(startUae.day)}`;

  return {
    gameHour,
    gameMinute,
    gameSecond,
    gameDayKey,
    formatted: `${pad2(gameHour)}:${pad2(gameMinute)}`,
    formattedFull: `${pad2(gameHour)}:${pad2(gameMinute)}:${pad2(gameSecond)}`,
    uaeFormatted: `${pad2(uae.hour)}:${pad2(uae.minute)}`,
    uaeFull: `${pad2(uae.hour)}:${pad2(uae.minute)}:${pad2(uae.second)}`,
    minutesSinceMidnight: gameHour * 60 + gameMinute,
  };
}

/** Parse HH:MM or H:MM → minutes since game midnight, or null */
export function parseGameTimeInput(str) {
  if (!str || typeof str !== 'string') return null;
  const m = str.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

export function formatGameTimeMinutes(mins) {
  if (mins == null || Number.isNaN(mins)) return '';
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

export function compareGameTimeMinutes(a, b) {
  const am = parseGameTimeInput(a);
  const bm = parseGameTimeInput(b);
  if (am == null && bm == null) return 0;
  if (am == null) return 1;
  if (bm == null) return -1;
  return am - bm;
}

let clockTimer = null;
const clockEls = new Set();

export function syncGameClockTitles() {
  clockEls.forEach((el) => {
    if (el.isConnected) el.dataset.gameClockBase = el.title || el.dataset.gameClockBase || '';
  });
}

export function mountGameClock(el, options = {}) {
  if (!el) return;
  const {
    showUae = true,
    showDay = true,
    compact = false,
    dayLabel = 'Day',
    uaeLabel = 'UAE',
  } = options;
  el.dataset.gameClock = '1';
  el.dataset.showUae = showUae ? '1' : '0';
  el.dataset.showDay = showDay ? '1' : '0';
  el.dataset.compact = compact ? '1' : '0';
  el.dataset.gameClockDayLabel = dayLabel;
  el.dataset.gameClockUaeLabel = uaeLabel;
  el.dataset.gameClockBase = el.title || el.dataset.gameClockBase || '';
  clockEls.add(el);
  tickGameClocks();
  if (!clockTimer) {
    clockTimer = setInterval(tickGameClocks, 1000);
  }
}

// Build the clock icon SVG once at module level — reused on every tick
const CLOCK_ICON_SVG = `<svg class="clock-inline-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;

function tickGameClocks() {
  const state = getGameTimeState();
  clockEls.forEach((el) => {
    if (!el.isConnected) {
      clockEls.delete(el);
      return;
    }
    const showUae = el.dataset.showUae === '1';
    const showDay = el.dataset.showDay === '1';
    const compact = el.dataset.compact === '1';
    const dayLabel = el.dataset.gameClockDayLabel || 'Day';
    const uaeLabel = el.dataset.gameClockUaeLabel || 'UAE';
    const baseTitle = el.dataset.gameClockBase || 'Game time';
    if (compact) {
      el.innerHTML = `${CLOCK_ICON_SVG} ${state.formatted}`;
      el.title = showUae
        ? `${baseTitle} · ${state.formattedFull} · ${uaeLabel} ${state.uaeFull}`
        : `${baseTitle} · ${state.formattedFull}`;
      return;
    }
    const parts = [`${state.formattedFull}`];
    if (showDay) parts.push(`${dayLabel} ${state.gameDayKey}`);
    if (showUae) parts.push(`${uaeLabel} ${state.uaeFull}`);
    el.innerHTML = `${CLOCK_ICON_SVG} ${parts.join(' · ')}`;
    el.title = baseTitle;
  });
  if (clockEls.size === 0 && clockTimer) {
    clearInterval(clockTimer);
    clockTimer = null;
  }
}
