/**
 * Spring release for the main action buttons (17.0.2 polish).
 *
 * The stylesheets already shrink every pressed button a little with an
 * :active transform (0.97, or 0.98 in the Modern look), and it snaps back the
 * instant the press ends. This module keeps the press as it is and adds a
 * spring to the release: when the pointer lifts, the button grows back from
 * the pressed size with a small overshoot, so a tap feels answered before the
 * work it starts has finished.
 *
 * It animates the independent `scale` property, which composes with the
 * stylesheet transforms instead of replacing them, and the inline value is
 * removed when the spring settles. One delegated pointerdown listener; nothing
 * runs when motion is not allowed or for disabled buttons. Tab pills are left
 * alone: they already transition their own transform.
 */

import { SPRING_SNAPPY, motionAllowed, play } from './motion-kit.js';

export const PRESS_SELECTOR = [
  '.gen-big-btn',
  '.selection-action-btn',
  '.modal-btn',
  '.btn--save',
  '.btn--image',
  '.btn--clear',
  '.vts-hub-subtab',
].join(', ');

export function pressedScale(doc) {
  return doc?.documentElement?.dataset?.uiStyle === 'panelo' ? 0.98 : 0.97;
}

export function initPressFeedback(options = {}) {
  const doc = options.document || globalThis.document;
  if (!doc || doc.documentElement?.dataset.fxPress === '1') return () => {};
  if (doc.documentElement) doc.documentElement.dataset.fxPress = '1';

  let pressed = null;

  const unbind = () => {
    doc.removeEventListener('pointerup', handleUp, true);
    doc.removeEventListener('pointercancel', handleCancel, true);
  };

  function handleCancel() {
    pressed = null;
    unbind();
  }

  function handleUp(event) {
    const element = pressed;
    pressed = null;
    unbind();
    if (!element || !element.isConnected) return;
    // A press that slid off the button is not a tap on it.
    if (event?.target && !element.contains(event.target)) return;
    play(element, { scale: [pressedScale(doc), 1] }, SPRING_SNAPPY);
  }

  const handleDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    const element = event.target?.closest?.(PRESS_SELECTOR);
    if (!element || element.disabled || element.getAttribute('aria-disabled') === 'true') return;
    if (!motionAllowed()) return;
    pressed = element;
    doc.addEventListener('pointerup', handleUp, true);
    doc.addEventListener('pointercancel', handleCancel, true);
  };

  doc.addEventListener('pointerdown', handleDown, { passive: true });
  return () => {
    handleCancel();
    doc.removeEventListener('pointerdown', handleDown);
    if (doc.documentElement) delete doc.documentElement.dataset.fxPress;
  };
}
