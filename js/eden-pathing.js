// Eden Pathing — the Eden Hub route planner. Loaded only when its sub-tab opens.
//
// This file gives the planner (eden-pathing-planner.js) what it needs from the site
// rather than copying it: structure coordinates come from the active Eden dataset
// (eden-map-data.js), legs are routed by the Eden Map's terrain search
// (eden-map-terrain.js findRoute, which treats mountains as impassable), the map art
// is the same strategy floor, and all copy lives in the Eden Map locale packs. It also
// keeps the plans, opens shared links and draws the PNG export.
import '../css/eden-pathing.css';
import {
  PATH_COLORS,
  STRUCTURE_TYPES,
  ensureEdenDatasetsLoaded,
  getSectorStructures,
} from './eden-map-data.js';
import { MOUNTAINS, findRoute, getTerrainAt } from './eden-map-terrain.js?v=20260708_101500';
import { preloadStrategyFloor } from './eden-map-assets.js?v=20260708_101500';
import {
  edenMapText,
  getEdenPathColorDisplayLabel,
  getEdenSectorDisplayLabel,
  getEdenStructureDisplayLabel,
  loadEdenMapLocale,
} from './i18n/eden-map/index.js';
import { drawCanvasFooter, getExportBranding } from './export-branding.js';
import { formatLocaleNumber, resolveRuntimeLocale } from './locale-format.js';
import {
  PATHING_MAX_PLANS,
  buildRouteLegs,
  createTerrainRouter,
  decodePlanShare,
  encodePlanShare,
  formatSteps,
  newPlanId,
  normalizeLibrary,
} from './eden-pathing-model.js';
import { createPlanner } from './eden-pathing-planner.js';

const STORAGE_KEY = 'vts_eden_pathing_v1';
// The land picture is 8892 pixels wide. A copy this wide draws smoothly while the map
// is moved, on a phone too.
const FLOOR_WIDTH = 4096;

const isImpassable = (x, y) => getTerrainAt(x, y) === 'mountain';
const router = createTerrainRouter({ findRoute, isImpassable });

let root = null;
let planner = null;
let memory = null; // the plans, for browsers that block saving
let storageOk = true;
let floor = null;
let floorReady = null;

const locale = () => resolveRuntimeLocale();
const copy = (key, vars = {}) => edenMapText(key, vars, locale());
const num = (value) => formatLocaleNumber(value, locale());
const structureLabel = (type) => getEdenStructureDisplayLabel(type, locale());
const isLight = () => document.documentElement.dataset.theme === 'light';

function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
  );
}

// ---------------------------------------------------------------------------
// What the planner works with

function loadLibrary() {
  if (memory) return memory;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return normalizeLibrary(raw ? JSON.parse(raw) : null);
  } catch {
    storageOk = false;
    return normalizeLibrary(null);
  }
}

function saveLibrary(library) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    storageOk = true;
    memory = null;
  } catch {
    storageOk = false;
    memory = library;
  }
}

function currentStructures() {
  try {
    return getSectorStructures('FULL').filter((s) => STRUCTURE_TYPES[s.type]);
  } catch {
    return [];
  }
}

function loadFloor() {
  floorReady ??= (async () => {
    const image = preloadStrategyFloor();
    if (!image) return;
    // The Map Planner may have started the same download, so wait on the picture itself.
    if (!image.complete) {
      await new Promise((resolve) => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', resolve, { once: true });
      });
    }
    if (!image.naturalWidth) return;
    floor = await createImageBitmap(image, {
      resizeWidth: FLOOR_WIDTH,
      resizeHeight: Math.round((FLOOR_WIDTH * image.naturalHeight) / image.naturalWidth),
      resizeQuality: 'high',
    }).catch(() => image);
    planner?.redraw();
  })();
  return floorReady;
}

