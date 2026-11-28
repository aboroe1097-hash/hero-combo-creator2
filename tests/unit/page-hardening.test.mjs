import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const prepaint = readFileSync('js/theme-prepaint.js', 'utf8');
const guardSource = prepaint.slice(
  prepaint.indexOf('(function guardAgainstForeignFrames'),
  prepaint.indexOf('})(window);') + '})(window);'.length
);

function runGuard({ marked = true, framed = true, topOrigin = 'https://evil.example' } = {}) {
  const style = new Map();
  const replaced = [];
  const self = {};
  const top = framed
    ? {
        get location() {
          if (topOrigin !== 'https://roc-vts.com') throw new Error('cross-origin');
          return { origin: topOrigin, replace: (url) => replaced.push(url) };
        },
      }
    : self;
  Object.assign(self, {
    top,
    location: { origin: 'https://roc-vts.com', href: 'https://roc-vts.com/admin.html' },
    document: {
      documentElement: {
        hasAttribute: (name) => marked && name === 'data-frame-guard',
        style: { setProperty: (key, value) => style.set(key, value) },
      },
    },
  });
  if (!framed) self.top = self;
  self.self = self;
  vm.runInNewContext(guardSource, { window: self });
  return { hidden: style.get('display') === 'none', replaced };
}

test('guarded pages hide inside a frame from another origin', () => {
  assert.equal(runGuard().hidden, true);
});

test('guarded pages stay visible at top level and in same-origin frames', () => {
  assert.equal(runGuard({ framed: false }).hidden, false);
  assert.equal(runGuard({ topOrigin: 'https://roc-vts.com' }).hidden, false);
});

test('unmarked public pages stay embeddable', () => {
  assert.equal(runGuard({ marked: false }).hidden, false);
});

test('member and admin pages opt into the frame guard', () => {
  for (const page of ['admin.html', 'vtsscore.html', 'profile.html']) {
    assert.match(readFileSync(page, 'utf8'), /<html[^>]*\sdata-frame-guard[\s>]/, page);
  }
});

test('every HTML entry and short-link page declares a CSP without unsafe-inline scripts', () => {
  for (const page of [
    'vtsscore.html',
    'maintenance.html',
    'vote/index.html',
    'eden/index.html',
    'vtsscore/index.html',
  ]) {
    const source = readFileSync(page, 'utf8');
    const csp = source.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i)?.[1];
    assert.ok(csp, `${page} has a CSP`);
    const scriptSrc = csp.match(/script-src\s+([^;]+)/)?.[1] || '';
    assert.doesNotMatch(scriptSrc, /'unsafe-inline'/, page);
    assert.match(csp, /object-src 'none'/, page);
  }
});
