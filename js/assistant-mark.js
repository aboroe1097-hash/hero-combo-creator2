// Velo as the assistant wears him: the dragon of the Arcade and the loading screens,
// redrawn flat for the chat. One small inline SVG, drawn by hand for this site, so it
// stays sharp at every size, needs no image download and can blink. Flat fills only:
// gradients would need ids, and the mark appears several times on one page.
const WING =
  '<path fill="#6fa6cf" d="M34 60C26 49 14 45 3 48c4 4 5 8 4 14 4-2 8-1 10 3 3-3 7-3 10 1 2-1 5-1 7 0z"/>' +
  '<path fill="#34588a" d="M34 60C26 49 14 45 3 48l1.5 1.8C13 49 24 53 31 66h3zM17 65c-1-6-3-10-7-14l3 .5c4 4 6 8 6.5 12z"/>';
const HORN =
  '<path fill="#c9c2b4" d="M29 25C21 20 20 11 26 4c1.5 6 6 10 13 12z"/>' +
  '<path fill="#9c9484" d="M29 25c-3-2-5-4.5-6-7.5l4-1.5 3 3.5 4-1.5z"/>';

export const ASSISTANT_MARK_SHAPES =
  `<path fill="#34588a" d="M60 79c10 5 19 4 22.5-4l5 2C85 88 71 91 58 87z"/><g class="aide-mark__wing aide-mark__wing--left">${WING}</g>` +
  `<g transform="matrix(-1 0 0 1 96 0)"><g class="aide-mark__wing aide-mark__wing--right">${WING}</g></g>` +
  '<path fill="#f0862e" d="M85.5 60c6 6 8 10.5 6 15-1.8 4.3-9 4.8-11.3.5-2.3-4.7 3.3-7.5 5.3-15.5z"/>' +
  '<path fill="#ffd36b" d="M86 67.5c2.8 3.3 3.5 5.5 2.5 7.7-1 1.9-4.1 1.9-5 0-1-2.3 1.7-4 2.5-7.7z"/>' +
  '<path fill="#40699f" d="M35 55c-5 9-6 20-4 30h34c2-10 1-21-4-30z"/><path fill="#b9cbdc" d="M41 60h14c3 8 3 17 1 25H40c-2-8-2-17 1-25z"/>' +
  '<path fill="#94abc2" d="M39.5 70h17v2h-17zM39 77.5h18v2H39z"/><path fill="#34588a" d="M27 87c0-5 3.5-8 8-8s8 3 8 8zM53 87c0-5 3.5-8 8-8s8 3 8 8z"/>' +
  '<path fill="#e6e0d2" d="M29 87l2-3.5 2 3.5zM33 87l2-3.5 2 3.5zM37 87l2-3.5 2 3.5zM55 87l2-3.5 2 3.5zM59 87l2-3.5 2 3.5zM63 87l2-3.5 2 3.5z"/>' +
  `<path fill="#cf8f2e" d="M36 61l-8 13 5.5-.5 2 4L43 63z"/><path fill="#f3bf5c" d="M30 52h36l2 6c-9 9-31 9-40 0z"/>${HORN}` +
  `<g transform="matrix(-1 0 0 1 96 0)">${HORN}</g>` +
  '<path fill="#c9c2b4" d="M48 5l5 11H43zM38 11l3 7h-7zM58 11l4 7h-7zM25.5 30l-6.5-2 6 8zM25.5 40l-6 1 7 5zM70.5 30l6.5-2-6 8zM70.5 40l6 1-7 5z"/>' +
  '<path fill="#4a77b0" d="M48 13c14 0 24 9.5 24 23 0 13-10 21.5-24 21.5S24 49 24 36c0-13.5 10-23 24-23z"/>' +
  '<path fill="#5f8dc4" d="M48 43c9 0 15 3 15 7.5 0 4.2-6.5 7-15 7s-15-2.8-15-7C33 46 39 43 48 43z"/><g class="aide-mark__eyes">' +
  '<ellipse fill="#fff" cx="37" cy="36" rx="7" ry="7.5"/><ellipse fill="#fff" cx="59" cy="36" rx="7" ry="7.5"/><g class="aide-mark__pupils">' +
  '<circle fill="#1ba6d6" cx="38.2" cy="36.5" r="5"/><circle fill="#1ba6d6" cx="57.8" cy="36.5" r="5"/>' +
  '<circle fill="#0d1d2c" cx="38.4" cy="36.7" r="2.9"/><circle fill="#0d1d2c" cx="57.6" cy="36.7" r="2.9"/>' +
  '<circle fill="#fff" cx="40" cy="34.7" r="1.5"/><circle fill="#fff" cx="59.2" cy="34.7" r="1.5"/></g></g>' +
  '<path fill="#23436b" d="M29.5 27.5c4-3 9-3 13 0l-1 2c-3.5-2-7.5-2-11 0zM66.5 27.5c-4-3-9-3-13 0l1 2c3.5-2 7.5-2 11 0z"/>' +
  '<ellipse fill="#23436b" cx="43.5" cy="46.5" rx="1.7" ry="1.2"/><ellipse fill="#23436b" cx="52.5" cy="46.5" rx="1.7" ry="1.2"/>' +
  '<path fill="#23436b" d="M38 50c5.5 4.6 14.5 4.6 20 0l1 1.3c-6 5.6-16 5.6-22 0z"/>';

// Small sizes show only the head, because a whole dragon at 28px is a smudge.
const HEAD_VARIANTS = new Set(['launcher', 'header', 'message']);

export function assistantMarkMarkup(variant = 'inline') {
  const safeVariant = /^[a-z-]+$/u.test(variant) ? variant : 'inline';
  const viewBox = HEAD_VARIANTS.has(safeVariant) ? '19 2 58 58' : '0 2 96 88';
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
