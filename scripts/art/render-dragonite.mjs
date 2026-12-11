// Renders scripts/art/dragonite.svg to assets/dm/resources/dragonite.png (128 px,
// transparent), the Dragonite icon used by the material calculator, the VtsScore
// admin export and the PDFs. Run scripts/pdf/refresh-icons.mjs afterwards.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SIZE = 128;
const svg = fs
  .readFileSync(path.join(root, 'scripts/art/dragonite.svg'), 'utf8')
  .replace('width="64" height="64"', `width="${SIZE}" height="${SIZE}"`);
const out = path.join(root, 'assets/dm/resources/dragonite.png');

// Fall back to a preinstalled Chromium when Playwright's own download is absent.
const browser = await chromium
  .launch()
  .catch(() =>
    chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium' })
  );
try {
  const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });
  await page.setContent(`<body style="margin:0;background:transparent">${svg}</body>`);
  await page.screenshot({
    path: out,
    omitBackground: true,
    clip: { x: 0, y: 0, width: SIZE, height: SIZE },
  });
} finally {
  await browser.close();
}
console.log(`Dragonite icon written to ${path.relative(root, out)}`);
