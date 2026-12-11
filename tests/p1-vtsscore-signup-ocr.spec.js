import { expect, test } from '@playwright/test';

// Competition #12 registration: the Lord Info → Power screenshot goes through
// the same OCR client call as the score upload, and its numbers prefill the
// editable power fields. The worker is stubbed; nothing leaves the browser.

// 1×1 PNG.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

// Stubs Firebase, auth, the access client and OCR for the VtsScore page.
// Runs in the page before its scripts, so the hook is in place at boot.
function installVtsScoreStubs() {
  localStorage.setItem('vts_maintenance_bypass', '1');
  localStorage.setItem('vts_hero_lang', 'en');
  window.__ocrRequests = [];
  const signupStorageKey = 'vts_score_signup_test_record';
  const readSavedSignup = () => {
    try {
      return JSON.parse(localStorage.getItem(signupStorageKey) || 'null');
    } catch {
      return null;
    }
  };
  window.__VTS_SCORE_TEST__ = {
    initFirebase: async () => ({ configured: true }),
    ensureAnonymousAuth: async () => ({ uid: 'member-1' }),
    getCurrentUser: () => ({ uid: 'member-1' }),
    loadCompetitionSchedule: async () => null,
    loadSignupFirestore: async () => ({
      db: {},
      firestore: {
        doc: (_db, path) => ({ path }),
        getDoc: async () => {
          const saved = readSavedSignup();
          return { exists: () => Boolean(saved), data: () => saved };
        },
        serverTimestamp: () => ({ seconds: Math.floor(Date.now() / 1000) }),
        runTransaction: async (_db, callback) => {
          const stored = readSavedSignup();
          let next = null;
          await callback({
            get: async () => ({ exists: () => Boolean(stored), data: () => stored }),
            set: (_ref, value) => {
              next = value;
            },
          });
          if (next) localStorage.setItem(signupStorageKey, JSON.stringify(next));
        },
      },
    }),
    createAccessClient: () => ({
      getAccessGrant: async () => ({ seasonId: '2027', expiresAtMs: Date.now() + 3600000 }),
      getVtsScorePlayers: async () => ({
        players: [{ submissionUid: 'member-1', gameName: 'Test Member' }],
      }),
      getCompetitionGrowthBoard: async () => ({
        board: {
          schemaVersion: 1,
          seasonId: '2027',
          publishedAt: new Date().toISOString(),
          rows: [
            {
              rank: 1,
              gameName: 'Test Member',
              baselineSource: 'signup',
              growthPct: 30,
              growthAbs: 30_000,
              fields: {
                totalCastlePower: { baseline: 100_000, final: 130_000, abs: 30_000, pct: 30 },
                troopPower: { baseline: 50_000, final: 65_000, abs: 15_000, pct: 30 },
              },
              uploads: [],
            },
            {
              // The widest case: last season data, today's sign-up and the
              // final upload, all three pairs, billion-scale numbers.
              rank: 2,
              gameName: 'Wide Row',
              baselineSource: 'vtsscore-2026',
              finalSource: 'reupload',
              growthPct: 16.86,
              growthAbs: 187_526_805,
              waypoints: {
                signup: {
                  totalCastlePower: 1_173_125_244,
                  troopPower: 1_048_728_009,
                },
                reupload: {
                  totalCastlePower: 1_300_000_000,
                  troopPower: 1_180_000_000,
                },
              },
              steps: {
                baselineToSignup: {
                  growthAbs: 60_652_049,
                  growthPct: 5.45,
                  fields: {
                    totalCastlePower: { abs: 60_652_049, pct: 5.45 },
                    troopPower: { abs: 49_651_871, pct: 4.97 },
                  },
                },
                signupToReupload: {
                  growthAbs: 126_874_756,
                  growthPct: 10.81,
                  fields: {
                    totalCastlePower: { abs: 126_874_756, pct: 10.81 },
                    troopPower: { abs: 131_271_991, pct: 12.52 },
                  },
                },
                baselineToReupload: {
                  growthAbs: 187_526_805,
                  growthPct: 16.86,
                  fields: {
                    totalCastlePower: { abs: 187_526_805, pct: 16.86 },
                    troopPower: { abs: 180_923_862, pct: 18.11 },
                  },
                },
              },
              fields: {
                totalCastlePower: {
                  baseline: 1_112_473_195,
                  final: 1_300_000_000,
                  abs: 187_526_805,
                  pct: 16.86,
                },
                troopPower: {
                  baseline: 999_076_138,
                  final: 1_180_000_000,
                  abs: 180_923_862,
                  pct: 18.11,
                },
              },
              uploads: [],
            },
            {
              rank: null,
              gameName: 'Pending Member',
              baselineSource: 'vtsscore-2026',
              growthPct: null,
              growthAbs: null,
              fields: {
                totalCastlePower: { baseline: 80_000, final: null, abs: null, pct: null },
              },
              uploads: [],
            },
          ],
          winners: [{ rank: 1, gameName: 'Test Member', growthPct: 30, growthAbs: 30_000 }],
          notRanked: 1,
        },
      }),
      submitVtsScore: async (payload) => {
        window.__scorePayload = payload;
        return {
          submissionUid: payload.submissionUid,
          gameName: payload.gameName,
          revision: 1,
          schemaVersion: 2,
          powerValues: payload.powerValues,
        };
      },
      processOcr: async (request) => {
        window.__ocrRequests.push(request.screenshotType);
        return {
          result: {
            schemaVersion: 1,
            requestId: 'stub-1',
            extracted: {
              totalCastlePower: '1,112,473,195',
              troopPower: '999,076,138',
              buildingPower: '6,477,467',
              technologyPower: '38,902,234',
              heroCombatPower: '30,585,714',
              dragonPower: '16,306,050',
              unitSpecialtyPower: '21,125,570',
              artifactPower: null,
              royalTechPower: null,
              gameName: null,
            },
            confidence: { overall: 0.93 },
            warnings: [],
          },
        };
      },
      destroy() {},
    }),
  };
}

