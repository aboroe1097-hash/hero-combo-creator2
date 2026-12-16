import { expect, test } from '@playwright/test';

test.setTimeout(120000);

// The widest chip there is: a signed-in superadmin. Tests run signed out, so
// the chip's own script is held back and its markup is put in by hand.
const SUPERADMIN_CHIP = `<a class="vts-account-chip" href="profile.html">
  <span class="vts-account-chip__avatar">M</span>
  <span class="vts-account-chip__copy"><strong>CastleLord</strong><small>Synced</small></span>
  <span class="vts-account-chip__admin vts-account-chip__admin--super">Superadmin</span>
</a>`;

const PAGES = ['admin.html', 'arcade.html', 'eden-x1.html', 'eden-x2.html', 'eden-season.html'];
const WIDTHS = [360, 390, 600, 700, 768, 800, 1024, 1181, 1280, 1440, 1920];

async function measure(page) {
  return page.evaluate(() => {
    const row = document.querySelector('.admin-control-row');
    const rowBox = row.getBoundingClientRect();
    const items = [...row.children]
      .map((el) => [el, el.querySelector(':scope > .vts-account-chip') || el])
      .map(([el, target]) => ({ name: el.id || el.className, box: target.getBoundingClientRect() }))
      .filter(({ box }) => box.width && box.height);
    const problems = [];
    items.forEach((a, i) => {
      if (a.box.left < rowBox.left - 1 || a.box.right > rowBox.right + 1)
        problems.push(`${a.name} leaves the header row`);
      for (const b of items.slice(i + 1)) {
        const w = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
        const h = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
        if (w > 1 && h > 1) problems.push(`${a.name} covers ${b.name}`);
      }
    });
    const trigger = row.querySelector('.ui-appearance-trigger');
    if (!trigger) problems.push('no Appearance button in the header row');
    return problems;
  });
}

for (const path of PAGES) {
  for (const look of ['panelo', 'classic']) {
    test(`${path} header controls never overlap (${look})`, async ({ page }) => {
      await page.route('https://www.googletagmanager.com/**', (route) => route.abort());
      await page.route(/account-chip(-bootstrap)?[^/]*\.js/, (route) => route.abort());
      await page.addInitScript(() => {
        localStorage.setItem('vts_maintenance_bypass', '1');
        localStorage.setItem('vts_hero_lang', 'en');
      });
      await page.goto(`/${path}`, { waitUntil: 'load' });
      await page
        .locator('.admin-control-row .ui-appearance-trigger')
        .waitFor({ state: 'attached' });
      await page.evaluate(
        ([html, style]) => {
          document.documentElement.dataset.uiStyle = style;
          const mount = document.querySelector('[data-account-chip]');
          mount.classList.add('vts-account-chip-mount');
          mount.innerHTML = html;
        },
        [SUPERADMIN_CHIP, look]
      );
      const found = {};
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        const problems = await measure(page);
        if (problems.length) found[width] = problems;
      }
      expect(found).toEqual({});
    });
  }
}
