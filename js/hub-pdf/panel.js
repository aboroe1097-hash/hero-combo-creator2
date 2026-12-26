// js/hub-pdf/panel.js
// The "PDFs" sub-tab of each hub. The panel markup lives in panel-view.js; this
// module owns the behaviour: read the scope choices, draw the sheet, and hand the
// reader a file. Nothing prints — the sheet is drawn onto canvases and the PDF is
// those page images wrapped by the tiny writer in pdf-writer.js. The renderer,
// the writer and the hub's own data all load on the first click.

import '../../css/hub-pdf.css';
import { currentLanguage } from '../state.js';
import { SITE_LOGO, SITE_URL } from '../seo.js';
import { getLanguageDirection } from '../translations.js';
import { loadHubPdfCopy, normalizeHubPdfLanguage } from '../i18n/hub-pdf/index.js';
import { shareDocument } from '../downloads-model.js';
import { interpolate } from './document.js';
import { PANEL_SETTINGS, renderPanelHtml, sheetFileName } from './panel-view.js';

const HUBS = Object.freeze({
  heroes: () => import('./heroes.js').then((module) => module.heroesPdf),
  research: () => import('./research.js').then((module) => module.researchPdf),
  class: () => import('./class.js').then((module) => module.classPdf),
  eden: () => import('./eden.js').then((module) => module.edenPdf),
});

function setStatus(panel, message) {
  const node = panel.querySelector('.hub-pdf-status');
  if (node) node.textContent = message || '';
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Safari needs the object URL to outlive the click.
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/** Build the document model: the hub's own context is the builder's fourth argument. */
function buildModel(state) {
  return state.def.build(state.choices, state.copy, { ...state.settings }, state.ctx);
}

/** Draw the sheet. A preview draws page one and counts the rest. */
async function drawPages(state, { preview = false, onPage = null } = {}) {
  const renderer = await import('./canvas-doc.js');
  const doc = buildModel(state);
  if (!renderer.documentHasContent(doc)) return null;
  const urls = renderer.portraitUrls(doc);
  const wanted = preview ? urls.slice(0, 80) : urls;
  state.images ||= new Map();
  const missing = wanted.filter((url) => !state.images.has(url));
  const [loaded, logo] = await Promise.all([
    renderer.loadPortraits(missing),
    state.logo ?? renderer.loadLogo(SITE_LOGO),
  ]);
  loaded.forEach((image, url) => state.images.set(url, image));
  state.logo = logo;
  const options = {
    doc,
    copy: state.copy,
    theme: state.settings.theme,
    siteUrl: SITE_URL,
    images: state.images,
    logo,
    rtl: getLanguageDirection(state.language) === 'rtl',
  };
  // Handing pages over one by one needs their number first: a preview counts them.
  const total = onPage ? renderer.renderHubPages({ ...options, preview: true }).length : 0;
  const pages = renderer.renderHubPages({
    ...options,
    preview,
    total,
    onPage: onPage && ((canvas) => onPage(renderer.pageToJpeg(canvas))),
  });
  return { renderer, pages };
}

async function buildFiles(state, format) {
  const base = sheetFileName(state, format);
  if (format === 'pdf') {
    const images = [];
    if (!(await drawPages(state, { onPage: (image) => images.push(image) }))) return null;
    const writer = await import('./pdf-writer.js');
    const bytes = writer.buildJpegPdf(images, { title: base });
    return [new File([bytes], base, { type: 'application/pdf' })];
  }
  const drawn = await drawPages(state);
  if (!drawn) return null;
  const { renderer, pages } = drawn;
  const background = renderer.SHEET_PALETTES[state.settings.theme]?.background || '#ffffff';
  const blobs = await renderer.pagesToPng(renderer.stitchPages(pages, { background }));
  return blobs.map((blob, index) => {
    const name = blobs.length > 1 ? base.replace(/\.png$/, `-${index + 1}.png`) : base;
    return new File([blob], name, { type: 'image/png' });
  });
}

/** Phones hand the finished file to WhatsApp, Discord and the rest; others only download. */
export function canShareFiles() {
  if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) return false;
  try {
    return navigator.canShare({ files: [new File(['x'], 'x.pdf', { type: 'application/pdf' })] });
  } catch {
    return false;
  }
}

