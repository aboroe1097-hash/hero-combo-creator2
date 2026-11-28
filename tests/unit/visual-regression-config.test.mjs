import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Screenshot baselines are only valid in the Playwright image that rendered
// them, so the CI job and the local Docker runner must follow the lockfile.
test('visual-regression CI image matches the locked Playwright version', () => {
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  const version = lock.packages['node_modules/@playwright/test'].version;
  const ci = readFileSync('.github/workflows/ci.yml', 'utf8');
  const runner = readFileSync('scripts/visual-docker.mjs', 'utf8');
  assert.match(
    ci,
    new RegExp(`image: mcr\\.microsoft\\.com/playwright:v${version.replaceAll('.', '\\.')}-noble`)
  );
  assert.match(runner, /mcr\.microsoft\.com\/playwright:v\$\{playwrightVersion\}-noble/);
  assert.match(ci, /VTS_VISUAL_DOCKER: '1'/);
});

test('visual suites run only in the pinned image, never against host fonts', () => {
  for (const spec of ['tests/app-smoke.spec.js', 'tests/app-visual.spec.js']) {
    const source = readFileSync(spec, 'utf8');
    assert.match(source, /VTS_VISUAL_DOCKER/);
    assert.match(source, /fonts\\\.\(googleapis\|gstatic\)/);
    assert.doesNotMatch(source, /test\.skip\(!!process\.env\.CI/);
  }
});
