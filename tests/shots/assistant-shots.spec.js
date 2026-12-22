// Temporary: pictures of the new assistant for the pull request. Removed before merge.
// The look-ups run for real in the page; the model's words are written by hand.
import { test, expect } from '@playwright/test';

const sse = (events) =>
  events.map(([event, data]) => `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`).join('');
const TURNS = {
  swapAr: {
    ask: 'ماذا لو استبدلت Cleopatra بـ Jane بجانب Arthur وTheodora؟',
    call: [
      'analyze_lineup',
      {
        heroes: ['King Arthur', 'Cleopatra VII', 'Theodora'],
        changedHeroes: ['King Arthur', "Jeanne d'Arc", 'Theodora'],
      },
    ],
    text: 'Cleopatra أفضل هنا. تشكيلتك الحالية على القائمة، أما التشكيلة مع Jane فليست عليها.\n\n- **ما تخسره:** التحكم الذي تجلبه Cleopatra.\n- **ما تضيفه Jane:** تحضير أسرع لها وحدها.\n\nلا توجد معركة مسجلة لهذه التشكيلة، فجرّبها مع صديق أولًا.\n[[next: من يهزم هذه التشكيلة؟]]',
  },
  swap: {
    ask: 'What if I swap Cleopatra for Jane next to Arthur and Theodora?',
    call: [
      'analyze_lineup',
      {
        heroes: ['King Arthur', 'Cleopatra VII', 'Theodora'],
        changedHeroes: ['King Arthur', "Jeanne d'Arc", 'Theodora'],
      },
    ],
    text: "I'd keep **Cleopatra**. The lineup you have sits {rank} on the list, and the one with Jane isn't on it at all.\n\n- **What you lose:** Cleopatra's control, and her share of the damage reduction.\n- **What Jane adds:** faster preparation, but only for herself, because she leads Cavalry and the other two lead Footmen.\n- **New worry:** Alexander lineups counter Arthur lineups. That's a general rule, not a recorded fight.\n\nI haven't seen a fight recorded with this exact trio, so test it on a friend before you spend on Jane.\n[[next: What if Cleopatra leads Archers? | What beats Arthur, Cleopatra and Theodora? | Who can replace Cleopatra?]]",
  },
  fight: {
    ask: 'Can Octavius, Rozen Blade and Caesar beat Arthur, Cleopatra and Theodora?',
    call: [
      'analyze_lineup',
      {
        heroes: ['Octavius', 'Rozen Blade', 'Caesar'],
        enemyHeroes: ['King Arthur', 'Cleopatra VII', 'Theodora'],
      },
    ],
    text: "Yes, that one is on record. A duel report shows your cavalry winning into the Arthur, Cleopatra and Theodora core.\n\n1. Keep **Octavius** in front. His Might buff and Caesar's both land on all three, since they all lead Cavalry.\n2. Watch a long fight. They heal and you have no anti-heal.\n\nIt loses to Beowulf, Ramses II and Theodora in VTS testing, so scout first.\n[[next: What stops their healing? | What beats Octavius, Rozen and Caesar?]]",
  },
  medals: {
    ask: 'I have 20,000 cavalry medals. What should I finish first?',
    call: ['plan_medal_budget', { target: 'specialization', troop: 'cavalry', budget: 20000 }],
    text: 'Finish four researches, in this order. That uses **14,568** and leaves 5,432.\n\n| Research | Medals |\n| --- | --- |\n| Training I | 1,674 |\n| Training II | 2,633 |\n| Siege Skill I | 5,789 |\n| Call of Glory I | 4,472 |\n\nTraining III comes next, and you will be only 158 medals short of it.\n[[next: How many days to Training III? | What if I own the paid heroes?]]',
  },
};

