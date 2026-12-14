import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const tokens = read('css/_tokens.css');
const shell = read('css/shell-v14.css');
const loader = read('css/loader-v14.css');
const panelo = read('css/panelo-v16.css');
const artifactCss = read('css/artifact-v14.css');
const riCss = read('css/royal-institute-v16.css');

test('a shared spring curve exists, with a fallback for browsers without linear()', () => {
  assert.match(tokens, /--vts-spring: var\(--ease-spring\)/);
  assert.match(tokens, /--vts-spring-duration: 420ms/);
  assert.match(tokens, /@supports \(transition-timing-function: linear\(0, 1\)\)/);
  assert.match(tokens, /--vts-spring:\s*linear\(/);
});

test('panel swaps crossfade both states on the spring instead of snapping or sliding', () => {
  assert.match(shell, /::view-transition-group\(vts-panel\)[\s\S]*?var\(--vts-spring/);
  assert.match(shell, /::view-transition-old\(vts-panel\)\s*\{\s*animation: fx-panel-out/);
  const panelIn = shell.match(/@keyframes fx-panel-in \{[\s\S]*?\n\}/)?.[0] || '';
  assert.doesNotMatch(panelIn, /translate/);
});

test('loaders and the modern look drop glows, pulsing loops and slide-up entrances', () => {
  assert.doesNotMatch(loader, /velo-spark/);
  assert.doesNotMatch(loader, /infinite alternate/);
  assert.match(loader, /vts-loader-complete var\(--vts-spring-duration/);
  const rise = panelo.match(/@keyframes pn-rise \{[\s\S]*?\n\}/)?.[0] || '';
  assert.doesNotMatch(rise, /translate/);
  assert.doesNotMatch(artifactCss, /box-shadow: 0 0 14px/);
});

test('the Artifacts and Royal Tech switchers crossfade, with matched corners', () => {
  assert.match(read('js/app-artifact.js'), /swapPanel\(root/);
  assert.match(read('js/royal-institute.js'), /swapPanel\(host/);
  assert.match(riCss, /calc\(var\(--ri-section-radius\) - 10px\)/);
  assert.match(artifactCss, /calc\(var\(--artifact-radius\) - 8px\)/);
});
