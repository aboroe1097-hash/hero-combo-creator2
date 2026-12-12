// Season strategy data for the Eden Playbook's "Season Strategy" view.
//
// TILE_TABLE is transcribed from the riseofcastles.net tile reference: the
// Loyalty a tile asks for to take it cleanly (100%) and the lower Loyalty at
// which it can still be forced through 97% poison damage. Values stay exactly
// as published; empty cells (levels 3–7 have no 97% figure) are null.
export const TILE_TABLE = Object.freeze([
  { level: 3, exp: 1450, guildExp: 21, influence: 200, honor: 5620, production: 400, loyalty: 0, force: null },
  { level: 4, exp: 2900, guildExp: 32, influence: 400, honor: 6430, production: 450, loyalty: 200, force: null },
  { level: 5, exp: 3100, guildExp: 45, influence: 600, honor: 7240, production: 600, loyalty: 600, force: null },
  { level: 6, exp: 4350, guildExp: 60, influence: 900, honor: 8050, production: 650, loyalty: 1000, force: null },
  { level: 7, exp: 6999, guildExp: 77, influence: 1400, honor: 8859, production: 700, loyalty: 1400, force: null },
  { level: 8, exp: 11400, guildExp: 96, influence: 2100, honor: 9669, production: 750, loyalty: 1800, force: 900 },
  { level: 9, exp: 17799, guildExp: 117, influence: 3100, honor: 10479, production: 900, loyalty: 2700, force: 1800 },
  { level: 10, exp: 26199, guildExp: 140, influence: 4600, honor: 11289, production: 950, loyalty: 3300, force: 2500 },
  { level: 11, exp: 27600, guildExp: 165, influence: 6900, honor: 12100, production: 1000, loyalty: 3900, force: 2800 },
  { level: 12, exp: 31000, guildExp: 192, influence: 11000, honor: 12912, production: 1200, loyalty: 4800, force: 3700 },
  { level: 13, exp: 36400, guildExp: 221, influence: 16000, honor: 13720, production: 1250, loyalty: 5600, force: 4500 },
  { level: 14, exp: 43800, guildExp: 252, influence: 24000, honor: 14530, production: 1300, loyalty: 6400, force: 5100 },
  { level: 15, exp: 53200, guildExp: 285, influence: 35000, honor: 15340, production: 1350, loyalty: 7200, force: 5900 },
  { level: 16, exp: 64600, guildExp: 320, influence: 52000, honor: 16200, production: 1600, loyalty: 8000, force: 6700 },
]);

// Empty plots: same sheet, lower half. Guild Exp is printed only for 1 and 5.
export const EMPTY_PLOT_TABLE = Object.freeze([
  { level: 1, exp: 300, guildExp: 5, influence: 50, honor: 100, production: 100, loyalty: 0, force: null },
  { level: 5, exp: 3100, guildExp: 5, influence: 100, honor: 1140, production: 300, loyalty: 600, force: null },
  { level: 9, exp: 17799, guildExp: null, influence: 400, honor: 3270, production: 450, loyalty: 2700, force: 1800 },
  { level: 12, exp: 31000, guildExp: null, influence: 600, honor: 5920, production: 600, loyalty: 4800, force: 3700 },
]);

// The income jumps the sheet highlights: the levels worth forcing.
export const JUMP_LEVELS = Object.freeze([9, 12, 15, 16]);

// Loyalty milestones from the season strategy, in climbing order. Each names
// the tile it unlocks so the finder can say what the next target buys.
export const LOYALTY_MILESTONES = Object.freeze([
  { loyalty: 400, key: 'ms.start' },
  { loyalty: 1600, key: 'ms.blue' },
  { loyalty: 1800, key: 'ms.force9' },
  { loyalty: 2700, key: 'ms.clean9' },
  { loyalty: 3700, key: 'ms.force12' },
  { loyalty: 4800, key: 'ms.clean12' },
  { loyalty: 6700, key: 'ms.force16' },
  { loyalty: 8000, key: 'ms.clean16' },
]);

// The tile ladder: which levels to chase and which to skip.
export const TILE_LADDER = Object.freeze([
  { id: '9', production: 900, priority: 'start', bullets: 3 },
  { id: '10', production: 1000, priority: 'low', bullets: 3 },
  { id: '12', production: 1200, priority: 'high', bullets: 3 },
  { id: '13', production: 1300, priority: 'low', bullets: 2 },
  { id: '15', production: 1600, priority: 'goal', bullets: 3 },
]);

export const PLAYSTYLES = Object.freeze([
  { id: 'tank', icon: '🛡️', loyalty: 6700, bullets: 3 },
  { id: 'fighter', icon: '⚔️', loyalty: 3700, bullets: 4 },
  { id: 'support', icon: '🧭', loyalty: 8000, bullets: 3 },
]);

/** Highest tile level a Loyalty value takes cleanly, and through 97% poison. */
export function tilesForLoyalty(loyalty, table = TILE_TABLE) {
  const value = Number.isFinite(Number(loyalty)) ? Math.max(0, Number(loyalty)) : 0;
  let clean = null;
  let forced = null;
  for (const row of table) {
    if (value >= row.loyalty) clean = row.level;
    if (row.force != null && value >= row.force) forced = row.level;
  }
  // Anything you take cleanly you can also force, so forcing never reads lower.
  if (clean != null && (forced == null || forced < clean)) forced = clean;
  return { clean, forced };
}

/** The first milestone above a Loyalty value, with how much is still missing. */
export function nextLoyaltyMilestone(loyalty, milestones = LOYALTY_MILESTONES) {
  const value = Number.isFinite(Number(loyalty)) ? Math.max(0, Number(loyalty)) : 0;
  const next = milestones.find((entry) => entry.loyalty > value);
  return next ? { ...next, missing: next.loyalty - value } : null;
}
