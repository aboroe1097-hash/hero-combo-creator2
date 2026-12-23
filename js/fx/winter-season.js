/**
 * When the winter scene runs. app.js asks this before it loads
 * js/fx/winter-scene.js, so outside these dates nothing is downloaded and no
 * release is needed to take the snowman down. Dates are the visitor's own.
 */
export const WINTER_START = new Date(2026, 11, 23).getTime();
/** The first moment without snow: January 7, 2027, so January 6 is the last day. */
export const WINTER_END = new Date(2027, 0, 7).getTime();

export function isWinterSeason(now = Date.now()) {
  return now >= WINTER_START && now < WINTER_END;
}
