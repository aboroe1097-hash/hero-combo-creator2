/**
 * Toast stack motion (17.0.2 polish).
 *
 * A new toast springs in, and the toasts already on screen glide to make room
 * instead of jumping. A leaving toast fades and shrinks, and the rest of the
 * stack glides into the gap (a FLIP: measure, change the DOM, animate each
 * neighbour from where it was). The text is in the DOM from the first frame,
 * so a screen reader hears it at once; motion is only decoration.
 *
 * When motion is not allowed (reduced motion, Save-Data, a hidden tab, no Web
 * Animations) addToast() just appends and leaveToast() hands back to the
 * caller's plain removal, so behaviour is exactly as before.
 */

import { SPRING_SNAPPY, SPRING_SOFT, motionAllowed, play } from './motion-kit.js';

const LEAVE_MS = 0.16;

function stackOf(container, except) {
  if (!container?.children) return [];
  return [...container.children].filter(
    (node) => node !== except && node.classList?.contains('toast') && !node.dataset.fxLeaving
  );
}

function measure(nodes) {
  return new Map(nodes.map((node) => [node, node.getBoundingClientRect().top]));
}

function glide(before) {
  for (const [node, top] of before) {
    if (!node.isConnected) continue;
    const dy = top - node.getBoundingClientRect().top;
    if (Math.abs(dy) < 0.5) continue;
    play(node, { transform: [`translateY(${dy}px)`, 'translateY(0px)'] }, SPRING_SOFT);
  }
}

/** Append `toast` to `container`, springing it in when motion is allowed. */
export function addToast(container, toast) {
  if (!container || !toast) return;
  if (!motionAllowed()) {
    container.appendChild(toast);
    return;
  }
  let before = null;
  try {
    before = measure(stackOf(container, toast));
  } catch {
    before = null;
  }
  // The stylesheet's toast-in keyframes would fight the spring.
  toast.style.animation = 'none';
  container.appendChild(toast);
  if (before) glide(before);
  play(
    toast,
    {
      opacity: [0, 1],
      transform: ['translateY(14px) scale(0.94)', 'translateY(0px) scale(1)'],
    },
    { ...SPRING_SNAPPY, opacity: { duration: 0.16, ease: 'easeOut' } }
  );
}

/**
 * Take `toast` away. Returns false when motion is not allowed, so the caller
 * runs its own plain removal; returns true when this module owns the removal.
 */
export function leaveToast(toast) {
  if (!toast?.isConnected || toast.dataset.fxLeaving) return Boolean(toast?.dataset?.fxLeaving);
  if (!motionAllowed()) return false;
  toast.dataset.fxLeaving = '1';
  const container = toast.parentElement;
  play(
    toast,
    { opacity: [1, 0], transform: ['translateY(0px) scale(1)', 'translateY(6px) scale(0.94)'] },
    { duration: LEAVE_MS, ease: 'easeIn', keep: true }
  ).then(() => {
    let before = null;
    try {
      before = measure(stackOf(container, toast));
    } catch {
      before = null;
    }
    toast.remove();
    if (before) glide(before);
  });
  return true;
}
