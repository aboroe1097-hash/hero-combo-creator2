#!/usr/bin/env node
// Vendors the game icons the PDF exports embed (see scripts/pdf/lib/icons.mjs)
// as 48 px baseline JPEGs on the sheet's card colour. Needs ImageMagick.
//
//   node scripts/pdf/refresh-icons.mjs

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ICON_DIR, ICON_SOURCES, OPTIONAL_ICON_SOURCES } from './lib/icons.mjs';

const REPO_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CARD = '#121b2d';
const SIZE = 48;

fs.mkdirSync(ICON_DIR, { recursive: true });
const missing = [];
let written = 0;
const sources = [
  ...Object.entries(ICON_SOURCES).map(([id, source]) => [id, source, true]),
  ...Object.entries(OPTIONAL_ICON_SOURCES).map(([id, source]) => [id, source, false]),
];
for (const [id, source, required] of sources) {
  const input = path.join(REPO_ROOT, source);
  if (!fs.existsSync(input)) {
    if (required) missing.push(`${id} (${source})`);
    continue;
  }
  execFileSync('convert', [
    input,
    '-background',
    CARD,
    '-flatten',
    '-resize',
    `${SIZE}x${SIZE}`,
    '-gravity',
    'center',
    '-extent',
    `${SIZE}x${SIZE}`,
    '-strip',
    '-interlace',
    'none',
    '-sampling-factor',
    '4:2:0',
    '-quality',
    '82',
    `jpeg:${path.join(ICON_DIR, `${id}.jpg`)}`,
  ]);
  written += 1;
}
console.log(`Icons: ${written} written to ${path.relative(REPO_ROOT, ICON_DIR)}`);
if (missing.length) {
  console.error(`Missing sources: ${missing.join('; ')}`);
  process.exitCode = 1;
}
