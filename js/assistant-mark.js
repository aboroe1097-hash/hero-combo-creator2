// The assistant's mascot: a bird that is also a castle tower. Drawn by hand for this
// site as one small inline SVG, so it stays sharp at every size, needs no image
// download and can blink. Flat fills only: gradients would need ids, and the mark
// appears several times on one page.
//
// assets/assistant/mark.svg is the same drawing as a file for pages that cannot run
// this module (loader, maintenance page). tests/unit/assistant-brand.test.mjs keeps
// the two identical.
const WING =
  '<path fill="#5a93b5" d="M34 38C26 30 14 24 3 25c1 6 4 10 8 12-4 0-6 0-8 1 2 6 6 10 11 11-3 1-5 2-6 4 4 5 10 7 15 6-2 2-3 3-3 5 6 3 12 1 16-4z"/>' +
  '<path fill="#7db4d0" d="M34 38C26 30 14 24 3 25c1 6 4 10 8 12 8 0 16 2 23 7z"/>';

export const ASSISTANT_MARK_SHAPES =
  `<g class="aide-mark__wing aide-mark__wing--left">${WING}</g>` +
  `<g transform="matrix(-1 0 0 1 96 0)"><g class="aide-mark__wing aide-mark__wing--right">${WING}</g></g>` +
  '<path fill="#2f5877" d="M31 28h34c1 12 0 22-1 30 1 9 4 15 8 21H24c4-6 7-12 8-21-1-8-2-18-1-30z"/>' +
  '<path fill="#234560" d="M48 28h17c1 12 0 22-1 30 1 9 4 15 8 21H48z"/>' +
  '<path fill="#8fc0d8" d="M38.5 60c0 3.6 2.1 5.5 4.75 5.500S48 63.6 48 60c0 3.6 2.1 5.5 4.75 5.500s4.75-1.9 4.75-5.500zM36 68.500c0 3.6 2.7 5.5 6 5.500s6-1.9 6-5.500c0 3.6 2.7 5.5 6 5.500s6-1.9 6-5.500z"/>' +
  '<path fill="#f3bf5c" d="M27 12h9v6h7v-6h10v6h7v-6h9v13c0 3-2 5-5 5H32c-3 0-5-2-5-5z"/>' +
  '<path fill="#cf8f2e" d="M27 24h42v1c0 3-2 5-5 5H32c-3 0-5-2-5-5z"/>' +
  '<g class="aide-mark__eyes"><circle fill="#fff4d8" cx="39" cy="41.5" r="7.6"/><circle fill="#fff4d8" cx="57" cy="41.5" r="7.6"/>' +
  '<g class="aide-mark__pupils"><circle fill="#0d1d2c" cx="40.3" cy="41.8" r="4"/><circle fill="#0d1d2c" cx="55.7" cy="41.8" r="4"/>' +
  '<circle fill="#fff" cx="41.7" cy="40.3" r="1.3"/><circle fill="#fff" cx="57.1" cy="40.3" r="1.3"/></g></g>' +
  '<path fill="#16324a" d="M30 34.500l15.5 2.700v2.900L29.5 38zM66 34.500l-15.5 2.700v2.900l16-2.100z"/>' +
  '<path fill="#f3bf5c" d="M42 46c3-2 9-2 12 0 0 6-3 10-6 13-3-3-6-7-6-13z"/>' +
  '<path fill="#cf8f2e" d="M42.2 48.300c3.8 1.5 7.8 1.5 11.6 0a17 17 0 0 1-.8 3c-3.2 1-6.8 1-10 0a17 17 0 0 1-.8-3z"/>' +
  '<rect fill="#f3bf5c" x="19" y="79" width="58" height="9" rx="3"/>' +
  '<path fill="#cf8f2e" d="M19 84h58v1c0 2-1 3-3 3H22c-2 0-3-1-3-3z"/>';

// Small sizes show only the head, because a whole bird at 28px is a smudge.
const HEAD_VARIANTS = new Set(['launcher', 'header', 'message']);

export function assistantMarkMarkup(variant = 'inline') {
  const safeVariant = /^[a-z-]+$/u.test(variant) ? variant : 'inline';
  const viewBox = HEAD_VARIANTS.has(safeVariant) ? '21 8 54 54' : '0 8 96 84';
  return `<span class="aide-mark aide-mark--${safeVariant}" aria-hidden="true"><svg viewBox="${viewBox}" focusable="false">${ASSISTANT_MARK_SHAPES}</svg></span>`;
}

export function createAssistantMark(variant = 'inline') {
  const template = document.createElement('template');
  template.innerHTML = assistantMarkMarkup(variant);
  return template.content.firstElementChild;
}

export function mountAssistantMarks(root = document) {
  root.querySelectorAll('[data-assistant-mark]').forEach((slot) => {
    slot.replaceWith(createAssistantMark(slot.dataset.assistantMark || 'inline'));
  });
}