async function exportSheet(panel, state, format, { share = false } = {}) {
  const { copy } = state;
  setStatus(panel, copy.preparing);
  await new Promise((resolve) => setTimeout(resolve, 0));
  try {
    // A second tap on Share reuses the file, so the share sheet opens at once.
    const key = JSON.stringify([format, state.choices, state.settings]);
    const files = state.built?.key === key ? state.built.files : await buildFiles(state, format);
    if (!files) {
      setStatus(panel, copy.emptySelection);
      return;
    }
    state.built = { key, files };
    if (share) {
      try {
        await navigator.share({ files, title: files[0].name });
        setStatus(panel, '');
        return;
      } catch (error) {
        // A long sheet can outlast the tap that allows sharing: save the file instead.
        if (error?.name !== 'NotAllowedError') throw error;
      }
    }
    files.forEach((file) => triggerDownload(file, file.name));
    setStatus(panel, copy.downloaded);
  } catch (error) {
    if (error?.name === 'AbortError') {
      setStatus(panel, '');
      return;
    }
    console.warn('[hub-pdf] download failed', error);
    setStatus(panel, copy.buildFailed);
  }
}

/** Page one and the page count, redrawn a moment after the last change. */
function schedulePreview(panel, state) {
  clearTimeout(state.previewTimer);
  state.previewTimer = setTimeout(async () => {
    const holder = panel.querySelector('.hub-pdf-preview');
    if (!holder) return;
    const run = (state.previewRun = (state.previewRun || 0) + 1);
    try {
      const drawn = await drawPages(state, { preview: true });
      if (run !== state.previewRun) return;
      const count = panel.querySelector('.hub-pdf-pages');
      const canvas = drawn?.pages[0];
      holder.classList.toggle('is-empty', !canvas);
      if (canvas) {
        canvas.setAttribute('aria-hidden', 'true');
        holder.replaceChildren(canvas);
      } else holder.replaceChildren();
      if (count) {
        count.textContent = drawn
          ? interpolate(state.copy[drawn.pages.length === 1 ? 'pagesOne' : 'pagesMany'], {
              n: drawn.pages.length,
            })
          : state.copy.emptySelection;
      }
      panel.querySelectorAll('[data-download], [data-share]').forEach((button) => {
        button.disabled = !drawn;
      });
    } catch (error) {
      console.warn('[hub-pdf] preview failed', error);
    }
  }, 180);
}

/** Read the form back into the choices, keeping the option order the form showed. */
function readChoices(state, form) {
  const choices = { ...state.choices };
  // Chips carry only name/value, so fields are matched by name, not data-field.
  form.querySelectorAll('[name]').forEach((node) => {
    const name = node.name;
    const field = state.fields.find((entry) => entry.name === name);
    if (!field) return;
    if (field.type === 'checks') {
      if (node.type !== 'checkbox') return;
      const list = new Set((Array.isArray(choices[name]) ? choices[name] : []).map(String));
      if (node.checked) list.add(node.value);
      else list.delete(node.value);
      choices[name] = (field.options || [])
        .map((option) => option.value)
        .filter((value) => list.has(String(value)));
    } else if (node.type === 'radio') {
      if (node.checked) choices[name] = node.value;
    } else if (node.type === 'checkbox') {
      choices[name] = node.checked;
    } else if (field.type === 'range') {
      if (node.value !== '') choices[name] = Number(node.value);
    } else {
      choices[name] = node.value;
    }
  });
  return choices;
}

function applyBulk(state, name, bulkValue) {
  const field = state.fields.find((entry) => entry.name === name);
  const options = (field?.options || []).filter((option) => !option.disabled);
  state.choices = {
    ...state.choices,
    [name]: bulkValue === 'all' ? options.map((option) => option.value) : [],
  };
}