function mountPlanner(message = '') {
  const structures = currentStructures();
  planner?.destroy();
  root.innerHTML = `
    <section class="eden-path" aria-labelledby="edenPathTitle">
      <header class="eden-path-head">
        <h2 id="edenPathTitle">${escapeHtml(copy('subTabPathing'))}</h2>
        <p>${escapeHtml(copy('pathingIntro'))}</p>
      </header>
      <div class="eden-path-share" data-path-share hidden>
        <label class="rp-field"><span>${escapeHtml(copy('pathingShareManual'))}</span><input type="text" readonly dir="ltr" data-path-share-input></label>
      </div>
      <div data-path-planner></div>
    </section>`;
  planner = createPlanner(root.querySelector('[data-path-planner]'), {
    structures,
    types: STRUCTURE_TYPES,
    colors: PATH_COLORS,
    mountains: MOUNTAINS,
    findRoute,
    isImpassable,
    floor: () => floor,
    isLight,
    text: copy,
    number: num,
    label: structureLabel,
    sector: (key) => getEdenSectorDisplayLabel(key, '', locale()),
    colorLabel: (id) => getEdenPathColorDisplayLabel(id, locale()),
    load: loadLibrary,
    save: saveLibrary,
    canSave: () => storageOk,
    shareUrl: (code) =>
      `${location.origin}${location.pathname}#edenHub?subtab=pathing&plan=${code}`,
    showLink(url) {
      const input = root.querySelector('[data-path-share-input]');
      root.querySelector('[data-path-share]').hidden = false;
      input.value = url;
      input.focus();
      input.select();
    },
    exportPlan,
  });
  if (message) planner.say(message);
}

// ---------------------------------------------------------------------------
// PNG export

// A step row shows the tiles its leg adds to the route, so the rows add up to
// the total; when the leg walks over ground already counted, the full walked
// length follows in parentheses.
function legCopy(item) {
  if (item.legWalked != null && item.legWalked !== item.legTiles) {
    return copy('pathingLegTilesWalked', {
      tiles: num(item.legTiles),
      walked: num(item.legWalked),
    });
  }
  return copy('pathingLegTiles', { tiles: num(item.legTiles) });
}

function exportPalette(light) {
  return light
    ? { bg: '#f4f7fb', panel: '#ffffff', text: '#0f2233', muted: '#51677a', line: '#d4dde7' }
    : { bg: '#07111f', panel: '#0e1d31', text: '#eaf6ff', muted: '#9db3c8', line: '#1f3550' };
}

