/**
 * Smoothed spotlight coordinates (17.0.2 polish), built on Ola.
 *
 * Ola interpolates numbers in real time and keeps the current speed when the
 * target changes, which is exactly what a pointer-following glow needs: every
 * pointermove retargets it, and it eases toward the pointer instead of
 * snapping to it. pointer-vars.js asks read() once per frame and stops asking
 * as soon as `done` is true, so no frame runs once the glow has caught up.
 */

import Ola from 'ola';

export const SPOTLIGHT_EASE_MS = 140;

export function createOlaSmoother(x, y, options = {}) {
  const ms = Number.isFinite(options.ms) && options.ms > 0 ? options.ms : SPOTLIGHT_EASE_MS;
  const now = typeof options.now === 'function' ? options.now : () => Date.now();
  const position = Ola({ x, y }, ms);
  let settlesAt = 0;
  return {
    set(nextX, nextY) {
      position.set({ x: nextX, y: nextY });
      settlesAt = now() + ms;
    },
    read() {
      return { x: position.x, y: position.y, done: now() >= settlesAt };
    },
  };
}
