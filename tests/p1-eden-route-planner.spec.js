import { expect, test } from '@playwright/test';

// The Route Planner builds a route from typed and pasted coordinates. The saved plan
// below is in the shape the planner stored before 17.0.20.
const SAVED = {
  v: 1,
  activeId: 'p1',
  plans: {
    p1: {
      name: '',
      active: 1,
      routes: [
        {
          name: '',
          color: 0,
          stops: [
            { x: 187, y: 329, kind: 'structure', type: 'CP2' },
            { x: 443, y: 637, kind: 'structure', type: 'CP5' },
          ],
        },
        {
          name: '',
          color: 1,
          stops: [
            { x: 229, y: 334, kind: 'point' },
            { x: 252, y: 487, kind: 'pass' },
            { x: 194, y: 504, kind: 'point' },
          ],
        },
      ],
    },
  },
};
// The same three points as a link made by 17.0.18.
const OLD_LINK =
  'WzEsIk9sZCBsaW5rIixbWyIiLDEsW1syMjksMzM0LDBdLFsyNTIsNDg3LDJdLFsxOTQsNTA0LDBdXV1dXQ';

async function openPlanner(page, { saved = null, plan = '' } = {}) {
  await page.addInitScript((library) => {
    localStorage.setItem('vts_hero_lang', 'en');
    if (library && !sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('vts_eden_pathing_v1', JSON.stringify(library));
    }
  }, saved);
  await page.goto(`/#edenHub?subtab=pathing${plan ? `&plan=${plan}` : ''}`, {
    waitUntil: 'domcontentloaded',
  });
  await expect(page.locator('#rpEntry')).toBeVisible({ timeout: 30000 });
}

const total = (page) => page.locator('.rp-total b');
const points = (page) =>
  page.locator('.rp-xy').evaluateAll((fields) => fields.map((field) => field.value).join(' '));

test('points are typed, edited, left out and undone without touching the map', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openPlanner(page, { saved: SAVED });
  await expect(total(page)).toHaveText('212 tiles');
  expect(await points(page)).toBe('229:334 252:487 194:504');

  // The map is a preview: clicks on it add nothing.
  const map = await page.locator('.rp-map canvas').boundingBox();
  for (const [x, y] of [
    [0.2, 0.3],
    [0.45, 0.35],
    [0.7, 0.25],
  ]) {
    await page.mouse.click(map.x + map.width * x, map.y + map.height * y);
  }
  await page.keyboard.press('Escape');
  expect(await points(page)).toBe('229:334 252:487 194:504');

  // The colon comes by itself, and the total shows the result before Enter.
  const entry = page.locator('#rpEntry');
  await entry.click();
  await page.keyboard.type('310420');
  await expect(entry).toHaveValue('310:420');
  await expect(total(page)).toHaveText('326 tiles');
  await page.keyboard.press('Enter');
  await expect.poll(() => points(page)).toBe('229:334 252:487 194:504 310:420');
  await expect(total(page)).toHaveText('326 tiles');

  await page.locator('[data-skip="3"]').click();
  await expect(total(page)).toHaveText('212 tiles');
  await page.locator('[data-act="undo"]').click();
  await expect(total(page)).toHaveText('326 tiles');

  const second = page.locator('[data-xy="1"]');
  await second.fill('abc');
  await second.press('Enter');
  await expect.poll(() => points(page)).toBe('229:334 252:487 194:504 310:420');
  await second.fill('260:480');
  await second.press('Enter');
  await expect.poll(() => points(page)).toBe('229:334 260:480 194:504 310:420');
});

test('a pasted list becomes a route on a phone, and teams merge', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPlanner(page, { saved: SAVED });
  await page.locator('[data-act="add-team"]').click();
  const entry = page.locator('#rpEntry');
  await entry.fill('1. 229:334\n2. (#1097 X:252 Y:487)\n194 504\nmeet here');
  await expect(page.locator('.rp-entry [type="submit"]')).toHaveText('Add 3');
  await expect(page.locator('#rpEntryHelp')).toContainText('Not used: meet here');
  await entry.press('Enter');
  await expect.poll(() => points(page)).toBe('229:334 252:487 194:504');
  await expect(total(page)).toHaveText('212 tiles');

  // Between the start and the first point.
  await page.locator('[data-caret="1"]').click();
  await entry.fill('239:570');
  await entry.press('Enter');
  await expect.poll(() => points(page)).toBe('229:334 239:570 252:487 194:504');

  await page.locator('[data-join="0"]').click();
  await expect(page.locator('[data-team]')).toHaveCount(2);
  await expect(page.locator('.rp-xy')).toHaveCount(6);
  await page.locator('[data-act="undo"]').click();
  await expect(page.locator('[data-team]')).toHaveCount(3);

  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(390);
});

test('a link shared before the overhaul opens the same route', async ({ page }) => {
  await openPlanner(page, { plan: OLD_LINK });
  await expect(total(page)).toHaveText('212 tiles');
  expect(await points(page)).toBe('229:334 252:487 194:504');
  await expect(page.locator('.rp-plans summary')).toContainText('Old link');
});
