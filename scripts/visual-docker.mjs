// Runs the screenshot suites inside the Playwright image that matches the
// locked @playwright/test version, so baselines render with the same browser
// build, fonts and anti-aliasing locally and in CI (2026-11-27 audit, M5).
//
//   npm run visual:docker            compare against the committed baselines
//   npm run visual:docker:update     re-render the baselines after a UI change
//
// node_modules lives in a named Docker volume so the Linux install inside the
// container never replaces the host's own node_modules.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');
const lock = JSON.parse(readFileSync(path.join(rootDir, 'package-lock.json'), 'utf8'));
const playwrightVersion = lock.packages['node_modules/@playwright/test']?.version;
if (!playwrightVersion) throw new Error('package-lock.json does not lock @playwright/test.');

export const VISUAL_IMAGE = `mcr.microsoft.com/playwright:v${playwrightVersion}-noble`;
export const VISUAL_SPECS = ['tests/app-smoke.spec.js', 'tests/app-visual.spec.js'];

const update = process.argv.includes('--update-snapshots');
const passthroughEnv = [
  'HTTPS_PROXY',
  'HTTP_PROXY',
  'NO_PROXY',
  'https_proxy',
  'http_proxy',
  'no_proxy',
]
  .filter((key) => process.env[key])
  .flatMap((key) => ['-e', key]);
const command = [
  'npm ci --no-audit --no-fund',
  `npx playwright test ${VISUAL_SPECS.join(' ')} --grep "visual regression" --reporter=line --trace off${update ? ' --update-snapshots' : ''}`,
].join(' && ');

const result = spawnSync(
  'docker',
  [
    'run',
    '--rm',
    '--ipc=host',
    ...(process.env.VTS_VISUAL_DOCKER_NETWORK
      ? ['--network', process.env.VTS_VISUAL_DOCKER_NETWORK]
      : []),
    '-e',
    'CI=1',
    '-e',
    'VTS_VISUAL_DOCKER=1',
    ...passthroughEnv,
    '-v',
    `${rootDir}:/work`,
    '-v',
    'vts-visual-node-modules:/work/node_modules',
    '-w',
    '/work',
    VISUAL_IMAGE,
    'bash',
    '-lc',
    command,
  ],
  { stdio: 'inherit' }
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
