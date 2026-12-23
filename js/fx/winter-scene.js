/**
 * Winter scene: snow gathers along the Heroes & Combos tab bar and a small
 * snowman king is built in the empty strip above it. app.js loads this module
 * only on the dates in winter-season.js, when the page is idle.
 *
 * It is decoration and stays out of the way: no height in the layout, no taps,
 * hidden from screen readers. It measures the free space above the bar, so the
 * snow stays under the hero-info switch and the snowman only stands where there
 * is room for him. All movement is CSS; it stops off screen, in a background
 * tab, and for reduced motion or data saver, which get the finished drawing.
 */

import '../../css/winter-scene.css';
import { createMotionPolicy } from './motion-policy.js';
import { SNOWMAN_BOX, SNOWMAN_MARKUP, snowBankPath } from './winter-art.js';

// How far the building has come is kept for the visit, so going back to the
// page does not start the snowman again from nothing.
const PROGRESS_KEY = 'vts_winter_progress';
const BUILD_SECONDS = 30;
const SNOW_DEPTH = 18;
const DRIFT_DEPTH = 22;
const MAN_HEIGHT = 60;
const MAN_MIN_HEIGHT = 34;

function readProgress() {
  try {
    return Math.min(BUILD_SECONDS, Math.max(0, Number(sessionStorage.getItem(PROGRESS_KEY)) || 0));
  } catch {
    return 0;
  }
}

function saveProgress(seconds) {
  try {
    sessionStorage.setItem(PROGRESS_KEY, seconds.toFixed(1));
  } catch {
    // Without storage the snowman is simply built again next time.
  }
}

/**
 * The room above the bar, in pixels from the bar's own left and top edge:
 * `rise` is the clear height, `start`..`end` the stretch beside the switch, and
 * `under` the little that is free below the switch.
 */
export function measureRoom(bar, above, label) {
  // Viewport positions: all of them are negative once the page has scrolled.
  const ceiling = above
    .filter((rect) => rect && rect.height > 0 && rect.bottom <= bar.top + 1)
    .reduce((lowest, rect) => Math.max(lowest, rect.bottom), -Infinity);
  if (ceiling === -Infinity) return { width: bar.width, rise: 0, start: 0, end: bar.width, under: 0 };
  const rise = Math.max(0, bar.top - ceiling - 2);
  const room = { width: bar.width, rise, start: 0, end: bar.width, under: rise };
  if (!label || label.width === 0 || label.bottom > bar.top + 1 || label.bottom <= ceiling) {
    return room;
  }
  room.under = Math.max(0, bar.top - label.bottom - 2);
  const left = label.left - bar.left;
  const right = left + label.width;
  // The switch sits at the reading end, so the longer side is the free one.
  if (left >= bar.width - right) room.end = Math.max(0, left - 10);
  else room.start = Math.min(bar.width, right + 10);
  return room;
}

/** The most snow each point can carry without touching the switch above it. */
export function depthLimit(room, depth) {
  const open = Math.min(depth, room.rise * 0.4);
  const tight = Math.min(open, room.under);
  return (x) => {
    const inside = Math.min(x - room.start, room.end - x);
    if (room.start === 0 && x <= room.end - 24) return open;
    if (room.end === room.width && x >= room.start + 24) return open;
    return tight + (open - tight) * Math.min(1, Math.max(0, inside / 24));
  };
}

/** Where the snowman stands, or null when the strip is too small for him. */
export function placeSnowman(room) {
  const free = room.end - room.start;
  // On a narrow phone the switch leaves little room, so he shrinks to fit it.
  const widest = ((free - 4) * SNOWMAN_BOX.height) / SNOWMAN_BOX.width;
  const height = Math.min(MAN_HEIGHT, room.rise - 1, widest);
  if (height < MAN_MIN_HEIGHT) return null;
  const scale = height / SNOWMAN_BOX.height;
  const width = SNOWMAN_BOX.width * scale;
  const spare = free - width;
  // Wide strips: near the switch, where the eye already goes. Narrow: centred.
  const inset = Math.min(spare / 2, 48);
  const x = room.start === 0 ? room.end - width - inset : room.start + inset;
  return { x, width, height };
}

const SVG = 'http://www.w3.org/2000/svg';

function createSvg(className) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('focusable', 'false');
  return svg;
}

function createBank(name) {
  const svg = createSvg(`winter-bank winter-bank--${name}`);
  const fill = document.createElementNS(SVG, 'path');
  const crest = document.createElementNS(SVG, 'path');
  crest.setAttribute('class', 'winter-bank__crest');
  svg.append(fill, crest);
  svg.setAttribute('height', '10');
  const draw = (width, outline) => {
    svg.setAttribute('width', String(width));
    fill.setAttribute('d', outline.fill);
    crest.setAttribute('d', outline.crest);
  };
  return { svg, draw };
}

function fillSky(sky, room) {
  const width = Math.max(0, room.end - room.start);
  const height = Math.max(0, room.rise);
  sky.hidden = height < 24 || width < 40;
  sky.style.left = `${room.start}px`;
  sky.style.width = `${width}px`;
  sky.style.height = `${height}px`;
  sky.style.setProperty('--fall', `${height - 6}px`);
  const wanted = sky.hidden ? 0 : Math.round(Math.min(16, Math.max(5, width / 65)));
  while (sky.childElementCount > wanted) sky.lastElementChild.remove();
  while (sky.childElementCount < wanted) {
    const index = sky.childElementCount;
    const flake = document.createElement('i');
    // The golden ratio spreads any number of flakes evenly without a pattern.
    const spread = (index * 0.618 + 0.13) % 1;
    const time = 5 + ((index * 1.7) % 4);
    flake.style.cssText =
      `--x:${(spread * 96 + 1).toFixed(1)}%;--size:${2 + (index % 2)}px;` +
      `--time:${time.toFixed(1)}s;--late:${(-time * ((index * 0.37) % 1)).toFixed(1)}s;` +
      `--sway:${((index % 5) - 2) * 5}px`;
    sky.append(flake);
  }
}

