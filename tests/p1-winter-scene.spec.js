import { expect, test } from '@playwright/test';

test.setTimeout(120000);

const bar = '#heroesCombosSection .vts-hub-subtabs';
const box = (page, selector) => page.locator(selector).first().evaluate((element) => {
  const { left, top, right, bottom, width, height } = element.getBoundingClientRect();
  return { left, top, right, bottom, width, height };
});

async function openOn(page, day, { width = 390, height = 844, lang = 'en' } = {}) {
  await page.route('https://www.googletagmanager.com/**', (route) => route.abort());
  await page.clock.install({ time: new Date(day) });
  await page.addInitScript((locale) => {
    localStorage.setItem('vts_maintenance_bypass', '1');
    localStorage.setItem('vts_hero_lang', locale);
  }, lang);
  await page.setViewportSize({ width, height });
  await page.goto('/index.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.generator-card').first()).toBeVisible({ timeout: 30000 });
}

for (const view of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 390, height: 844, lang: 'ar' },
  { width: 320, height: 640 },
]) {
  test(`winter snow stays clear of controls at ${view.width}px ${view.lang || 'en'}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openOn(page, '2026-12-30T12:00:00', view);
    const scene = page.locator('.winter-scene');
    await expect(scene).toHaveCount(1, { timeout: 20000 });
    await expect(scene).toHaveAttribute('aria-hidden', 'true');
    // Reduced motion gets the finished drawing, standing still.
    await expect(scene).not.toHaveClass(/is-live/);

    const man = page.locator('.winter-man');
    await expect(man).toBeVisible();
    const [drawing, label, header] = await Promise.all([
      box(page, '.winter-man'),
      box(page, '#heroInfoToggleLabel'),
      box(page, '.command-header'),
    ]);
    expect(drawing.right <= label.left || drawing.left >= label.right).toBe(true);
    expect(drawing.top).toBeGreaterThanOrEqual(header.bottom - 1);
    // Snow lies above the tab labels and below the switch.
    const front = await box(page, '.winter-bank--front path');
    const tab = await box(page, `${bar} .vts-hub-subtab`);
    expect(front.bottom).toBeLessThan(tab.top + 6);

    // Nothing moves on the page when the scene goes away.
    const before = await box(page, bar);
    const widthBefore = await page.evaluate(() => document.documentElement.scrollWidth);
    await scene.evaluate((element) => {
      element.style.display = 'none';
    });
    expect((await box(page, bar)).top).toBeCloseTo(before.top, 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(widthBefore);
  });
}

test('the snowman shrinks when the switch leaves little room', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openOn(page, '2026-12-30T12:00:00', { width: 320, height: 640 });
  await expect(page.locator('.winter-man')).toBeVisible({ timeout: 20000 });
  // Longer labels and wider fonts than English at 390px happen on real phones.
  await page.locator('#heroInfoToggleLabel').evaluate((label) => {
    label.style.setProperty('min-width', `${label.parentElement.clientWidth - 60}px`, 'important');
  });
  await expect.poll(async () => (await box(page, '.winter-man')).width).toBeLessThan(50);
  const drawing = await box(page, '.winter-man');
  expect(drawing.width).toBeGreaterThan(30);
  expect(drawing.right).toBeLessThanOrEqual((await box(page, '#heroInfoToggleLabel')).left);
});

test('the snowman is built while the page is watched, and taps go through', async ({ page }) => {
  await openOn(page, '2026-12-30T12:00:00');
  await expect(page.locator('.winter-scene')).toHaveClass(/is-live/, { timeout: 20000 });
  await page.locator(`${bar} [data-hub-subtab="manual"]`).click();
  await expect(page.locator('#manualSection')).toBeVisible();
  await expect(page.locator('.winter-scene')).toHaveCount(1);
});

test('the finished snowman never flashes before he is built', async ({ page }) => {
  await page.addInitScript(() => {
    window.flashes = 0;
    window.framesSeen = 0;
    const look = () => {
      const scene = document.querySelector('.winter-scene');
      if (scene) {
        window.framesSeen += 1;
        const shown = getComputedStyle(scene).visibility === 'visible';
        if (shown && !scene.classList.contains('is-live')) window.flashes += 1;
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await openOn(page, '2026-12-30T12:00:00');
  await expect(page.locator('.winter-scene')).toHaveClass(/is-live/, { timeout: 20000 });
  expect(await page.evaluate(() => window.framesSeen)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.flashes)).toBe(0);
});

test('no snow and no download once January 6 has passed', async ({ page }) => {
  const asked = [];
  page.on('request', (request) => {
    if (/winter-(scene|art)/.test(request.url())) asked.push(request.url());
  });
  await openOn(page, '2027-01-07T00:30:00');
  await page.waitForTimeout(6000);
  await expect(page.locator('.winter-scene')).toHaveCount(0);
  expect(asked).toEqual([]);
});

test('a page left open clears itself when the last day ends', async ({ page }) => {
  await openOn(page, '2027-01-06T23:50:00');
  await expect(page.locator('.winter-scene')).toHaveCount(1, { timeout: 20000 });
  await page.clock.fastForward('15:00');
  await expect(page.locator('.winter-scene')).toHaveCount(0);
});
