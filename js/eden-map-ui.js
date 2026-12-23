// Eden Map UI — minimap, keyboard shortcuts, quick-jump, mobile sidebar
import { OVERVIEW_STRUCTURE_TYPES, getQuickJumpSectors } from './eden-map-data.js';
import { getSectorTileIds } from './eden-map-assets.js?v=20260708_101500';
import { openEdenMapPanel, setupEdenMapPanels } from './eden-map-panels.js';
import { edenMapText, getEdenSectorDisplayLabel } from './i18n/eden-map/index.js';

const MAJOR_TYPES = OVERVIEW_STRUCTURE_TYPES;
const MINIMAP_SIZE = 150;

export function initEdenMapUI(api) {
  const minimap = document.getElementById('edenMinimap');
  if (minimap) setupMinimap(minimap, api);
  const syncQuickJump = setupQuickJump(api);
  setupKeyboard(api, () => getQuickJumpSectors(6));
  setupEdenMapPanels();
  setupMobileSidebar(api);
  return { syncQuickJump };
}

function setupMinimap(canvas, api) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  canvas.width = MINIMAP_SIZE * dpr;
  canvas.height = MINIMAP_SIZE * dpr;
  canvas.style.width = `${MINIMAP_SIZE}px`;
  canvas.style.height = `${MINIMAP_SIZE}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  function render() {
    const bounds = api.getMapBounds();
    const view = api.getViewBounds();
    const structs = api.getStructures().filter(s => MAJOR_TYPES.has(s.type) || api.getScale() >= 0.25);
    const w = MINIMAP_SIZE;
    const h = MINIMAP_SIZE;
    const bw = bounds.maxX - bounds.minX || 1;
    const bh = bounds.maxY - bounds.minY || 1;

    const proj = (x, y) => ({
      x: ((x - bounds.minX) / bw) * (w - 8) + 4,
      y: ((y - bounds.minY) / bh) * (h - 8) + 4,
    });

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(15,12,8,0.92)';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(99,102,241,0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(3, 3, w - 6, h - 6);

    structs.forEach(s => {
      const p = proj(s.x, s.y);
      const meta = api.getStructureMeta(s.type);
      ctx.beginPath();
      ctx.arc(p.x, p.y, MAJOR_TYPES.has(s.type) ? 3 : 1.5, 0, Math.PI * 2);
      ctx.fillStyle = meta?.color || '#94a3b8';
      ctx.fill();
    });

    (api.getPaths?.() || []).forEach(path => {
      const pts = path.routedPath || path.points;
      if (!pts?.length) return;
      const color = path.color || '#ef4444';
      ctx.beginPath();
      pts.forEach((pt, i) => {
        const p = proj(pt.x, pt.y);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    const tl = proj(view.minX, view.minY);
    const br = proj(view.maxX, view.maxY);
    const rx = Math.min(tl.x, br.x);
    const ry = Math.min(tl.y, br.y);
    const rw = Math.abs(br.x - tl.x);
    const rh = Math.abs(br.y - tl.y);
    ctx.strokeStyle = 'rgba(250,204,21,0.95)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rx, ry, Math.max(6, rw), Math.max(6, rh));
    ctx.fillStyle = 'rgba(250,204,21,0.12)';
    ctx.fillRect(rx, ry, Math.max(6, rw), Math.max(6, rh));
  }

  api.onRedraw(render);

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const bounds = api.getMapBounds();
    const bw = bounds.maxX - bounds.minX;
    const bh = bounds.maxY - bounds.minY;
    const x = bounds.minX + ((mx - 4) / (MINIMAP_SIZE - 8)) * bw;
    const y = bounds.minY + ((my - 4) / (MINIMAP_SIZE - 8)) * bh;
    api.centerOn(x, y);
    api.redraw();
  });

  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const bounds = api.getMapBounds();
      const cx = (bounds.minX + bounds.maxX) / 2;
      const cy = (bounds.minY + bounds.maxY) / 2;
      api.centerOn(cx, cy);
      api.redraw();
    }
  });

  render();
}

function renderQuickJumpButtons(api, activeSector = 'FULL') {
  const container = document.getElementById('edenQuickJumpSectors');
  if (!container) return;

  const wonderIds = new Set(getSectorTileIds());
  let sectors = getQuickJumpSectors(7);
  if (wonderIds.size) sectors = sectors.filter((k) => wonderIds.has(k));
  container.innerHTML = sectors.map((key) => {
    const active = activeSector === key ? ' active' : '';
    const place = `${getEdenSectorDisplayLabel(key)} (${key})`;
    return `<button type="button" data-eden-jump="${key}" class="eden-quick-btn${active}" title="${edenMapText('jumpTo', { place })}">${key}</button>`;
  }).join('');

  container.querySelectorAll('[data-eden-jump]').forEach((btn) => {
    btn.addEventListener('click', () => api.setSector(btn.dataset.edenJump));
  });
}

function setupQuickJump(api) {
  document.querySelectorAll('[data-eden-jump="AT"]').forEach((btn) => {
    btn.addEventListener('click', () => api.jumpToTemple());
  });

  const sync = (activeSector = api.getSectorKey?.() || 'FULL') => {
    renderQuickJumpButtons(api, activeSector);
  };

  sync();
  window.addEventListener('edenDatasetChange', () => sync(api.getSectorKey?.() || 'FULL'));
  return sync;
}

function setupKeyboard(api, getQuickSectors) {
  const root = document.getElementById('edenMapSection');
  if (!root) return;

  const PAN_STEP = 48;

  document.addEventListener('keydown', (e) => {
    const edenActive = root && !root.classList.contains('hidden');
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
    if (edenActive && !typing) {
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'f') { e.preventDefault(); api.fitView(); api.redraw(); }
      else if (k === '+' || k === '=') { e.preventDefault(); api.zoomIn(); }
      else if (k === '-') { e.preventDefault(); api.zoomOut(); }
      else if (k === 'arrowleft') { e.preventDefault(); api.panBy(PAN_STEP, 0); }
      else if (k === 'arrowright') { e.preventDefault(); api.panBy(-PAN_STEP, 0); }
      else if (k === 'arrowup') { e.preventDefault(); api.panBy(0, PAN_STEP); }
      else if (k === 'arrowdown') { e.preventDefault(); api.panBy(0, -PAN_STEP); }
      else if (k === 'p') { api.setTool('path'); }
      else if (k === 'm') { api.setTool('measure'); }
      else if (k === 'd' && !e.ctrlKey && !e.metaKey) { api.setTool('draw'); }
      else if (k === 'escape') { api.setTool('navigate', { cancelDraw: true }); api.clearMeasure(); }
      else if (k === 'delete' || k === 'backspace') { api.deleteSelectedPath(); }
      else if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); api.undoPathPoint(); }
      else if (k === 'i' && !e.repeat && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        api.toggleSectorIsolate?.();
      }
      else if (k === 'r' && !e.ctrlKey && !e.metaKey) { api.resetLayers(); }
      else if (e.key === '1') {
        api.setSector('FULL');
      } else {
        const quick = getQuickSectors();
        const idx = Number(e.key) - 2;
        if (idx >= 0 && idx < quick.length) api.setSector(quick[idx]);
      }
    }
  });
}

function setupMobileSidebar(api) {
  const sidebar = document.getElementById('edenMapSidebar');
  const closeBtn = document.getElementById('edenSidebarClose');
  if (!sidebar) return;

  closeBtn?.addEventListener('click', () => {
    sidebar.classList.remove('eden-sidebar-open');
    api.clearSelection();
  });

  api.onSelectionChange((hasSelection) => {
    // Tapping something on the map shows its details, whichever panel was open.
    if (hasSelection) openEdenMapPanel('structures');
    if (window.matchMedia('(max-width: 767px)').matches) {
      sidebar.classList.toggle('eden-sidebar-open', hasSelection);
    }
  });
}

export { MAJOR_TYPES };