/** Lists that follow another choice (a season's trees, a map's sectors) catch up here. */
function refreshChoices(state) {
  if (!state.def.refresh) return false;
  const before = JSON.stringify(state.fields);
  state.choices = state.def.refresh(state.choices, state.copy, state.ctx).choices;
  state.fields = state.def.form(state.copy, state.choices, state.ctx);
  return JSON.stringify(state.fields) !== before;
}

function bind(panel, state) {
  const form = panel.querySelector('form');
  if (!form) return;
  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('change', (event) => {
    const node = event.target;
    // Every control in the scope form feeds the choices; the two settings do not.
    if (node.dataset?.setting) {
      state.settings = { ...state.settings, [node.dataset.setting]: node.value };
      schedulePreview(panel, state);
      return;
    }
    state.choices = readChoices(state, form);
    if (refreshChoices(state)) {
      renderPanel(panel, state);
      const named = [...panel.querySelectorAll(`[name="${node.name}"]`)];
      const same = named.find((entry) => entry.value === node.value) || named[0];
      same?.focus({ preventScroll: true });
      return;
    }
    schedulePreview(panel, state);
  });
  form.addEventListener('click', (event) => {
    const view = event.target.closest?.('[data-view-to]');
    if (view) {
      state.view = view.dataset.viewTo;
      renderPanel(panel, state);
      panel.querySelector(`[data-view-to="${state.view}"]`)?.focus({ preventScroll: true });
      return;
    }
    const send = event.target.closest?.('[data-share-doc]');
    if (send) {
      shareDocument({
        id: send.dataset.shareDoc,
        filename: send.dataset.file,
        title: send.closest('li')?.querySelector('h3')?.textContent || '',
      })
        .then((how) => {
          if (how !== 'copied') return;
          send.dataset.tip = state.copy.copied;
          setTimeout(() => delete send.dataset.tip, 1800);
        })
        .catch((error) => {
          if (error?.name !== 'AbortError') console.warn('[hub-pdf] share failed', error);
        });
      return;
    }
    const share = event.target.closest?.('[data-share]');
    if (share) {
      exportSheet(panel, state, 'pdf', { share: true });
      return;
    }
    const download = event.target.closest?.('[data-download]');
    if (download) {
      exportSheet(panel, state, download.dataset.download);
      return;
    }
    const bulk = event.target.closest?.('[data-bulk]');
    if (bulk) {
      applyBulk(state, bulk.dataset.bulk, bulk.dataset.bulkValue);
      renderPanel(panel, state);
    }
  });
}

/** Titles, pages and sizes of the ready-made PDFs, from the list the build writes. */
async function loadDocuments(panel, state) {
  try {
    const response = await fetch('downloads/downloads.json');
    if (!response.ok) return;
    state.documents = (await response.json()).exports || [];
    if (state.view === 'ready') renderPanel(panel, state);
  } catch {
    // The cards still name and link every file without it.
  }
}

function renderPanel(panel, state) {
  // The page picture survives a redraw, so the sheet does not blink.
  const canvas = panel.querySelector('.hub-pdf-preview canvas');
  panel.innerHTML = renderPanelHtml(state);
  if (canvas) panel.querySelector('.hub-pdf-preview')?.replaceChildren(canvas);
  bind(panel, state);
  if (state.view !== 'ready') schedulePreview(panel, state);
  else if (!state.documents) loadDocuments(panel, state);
}

/** Mount the panel: the hub's own scope choices, then the two downloads. */
export async function renderHubPdfPanel(panel, hub) {
  const def = await HUBS[hub]();
  const language = normalizeHubPdfLanguage(currentLanguage);
  const [copy, prepared] = await Promise.all([loadHubPdfCopy(language), def.prepare?.() ?? {}]);
  const ctx = { language, ...prepared };
  const state = {
    hub,
    def,
    copy,
    ctx,
    language,
    choices: def.defaults(),
    settings: { ...PANEL_SETTINGS },
    fields: [],
    view: 'build',
    share: canShareFiles(),
  };
  if (def.refresh) state.choices = def.refresh(state.choices, copy, ctx).choices;
  state.fields = def.form(copy, state.choices, ctx);
  renderPanel(panel, state);
}
