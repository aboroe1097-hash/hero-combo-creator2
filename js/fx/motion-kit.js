/**
 * Shared spring motion for the 17.0.4 interface polish.
 *
 * One small wrapper around Motion's WAAPI-only `animate` (motion/mini) and its
 * `spring` generator, so every effect in this pass shares the same feel and the
 * same gate. Motion turns the spring into a native `linear()` easing, so each
 * effect is a plain Web Animation: no frame loop, nothing runs while idle.
 *
 * - motionAllowed() reads the live 16.5.0 motion policy (reduced motion, a
 *   hidden tab, Save-Data). Callers keep their plain, instant behaviour when it
 *   is false.
 * - play() never throws and always resolves. Motion commits the last keyframe
 *   as an inline style; play() removes the properties it animated afterwards,
 *   so stylesheet hover, active and theme rules keep working after the effect.
 */

import { animate } from 'motion/mini';
import { spring } from 'motion';
import { createMotionPolicy } from './motion-policy.js';

// Quick and lively: presses and small confirmations.
export const SPRING_SNAPPY = Object.freeze({ type: spring, visualDuration: 0.26, bounce: 0.32 });
// Calm: things that travel or settle into place.
export const SPRING_SOFT = Object.freeze({ type: spring, visualDuration: 0.34, bounce: 0.16 });

let policy = null;

export function motionAllowed(options = {}) {
  try {
    const win = options.window || globalThis;
    if (typeof win?.Element?.prototype?.animate !== 'function') return false;
    if (!policy) policy = createMotionPolicy({ window: win, document: options.document });
    return policy.snapshot().allowed === true;
  } catch {
    return false;
  }
}

function toCssName(name) {
  return name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
}

/**
 * Animate `element` and clean up afterwards. Returns a promise that resolves
 * to true when the animation ran to its end and false when it was skipped,
 * interrupted or failed.
 */
export function play(element, keyframes, options = {}) {
  if (!element || !keyframes) return Promise.resolve(false);
  const { pseudoElement, keep = false, ...transition } = options;
  let controls;
  try {
    controls = animate(
      element,
      keyframes,
      pseudoElement ? { ...transition, pseudoElement } : transition
    );
  } catch {
    return Promise.resolve(false);
  }
  const cleanup = () => {
    if (keep || pseudoElement || !element.style) return;
    for (const name of Object.keys(keyframes)) element.style.removeProperty(toCssName(name));
  };
  return Promise.resolve(controls?.finished).then(
    () => {
      cleanup();
      return true;
    },
    () => {
      cleanup();
      return false;
    }
  );
}

export function disposeMotionKit() {
  policy?.dispose();
  policy = null;
}
