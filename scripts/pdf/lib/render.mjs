// Chromium print pipeline: HTML string -> vector PDF file.
//
// Chromium is already required by both shipping workflows
// (`npx playwright install --with-deps chromium` precedes `verify:deploy`), so
// this adds no dependency. One browser instance is reused across every export.

import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

// Each sheet prints as large as its page count allows: first the fewest pages a
// slightly smaller size can reach, then the largest size that still fits them.
// So text is never small beside an empty half page, and no last page holds a
// single line. Tried in order, largest first.
const SIZES = [1.3, 1.25, 1.2, 1.15, 1.1, 1.05, 1, 0.97, 0.94];

export function countPages(bytes) {
  return (
    Buffer.from(bytes)
      .toString('latin1')
      .match(/\/Type\s*\/Page(?![a-zA-Z])/g) || []
  ).length;
}

async function fitSheet(page, options) {
  const runs = [];
  for (const size of SIZES) {
    const fits = await page.evaluate((zoom) => {
      const sheet = document.querySelector('.sheet');
      sheet.style.zoom = String(zoom);
      const edge = sheet.getBoundingClientRect().right + 1;
      return [...sheet.querySelectorAll('*')].every((n) => n.getBoundingClientRect().right <= edge);
    }, size);
    if (!fits) continue;
    const bytes = await page.pdf(options);
    runs.push({ size, bytes, pages: countPages(bytes) });
  }
  const fewest = Math.min(...runs.map((run) => run.pages));
  return runs.find((run) => run.pages === fewest);
}

/** Page one as a small JPEG (318 x 449) for the cards on the site. */
async function savePicture(browser, job, size, file) {
  const viewport = { width: 794, height: 1123 };
  const context = await browser.newContext({ viewport, deviceScaleFactor: 0.4 });
  try {
    const page = await context.newPage();
    await page.setContent(job.html, { waitUntil: 'load' });
    await page.evaluate(async (zoom) => {
      // The same page as the PDF: 10 mm margins around the sheet at its printed size.
      document.body.style.padding = '10mm';
      document.querySelector('.sheet').style.zoom = String(zoom);
      await document.fonts.ready;
    }, size);
    await page.screenshot({ path: file, type: 'jpeg', quality: 72 });
  } finally {
    await context.close();
  }
}

export async function renderPdfBatch(jobs, { concurrency = 4, outputDir }) {
  fs.mkdirSync(path.join(outputDir, 'thumbs'), { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  let cursor = 0;

  async function worker() {
    while (cursor < jobs.length) {
      const index = cursor;
      cursor += 1;
      const job = jobs[index];
      // 190 mm, the printable width, so the overflow check matches the page.
      const context = await browser.newContext({ viewport: { width: 718, height: 1000 } });
      const page = await context.newPage();
      try {
        await page.setContent(job.html, { waitUntil: 'load' });
        // The embedded typeface must be decoded before Chromium prints.
        await page.evaluate(() => document.fonts.ready.then(() => document.fonts.size));
        const outputPath = path.join(outputDir, job.filename);
        await page.emulateMedia({ media: 'print' });
        // layout.mjs owns the page: @page sets the size, the margins, the dark
        // background behind them and the footer with its page numbers.
        const { bytes, pages, size } = await fitSheet(page, {
          format: 'A4',
          printBackground: true,
          preferCSSPageSize: true,
        });
        fs.writeFileSync(outputPath, bytes);
        await savePicture(browser, job, size, path.join(outputDir, 'thumbs', `${job.id}.jpg`));
        results.push({
          id: job.id,
          filename: job.filename,
          bytes: fs.statSync(outputPath).size,
          title: job.title,
          pages,
          size,
        });
      } finally {
        await context.close();
      }
    }
  }

  try {
    const workers = Array.from({ length: Math.min(concurrency, jobs.length) }, () => worker());
    await Promise.all(workers);
  } finally {
    await browser.close();
  }

  results.sort((a, b) => a.filename.localeCompare(b.filename));
  return results;
}
