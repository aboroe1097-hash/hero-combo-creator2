import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import postcss from 'postcss';

// The scale is described in docs/design-system.md. Values inside calc(), clamp(),
// min() and max() are left out: they answer to the screen, not to the scale.
const SPACE = [0, 1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24];
const RADIUS = [0, 1, 2, 3, 4, 6, 8, 10, 14, 24, 999];
const TYPE = [0, 12, 14, 16, 20, 24, 32];
const cssDir = new URL('../../css/', import.meta.url);

const lengths = (value) =>
  /calc\(|min\(|max\(/.test(value)
    ? []
    : [
        ...value
          .replace(/\w+\([^()]*\)/g, '')
          .matchAll(/(?<![\w.-])-?(\d*\.?\d+)(px|rem)(?![\w%])/g),
      ].map(([, number, unit]) => Number((Number(number) * (unit === 'rem' ? 16 : 1)).toFixed(2)));

const offScale = (property, allowed) => {
  const found = [];
  for (const file of readdirSync(cssDir).filter((name) => name.endsWith('.css'))) {
    postcss.parse(readFileSync(new URL(file, cssDir), 'utf8')).walkDecls(property, (decl) => {
      if (lengths(decl.value).some((px) => !allowed(px))) {
        found.push(`${file}:${decl.source.start.line} ${decl.prop}: ${decl.value}`);
      }
    });
  }
  return found;
};

test('spacing uses the design scale', () => {
  const allowed = (px) => SPACE.includes(px) || px > 96 || (px > 24 && px % 4 === 0);
  assert.deepEqual(offScale(/^(padding|margin|gap|row-gap|column-gap)(-.*)?$/, allowed), []);
});

test('corners use the design scale', () => {
  assert.deepEqual(
    offScale(/^border(-\w+-\w+)?-radius$/, (px) => RADIUS.includes(px)),
    []
  );
});

test('type uses six sizes, three weights and the interface font', () => {
  const sizes = [];
  const weights = [];
  const fonts = [];
  for (const file of readdirSync(cssDir).filter((name) => name.endsWith('.css'))) {
    postcss.parse(readFileSync(new URL(file, cssDir), 'utf8')).walkDecls((decl) => {
      if (decl.parent.name === 'font-face') return;
      const at = `${file}:${decl.source.start.line} ${decl.prop}: ${decl.value}`;
      if (decl.prop === 'font-size') {
        const px = lengths(decl.value);
        if (px.some((size) => !TYPE.includes(size)) || /\d(em|%)$/.test(decl.value)) sizes.push(at);
      }
      if (
        decl.prop === 'font-weight' &&
        !/^(400|600|700|inherit|normal|var\(.*\))$/.test(decl.value)
      )
        weights.push(at);
      if (decl.prop === 'font-family' && !/^(inherit|var\(.*\)|.*monospace)$/s.test(decl.value))
        fonts.push(at);
    });
  }
  assert.deepEqual({ sizes, weights, fonts }, { sizes: [], weights: [], fonts: [] });
});

const root = new URL('../../', import.meta.url);
const markupFiles = [
  ...readdirSync(root).filter((name) => name.endsWith('.html')),
  ...readdirSync(new URL('js/', root))
    .filter((name) => name.endsWith('.js'))
    .map((name) => `js/${name}`),
];

test('outline icons share one stroke', () => {
  const found = [];
  for (const file of markupFiles) {
    const source = readFileSync(new URL(file, root), 'utf8');
    for (const [tag] of source.matchAll(/<svg\b[^>]*viewBox="0 0 24 24"[^>]*>/g)) {
      const width = /stroke-width="([\d.]+)"/.exec(tag)?.[1];
      if (width && width !== '1.75') found.push(`${file} ${width}`);
    }
  }
  assert.deepEqual(found, []);
});

test('every tool in the tab bar has its own icon', () => {
  const index = readFileSync(new URL('index.html', root), 'utf8');
  const nav = index.slice(index.indexOf('id="tabNavScroll"'), index.indexOf('id="tabScrollRight"'));
  const icons = [...nav.matchAll(/<svg\b[^>]*>([\s\S]*?)<\/svg/g)].map(([, body]) =>
    body.replace(/\s+/g, ' ').trim()
  );
  assert.ok(icons.length >= 9);
  assert.equal(new Set(icons).size, icons.length);
});
