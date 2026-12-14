import { expect, test } from '@playwright/test';

test.setTimeout(120000);

async function openGenerator(page, style) {
  await page.route('https://www.googletagmanager.com/**', (route) => route.abort());
  await page.addInitScript((look) => {
    localStorage.setItem('vts_maintenance_bypass', '1');
    localStorage.setItem('vts_hero_lang', 'en');
    if (look) localStorage.setItem('vts_ui_style', look);
  }, style);
  await page.goto('/index.html#heroesCombos?subtab=generator', { waitUntil: 'domcontentloaded' });
}

for (const style of ['', 'classic']) {
  test(`generated combos are visible in the ${style || 'default'} look`, async ({ page }) => {
    await openGenerator(page, style);
    await expect(page.locator('html')).toHaveAttribute('data-ui-style', style || 'panelo');
    await expect(page.locator('.generator-card').first()).toBeVisible({ timeout: 30000 });
    await page.locator('#genSelectAllBtn').click();
    await page.locator('#generateCombosBtn').click();
    const cards = page.locator('.generated-combo-card');
    await expect(cards).toHaveCount(5);
    for (const card of await cards.all()) await expect(card).toHaveCSS('opacity', '1');
  });
}

test('Modern stays the default when storage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('denied', 'SecurityError');
      },
    });
  });
  await page.goto('/downloads.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-ui-style', 'panelo');
});

test.describe('first visit', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 375, height: 812 },
  ]) {
    test(`points at the appearance button once at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await openGenerator(page, '');
      const hint = page.locator('#uiAppearanceHint');
      // This link scrolls down to the generator; the pointer waits for the header.
      await expect(page.locator('.generator-card').first()).toBeVisible({ timeout: 30000 });
      await page.waitForTimeout(3500);
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(hint).toBeVisible({ timeout: 30000 });
      const box = await hint.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
      await hint.getByRole('button').click();
      await expect(hint).toHaveCount(0);
      await expect(page.locator('#uiAppearanceTrigger')).toBeFocused();

      await page.reload({ waitUntil: 'domcontentloaded' });
      await expect(page.locator('#uiAppearanceTrigger')).toBeVisible({ timeout: 30000 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(4000);
      await expect(hint).toHaveCount(0);
    });
  }
});

test('Modern admin swaps the activity log for the most used tools', async ({ page }) => {
  await page.route('https://www.googletagmanager.com/**', (route) => route.abort());
  await page.route('https://firestore.googleapis.com/**', (route) => route.abort());
  await page.addInitScript(() => {
    window.VTS_ADMIN_LOCAL_TEST_AUTH = true;
    localStorage.setItem('vts_admin_local_test_auth', '1');
    localStorage.setItem('vts_maintenance_bypass', '1');
    localStorage.setItem('vts_hero_lang', 'en');
  });
  await page.goto('/admin.html', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof window.switchDashSubtab === 'function');
  const quick = page.locator('.dash-quick-tools');
  await expect(quick).toBeVisible({ timeout: 30000 });
  await expect(quick.getByRole('button')).toHaveText([
    'Upload Structures',
    'Banners List',
    'Pathers',
    'Suggest Points',
  ]);
  await expect(page.locator('#dashLogArea')).toBeHidden();
  for (const [tool, panel] of [
    ['uploadStructures', '#dashSubtabUploadStructures'],
    ['banners', '#dashSubtabBanners'],
    ['pathers', '#dashSubtabPathers'],
    ['conductSuggest', '#dashSubtabConductSuggest'],
  ]) {
    await quick.locator(`[data-quick-tool="${tool}"]`).click();
    await expect(page.locator(panel)).toBeVisible();
    await expect(quick.locator(`[data-quick-tool="${tool}"]`)).toHaveAttribute(
      'aria-current',
      'true'
    );
  }
  await page.evaluate(() => window.switchDashSubtab('operations'));
  await expect(page.locator('#dashLogArea')).toBeVisible();
  await page.evaluate(() => document.documentElement.setAttribute('data-ui-style', 'classic'));
  await expect(quick).toBeHidden();
});
