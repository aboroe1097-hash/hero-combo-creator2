/**
 * Gliding tab underline for the main tool navigation (17.0.3 polish).
 *
 * When the active tool changes, the glowing underline travels from the old tab
 * to the new one on a soft spring instead of blinking across. A temporary,
 * aria-hidden copy of the underline is drawn above the bar (position: fixed,
 * so it never enters the tab layout), the new tab's own underline is hidden
 * while it travels, and both are back to normal when the spring settles.
 *
 * It glides only when both tabs are fully visible in the bar. When the bar
 * has to scroll to show the new tab, when a tab is hidden (the phone layout's
 * More sheet), or when motion is not allowed, the underline simply appears on
 * the new tab as before.
 */

import { SPRING_SOFT, motionAllowed, play } from './motion-kit.js';

const TARGET_CLASS = 'fx-glide-target';
// Must match `.tab-pill-active::after` in css/shell-v14.css: left/right 18%,
// bottom 3px, height 2px.
const INSET_RATIO = 0.18;
const BOTTOM_PX = 3;
const HEIGHT_PX = 2;

let active = null;

function underlineBox(rect) {
  return {
    left: rect.left + rect.width * INSET_RATIO,
    top: rect.bottom - BOTTOM_PX - HEIGHT_PX,
    width: rect.width * (1 - INSET_RATIO * 2),
  };
}

// app.js keepActiveTabInView() scrolls the bar when the new tab sits within
// 16px of an edge; a glide is skipped whenever that scroll could happen.
const SCROLL_INSET_PX = 16;

function fullyVisible(rect, bounds, inset) {
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.left >= bounds.left + inset - 0.5 &&
    rect.right <= bounds.right - inset + 0.5
  );
}

function finish() {
  if (!active) return;
  active.overlay.remove();
  active.target.classList.remove(TARGET_CLASS);
  active = null;
}

export function glideTab(fromButton, toButton, options = {}) {
  const doc = options.document || globalThis.document;
  finish();
  if (!doc?.body || !fromButton || !toButton || fromButton === toButton) return false;
  if (!motionAllowed()) return false;
  try {
    const bar = toButton.closest('#tabNavScroll') || toButton.parentElement;
    const bounds = bar.getBoundingClientRect();
    const fromRect = fromButton.getBoundingClientRect();
    const toRect = toButton.getBoundingClientRect();
    const scrolls = bar.scrollWidth > bar.clientWidth + 1;
    if (!fullyVisible(fromRect, bounds, 0)) return false;
    if (!fullyVisible(toRect, bounds, scrolls ? SCROLL_INSET_PX : 0)) return false;

    const view = doc.defaultView || globalThis;
    const look = view.getComputedStyle(toButton, '::after');
    if (!look || look.content === 'none') return false;

    const from = underlineBox(fromRect);
    const to = underlineBox(toRect);
    if (to.width <= 0) return false;

    const overlay = doc.createElement('span');
    overlay.className = 'fx-tab-glide';
    overlay.setAttribute('aria-hidden', 'true');
    Object.assign(overlay.style, {
      position: 'fixed',
      left: '0px',
      top: '0px',
      width: `${to.width}px`,
      height: `${HEIGHT_PX}px`,
      borderRadius: '999px',
      backgroundImage: look.backgroundImage,
      backgroundColor: look.backgroundColor,
      boxShadow: look.boxShadow,
      transformOrigin: '0 0',
      pointerEvents: 'none',
      zIndex: '2147483000',
      transform: `translate(${to.left}px, ${to.top}px)`,
    });
    doc.body.appendChild(overlay);
    toButton.classList.add(TARGET_CLASS);
    const run = { overlay, target: toButton };
    active = run;

    play(
      overlay,
      {
        transform: [
          `translate(${from.left}px, ${from.top}px) scaleX(${from.width / to.width})`,
          `translate(${to.left}px, ${to.top}px) scaleX(1)`,
        ],
      },
      { ...SPRING_SOFT, keep: true }
    ).then(() => {
      if (active === run) finish();
    });
    return true;
  } catch {
    finish();
    return false;
  }
}
