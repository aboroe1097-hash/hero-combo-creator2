/**
 * Toast dismiss timer (17.0.1 polish).
 *
 * The countdown pauses while the pointer rests on the toast or keyboard focus
 * is inside it, and resumes with the time that was left, so a message is never
 * pulled away while someone is reading it or reaching for its button. Timers
 * and the clock are injectable for tests. Returns a cancel function.
 */

export function scheduleToastDismiss(toast, duration, onDismiss, options = {}) {
  const setTimer = options.setTimeout || ((callback, ms) => globalThis.setTimeout(callback, ms));
  const clearTimer = options.clearTimeout || ((id) => globalThis.clearTimeout(id));
  const now = options.now || (() => Date.now());

  let remaining = Math.max(0, Number(duration) || 0);
  let startedAt = 0;
  let timer = 0;
  let hovered = false;
  let focused = false;
  let done = false;

  const start = () => {
    if (done || timer) return;
    startedAt = now();
    timer = setTimer(finish, remaining);
  };
  const pause = () => {
    if (!timer) return;
    clearTimer(timer);
    timer = 0;
    remaining = Math.max(0, remaining - (now() - startedAt));
  };
  const sync = () => (hovered || focused ? pause() : start());
  const onEnter = () => {
    hovered = true;
    sync();
  };
  const onLeave = () => {
    hovered = false;
    sync();
  };
  const onFocusIn = () => {
    focused = true;
    sync();
  };
  const onFocusOut = (event) => {
    if (event?.relatedTarget && toast.contains?.(event.relatedTarget)) return;
    focused = false;
    sync();
  };

  function unbind() {
    toast.removeEventListener('pointerenter', onEnter);
    toast.removeEventListener('pointerleave', onLeave);
    toast.removeEventListener('focusin', onFocusIn);
    toast.removeEventListener('focusout', onFocusOut);
  }

  function finish() {
    timer = 0;
    if (done) return;
    done = true;
    unbind();
    onDismiss?.(toast);
  }

  toast.addEventListener('pointerenter', onEnter);
  toast.addEventListener('pointerleave', onLeave);
  toast.addEventListener('focusin', onFocusIn);
  toast.addEventListener('focusout', onFocusOut);
  start();

  return function cancel() {
    if (timer) clearTimer(timer);
    timer = 0;
    done = true;
    unbind();
  };
}
