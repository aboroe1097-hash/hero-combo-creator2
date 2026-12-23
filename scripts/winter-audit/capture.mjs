import fs from 'node:fs';
import { chromium } from '@playwright/test';
const [base, out] = process.argv.slice(2);
const browser = await chromium.launch();
async function open({ width, height, scale = 2, theme = 'dark', lang = 'en', style = '', seen = 0, sub = 'generator', reduce = false }) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: reduce ? 'reduce' : 'no-preference', hasTouch: width < 700, isMobile: width < 700 });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('pageerror', width, e.message));
  await page.addInitScript(([t, l, s, p]) => {
    localStorage.setItem('vts_ui_hint_seen', '1'); localStorage.setItem('vts_theme', t); localStorage.setItem('vts_hero_lang', l);
    localStorage.setItem('vts_intro_v1_seen', '1');
    if (s) localStorage.setItem('vts_ui_style', s);
    if (p) sessionStorage.setItem('vts_winter_progress', String(p));
  }, [theme, lang, style, seen]);
  await page.goto(`${base}/index.html`);
  if (sub !== 'generator') { await page.waitForSelector('.generator-card'); await page.click(`[data-hub-subtab="${sub}"]`); }
  return { context, page };
}
const shots = [
  ['desktop-dark', { width: 1440, height: 900, seen: 30 }], ['desktop-light', { width: 1440, height: 900, theme: 'light', seen: 30 }],
  ['phone-dark', { width: 390, height: 844, seen: 30 }], ['phone-light', { width: 390, height: 844, theme: 'light', seen: 30 }],
  ['phone-320', { width: 320, height: 640, seen: 30 }], ['phone-360-ar', { width: 360, height: 740, lang: 'ar', seen: 30 }], ['phone-360-de', { width: 360, height: 740, lang: 'de', seen: 30 }],
  ['tablet-820', { width: 820, height: 1100, seen: 30 }], ['wide-1920', { width: 1920, height: 1000, scale: 1, seen: 30 }],
  ['desktop-ar', { width: 1280, height: 800, lang: 'ar', seen: 30 }], ['classic-desktop', { width: 1280, height: 800, style: 'classic', seen: 30 }],
  ['classic-phone', { width: 390, height: 844, style: 'classic', seen: 30 }],
  ['heroes-desktop', { width: 1440, height: 900, sub: 'heroes', seen: 30 }], ['heroes-phone', { width: 390, height: 844, sub: 'heroes', seen: 30 }],
  ['manual-phone', { width: 390, height: 844, sub: 'manual', reduce: true }],
];
for (const [name, options] of shots) {
  const { context, page } = await open(options);
  const ok = await page.waitForSelector('.winter-scene', { state: 'attached', timeout: 25000 }).then(() => true, () => false);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/${name}.png` });
  const info = await page.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map((n) => Math.round(n * 10) / 10); };
    return { bar: r('#heroesCombosSection .vts-hub-subtabs'), label: r('#heroInfoToggleLabel'), man: r('.winter-man'), front: r('.winter-bank--front path'), back: r('.winter-bank--back path'), live: document.querySelector('.winter-scene')?.className, sw: document.documentElement.scrollWidth };
  });
  console.log(name, ok, JSON.stringify(info));
  await context.close();
}
for (const [name, options, button] of [['menu-language-desktop', { width: 1280, height: 800, seen: 30 }, '#languageMenuButton'], ['menu-language-phone', { width: 390, height: 844, seen: 30 }, '#languageMenuButton'], ['menu-look-phone', { width: 390, height: 844, seen: 30 }, '.ui-appearance-trigger']]) {
  const { context, page } = await open(options);
  await page.waitForSelector('.winter-scene.is-live', { state: 'attached', timeout: 25000 });
  await page.locator(button).first().click().catch((e) => console.log(name, e.message));
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/${name}.png` });
  await context.close();
}
for (const [name, options, clipHeight] of [['clip-desktop', { width: 1280, height: 800, scale: 1.5 }, 420], ['clip-phone', { width: 390, height: 844 }, 420]]) {
  const { context, page } = await open(options);
  await page.waitForSelector('.winter-scene.is-live', { state: 'attached', timeout: 25000 });
  fs.mkdirSync(`${out}/${name}`, { recursive: true });
  const start = Date.now(); let list = ''; let last = 0; let i = 0;
  while (Date.now() - start < 27000) {
    const t = Date.now() - start; const file = `${String(i).padStart(4, '0')}.jpg`;
    await page.screenshot({ path: `${out}/${name}/${file}`, type: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: options.width, height: clipHeight } });
    if (i) list += `duration ${((t - last) / 1000).toFixed(3)}\n`;
    list += `file '${file}'\n`; last = t; i += 1;
    const spent = Date.now() - start - t; if (spent < 90) await page.waitForTimeout(90 - spent);
  }
  fs.writeFileSync(`${out}/${name}/list.txt`, list);
  console.log(name, i, 'frames');
  await context.close();
}
await browser.close();
