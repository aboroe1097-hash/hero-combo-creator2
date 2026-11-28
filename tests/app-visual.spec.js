import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const PORTRAIT_STUB = readFileSync(new URL('../images/logo-120.webp', import.meta.url));

async function openApp(page) {
  await page.route('https://www.googletagmanager.com/**', route => route.abort());
  // Render with the pinned image's fonts; see VISUAL_ENVIRONMENT_READY in app-smoke.
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
  await page.route(/^https:\/\/(static\.wixstatic\.com|i\.ibb\.co)\//, route =>
    route.fulfill({ status: 200, contentType: 'image/webp', body: PORTRAIT_STUB })
  );
  await page.addInitScript(() => {
    localStorage.setItem('vts_intro_v1_seen', '1');
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('body')).toHaveClass(/app-ready/, { timeout: 30000 });
  await expect(page.locator('#tabHeroesCombos')).toBeVisible();
  await expect(page.locator('#generatorSection')).toBeVisible();
  await expect(page.locator('.quick-tour-overlay')).toHaveCount(0);
  await page.evaluate(() => window.stop());
}

async function expectCanvasPainted(page, selector) {
  await expect.poll(async () => page.locator(selector).evaluate((canvas) => {
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    if (!ctx || !width || !height) return 0;
    const data = ctx.getImageData(0, 0, width, height).data;
    let painted = 0;
    let total = 0;
    const step = 24;
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const i = (y * width + x) * 4;
        total += 1;
        if (data[i + 3] > 120 && (data[i] + data[i + 1] + data[i + 2]) > 60) painted += 1;
      }
    }
    return total ? painted / total : 0;
  }), { timeout: 30000 }).toBeGreaterThan(0.03);
}

test.describe('visual regression', () => {
  test.skip(
    process.env.VTS_VISUAL_DOCKER !== '1',
    'Visual baselines are rendered in the pinned Playwright image; run npm run visual:docker.'
  );
  test.beforeEach(({ browserName }, testInfo) => {
    testInfo.snapshotSuffix = '';
  });
  test('combo generator default layout', async ({ page }) => {
    await openApp(page);
    await expect(page.locator('#generatorHeroes .generator-card').first()).toBeVisible({ timeout: 15000 });
    await page.locator('#generatorHeroes').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.evaluate(() => window.stop());
    const box = await page.locator('#generatorHeroes').boundingBox();
    expect(box).not.toBeNull();
    const screenshot = await page.screenshot({
      animations: 'disabled',
      mask: [page.locator('#generatorHeroes img')],
      clip: {
        x: Math.max(0, Math.floor(box.x)),
        y: Math.max(0, Math.floor(box.y)),
        width: Math.ceil(Math.min(box.width, 1329)),
        height: Math.ceil(Math.min(box.height, 520))
      }
    });
    expect(screenshot).toMatchSnapshot('combo-generator-default.png', { maxDiffPixelRatio: 0.02 });
  });

  test('eden map planner default layout', async ({ page }) => {
    await openApp(page);
    await page.locator('#tabEdenMap').click();
    await expect(page.locator('#edenMapSection')).toBeVisible();
    await expect(page.locator('#edenMapRoot')).toBeVisible({ timeout: 15000 });
    await page.locator('[data-eden-subtab="map"]').click();
    await expectCanvasPainted(page, '#edenMapCanvas');
    await page.locator('#edenMapCanvas').scrollIntoViewIfNeeded();
    await page.evaluate(() => window.stop());
    // Measure once the sidebar and canvas have stopped resizing; a box read a
    // frame early is a couple of pixels short and changes the snapshot size.
    let box = null;
    await expect
      .poll(
        async () => {
          const previous = box;
          await page.waitForTimeout(250);
          box = await page.locator('#edenMapCanvas').boundingBox();
          return Boolean(
            previous && box && previous.width === box.width && previous.height === box.height
          );
        },
        { timeout: 15000 }
      )
      .toBe(true);
    expect(box).not.toBeNull();
    const screenshot = await page.screenshot({
      animations: 'disabled',
      clip: {
        x: Math.max(0, Math.floor(box.x)),
        y: Math.max(0, Math.floor(box.y)),
        width: Math.ceil(box.width),
        // The canvas height varies by a couple of pixels between runs; a fixed
        // clip keeps the snapshot size stable (the ratio allowance covers the rest).
        height: Math.min(640, Math.floor(box.height))
      }
    });
    expect(screenshot).toMatchSnapshot('eden-map-default.png', { maxDiffPixelRatio: 0.06 });
  });
});
