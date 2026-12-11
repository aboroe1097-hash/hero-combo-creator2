// Chromium print pipeline: HTML string -> vector PDF file.
//
// Chromium is already required by both shipping workflows
// (`npx playwright install --with-deps chromium` precedes `verify:deploy`), so
// this adds no dependency. One browser instance is reused across every export.

import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

export async function renderPdfBatch(jobs, { concurrency = 4, outputDir }) {
  fs.mkdirSync(outputDir, { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  let cursor = 0;

  async function worker() {
    while (cursor < jobs.length) {
      const index = cursor;
      cursor += 1;
      const job = jobs[index];
      const context = await browser.newContext();
      const page = await context.newPage();
      try {
        await page.setContent(job.html, { waitUntil: 'load' });
        // The embedded typeface must be decoded before Chromium prints.
        await page.evaluate(() => document.fonts.ready.then(() => document.fonts.size));
        const outputPath = path.join(outputDir, job.filename);
        await page.pdf({
          path: outputPath,
          format: 'A4',
          printBackground: true,
          // The dark page runs edge to edge: layout.mjs sets @page margin 0,
          // repeats the page padding per page (box-decoration-break: clone) and
          // prints its fixed footer on every page. Chromium's own header and
          // footer templates would leave white margins around the sheet.
          margin: { top: '0', right: '0', bottom: '0', left: '0' },
          preferCSSPageSize: true,
        });
        results.push({
          id: job.id,
          filename: job.filename,
          bytes: fs.statSync(outputPath).size,
          title: job.title,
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