async function open(
  page,
  { theme = 'dark', lang = 'en', width = 390, height = 844, chat = null, delay = 0 } = {}
) {
  await page.setViewportSize({ width, height });
  await page.addInitScript(
    ({ theme, lang }) => {
      localStorage.setItem('vts_maintenance_bypass', '1');
      localStorage.setItem('vts_intro_v1_seen', '1');
      localStorage.setItem('vts_ai_provider_disclosure_v1', '1');
      localStorage.setItem('vts_hero_lang', lang);
      localStorage.setItem('vts_theme', theme);
      localStorage.setItem('vts_hero_theme', theme);
    },
    { theme, lang }
  );
  await page.route('https://www.googletagmanager.com/**', (route) => route.abort());
  await page.route('**/js/ai/sse-client.js*', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      'getCredentials = getDefaultAiCredentials',
      "getCredentials = async () => ({ authToken: 'x', appCheckToken: 'y' })"
    );
    await route.fulfill({ response, body });
  });
  await page.route('**/v1/assistant/turn', async (route) => {
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': '*',
      'content-type': 'text/event-stream',
    };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const request = route.request().postDataJSON();
    const turn = TURNS[chat];
    if (request.input.kind === 'message') {
      return route.fulfill({
        headers,
        body: sse([
          ['start', {}],
          ['text_delta', { text: 'Let me check the site.' }],
          ['state', { providerState: { v: 1 }, continuationToken: 't' }],
          [
            'tool_calls',
            { calls: [{ id: 'c1', callId: 'c1', name: turn.call[0], arguments: turn.call[1] }] },
          ],
          ['done', { status: 'requires_action' }],
        ]),
      });
    }
    await new Promise((resolve) => setTimeout(resolve, delay));
    // The model quotes the number the look-up returned, so the hand-written answer does too.
    const rank = request.input.results?.[0]?.data?.lineup?.siteRank;
    const text = turn.text.replace('{rank}', rank ? `${rank.position}th of ${rank.outOf}` : '');
    return route.fulfill({
      headers,
      body: sse([
        ['start', {}],
        ['text_delta', { text }],
        ['done', { status: 'completed' }],
      ]),
    });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('body')).toHaveClass(/app-ready/, { timeout: 30000 });
  await page.evaluate((value) => document.documentElement.setAttribute('data-theme', value), theme);
  await page.waitForTimeout(800);
}

async function openChat(page) {
  await page.locator('#aiDrawerLauncher').click();
  await expect(page.locator('#aiComposer')).toBeVisible({ timeout: 20000 });
  await page.waitForTimeout(1500);
}

const shot = (page, name) => page.screenshot({ path: `shots/${name}.png` });

test.describe('phones', () => {
  test.use({ hasTouch: true, isMobile: true });
  for (const theme of ['dark', 'light']) {
    test(`welcome phone ${theme}`, async ({ page }) => {
      await open(page, { theme });
      await page.locator('[data-hub-subtab="manual"]').click();
      await page.waitForTimeout(600);
      await shot(page, `phone-${theme}-home`);
      await openChat(page);
      await shot(page, `phone-${theme}-welcome`);
      await page.locator('[data-ai-mode="whatif"]').click();
      await page.waitForTimeout(200);
      await shot(page, `phone-${theme}-whatif`);
      await page.locator('#aiPrivacyBtn').click();
      await page.waitForTimeout(300);
      await shot(page, `phone-${theme}-privacy`);
    });
    for (const chat of ['swap', 'fight', 'medals']) {
      test(`${chat} phone ${theme}`, async ({ page }) => {
        await open(page, { theme, chat, delay: 2500 });
        await openChat(page);
        await page.locator('#aiComposer').fill(TURNS[chat].ask);
        await page.locator('#aiSendBtn').click();
        await page.waitForTimeout(1500);
        await shot(page, `phone-${theme}-${chat}-thinking`);
        await expect(page.locator('.ai-trust')).toBeAttached({ timeout: 20000 });
        await page.waitForTimeout(1200);
        await shot(page, `phone-${theme}-${chat}`);
        await page.evaluate(() => (document.getElementById('aiConversation').scrollTop = 1e6));
        await page.waitForTimeout(300);
        await shot(page, `phone-${theme}-${chat}-end`);
      });
    }
  }
  for (const [lang, width] of [
    ['ar', 390],
    ['de', 320],
    ['en', 320],
  ]) {
    test(`welcome ${lang} ${width}`, async ({ page }) => {
      await open(page, { lang, width, height: 700, chat: lang === 'ar' ? 'swapAr' : 'swap' });
      await openChat(page);
      await shot(page, `phone-${width}-${lang}-welcome`);
      await page.locator('#aiComposer').fill(TURNS[lang === 'ar' ? 'swapAr' : 'swap'].ask);
      await page.locator('#aiSendBtn').click();
      await expect(page.locator('.ai-trust')).toBeAttached({ timeout: 20000 });
      await page.waitForTimeout(1200);
      await shot(page, `phone-${width}-${lang}-swap`);
      await page.evaluate(() => (document.getElementById('aiConversation').scrollTop = 1e6));
      await page.waitForTimeout(300);
      await shot(page, `phone-${width}-${lang}-swap-end`);
    });
  }
});
for (const theme of ['dark', 'light']) {
  test(`desktop ${theme}`, async ({ page }) => {
    await open(page, { theme, chat: 'swap', width: 1366, height: 860 });
    await shot(page, `desktop-${theme}-home`);
    await openChat(page);
    await shot(page, `desktop-${theme}-welcome`);
    await page.locator('#aiComposer').fill(TURNS.swap.ask);
    await page.locator('#aiSendBtn').click();
    await expect(page.locator('.ai-trust')).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(1200);
    await shot(page, `desktop-${theme}-swap`);
  });
}
