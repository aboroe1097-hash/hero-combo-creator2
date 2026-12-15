/**
 * Interface polish bundle (17.0.4): spring toasts, spring press feedback and
 * the gliding tab underline, all on the shared Motion spring in motion-kit.js.
 * utils.js and app.js load it when the browser is idle after boot, as one lazy
 * chunk, so it never delays the first paint; until it arrives, or if it cannot
 * load, the interface behaves exactly as before.
 */

export { initPressFeedback } from './press-feedback.js';
export { glideTab } from './tab-glide.js';
export { addToast, leaveToast } from './toast-motion.js';
