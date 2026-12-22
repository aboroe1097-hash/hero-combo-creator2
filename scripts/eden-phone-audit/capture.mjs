// Temporary: pictures and layout measurements for the Eden phone fix.
//   node scripts/eden-phone-audit/capture.mjs <baseURL> <outDir>
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
const [baseURL, out] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const views = {
  360: { viewport: { width: 360, height: 804 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  412: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  700: { viewport: { width: 700, height: 1000 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
  820: { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
  980: { viewport: { width: 980, height: 2135 }, deviceScaleFactor: 1.1, isMobile: true, hasTouch: true },
  1366: { viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 },
};
const eden = (s) => `/#edenHub?subtab=${s}`;
const jobs = [];
for (const v of [360, 700, 980, 1366]) jobs.push([v, 'loyalty', eden('loyalty'), 'en', 'dark']);
for (const l of ['ar', 'es', 'ru']) jobs.push([360, 'loyalty', eden('loyalty'), l, 'dark']);
jobs.push([360, 'loyalty', eden('loyalty'), 'en', 'light']);
function audit(panelSel) {
  const root = document.querySelector(panelSel) || document.body;
  const vw = window.innerWidth, r = { vw, docWidth: document.documentElement.scrollWidth, clippedInputs: [], brokenWords: [], outside: [], navClipped: [], css: 0 };
  const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const ctx = document.createElement('canvas').getContext('2d');
  for (const e of root.querySelectorAll('input[type=number]')) if (vis(e)) {
    const s = getComputedStyle(e); ctx.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const room = e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), need = ctx.measureText(e.value).width;
    const p = e.parentElement.getBoundingClientRect(), b = e.getBoundingClientRect();
    if (need > room + 0.5 || b.right > p.right + 1) r.clippedInputs.push(`${e.id || e.name}: needs ${need.toFixed(0)} has ${room.toFixed(0)}`);
  }
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode; if (!n.data.trim() || !vis(n.parentElement)) continue;
    for (const m of n.data.matchAll(/[\p{L}]{4,}/gu)) { const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length);
      const tops = new Set([...g.getClientRects()].map((x) => Math.round(x.top))); if (tops.size > 1 && r.brokenWords.length < 25) r.brokenWords.push(m[0]); } }
  for (const e of root.querySelectorAll('*')) { if (!vis(e)) continue; const b = e.getBoundingClientRect(); if (b.right > vw + 1 && r.outside.length < 12) {
      let a = e.parentElement, ok = false; while (a && a !== document.body) { if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(a).overflowX) && a.getBoundingClientRect().right <= vw + 1) { ok = true; break; } a = a.parentElement; }
      if (!ok) r.outside.push(`${e.tagName}.${String(e.className).slice(0, 40)} ${Math.round(b.right)}`); } }
  for (const e of document.querySelectorAll('#tabNavScroll .tab-pill > span, .shell-more-button > span')) if (vis(e) && e.scrollHeight > e.clientHeight + 1) r.navClipped.push(`${e.textContent}: ${e.scrollHeight}>${e.clientHeight}`);
  const ops = document.querySelector('.eden-ops-hero'); r.opsStyled = ops ? getComputedStyle(ops).borderRadius !== '0px' : null;
  return r;
}
const browser = await chromium.launch(); const report = {};
for (const [v, name, url, lang, theme] of jobs) {
  const key = `${name}-${v}${lang === 'en' ? '' : `-${lang}`}${theme === 'dark' ? '' : '-light'}`;
  const c = await browser.newContext({ ...views[v], serviceWorkers: 'block' });
  await c.addInitScript(([l, t]) => { localStorage.setItem('vts_ui_hint_seen', '1'); localStorage.setItem('vts_hero_lang', l); localStorage.setItem('vts_theme', t); localStorage.setItem('theme', t);
    const v = { ac1Level: 20, ac2Level: 14, ac3Level: 10, ac4Level: 10, source1: 1830, source2: 40000, source3: 48110, source4: 4855, source5: 1560, source6: 1560, bonusPoints: 20, savedUnits: 1400000, totalUnitsPerPatch: 800000, processingHours: 8, processingMinutes: 0, processingSeconds: 0, numPatches: 2 };
    for (const [k, x] of Object.entries(v)) localStorage.setItem(`vts_loyalty_${k}`, String(x)); }, [lang, theme]);
  const p = await c.newPage(); const missing = []; p.on('response', (x) => { if (x.status() >= 400 && x.url().startsWith(baseURL)) missing.push(new URL(x.url()).pathname); });
  try {
    await p.goto(baseURL + url, { waitUntil: 'load' }); await p.waitForTimeout(3500);
    if (theme === 'light') await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    const panel = name.startsWith('nav-') ? 'body' : `[data-eden-subtab-panel="${name}"]`;
    report[key] = { ...(await p.evaluate(audit, panel)), missing };
    await p.evaluate(async () => { for (const i of document.querySelectorAll('img[loading=lazy]')) i.loading = 'eager'; for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); }); await p.waitForTimeout(500);
    if (process.env.HIDE_NAV) await p.addStyleTag({ content: '' });
    await p.screenshot({ path: `${out}/${key}.jpg`, type: 'jpeg', quality: 82, fullPage: !name.startsWith('nav-') });
    if (name === 'loyalty') {
      await p.locator('.loyalty-calc-btn').click(); await p.waitForTimeout(1200);
      const r2 = await p.evaluate(audit, panel); report[`${key}-results`] = r2;
      await p.addStyleTag({ content: '.tool-nav-inner,.tool-nav,#tabNavScroll{visibility:hidden!important}' }); await p.locator('.loyalty-result-summary').screenshot({ path: `${out}/${key}-results.jpg`, type: 'jpeg', quality: 60, clip: undefined }).catch(() => {});
    }
    if (name === 'operations' && lang === 'en' && theme === 'dark') { report[`${key}-deep`] = [];
      const btns = p.locator('.eden-ops-tool-nav button'); const n = await btns.count();
      for (let i = 0; i < n; i += 1) { await btns.nth(i).click().catch(() => {}); await p.waitForTimeout(500); const r3 = await p.evaluate(audit, panel); report[`${key}-deep`].push({ tool: i, docWidth: r3.docWidth, clippedInputs: r3.clippedInputs, brokenWords: r3.brokenWords, outside: r3.outside });
        if (v === '360') await p.screenshot({ path: `${out}/${key}-tool${i}.jpg`, type: 'jpeg', quality: 60, fullPage: true }); } }
  } catch (e) { report[key] = { error: String(e).slice(0, 300) }; }
  await c.close();
}
await writeFile(`${out}/report.json`, JSON.stringify(report, null, 1)); await browser.close();
