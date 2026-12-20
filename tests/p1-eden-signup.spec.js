import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { installAdminCloudFixture } from './helpers/admin-cloud-fixture.js';

// Eden-only signup (eden-signup.html) and its admin card. Firebase is the
// in-browser double from admin-cloud-fixture: nothing leaves the browser.
// EDEN_SIGNUP_SHOTS=<dir> also saves the phone screenshots there.

const ENTRY = 'eden_signups/competition-13/entries/audit-admin';

async function shot(page, testInfo, name) {
  const path = testInfo.outputPath(`${name}.png`);
  await page.screenshot({ path, fullPage: true });
  const dir = process.env.EDEN_SIGNUP_SHOTS;
  if (dir) {
    mkdirSync(dir, { recursive: true });
    await page.screenshot({ path: join(dir, `${name}.png`), fullPage: true });
  }
}

async function installFixture(page) {
  await installAdminCloudFixture(page, { theme: 'dark' });
  await page.addInitScript(() => {
    window.__auditFirestore.deleteField = () => ({ __delete: true });
  });
}

test('a player from another state signs up for Eden on a phone', async ({ page }, testInfo) => {
  await installFixture(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/eden-signup.html', { waitUntil: 'domcontentloaded' });
  const submit = page.locator('#edenSignupSubmit');
  await expect(submit).toBeEnabled({ timeout: 20000 });
  await shot(page, testInfo, '1-eden-signup-empty-390');

  await page.locator('#edenSignupName').fill('Nova Blade');
  await page.locator('#edenSignupStateNumber').fill('2088');
  await page.locator('#edenSignupAlliance').fill('Iron Wolves');
  await submit.click();
  await expect(page.locator('#edenSignupError')).toContainText('player ID');
  await expect(page.locator('#edenSignupId')).toHaveAttribute('aria-invalid', 'true');

  await page.locator('#edenSignupId').fill('u7k2pq9z');
  await expect(page.locator('#edenSignupId')).toHaveValue('U7K2PQ9Z');
  await expect(page.locator('#edenSignupError')).toBeHidden();
  await expect(page.locator('#edenSignupId')).not.toHaveAttribute('aria-invalid', 'true');
  const first = page.locator('.eden-signup-window').first();
  await first.locator('[data-eden-from]').selectOption('2');
  await first.locator('[data-eden-to]').selectOption('10');
  await page.locator('#edenSignupAddWindow').click();
  const second = page.locator('.eden-signup-window').nth(1);
  await second.locator('[data-eden-from]').selectOption('20');
  await second.locator('[data-eden-to]').selectOption('0');
  await expect(page.locator('#edenSignupLocalTime')).toContainText('Your own time:');
  await expect(page.locator('#edenSignupPreviewText')).toContainText(
    '02:00–10:00, 20:00–00:00 game time · 12 hours'
  );
  await page.locator('#edenSignupPower').fill('318,450,900');
  // No sideways scroll on a phone.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= 391)).toBe(true);
  await shot(page, testInfo, '2-eden-signup-filled-390');

  await submit.click();
  await expect(page.locator('#edenSignupSuccess')).toBeVisible();
  await expect(page.locator('#edenSignupSuccessText')).toContainText('State 2088');
  await shot(page, testInfo, '3-eden-signup-saved-390');

  const stored = await page.evaluate((path) => window.__auditRecords.get(path), ENTRY);
  expect(stored).toMatchObject({
    schemaVersion: 1,
    round: 'competition-13',
    uid: 'audit-admin',
    gameName: 'Nova Blade',
    gameId: 'U7K2PQ9Z',
    state: 2088,
    alliance: 'Iron Wolves',
    totalPower: 318450900,
    inCompetition: false,
    source: 'eden-signup-form',
  });
  expect(stored.activeSlots).toEqual([
    '+2',
    '+3',
    '+4',
    '+5',
    '+6',
    '+7',
    '+8',
    '+9',
    '+20',
    '+21',
    '+22',
    '+23',
  ]);

  // Coming back on the same phone shows the saved signup and lets them change it.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#edenSignupSuccess')).toBeVisible({ timeout: 20000 });
  await page.locator('#edenSignupEdit').click();
  await expect(page.locator('#edenSignupName')).toHaveValue('Nova Blade');
  await expect(page.locator('.eden-signup-window')).toHaveCount(2);
  await page.locator('#edenSignupAllDay').check();
  await page.locator('#edenSignupSubmit').click();
  await expect(page.locator('#edenSignupSuccess')).toBeVisible();
  const updated = await page.evaluate((path) => window.__auditRecords.get(path), ENTRY);
  expect(updated.activeSlots).toHaveLength(24);
});

test('leadership sees Eden signups beside the competition list', async ({ page }, testInfo) => {
  await installFixture(page);
  await page.addInitScript(() => {
    const hours = (from, to) =>
      Array.from({ length: (to - from + 24) % 24 || 24 }, (_, i) => `+${(from + i) % 24}`);
    window.__auditRecords.set('boh_allstar_config/current', {
      activeSeason: 'competition-13',
      scoringProfileId: 'boh-2026-v1',
    });
    window.__auditRecords.set('boh_allstar/competition-13/submissions/member-1', {
      uid: 'member-1',
      submissionUid: 'member-1',
      gameName: 'Kika2.0',
      status: 'submitted',
      revision: 1,
      stats: { totalCastlePower: 452446417 },
      commitment: { buildingHitSlots: hours(2, 19) },
    });
    const entry = (uid, values) => ({
      schemaVersion: 1,
      round: 'competition-13',
      uid,
      inCompetition: false,
      source: 'eden-signup-form',
      createdAt: { seconds: 1 },
      updatedAt: { seconds: values.updated || 1 },
      ...values,
    });
    window.__auditRecords.set(
      'eden_signups/competition-13/entries/e1',
      entry('e1', {
        gameName: 'Kika2.0',
        gameId: 'U8EXCA5K',
        state: 1097,
        alliance: 'Veteran Losers',
        activeSlots: hours(2, 18),
        inCompetition: true,
      })
    );
    window.__auditRecords.set(
      'eden_signups/competition-13/entries/e2',
      entry('e2', {
        gameName: 'Nova Blade',
        gameId: 'U7K2PQ9Z',
        state: 2088,
        alliance: 'Iron Wolves',
        totalPower: 318450900,
        activeSlots: hours(20, 4),
        note: 'Merging with 12 players',
      })
    );
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/admin.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#dashApp')).toBeVisible({ timeout: 30000 });
  await page.locator('#dashToolSelect').selectOption('bohSignups');
  const card = page.locator('#dashEdenSignupsCard');
  await expect(card).toContainText('Nova Blade', { timeout: 20000 });
  await expect(card).toContainText('Also in Competition #13');
  await expect(card).toContainText('Competition hours: 02:00–19:00');
  await expect(card).toContainText('2 Eden signups');
  // Rows fit a phone without sideways scrolling.
  expect(await card.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await card.scrollIntoViewIfNeeded();
  const path = testInfo.outputPath('4-admin-eden-signups-390.png');
  await card.screenshot({ path });
  if (process.env.EDEN_SIGNUP_SHOTS) {
    mkdirSync(process.env.EDEN_SIGNUP_SHOTS, { recursive: true });
    await card.screenshot({
      path: join(process.env.EDEN_SIGNUP_SHOTS, '4-admin-eden-signups-390.png'),
    });
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await card.scrollIntoViewIfNeeded();
  if (process.env.EDEN_SIGNUP_SHOTS) {
    await card.screenshot({
      path: join(process.env.EDEN_SIGNUP_SHOTS, '5-admin-eden-signups-1280.png'),
    });
  }

  page.once('dialog', (dialog) => dialog.accept());
  await card.locator('[data-eden-signup-delete="e2"]').click();
  await expect(card.locator('[data-eden-signup-delete="e2"]')).toHaveCount(0);
  await expect(card.locator('.dash-eden-signup-row')).toHaveCount(1);
  expect(
    await page.evaluate(() => window.__auditRecords.has('eden_signups/competition-13/entries/e2'))
  ).toBe(false);
});
