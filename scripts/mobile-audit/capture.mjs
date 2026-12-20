// Temporary mobile layout audit used while redesigning the phone layout.
// Captures every main screen at phone widths and writes a layout report.
//   node scripts/mobile-audit/capture.mjs <baseURL> <outDir>
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const baseURL = process.argv[2] || 'http://127.0.0.1:5173';
const outDir = process.argv[3] || 'mobile-audit';
const widths = (process.env.AUDIT_WIDTHS || '360,390,412,430').split(',').map(Number);
const fullWidth = Number(process.env.AUDIT_FULL_WIDTH || 390);
const only = process.env.AUDIT_ONLY ? process.env.AUDIT_ONLY.split(',') : null;

async function generate(page) {
  await page.locator('#genSelectAllBtn').click();
  await page.locator('#generateSmartBtn').click();
  await page.waitForSelector('#generatorResults .generated-combo-card', { timeout: 20000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const el = document.querySelector('#generatorResults');
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70);
  });
}

async function openMore(page) {
  await page.locator('#shellMoreButton').click();
  await page.waitForTimeout(600);
}

async function openCounters(page) {
  await generate(page);
  await page.locator('#generatorResults .counter-summary-badge--action').first().click();
  await page.waitForTimeout(600);
}

const screens = [
  { name: 'home', url: '/' },
  { name: 'generator-results', url: '/', action: generate, scroll: false },
  { name: 'generator-counters', url: '/', action: openCounters, scroll: false },
  { name: 'manual', url: '/#heroesCombos?subtab=manual' },
  { name: 'codex', url: '/#heroesCombos?subtab=codex' },
  { name: 'heroes', url: '/#heroesCombos?subtab=heroes' },
  { name: 'skins', url: '/#heroesCombos?subtab=skins' },
  { name: 'towers', url: '/#researchTowers?subtab=towers' },
  { name: 'research', url: '/#researchTowers?subtab=research' },
  { name: 'royal', url: '/#researchTowers?subtab=royal' },
  { name: 'artifact', url: '/#researchTowers?subtab=artifact' },
  { name: 'buildings', url: '/#researchTowers?subtab=buildings' },
  { name: 'eden-hub', url: '/#edenHub' },
  { name: 'eden-map', url: '/#edenHub?subtab=map' },
  { name: 'eden-playbook', url: '/#edenHub?subtab=playbook' },
  { name: 'eden-loyalty', url: '/#edenHub?subtab=loyalty' },
  { name: 'eden-operations', url: '/#edenHub?subtab=operations' },
  { name: 'eden-bounty', url: '/#edenHub?subtab=bounty' },
  { name: 'more', url: '/', action: openMore, scroll: false },
  { name: 'class-dev', url: '/#classDevelopment' },
  { name: 'materials', url: '/#materials' },
  { name: 'strife', url: '/#strife' },
  { name: 'youtube', url: '/#youtube' },
  { name: 'ocr-dashboard', url: '/#ocrDashboard' },
  { name: 'arcade', url: '/#arcade' },
  { name: 'battle-sim', url: '/battle-simulator.html', page: true },
  { name: 'vtsscore', url: '/vtsscore.html', page: true },
  { name: 'eden-x1', url: '/eden-x1.html', page: true },
  { name: 'admin', url: '/admin.html', page: true },
  { name: 'profile', url: '/profile.html', page: true },
  { name: 'downloads', url: '/downloads.html', page: true },
];

