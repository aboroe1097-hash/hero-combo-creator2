import { test, expect } from '@playwright/test';

// The building upgrade planner used to be a top-level shell tab. It is now the first
// tool of the hub's Castle place, so this covers the mount point, the heading level
// that came with the move, and the in-place search filter.
test('the building upgrade planner is the first tool of Castle', async ({ page }) => {
  test.slow();
  await page.route('https://www.googletagmanager.com/**', (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem('vts_maintenance_bypass', '1');
    localStorage.setItem('vts_intro_v1_seen', '1');
  });
  await page.goto('/#research', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('body')).toHaveClass(/app-ready/, { timeout: 30000 });
  await expect(page.locator('#researchSection')).toBeVisible({ timeout: 20000 });

  // The shell no longer carries the tab or its panel.
  await expect(page.locator('#tabBuildings')).toHaveCount(0);
  await expect(page.locator('#buildingsSection')).toHaveCount(0);

  await page.locator('[data-rh-group="castle"]').click();
  const tool = page.locator('#researchTowersBuildingsSection .building-upgrades-tool');
  await expect(tool).toBeVisible({ timeout: 20000 });
  // A nested panel cannot carry the document's h1.
  await expect(tool.locator('.building-tool-header h2')).toHaveText('Buildings');
  await expect(tool.locator('.building-tool-header h1')).toHaveCount(0);

  await tool.locator('[data-building-mode="all"]').click();
  // The count comes from the dataset, not a literal in the markup.
  await expect(tool.locator('.building-hero-card__art--monogram span')).toHaveText('43');
  await expect(tool.locator('.building-row-card')).toHaveCount(43);
  await expect(tool.locator('.building-row-card:not([hidden])')).toHaveCount(43);

  // The list is filtered in place, so typing never rebuilds the field being typed in.
  const search = tool.locator('#buildingSearch');
  await search.click();
  await search.type('dist', { delay: 20 });
  await expect(tool.locator('.building-row-card:not([hidden])')).toHaveCount(1);
  await expect(search).toHaveValue('dist');
  await expect(search).toBeFocused();
  await expect(tool.locator('[data-building-count]')).toHaveText('1 of 43');

  await search.fill('');
  await expect(tool.locator('.building-row-card:not([hidden])')).toHaveCount(43);
  await expect(tool.locator('[data-building-count]')).toHaveText('43 of 43');
});

// Every tool of the hub is on its own page, and the links that named one of the old
// places still open it.
test('every tool of the Research & Towers Hub opens from the bar and from its links', async ({
  page,
}) => {
  test.slow();
  await page.route('https://www.googletagmanager.com/**', (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem('vts_maintenance_bypass', '1');
    localStorage.setItem('vts_intro_v1_seen', '1');
    localStorage.setItem('vts_hero_lang', 'en');
  });
  await page.goto('/#researchTowers', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('body')).toHaveClass(/app-ready/, { timeout: 30000 });
  const root = page.locator('#researchTowersSection');
  await expect(root).toHaveAttribute('data-hub-booted', '1', { timeout: 30000 });

  const places = [
    ['towers', ['towers', 'presets']],
    ['research', ['research', 'royal', 'path']],
    ['artifacts', ['artifact']],
    ['castle', ['buildings', 'castle']],
    ['tools', ['stamina', 'pdfs']],
  ];
  for (const [place, tools] of places) {
    await root.locator(`[data-rh-group="${place}"]`).click();
    await expect(root.locator('[data-rh-tools]:visible')).toHaveCount(tools.length > 1 ? 1 : 0);
    for (const tool of tools) {
      if (tools.length > 1) await root.locator(`[data-hub-subtab="${tool}"]`).click();
      await expect(root.locator('[data-hub-subtab-panel]:visible')).toHaveCount(1);
      await expect(root.locator(`[data-hub-subtab-panel="${tool}"]`)).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`subtab=${tool}$`));
    }
  }
  // A place opens on the tool last used in it.
  await root.locator('[data-rh-group="research"]').click();
  await expect(root.locator('[data-hub-subtab-panel="path"] .pln-card')).toBeVisible();
  // Arrow keys move along the open row.
  await root.locator('[data-hub-subtab="path"]').press('ArrowRight');
  await expect(root.locator('[data-hub-subtab="research"]')).toBeFocused();

  const links = [
    ['subtab=research&planner=castle', 'castle'],
    ['subtab=research&planner=stamina', 'stamina'],
    ['subtab=research&planner=research', 'path'],
    ['subtab=buildings', 'buildings'],
    ['subtab=artifact', 'artifact'],
  ];
  for (const [query, tool] of links) {
    await page.evaluate((hash) => {
      window.location.hash = hash;
    }, `#researchTowers?${query}`);
    await expect(root.locator(`[data-hub-subtab-panel="${tool}"]`)).toBeVisible();
  }
});
