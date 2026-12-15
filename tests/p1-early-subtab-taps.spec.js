import { expect, test } from '@playwright/test';

test.setTimeout(120000);

// Hold the hub controller back, as a slow connection would, and tap meanwhile.
async function openWithSlowHub(page, hash, controller) {
  await page.route('https://www.googletagmanager.com/**', (route) => route.abort());
  let release;
  const held = new Promise((resolve) => {
    release = resolve;
  });
  await page.route(controller, async (route) => {
    await held;
    await route.continue();
  });
  await page.addInitScript(() => {
    localStorage.setItem('vts_maintenance_bypass', '1');
    localStorage.setItem('vts_hero_lang', 'en');
  });
  await page.goto(`/index.html${hash}`, { waitUntil: 'domcontentloaded' });
  return release;
}

const CASES = [
  ['', 'heroesCombosSection', 'manual', /heroes-combos-hub/],
  ['#heroesCombos?subtab=generator', 'heroesCombosSection', 'heroes', /heroes-combos-hub/],
  ['#researchTowers', 'researchTowersSection', 'artifact', /research-towers-hub/],
  ['#research', 'researchTowersSection', 'towers', /research-towers-hub/],
];

for (const [hash, section, subtab, controller] of CASES) {
  test(`a ${subtab} tap before the hub loads still opens it (${hash || 'no hash'})`, async ({
    page,
  }) => {
    const release = await openWithSlowHub(page, hash, controller);
    const root = page.locator(`#${section}`);
    const button = root.locator(`[data-hub-subtab="${subtab}"]`);
    await expect(root).not.toHaveAttribute('data-hub-booted', '1');
    await button.click({ timeout: 60000 });
    await expect(button).toHaveAttribute('aria-selected', 'true');
    release();
    await expect(root).toHaveAttribute('data-hub-booted', '1', { timeout: 60000 });
    await page.waitForTimeout(1500);
    await expect(button).toHaveAttribute('aria-selected', 'true');
    await expect(root.locator('[data-hub-subtab][aria-selected="true"]')).toHaveCount(1);
    await expect(page).toHaveURL(new RegExp(`subtab=${subtab}`));
    await expect(root.locator('[data-hub-subtab-panel]:visible').first()).toBeVisible();
  });
}