function wrapLines(target, text, maxWidth) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (target.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

async function exportPlan(button) {
  button.disabled = true;
  try {
    await Promise.race([floorReady, new Promise((resolve) => setTimeout(resolve, 4000))]);
    const light = isLight();
    const rtl = document.documentElement.dir === 'rtl';
    const colors = exportPalette(light);
    const library = planner.library();
    const current = library.plans[library.activeId];
    const routes = current.routes
      // Points that are left out of a route stay out of its picture.
      .map((route, index) => ({
        route: {
          ...route,
          stops: route.stops
            .filter((stop) => !stop.off)
            .map((stop) => (stop.kind === 'pass' ? { ...stop, kind: 'point' } : stop)),
        },
        index,
      }))
      .filter(({ route }) => route.stops.length);
    const states = routes.map(({ route }) => {
      const built = buildRouteLegs(route.stops, router);
      return {
        ...built,
        steps: formatSteps(route.stops, built.legs, { structureLabel, text: copy }),
      };
    });

    const W = 1600;
    const pad = 40;
    // Map crop: the routes plus margin, or the whole map when nothing is planned.
    const unit = (x, y) => ({ x: (x - y) * 0.5, y: (x + y) * 0.25 });
    let bounds = { minX: -800, maxX: 800, minY: -100, maxY: 900 };
    const pts = states.flatMap((state, i) => [
      ...state.legs.flatMap((leg) => leg.path),
      ...routes[i].route.stops,
    ]);
    if (pts.length) {
      const us = pts.map((p) => unit(p.x, p.y));
      const margin = 70;
      bounds = {
        minX: Math.min(...us.map((p) => p.x)) - margin,
        maxX: Math.max(...us.map((p) => p.x)) + margin,
        minY: Math.min(...us.map((p) => p.y)) - margin,
        maxY: Math.max(...us.map((p) => p.y)) + margin,
      };
      // Keep a readable aspect: never narrower than 4:3 around the routes.
      const bw = bounds.maxX - bounds.minX;
      const bh = bounds.maxY - bounds.minY;
      if (bw < bh * 1.33) {
        const grow = (bh * 1.33 - bw) / 2;
        bounds.minX -= grow;
        bounds.maxX += grow;
      }
    }
    const mapW = W - pad * 2;
    const bw = bounds.maxX - bounds.minX;
    const bh = bounds.maxY - bounds.minY;
    const mapScale = Math.min(mapW / bw, 1000 / bh);
    const mapH = Math.round(bh * mapScale);

    // Measure the step list first so the canvas is exactly tall enough.
    const measure = document.createElement('canvas').getContext('2d');
    const cols = routes.length > 1 ? 2 : 1;
    const colW = (W - pad * 2 - (cols - 1) * 24) / cols;
    const blocks = routes.map(({ route, index }, i) => {
      const steps = states[i].steps;
      measure.font = '600 18px Inter, system-ui, sans-serif';
      const lines = steps.items.map((item) => {
        const leg = item.legTiles == null ? '' : `  ${legCopy(item)}`;
        return wrapLines(measure, `${item.badge} · ${item.label}${leg}`, colW - 60);
      });
      // The totals sit on their own muted line under the route name, so a long
      // estimate never runs into a long route name in a two-column export.
      measure.font = '600 16px Inter, system-ui, sans-serif';
      const totals =
        steps.items.length >= 2
          ? wrapLines(
              measure,
              `${copy('pathingTotalTiles', { tiles: num(states[i].tiles) })} · ${copy('pathingPathers', { count: num(states[i].pathers), each: num(states[i].tilesPerPather) })}`,
              colW - 52
            )
          : [];
      const totalsH = totals.length ? totals.length * 22 + 8 : 0;
      const height = 64 + totalsH + lines.reduce((sum, l) => sum + l.length * 26, 0) + 14;
      return { route, index, steps, state: states[i], lines, totals, totalsH, height };
    });
    const rowsHeight = [];
    for (let i = 0; i < blocks.length; i += cols) {
      rowsHeight.push(Math.max(...blocks.slice(i, i + cols).map((b) => b.height)));
    }
    const headerH = 84;
    const listH = rowsHeight.reduce((a, b) => a + b + 18, 0);
    const H = headerH + mapH + 28 + listH + 70;

    const out = document.createElement('canvas');
    out.width = W;
    out.height = H;
    const g = out.getContext('2d');
    g.fillStyle = colors.bg;
    g.fillRect(0, 0, W, H);
    g.direction = rtl ? 'rtl' : 'ltr';
    const startX = (x, width) => (rtl ? x + width : x);
    g.textAlign = rtl ? 'right' : 'left';

    g.fillStyle = colors.text;
    g.font = '800 34px Inter, system-ui, sans-serif';
    g.fillText(`${copy('subTabPathing')} · ${planner.planName()}`, startX(pad, W - pad * 2), 56);

    // Map
    const mapTop = headerH;
    g.save();
    g.beginPath();
    g.roundRect(pad, mapTop, mapW, mapH, 18);
    g.clip();
    g.translate(pad, mapTop);
    const ox = (mapW - bw * mapScale) / 2 - bounds.minX * mapScale;
    const oy = -bounds.minY * mapScale;
    const project = (x, y) => ({
      x: (x - y) * 0.5 * mapScale + ox,
      y: (x + y) * 0.25 * mapScale + oy,
    });
    g.direction = 'ltr';
    planner.paintGround(g, project, mapScale, mapW, mapH);
    const lineScale = Math.max(1, Math.min(1.6, mapScale * 1.2));
    blocks.forEach((block) => planner.paintTeam(g, project, block.route, lineScale));
    g.restore();
    g.strokeStyle = colors.line;
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(pad, mapTop, mapW, mapH, 18);
    g.stroke();

    // Legend + step lists
    let y = mapTop + mapH + 28;
    blocks.forEach((block, i) => {
      const col = i % cols;
      if (col === 0 && i > 0) y += rowsHeight[Math.floor(i / cols) - 1] + 18;
      const x = rtl ? W - pad - (col + 1) * colW - col * 24 : pad + col * (colW + 24);
      const color = planner.teamColor(block.route);
      g.fillStyle = colors.panel;
      g.beginPath();
      g.roundRect(x, y, colW, rowsHeight[Math.floor(i / cols)], 14);
      g.fill();
      g.fillStyle = color;
      g.fillRect(rtl ? x + colW - 8 : x, y, 8, rowsHeight[Math.floor(i / cols)]);
      g.fillStyle = colors.text;
      g.font = '800 22px Inter, system-ui, sans-serif';
      g.fillText(planner.teamName(block.route, block.index), startX(x + 26, colW - 52), y + 36);
      g.fillStyle = colors.muted;
      g.font = '600 16px Inter, system-ui, sans-serif';
      block.totals.forEach((text, lineIndex) => {
        g.fillText(text, startX(x + 26, colW - 52), y + 62 + lineIndex * 22);
      });
      let ly = y + 70 + block.totalsH;
      g.font = '600 18px Inter, system-ui, sans-serif';
      block.lines.forEach((wrapped, stepIndex) => {
        const item = block.steps.items[stepIndex];
        g.fillStyle = item.legBlocked ? (light ? '#b45309' : '#fbbf24') : colors.text;
        wrapped.forEach((text) => {
          g.fillText(text, startX(x + 26, colW - 52), ly);
          ly += 26;
        });
      });
    });

    const footerY = H - 40;
    // The branding footer is Latin text in a fixed layout in every language.
    g.direction = 'ltr';
    g.textAlign = 'left';
    drawCanvasFooter(g, getExportBranding(), {
      x: pad,
      y: footerY,
      width: W - pad * 2,
      fontLine1: '700 15px Inter, system-ui, sans-serif',
      fontLine2: '500 13px Inter, system-ui, sans-serif',
      lineGap: 20,
      mutedColor: colors.muted,
      accentColor: light ? '#0369a1' : '#38bdf8',
    });

    const blob = await new Promise((resolve) => out.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('PNG encoding failed');
    const slug =
      (current.name || 'plan')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'plan';
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `eden-pathing-${slug}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
    planner.say(copy('pathingExportDone'));
  } catch (error) {
    console.warn('[eden-pathing] export failed', error);
    planner.say(copy('pathingExportFailed'));
  } finally {
    button.disabled = false;
  }
}

// ---------------------------------------------------------------------------
// Shared links

/** Opens the plan of a shared link. Returns what to tell the member, or '' without a link. */
function readShareFromHash() {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const code = params.get('plan');
  if (params.get('subtab') !== 'pathing' || !code) return '';
  const types = new Map(currentStructures().map((s) => [`${s.x}:${s.y}`, s.type]));
  const shared = decodePlanShare(code, {
    resolveStructure: (x, y) => types.get(`${x}:${y}`) || null,
  });
  history.replaceState(history.state, '', '#edenHub?subtab=pathing');
  if (!shared) return copy('pathingSharedInvalid');
  const library = loadLibrary();
  const same = Object.entries(library.plans).find(
    ([, existing]) => encodePlanShare(existing) === encodePlanShare(shared)
  );
  if (same) library.activeId = same[0];
  else {
    if (Object.keys(library.plans).length >= PATHING_MAX_PLANS) {
      delete library.plans[Object.keys(library.plans)[0]];
    }
    const id = newPlanId(library);
    library.plans[id] = shared;
    library.activeId = id;
  }
  saveLibrary(library);
  const n = Object.keys(library.plans).indexOf(library.activeId) + 1;
  return copy('pathingSharedLoaded', {
    plan: library.plans[library.activeId].name || copy('pathingDefaultPlan', { n }),
  });
}

// ---------------------------------------------------------------------------

export async function initEdenPathing(mount) {
  if (!mount) return;
  if (root === mount) {
    const message = readShareFromHash();
    if (message) mountPlanner(message);
    return;
  }
  root = mount;
  await Promise.all([loadEdenMapLocale(locale()), ensureEdenDatasetsLoaded().catch(() => null)]);
  void loadFloor();
  mountPlanner(readShareFromHash());

  window.addEventListener('edenDatasetChange', () => mountPlanner());
  const relocalize = async () => {
    await loadEdenMapLocale(locale());
    if (root?.isConnected) mountPlanner();
  };
  window.addEventListener('edenLanguageUpdate', relocalize);
  window.addEventListener('vts:language-change', relocalize);
  new MutationObserver(() => planner?.redraw()).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
}
