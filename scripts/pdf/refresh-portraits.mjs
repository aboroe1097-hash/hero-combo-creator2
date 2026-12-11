#!/usr/bin/env node
// Refreshes the hero portraits the PDF exports embed (scripts/pdf/assets/heroes).
//
// The PDF build runs offline on CI, so portraits are vendored rather than fetched
// at build time. Each imageUrl in js/heroes-data.js is downloaded once and stored
// as a small baseline JPEG: Chromium embeds JPEG bytes as-is, where PNG or WebP
// would be re-encoded at full size inside every PDF. Needs ImageMagick (`convert`).
//
//   node scripts/pdf/refresh-portraits.mjs           # fetch missing portraits
//   node scripts/pdf/refresh-portraits.mjs --force   # refetch every portrait

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { allHeroesData } from '../../js/heroes-data.js';
import { portraitSlug } from './lib/portraits.mjs';

const OUT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets', 'heroes');
const REPO_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SIZE = 72;
const force = process.argv.includes('--force');

// i.ibb.co stalls requests from cloud machines, so a failed direct download is
// retried once through the public images.weserv.nl proxy (same public image).
async function download(url) {
  const attempt = async (target) => {
    const response = await fetch(target, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  };
  try {
    return await attempt(url);
  } catch (error) {
    if (!/^https:\/\/i\.ibb\.co\//.test(url)) throw error;
    return attempt(
      `https://images.weserv.nl/?url=${encodeURIComponent(url.replace(/^https:\/\//, ''))}`
    );
  }
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portraits-'));
let fetched = 0;
const failed = [];

for (const hero of allHeroesData) {
  const target = path.join(OUT_DIR, `${portraitSlug(hero.name)}.jpg`);
  if (!force && fs.existsSync(target)) continue;
  const imageUrl = String(hero.imageUrl || '');
  try {
    let source;
    if (/^https:\/\//.test(imageUrl)) {
      source = path.join(tmp, 'source');
      fs.writeFileSync(source, await download(imageUrl));
    } else {
      // Site-relative portraits (images/heroes/...), minus the cache-busting query.
      source = path.join(REPO_ROOT, imageUrl.split('?')[0]);
      if (!imageUrl || !fs.existsSync(source))
        throw new Error(`no image at ${imageUrl || '(none)'}`);
    }
    execFileSync('convert', [
      source,
      '-background',
      '#0b1220',
      '-flatten',
      '-resize',
      `${SIZE}x${SIZE}^`,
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
      '78',
      `jpeg:${target}`,
    ]);
    fetched += 1;
  } catch (error) {
    failed.push(`${hero.name} (${error.message})`);
  }
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Portraits: ${fetched} fetched into ${path.relative(process.cwd(), OUT_DIR)}`);
if (failed.length) {
  console.error(`Not fetched: ${failed.join('; ')}`);
  process.exitCode = 1;
}