test('the registration Power step reads a screenshot into the power fields', async ({ page }) => {
  await page.route('https://www.googletagmanager.com/**', (route) => route.abort());
  await page.addInitScript(installVtsScoreStubs);
  // This test covers the plain competition sign-up (dead-troops helper and
  // Epic Showdown times), so it pins that template whatever the current
  // competition uses. The pre-Eden template is checked in the last test.
  await page.addInitScript(() => {
    window.__VTS_SCORE_TEST__.signupFormat = 'competition';
  });
  await page.goto('/vtsscore.html', { waitUntil: 'load' });
  await expect(page.locator('#vtsScoreSignup')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#vtsScoreGrowthBoard')).toBeVisible();
  expect(
    await page
      .locator('#vtsScoreSignup')
      .evaluate((signup) =>
        Boolean(signup.compareDocumentPosition(document.querySelector('#vtsScoreGrowthBoard')) & 4)
      )
  ).toBe(true);

  // The board renders the two-player-ready standings and each row opens the
  // full baseline-versus-now comparison.
  const boardMount = page.locator('#vtsScoreGrowthBoard [data-growth-board-mount]');
  await expect(
    boardMount.locator('tbody[data-comp-board-rows] .comp-board__player-row')
  ).toHaveCount(3);
  await expect(
    boardMount.locator('tbody[data-comp-board-rows] .comp-board__detail-row')
  ).toHaveCount(3);
  await expect(boardMount.locator('.comp-board__detail')).toHaveCount(3);
  await boardMount.locator('.comp-board__detail summary').first().click();
  await expect(boardMount.locator('.comp-board__card').first()).toContainText('Total power change');
  await expect(boardMount.locator('.comp-board__detail-table').first()).toBeVisible();
  await expect(
    boardMount.locator('.comp-board__detail-table').first().locator('tbody tr').first()
  ).toContainText('130,000');
  await expect(boardMount.locator('.comp-board__detail-note').first()).toContainText(
    'sign-up record'
  );
  await expect(boardMount.locator('.comp-board__detail-note').nth(1)).toContainText(
    'earlier VtsScore'
  );
  // The expanded comparison must not push the standings' Growth columns out of
  // the card at any width: the standings wrap keeps its width and the nested
  // comparison table scrolls in its own container. The three-stage row with
  // billion-scale values is the widest case, checked at phone and tablet
  // widths where it regressed in review.
  await boardMount.locator('.comp-board__detail summary').nth(1).click();
  await expect(boardMount.locator('.comp-board__detail-table').nth(1)).toBeVisible();
  const standingsWrap = boardMount.locator('.comp-board__table-wrap');
  const originalViewport = page.viewportSize();
  for (const width of [390, 640, 768, 1133, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const wrapOverflow = await standingsWrap.evaluate(
      (wrap) => wrap.scrollWidth - wrap.clientWidth
    );
    expect(wrapOverflow, `wrap overflow at ${width}px`).toBeLessThanOrEqual(1);
    // The growth cells never wrap, so their text must fit the column at the
    // runner's font metrics too — a too-narrow column overflows by a few px
    // on Linux fonts even when it fits on a dev machine.
    const worstCellOverflow = await boardMount.evaluate((mount) => {
      let worst = 0;
      for (const cell of mount.querySelectorAll('tbody[data-comp-board-rows] .comp-board__num')) {
        const range = document.createRange();
        range.selectNodeContents(cell);
        worst = Math.max(worst, range.getBoundingClientRect().width - cell.clientWidth);
      }
      return worst;
    });
    expect(worstCellOverflow, `growth cell text clipped at ${width}px`).toBeLessThanOrEqual(1);
    if (width >= 1024) {
      // At desktop widths the whole comparison is visible without scrolling:
      // the board breaks out of the form column and the table's labels wrap.
      const worstComparison = await boardMount.evaluate((mount) => {
        let worst = 0;
        for (const scroll of mount.querySelectorAll('.comp-board__detail-scroll')) {
          worst = Math.max(worst, scroll.scrollWidth - scroll.clientWidth);
        }
        return worst;
      });
      expect(worstComparison, `comparison scrolls at ${width}px`).toBeLessThanOrEqual(1);
    }
    const growthBox = await boardMount
      .locator('tbody[data-comp-board-rows] .comp-board__num')
      .first()
      .boundingBox();
    const wrapBox = await standingsWrap.boundingBox();
    expect(growthBox.x + growthBox.width, `growth clipped at ${width}px`).toBeLessThanOrEqual(
      wrapBox.x + wrapBox.width + 1
    );
  }
  await page.setViewportSize(originalViewport);

  // The helper works before OCR as well as after it. Thousands is the default
  // unit, matching the K counts on the game's dead-troop screen, and each
  // troop type has its own recognizable icon and five tiers.
  const helper = page.locator('#vtsScoreSignupDeadTroops');
  await expect(helper).toBeVisible();
  await page.locator('#vtsScoreSignupTotalCastlePower').fill('100000');
  await page.locator('#vtsScoreSignupTroopPower').fill('50000');
  await helper.locator('input[type="checkbox"]').check();
  await expect(helper.locator('input[value="thousands"]')).toBeChecked();
  await expect(helper.locator('.vts-score-dead-troops__tab')).toHaveCount(3);
  await expect(helper.locator('.vts-score-dead-troops__tab svg')).toHaveCount(3);
  await expect(helper.locator('.vts-score-dead-troops__panel:visible input')).toHaveCount(5);
  await expect(helper.locator('.vts-score-dead-troops__cell').first()).toContainText('×8.2');
  await helper.locator('#vtsSignupDeadTroops-footmen-lofty').fill('1');
  await expect(helper.locator('.vts-score-dead-troops__total')).toHaveText('8,200');
  await expect(helper.locator('.vts-score-dead-troops__preview')).toContainText('58,200');
  await expect(helper.locator('.vts-score-dead-troops__preview')).toContainText('108,200');
  await helper.locator('input[value="troops"]').check();
  await expect(helper.locator('#vtsSignupDeadTroops-footmen-lofty')).toHaveValue('1000');
  await helper.locator('input[value="thousands"]').check();
  await expect(helper.locator('#vtsSignupDeadTroops-footmen-lofty')).toHaveValue('1');

  // The removed questions are gone; ROC level stays.
  for (const id of [
    'vtsScoreSignupT9TroopTypes',
    'vtsScoreSignupPreferredRole',
    'vtsScoreSignupAvailability',
    'vtsScoreSignupMember',
    'vtsScoreSignupContact',
  ]) {
    await expect(page.locator(`#${id}`)).toHaveCount(0);
  }
  await expect(page.locator('#vtsScoreSignupRocLevel')).toBeVisible();

  await page.locator('#vtsScoreSignupImage').setInputFiles({
    name: 'lord-info-power.png',
    mimeType: 'image/png',
    buffer: PNG,
  });
  await expect(page.locator('#vtsScoreSignupOcrConsent')).toHaveCount(0);
  await page.locator('#vtsScoreSignupReadButton').click();

  await expect(page.locator('#vtsScoreSignupTotalCastlePower')).toHaveValue('1112473195');
  await expect(page.locator('#vtsScoreSignupTroopPower')).toHaveValue('999076138');
  await expect(page.locator('#vtsScoreSignupUnitSpecialtyPower')).toHaveValue('21125570');
  // Unreadable stays blank, never 0.
  await expect(page.locator('#vtsScoreSignupArtifactPower')).toHaveValue('');
  await expect(page.locator('#vtsScoreSignupOcrReview')).toBeVisible();
  await expect(page.locator('#vtsScoreSignupOcrConfirm')).not.toBeChecked();
  await expect(helper.locator('.vts-score-dead-troops__preview')).toContainText('999,084,338');
  expect(await page.evaluate(() => window.__ocrRequests.length)).toBe(1);

  // Every field stays editable.
  await page.locator('#vtsScoreSignupDragonPower').fill('16306051');
  await expect(page.locator('#vtsScoreSignupDragonPower')).toHaveValue('16306051');

  for (const selector of ['#vtsScoreSignupReadButton', '#vtsScoreSignupImage']) {
    const box = await page.locator(selector).boundingBox();
    expect(box.height, selector).toBeGreaterThanOrEqual(44);
  }

  // Signup persists the alive/dead split; reopening subtracts it from the
  // displayed base, restores the same tier counts, and a second save adds it
  // exactly once.
  await page.locator('#vtsScoreSignupName').fill('Test Member');
  await page.locator('#vtsScoreSignupOcrConfirm').check();
  await page
    .locator('[data-boh-field="commitment.bohTimeSlots"]')
    .evaluate((input) => (input.value = '+20'));
  await page
    .locator('[data-boh-field="commitment.epicTimeSlots"]')
    .evaluate((input) => (input.value = '+10'));
  await page
    .locator('#vtsScoreSignupForm')
    .evaluate((form) =>
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    );
  await expect(page.locator('#vtsScoreSignupSuccess')).toBeVisible();
  const firstSaved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('vts_score_signup_test_record'))
  );
  expect(firstSaved.stats.troopPower).toBe(999_084_338);
  expect(firstSaved.stats.totalCastlePower).toBe(1_112_481_395);
  expect(firstSaved.stats.deadTroopCounts.FootmenLofty).toBe(1000);

  await page.reload({ waitUntil: 'load' });
  await expect(page.locator('#vtsScoreSignup')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#vtsScoreSignupTroopPower')).toHaveValue('999076138');
  await expect(page.locator('#vtsScoreSignupTotalCastlePower')).toHaveValue('1112473195');
  const restoredHelper = page.locator('#vtsScoreSignupDeadTroops');
  await expect(restoredHelper.locator('input[type="checkbox"]')).toBeChecked();
  await expect(restoredHelper.locator('input[value="thousands"]')).toBeChecked();
  await expect(restoredHelper.locator('#vtsSignupDeadTroops-footmen-lofty')).toHaveValue('1');
  await page
    .locator('#vtsScoreSignupForm')
    .evaluate((form) =>
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    );
  await expect(page.locator('#vtsScoreSignupSuccess')).toBeVisible();
  const secondSaved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('vts_score_signup_test_record'))
  );
  expect(secondSaved.stats.troopPower).toBe(999_084_338);
  expect(secondSaved.stats.totalCastlePower).toBe(1_112_481_395);

  // Score review mounts the same shared editor and sends its component data
  // alongside the adjusted competition totals.
  await page.locator('#vtsScorePlayer').fill('Test Member');
  await page.locator('.vts-score-player-option').click();
  await page.locator('#vtsScoreImage').setInputFiles({
    name: 'final-power.png',
    mimeType: 'image/png',
    buffer: PNG,
  });
  await page.locator('#vtsScoreConsent').check();
  await page.locator('#vtsScoreReadButton').click();
  const scoreHelper = page.locator('#vtsScoreDeadTroops');
  await expect(scoreHelper.locator('.vts-score-dead-troops__tab')).toHaveCount(3);
  await scoreHelper.locator('input[type="checkbox"]').check();
  await scoreHelper.locator('#vtsDeadTroops-footmen-lofty').fill('1');
  await page.locator('#vtsScoreSubmitButton').click();
  await expect(page.locator('#vtsScoreSuccess')).toBeVisible();
  const scorePayload = await page.evaluate(() => window.__scorePayload);
  expect(scorePayload.deadTroopCounts.FootmenLofty).toBe(1000);
  expect(scorePayload.powerValues.totalCastlePower).toBe(1_112_481_395);
  expect(scorePayload.powerValues.troopPower).toBe(999_084_338);
  expect(scorePayload.ocr.correctedFields).toEqual([]);
});