function auditInPage() {
  const vw = window.innerWidth;
  const describe = (el) => {
    const id = el.id ? `#${el.id}` : '';
    const cls =
      typeof el.className === 'string' && el.className.trim()
        ? `.${el.className.trim().split(/\s+/).slice(0, 3).join('.')}`
        : '';
    return `${el.tagName.toLowerCase()}${id}${cls}`;
  };
  const path = (el) => {
    const parts = [];
    let node = el;
    for (let i = 0; node && node !== document.body && i < 4; i += 1) {
      parts.unshift(describe(node));
      node = node.parentElement;
    }
    return parts.join(' > ');
  };
  const visible = (el) => {
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0)
      return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const clippedByAncestor = (el) => {
    let node = el.parentElement;
    while (node && node !== document.body) {
      const s = getComputedStyle(node);
      if (/(auto|scroll|hidden|clip)/.test(s.overflowX)) {
        const r = node.getBoundingClientRect();
        if (r.right <= vw + 1 && r.left >= -1) return true;
      }
      node = node.parentElement;
    }
    return false;
  };
  const all = [...document.body.querySelectorAll('*')];
  const overflow = [];
  const truncated = [];
  const smallTargets = [];
  const tinyText = [];
  for (const el of all) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    if ((r.right > vw + 1 || r.left < -1) && !clippedByAncestor(el)) {
      const s = getComputedStyle(el);
      if (s.position !== 'fixed' || r.width < vw * 3)
        overflow.push({ el: path(el), left: Math.round(r.left), right: Math.round(r.right) });
    }
    const s = getComputedStyle(el);
    if (
      el.scrollWidth > el.clientWidth + 2 &&
      s.overflowX !== 'visible' &&
      !/(auto|scroll)/.test(s.overflowX) &&
      el.textContent.trim() &&
      el.children.length === 0
    ) {
      truncated.push({ el: path(el), text: el.textContent.trim().slice(0, 40) });
    }
    if (
      el.matches('button, a[href], [role="button"], [role="tab"], input, select') &&
      (r.height < 32 || r.width < 32) &&
      r.top < window.innerHeight * 3
    ) {
      smallTargets.push({ el: path(el), w: Math.round(r.width), h: Math.round(r.height) });
    }
    if (el.children.length === 0 && el.textContent.trim() && parseFloat(s.fontSize) < 11) {
      tinyText.push({ el: path(el), size: s.fontSize, text: el.textContent.trim().slice(0, 30) });
    }
  }
  const dedupe = (list) => {
    const seen = new Set();
    return list.filter((item) => {
      const key = item.el;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };
  const probes = {};
  for (const sel of ['#shellMoreTools .tab-badge', '.language-menu-label', '#globalGameClock', '.command-header']) {
    const el = document.querySelector(sel);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    const st = getComputedStyle(el);
    probes[sel] = {
      x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height),
      display: st.display, visibility: st.visibility, opacity: st.opacity, z: st.zIndex,
      position: st.position, parent: el.parentElement?.className || '',
      color: st.color, bg: st.backgroundColor, font: st.fontSize, text: el.textContent.trim().slice(0, 20),
      hit: (() => {
        const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return t ? `${t.tagName}.${String(t.className).slice(0, 60)}` : null;
      })(),
    };
  }
  return {
    probes,
    docScrollWidth: document.documentElement.scrollWidth,
    viewport: vw,
    docHeight: document.documentElement.scrollHeight,
    overflow: dedupe(overflow).slice(0, 25),
    truncated: dedupe(truncated).slice(0, 25),
    smallTargets: dedupe(smallTargets).slice(0, 30),
    tinyText: dedupe(tinyText).slice(0, 20),
    counts: {
      overflow: overflow.length,
      truncated: truncated.length,
      smallTargets: smallTargets.length,
      tinyText: tinyText.length,
    },
  };
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch();
  const report = {};
  for (const screen of screens) {
    if (only && !only.includes(screen.name)) continue;
    for (const width of widths) {
      const context = await browser.newContext({
        viewport: { width, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      await page.route('https://www.googletagmanager.com/**', (route) => route.abort());
      await page.addInitScript(() => {
        localStorage.setItem('vts_maintenance_bypass', '1');
        localStorage.setItem('vts_intro_v1_seen', '1');
        localStorage.setItem('vts_ui_hint_seen', '1');
        localStorage.setItem('vts_eden_dataset', 'season5');
      });
      const key = `${screen.name}@${width}`;
      try {
        await page.goto(baseURL + screen.url, { waitUntil: 'load', timeout: 45000 });
        if (!screen.page) {
          await page
            .waitForFunction(() => document.body.classList.contains('app-ready'), null, {
              timeout: 30000,
            })
            .catch(() => {});
        }
        await page.waitForTimeout(2500);
        if (screen.action) await screen.action(page);
        await page.waitForTimeout(700);
        report[key] = await page.evaluate(auditInPage);
        const base = path.join(outDir, `${screen.name}-${width}`);
        await page.screenshot({ path: `${base}.jpg`, type: 'jpeg', quality: 72 });
        if (width === fullWidth) {
          const height = Math.min(await page.evaluate(() => document.documentElement.scrollHeight), 5200);
          await page.screenshot({
            path: `${base}-full.jpg`,
            type: 'jpeg',
            quality: 65,
            fullPage: true,
            clip: { x: 0, y: 0, width, height },
          });
        }
        console.log(`ok ${key} overflow=${report[key].counts.overflow}`);
      } catch (error) {
        report[key] = { error: String(error).slice(0, 300) };
        console.log(`fail ${key}: ${String(error).slice(0, 200)}`);
      }
      await context.close();
    }
  }
  await writeFile(path.join(outDir, 'report.json'), JSON.stringify(report, null, 1));
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
