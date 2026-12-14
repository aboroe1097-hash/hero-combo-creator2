import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { createPointerVars } from '../../js/fx/pointer-vars.js';
import { createOlaSmoother } from '../../js/fx/smooth-pointer.js';
import { scheduleToastDismiss } from '../../js/fx/toast-timer.js';

function createFakeScheduler() {
  let nextId = 1;
  const queue = new Map();
  return {
    schedule(callback) {
      const id = nextId++;
      queue.set(id, callback);
      return id;
    },
    cancel(id) {
      queue.delete(id);
    },
    flush() {
      const pending = [...queue.values()];
      queue.clear();
      for (const callback of pending) callback();
    },
    get pending() {
      return queue.size;
    },
  };
}

function createTarget() {
  const listeners = new Map();
  return {
    addEventListener(type, listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(listener);
    },
    removeEventListener(type, listener) {
      listeners.get(type)?.delete(listener);
    },
    emit(type, event = {}) {
      for (const listener of [...(listeners.get(type) ?? [])]) listener(event);
    },
    count(type) {
      return listeners.get(type)?.size ?? 0;
    },
  };
}

function createCard() {
  const writes = [];
  const removals = [];
  let rectReads = 0;
  const target = createTarget();
  const element = {
    ...target,
    style: {
      setProperty: (name, value) => writes.push([name, value]),
      removeProperty: (name) => removals.push(name),
    },
    closest: () => element,
    getBoundingClientRect() {
      rectReads += 1;
      return { left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 };
    },
  };
  return {
    element,
    writes,
    removals,
    get rectReads() {
      return rectReads;
    },
  };
}

test('Ola smoother eases from its start toward the target and reports when it has settled', () => {
  let clock = 1000;
  const smoother = createOlaSmoother(50, 50, { ms: 100, now: () => clock });
  smoother.set(90, 10);
  const first = smoother.read();
  assert.equal(first.done, false);
  clock = 1100;
  assert.equal(smoother.read().done, true);
});

test('a smoothed spotlight keeps writing eased values without rect reads, then stops', () => {
  const root = createTarget();
  const scheduler = createFakeScheduler();
  const card = createCard();
  const steps = [
    { x: 60, y: 55, done: false },
    { x: 70, y: 60, done: false },
    { x: 75, y: 62.5, done: true },
  ];
  const sets = [];
  const pointer = createPointerVars({
    root,
    selector: '.card',
    schedule: scheduler.schedule,
    cancel: scheduler.cancel,
    createSmoother(x, y) {
      assert.deepEqual([x, y], [50, 50], 'a new card starts from its centre');
      return { set: (nx, ny) => sets.push([nx, ny]), read: () => steps.shift() };
    },
  });

  root.emit('pointermove', { target: card.element, clientX: 150, clientY: 62.5 });
  scheduler.flush();
  assert.deepEqual(sets, [[75, 62.5]]);
  assert.deepEqual(card.writes.slice(-2), [
    ['--mx', '60.00'],
    ['--my', '55.00'],
  ]);
  assert.equal(card.rectReads, 1);
  assert.equal(scheduler.pending, 1, 'a follow-up frame is queued while easing');

  scheduler.flush();
  scheduler.flush();
  assert.deepEqual(card.writes.slice(-2), [
    ['--mx', '75.00'],
    ['--my', '62.50'],
  ]);
  assert.equal(card.rectReads, 1, 'follow-up frames never read layout');
  assert.equal(scheduler.pending, 0, 'no frame runs once the glow has caught up');
  pointer.dispose();
});

test('settling a smoothed spotlight cancels its follow-up frame and clears the variables', () => {
  const root = createTarget();
  const scheduler = createFakeScheduler();
  const card = createCard();
  const pointer = createPointerVars({
    root,
    selector: '.card',
    schedule: scheduler.schedule,
    cancel: scheduler.cancel,
    createSmoother: () => ({ set() {}, read: () => ({ x: 40, y: 40, done: false }) }),
  });
  root.emit('pointermove', { target: card.element, clientX: 10, clientY: 10 });
  scheduler.flush();
  assert.equal(scheduler.pending, 1);
  pointer.settle();
  assert.equal(scheduler.pending, 0);
  assert.deepEqual(card.removals, ['--mx', '--my']);
  pointer.dispose();
});

test('the toast countdown pauses on hover and focus and resumes with the time left', () => {
  let clock = 0;
  const timers = new Map();
  let nextId = 1;
  const options = {
    now: () => clock,
    setTimeout: (callback, ms) => {
      const id = nextId++;
      timers.set(id, { callback, at: clock + ms });
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
  };
  const advance = (ms) => {
    clock += ms;
    for (const [id, timer] of [...timers]) {
      if (timer.at <= clock) {
        timers.delete(id);
        timer.callback();
      }
    }
  };
  const toast = { ...createTarget(), contains: () => false };
  const dismissed = [];
  scheduleToastDismiss(toast, 3000, (node) => dismissed.push(node), options);

  advance(1000);
  toast.emit('pointerenter');
  advance(10000);
  assert.deepEqual(dismissed, [], 'a hovered toast stays');
  toast.emit('pointerleave');
  toast.emit('focusin');
  advance(5000);
  assert.deepEqual(dismissed, [], 'a focused toast stays');
  toast.emit('focusout', {});
  advance(1999);
  assert.deepEqual(dismissed, []);
  advance(1);
  assert.deepEqual(dismissed, [toast], 'it leaves after the remaining 2 s');
  assert.equal(toast.count('pointerenter') + toast.count('focusin'), 0, 'listeners are released');
});

test('cancelling a toast countdown never dismisses it', () => {
  const timers = [];
  const toast = { ...createTarget(), contains: () => false };
  let dismissed = false;
  const cancel = scheduleToastDismiss(toast, 100, () => (dismissed = true), {
    now: () => 0,
    setTimeout: (callback) => timers.push(callback),
    clearTimeout: () => timers.splice(0),
  });
  cancel();
  timers.forEach((callback) => callback());
  assert.equal(dismissed, false);
});

const read = (path) => readFileSync(path, 'utf8');

test('the polish effects share one gate and load after boot', () => {
  const kit = read('js/fx/motion-kit.js');
  assert.match(kit, /from 'motion\/mini'/, 'only the WAAPI-only Motion build is used');
  assert.match(kit, /createMotionPolicy/);
  for (const path of ['js/fx/toast-motion.js', 'js/fx/press-feedback.js', 'js/fx/tab-glide.js']) {
    assert.match(read(path), /motionAllowed\(\)/, `${path} checks the live motion policy`);
  }
  assert.match(read('js/app.js'), /import\('\.\/fx\/interface-polish\.js'\)/);
  assert.match(read('js/utils.js'), /import\('\.\/fx\/interface-polish\.js'\)/);
  assert.doesNotMatch(
    read('js/app.js'),
    /^import .*fx\/(interface-polish|press-feedback|tab-glide|motion-kit)/m,
    'the spring bundle is never in the entry chunk'
  );
});

test('toasts are announced, and the press spring leaves the tab pills to their stylesheet', () => {
  const utils = read('js/utils.js');
  assert.match(utils, /setAttribute\('role', 'status'\)/);
  assert.match(utils, /setAttribute\('aria-live', 'polite'\)/);
  assert.doesNotMatch(read('js/fx/press-feedback.js'), /tab-pill/);
  assert.match(
    read('css/shell-v14.css'),
    /\.tab-pill\.tab-pill-active\.fx-glide-target::after\s*\{\s*opacity:\s*0;/
  );
});