test('the current pre-Eden sign-up asks for building-hit hours instead of Epic Showdown times', async ({
  page,
}) => {
  await page.route('https://www.googletagmanager.com/**', (route) => route.abort());
  await page.addInitScript(installVtsScoreStubs);
  await page.goto('/vtsscore.html', { waitUntil: 'load' });
  await expect(page.locator('#vtsScoreSignup')).toBeVisible({ timeout: 20000 });

  // No fighting has happened before Eden: no dead-troops helper, no Eden
  // roles/troops questions and no Epic Showdown times.
  await expect(page.locator('#vtsScoreSignupDeadTroops')).toHaveCount(0);
  await expect(page.locator('#vtsScoreEpicSlots')).toHaveCount(0);
  for (const id of [
    'vtsScoreSignupPreferredRole',
    'vtsScoreSignupAvailability',
    'vtsScoreSignupT9TroopTypes',
  ]) {
    await expect(page.locator(`#${id}`)).toHaveCount(0);
  }
  await expect(page.locator('#vtsScoreSignupForm .vts-score-step__number')).toHaveText([
    '1',
    '2',
    '3',
  ]);
  const hours = page.locator('#vtsScoreBuildingSlots .vts-score-slot');
  await expect(hours).toHaveCount(24);
  await expect(hours.first()).toContainText('00:00');
  await expect(hours.last()).toContainText('23:00');

  await page.locator('#vtsScoreSignupName').fill('Test Member');
  for (const [id, value] of [
    ['TotalCastlePower', '1112473195'],
    ['TroopPower', '999076138'],
    ['BuildingPower', '6477467'],
    ['TechnologyPower', '24000000'],
    ['HeroCombatPower', '30000000'],
    ['DragonPower', '16306051'],
    ['UnitSpecialtyPower', '21125570'],
  ]) {
    await page.locator(`#vtsScoreSignup${id}`).fill(value);
  }
  await page.locator('#vtsScoreBohSlots .vts-score-slot[data-slot="+20"]').click();
  const submit = () =>
    page
      .locator('#vtsScoreSignupForm')
      .evaluate((form) =>
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
      );
  // At least one building-hit hour is required.
  await submit();
  await expect(page.locator('#vtsScoreStatus')).toContainText(
    'Pick at least one time for building hits.'
  );

  // A plain multi-select: chosen hours show a tick, not a rank.
  for (const slot of ['+0', '+12', '+23']) {
    await page.locator(`#vtsScoreBuildingSlots .vts-score-slot[data-slot="${slot}"]`).click();
  }
  const noon = page.locator('#vtsScoreBuildingSlots .vts-score-slot[data-slot="+12"]');
  await expect(noon).toHaveAttribute('aria-pressed', 'true');
  await expect(noon.locator('.vts-score-slot__rank')).toHaveText('✓');
  await submit();
  await expect(page.locator('#vtsScoreSignupSuccess')).toBeVisible();
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('vts_score_signup_test_record'))
  );
  expect(saved.commitment.bohTimeSlots).toEqual(['+20']);
  expect(saved.commitment.epicTimeSlots).toEqual([]);
  expect(saved.commitment.buildingHitSlots).toEqual(['+0', '+12', '+23']);
  expect(saved.stats.deadTroopCounts).toBeUndefined();
});