/**
 * Puts the scene on the page until `endsAt` (winter-season.js, passed in by
 * app.js). Returns a function that takes it away again.
 */
export function mountWinterScene(endsAt) {
  const section = document.getElementById('heroesCombosSection');
  const bar = section?.querySelector('.vts-hub-subtabs');
  if (!bar || section.querySelector('.winter-scene') || Date.now() >= endsAt) return () => {};

  const label = document.getElementById('heroInfoToggleLabel');
  const above = ['.command-header', '.tool-nav-shell']
    .map((selector) => document.querySelector(selector))
    .filter(Boolean);

  const scene = document.createElement('div');
  scene.className = 'winter-scene';
  scene.setAttribute('aria-hidden', 'true');
  const back = createBank('back');
  const front = createBank('front');
  const man = createSvg('winter-man');
  man.setAttribute('viewBox', `0 0 ${SNOWMAN_BOX.width} ${SNOWMAN_BOX.height}`);
  man.innerHTML = SNOWMAN_MARKUP;
  const sky = document.createElement('div');
  sky.className = 'winter-sky';
  // The flakes fall behind him and sink into the bank.
  scene.append(sky, back.svg, man, front.svg);

  let progress = readProgress();
  let liveSince = 0;
  let onScreen = false;
  let frame = 0;

  function draw() {
    frame = 0;
    const barRect = bar.getBoundingClientRect();
    if (!barRect.width || !scene.isConnected) return;
    const room = measureRoom(
      barRect,
      above.map((element) => element.getBoundingClientRect()),
      label?.getBoundingClientRect()
    );
    const spot = placeSnowman(room);
    const snow = depthLimit(room, SNOW_DEPTH);
    const middle = spot ? spot.x + spot.width / 2 : 0;
    // The front bank dips where he stands, so he is in the snow, not behind it.
    const dip = (x) => {
      const away = spot ? Math.abs(x - middle) / (spot.width * 0.95) : 1;
      return away < 1 ? 0.28 + 0.72 * away * away : 1;
    };
    front.draw(
      room.width,
      snowBankPath(room.width, (x) => snow(x) * dip(x), 0.4)
    );
    back.draw(room.width, snowBankPath(room.width, depthLimit(room, DRIFT_DEPTH), 2.1, 0));
    man.toggleAttribute('hidden', !spot);
    if (spot) {
      man.setAttribute('width', spot.width.toFixed(1));
      man.setAttribute('height', spot.height.toFixed(1));
      man.style.left = `${spot.x.toFixed(1)}px`;
      man.style.top = `${(1 - spot.height).toFixed(1)}px`;
    }
    fillSky(sky, room);
  }

  function redraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  const policy = createMotionPolicy();

  // Off screen the scene is parked as a finished drawing; coming back restarts
  // the CSS from the second it had reached.
  function sync() {
    const { allowed } = policy.snapshot();
    const live = onScreen && allowed;
    // Until it is known to be on screen the finished drawing must not flash by.
    scene.classList.toggle('is-waiting', allowed && !onScreen);
    if (live === Boolean(liveSince)) return;
    if (live) {
      scene.style.setProperty('--ws-from', progress.toFixed(1));
      scene.classList.add('is-live');
      liveSince = performance.now();
      return;
    }
    progress = Math.min(BUILD_SECONDS, progress + (performance.now() - liveSince) / 1000);
    liveSince = 0;
    scene.classList.remove('is-live');
    saveProgress(progress);
  }

  const resize = new ResizeObserver(redraw);
  const view = new IntersectionObserver(
    (entries) => {
      onScreen = entries.at(-1).isIntersecting;
      if (onScreen) redraw();
      sync();
    },
    { rootMargin: '80px 0px' }
  );

  let endTimer = 0;
  function dispose() {
    clearTimeout(endTimer);
    if (frame) cancelAnimationFrame(frame);
    resize.disconnect();
    view.disconnect();
    policy.dispose();
    window.removeEventListener('pagehide', park);
    document.removeEventListener('visibilitychange', checkSeason);
    scene.remove();
  }

  function park() {
    if (!liveSince) return;
    saveProgress(Math.min(BUILD_SECONDS, progress + (performance.now() - liveSince) / 1000));
  }

  // A page left open past the last day clears itself: by the timer, or when the
  // player comes back to a tab whose timers were asleep.
  function checkSeason() {
    if (Date.now() >= endsAt) dispose();
  }

  sync();
  section.prepend(scene);
  draw();
  resize.observe(bar);
  for (const element of [label, ...above]) if (element) resize.observe(element);
  view.observe(bar);
  policy.subscribe(sync);
  window.addEventListener('pagehide', park);
  document.addEventListener('visibilitychange', checkSeason);
  endTimer = setTimeout(checkSeason, Math.min(2 ** 31 - 1, endsAt - Date.now() + 1000));
  return dispose;
}
