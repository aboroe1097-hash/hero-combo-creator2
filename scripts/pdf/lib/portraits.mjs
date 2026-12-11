// Vendored hero portraits for the PDF exports (see scripts/pdf/refresh-portraits.mjs).
// A missing portrait is not an error: the tile falls back to the hero's initials.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORTRAIT_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'assets',
  'heroes'
);

export function portraitSlug(name) {
  return String(name || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const cache = new Map();

/** A data: URL for the hero's portrait, or '' when none is vendored. */
export function portraitDataUrl(name) {
  const slug = portraitSlug(name);
  if (cache.has(slug)) return cache.get(slug);
  let url = '';
  try {
    const bytes = fs.readFileSync(path.join(PORTRAIT_DIR, `${slug}.jpg`));
    url = `data:image/jpeg;base64,${bytes.toString('base64')}`;
  } catch {
    url = '';
  }
  cache.set(slug, url);
  return url;
}
