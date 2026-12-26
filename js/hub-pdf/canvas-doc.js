// js/hub-pdf/canvas-doc.js
// Canvas renderer for the hub sheets. Every hub shares it: the builders hand
// back a section/block model and this module draws it as dense A4 portrait
// pages in a dark or a light theme. Only data, titles, the logo lockup, the
// page number and the site URL reach the paper — prose blocks are skipped on
// purpose, because these sheets are read for combos, not for explanations.

export const SHEET = Object.freeze({
  width: 794, // A4 portrait at 96 dpi: the unit the layout below is written in
  height: 1123,
  // The same margins as the ready-made PDFs (scripts/pdf/lib/layout.mjs):
  // 10 mm at the sides and the top, 14 mm at the bottom for the footer.
  margin: 38,
  scale: 2, // drawn at 2x for print: 1588 x 2246 pixels per page
  previewScale: 1,
  footerHeight: 53,
  maxPngHeight: 16000, // taller than this and browsers refuse the canvas
});

export const SHEET_THEMES = Object.freeze(['light', 'dark']);

const FONT_STACK = 'Inter, "Segoe UI", "Noto Sans", Arial, sans-serif';
const font = (weight, size) => `${weight} ${size}px ${FONT_STACK}`;

export const SHEET_PALETTES = Object.freeze({
  dark: Object.freeze({
    // The ready-made PDFs' surface, so both kinds of sheet read as one set.
    background: '#0b1220',
    surface: '#121b2d',
    raised: '#172238',
    line: '#24314b',
    text: '#eaf0fb',
    muted: '#8fa0bd',
    accent: '#7dd3fc',
    warm: '#f5c451',
    mark: '#fb923c',
    violet: '#a78bfa',
    onAccent: '#08222a',
    zebra: '#141f33',
    totalFill: '#0f2633',
    troops: {
      archer: '#74d29b',
      footman: '#ef9c89',
      cavalry: '#86c5f4',
      universal: '#f3cf80',
      mixed: '#b9a2f7',
    },
  }),
  light: Object.freeze({
    background: '#f6f8fb',
    surface: '#ffffff',
    raised: '#eef2f7',
    line: '#d3dce8',
    text: '#10203a',
    muted: '#5a6b82',
    accent: '#0f7c86',
    warm: '#9a6a12',
    mark: '#c2560f',
    violet: '#6a4bc4',
    onAccent: '#ffffff',
    zebra: '#f3f6fa',
    totalFill: '#e3f0f5',
    troops: {
      archer: '#1f7a45',
      footman: '#a8412c',
      cavalry: '#1f6ea8',
      universal: '#8a6d10',
      mixed: '#6a4bc4',
    },
  }),
});

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function ellipsize(ctx, text, maxWidth) {
  const value = String(text ?? '');
  if (maxWidth <= 0 || ctx.measureText(value).width <= maxWidth) return value;
  let cut = value;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
  return `${cut}…`;
}

/** Word wrap with a hard line cap; the last kept line is ellipsized if cut. */
function wrapLines(ctx, text, maxWidth, maxLines = 2) {
  const words = String(text ?? '')
    .split(/\s+/)
    .filter(Boolean);
  const lines = [];
  let current = '';
  let truncated = false;
  for (let index = 0; index < words.length; index += 1) {
    const word = words[index];
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) {
      lines.push(current);
      current = '';
    }
    if (lines.length === maxLines) {
      truncated = true;
      break;
    }
    current = word;
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (truncated && lines.length) {
    lines[lines.length - 1] = ellipsize(ctx, `${lines[lines.length - 1]} …`, maxWidth);
  }
  if (!lines.length) lines.push('');
  return lines.slice(0, maxLines);
}

function isBlank(value) {
  return value === null || value === undefined || value === '';
}

/** 6850515 -> "6,850,515"; float noise such as 8199999.999999999 is rounded off. */
export function formatCell(value) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '';
    return Number(value.toFixed(2)).toLocaleString('en-US');
  }
  // A partial total carries its own mark: { value, suffix }.
  if (value && typeof value === 'object') {
    return `${formatCell(value.value)}${value.suffix || ''}`;
  }
  return String(value ?? '');
}

/** Null is a value the data has no record for; an empty string prints nothing. */
function cellText(value, copy) {
  if (value === null || value === undefined) return copy?.docUnknown || 'Unknown';
  return formatCell(value);
}

const isGroupRow = (row) => Boolean(row && !Array.isArray(row) && row.group !== undefined);

/** A portrait, cover-fit and rounded; a neutral tile when there is no image. */
function drawPortrait(ctx, image, x, y, size, palette) {
  ctx.save();
  roundRect(ctx, x, y, size, size, Math.max(3, size * 0.15));
  ctx.clip();
  if (image && image.width && image.height) {
    const ratio = image.width / image.height;
    const drawWidth = ratio >= 1 ? size * ratio : size;
    const drawHeight = ratio >= 1 ? size : size / ratio;
    ctx.drawImage(
      image,
      x + (size - drawWidth) / 2,
      y + (size - drawHeight) * 0.16,
      drawWidth,
      drawHeight
    );
  } else {
    ctx.fillStyle = palette.raised;
    ctx.fillRect(x, y, size, size);
  }
  ctx.restore();
  ctx.strokeStyle = palette.line;
  ctx.lineWidth = 1;
  roundRect(ctx, x + 0.5, y + 0.5, size - 1, size - 1, Math.max(3, size * 0.15));
  ctx.stroke();
}

/** The mark a hero carries when the lane needs their skin. */
function drawSkinBadge(ctx, x, y, palette) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = palette.warm;
  ctx.strokeStyle = palette.background;
  ctx.lineWidth = 2;
  roundRect(ctx, -5, -5, 10, 10, 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

const CELL_PAD = 9;

/** The width each column needs to show its header and values without a cut. */
function naturalWidths(ctx, columns, rows, copy) {
  return columns.map((column, index) => {
    ctx.font = font(700, 9.5);
    let width = ctx.measureText(String(column?.label ?? '')).width;
    ctx.font = font(600, 10);
    for (const row of rows) {
      if (isGroupRow(row)) continue;
      width = Math.max(width, Math.min(ctx.measureText(cellText(row[index], copy)).width, 300));
    }
    return Math.max(30, Math.ceil(width) + CELL_PAD * 2);
  });
}

/** Fit the columns to the sheet: share out spare room, or shrink the widest text first. */
function fitWidths(widths, columns, total) {
  const sum = widths.reduce((all, value) => all + value, 0);
  if (sum <= total) {
    const extra = (total - sum) / widths.length;
    return widths.map((value) => value + extra);
  }
  const text = widths.map((value, index) => (columns[index]?.align === 'num' ? 0 : value));
  const textSum = text.reduce((all, value) => all + value, 0);
  const room = total - (sum - textSum);
  if (textSum && room > textSum * 0.35) {
    return widths.map((value, index) => (text[index] ? (value * room) / textSum : value));
  }
  return widths.map((value) => (value * total) / sum);
}

/**
 * The line under the title: the scope values the reader chose. Choice labels stay out of it — they are the form's words, not the
 * sheet's.
 */
function sheetScope(doc) {
  const parts = [];
  for (const entry of doc.choices || []) {
    const value = entry?.value;
    if (isBlank(value)) continue;
    const text = String(value);
    if (text.length > 26 || /^\d+$/.test(text)) continue;
    parts.push(text);
    if (parts.length === 2) break;
  }
  return parts.join(' · ');
}

const TABLE_HEAD = 23;
const TABLE_ROW = 20;

/** One drawing surface per page, with a cursor the layouts advance. */
class Sheet {
  constructor(palette, options) {
    const { title, scope, siteUrl, logo, copy, rtl = false, preview = false } = options;
    this.palette = palette;
    this.copy = copy;
    this.rtl = rtl;
    this.title = title;
    this.scope = scope;
    this.siteUrl = siteUrl;
    this.logo = logo;
    // A preview draws page one and only counts the rest.
    this.preview = preview;
    this.scale = preview ? SHEET.previewScale : SHEET.scale;
    // With onPage, every page is handed over as soon as it is full and its canvas
    // is freed: a long sheet never holds more than one page of pixels, which is
    // what phones run out of. The footers then need the page total up front.
    this.onPage = options.onPage || null;
    this.total = options.total || 0;
    this.pages = [];
    this.newPage();
  }

  newPage() {
    const canvas = typeof document === 'undefined' ? null : document.createElement('canvas');
    if (!canvas) throw new Error('The hub sheets need a browser canvas.');
    if (this.onPage && this.pages.length) this.#handOver();
    const first = !this.pages.length;
    const drawn = first || !this.preview;
    canvas.width = drawn ? SHEET.width * this.scale : 1;
    canvas.height = drawn ? SHEET.height * this.scale : 1;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is unavailable.');
    ctx.scale(this.scale, this.scale);
    if (this.rtl) ctx.direction = 'rtl';
    this.ctx = ctx;
    this.canvas = canvas;
    this.pages.push(canvas);
    ctx.fillStyle = this.palette.background;
    ctx.fillRect(0, 0, SHEET.width, SHEET.height);
    this.y = SHEET.margin;
    if (first) this.#masthead();
  }

  get left() {
    return SHEET.margin;
  }

  get width() {
    return SHEET.width - SHEET.margin * 2;
  }

  get bottom() {
    return SHEET.height - SHEET.footerHeight;
  }

  /** Page one opens with the ready-made PDFs' band: crest, title, scope, colour rule. */
  #masthead() {
    const { ctx, palette } = this;
    const top = this.y;
    const height = 84;
    const crest = 48;
    ctx.fillStyle = palette.surface;
    roundRect(ctx, this.left, top, this.width, height, 12);
    ctx.fill();
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 1;
    ctx.stroke();
    const crestX = this.rtl ? this.left + this.width - 16 - crest : this.left + 16;
    if (this.logo) {
      ctx.save();
      roundRect(ctx, crestX, top + 16, crest, crest, crest / 2);
      ctx.clip();
      ctx.drawImage(this.logo, crestX, top + 16, crest, crest);
      ctx.restore();
    }
    const textX = this.rtl ? crestX - 14 : crestX + crest + 14;
    const room = this.width - crest - 46;
    ctx.textAlign = this.rtl ? 'right' : 'left';
    ctx.fillStyle = palette.warm;
    ctx.font = font(700, 9.5);
    ctx.fillText('VTS 1097', textX, top + 24);
    ctx.fillStyle = palette.text;
    ctx.font = font(800, 21);
    ctx.fillText(ellipsize(ctx, this.title, room), textX, top + 46);
    ctx.fillStyle = palette.muted;
    ctx.font = font(500, 11);
    ctx.fillText(ellipsize(ctx, this.scope, room), textX, top + 64);
    ctx.textAlign = 'left';
    const rule = (this.width - 32) / 3;
    [palette.accent, palette.violet, palette.mark].forEach((color, index) => {
      ctx.fillStyle = color;
      ctx.fillRect(this.left + 16 + rule * index, top + height - 4, rule, 3);
    });
    this.y = top + height + 18;
  }

  #footer(canvas, index, total) {
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    const y = SHEET.height - 24;
    ctx.font = font(600, 9);
    ctx.fillStyle = this.palette.text;
    ctx.textAlign = 'left';
    ctx.fillText(ellipsize(ctx, this.title, this.width / 3), this.left, y);
    ctx.textAlign = 'right';
    ctx.fillText(`${index + 1} / ${total}`, SHEET.width - this.left, y);
    ctx.font = font(400, 9);
    ctx.fillStyle = this.palette.muted;
    ctx.textAlign = 'center';
    ctx.fillText(String(this.siteUrl).replace(/^https?:\/\//, ''), SHEET.width / 2, y);
    ctx.restore();
  }

  /** Give the full page to onPage, then free its pixels. */
  #handOver() {
    const canvas = this.pages.at(-1);
    this.#footer(canvas, this.pages.length - 1, this.total);
    this.onPage(canvas);
    canvas.width = 0;
    canvas.height = 0;
  }

  /** Footers need the page total, so without onPage they are drawn once at the end. */
  finish() {
    if (this.onPage) this.#handOver();
    else
      this.pages.forEach((canvas, index) => {
        if (canvas.width > 1) this.#footer(canvas, index, this.pages.length);
      });
    return this.pages;
  }

  ensure(height) {
    if (this.y + height > this.bottom) this.newPage();
    return this.y;
  }

  /** A section heading: the title behind a short orange bar, as in the ready-made PDFs. */
  heading(text, { keepWith = 0 } = {}) {
    if (this.y > SHEET.margin && this.pages.length + this.y > 150) this.y += 8;
    this.ensure(28 + keepWith);
    const { ctx, palette } = this;
    ctx.fillStyle = palette.mark;
    ctx.fillRect(this.rtl ? this.left + this.width - 3 : this.left, this.y + 2, 3, 13);
    ctx.font = font(800, 14);
    ctx.fillStyle = palette.text;
    ctx.textAlign = this.rtl ? 'right' : 'left';
    ctx.fillText(
      ellipsize(ctx, text, this.width - 14),
      this.rtl ? this.left + this.width - 12 : this.left + 12,
      this.y + 14
    );
    ctx.textAlign = 'left';
    this.y += 26;
  }

  label(text, { color, size = 12, gap = 6, indent = 0, keepWith = 0 } = {}) {
    // keepWith is the height of the first row under the label, so a group
    // heading never lands alone at the bottom of a page.
    this.ensure(size + gap + 4 + keepWith);
    // ensure() may have started a page: draw with the page we ended up on.
    const { ctx, palette } = this;
    ctx.font = font(700, size);
    ctx.fillStyle = color || palette.text;
    ctx.textAlign = this.rtl ? 'right' : 'left';
    const x = this.rtl ? SHEET.width - this.left - indent : this.left + indent;
    ctx.fillText(ellipsize(ctx, text, this.width - indent), x, this.y + size);
    ctx.textAlign = 'left';
    this.y += size + gap;
  }

  /**
   * Combo cards, four to a row: rank chip, three portraits with names, the
   * score, and a skin mark on the heroes whose lane needs one.
   */
  comboRow(combos) {
    const palette = this.palette;
    const gap = 8;
    const cardWidth = (this.width - gap * 3) / 4;
    const cardHeight = 88;
    const size = 42;
    const portraitGap = 5;
    const top = this.ensure(cardHeight + gap);
    const { ctx } = this;
    combos.forEach((combo, index) => {
      const x = this.left + index * (cardWidth + gap);
      const y = top;
      ctx.fillStyle = palette.surface;
      roundRect(ctx, x, y, cardWidth, cardHeight, 8);
      ctx.fill();
      ctx.strokeStyle = palette.line;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = palette.accent;
      roundRect(ctx, x + 9, y + 7, 26, 16, 4);
      ctx.fill();
      ctx.fillStyle = palette.onAccent;
      ctx.font = font(800, 11);
      ctx.textAlign = 'center';
      ctx.fillText(ellipsize(ctx, String(combo.rank ?? ''), 22), x + 22, y + 19);
      ctx.font = font(800, 13);
      ctx.fillStyle = palette.accent;
      ctx.textAlign = 'right';
      ctx.fillText(ellipsize(ctx, String(combo.score ?? ''), 54), x + cardWidth - 9, y + 19);
      ctx.textAlign = 'left';

      const total = size * 3 + portraitGap * 2;
      const startX = x + (cardWidth - total) / 2;
      (combo.heroes || []).slice(0, 3).forEach((hero, heroIndex) => {
        const px = startX + heroIndex * (size + portraitGap);
        const py = y + 27;
        drawPortrait(ctx, combo.portraits?.[heroIndex], px, py, size, palette);
        if (combo.skins?.[heroIndex]) drawSkinBadge(ctx, px + size - 4, py + 4, palette);
        ctx.font = font(600, 8);
        ctx.textAlign = 'center';
        ctx.fillStyle = palette.text;
        wrapLines(ctx, hero, size + 8, 2).forEach((line, lineIndex) => {
          ctx.fillText(line, px + size / 2, py + size + 9 + lineIndex * 9);
        });
        ctx.textAlign = 'left';
      });
    });
    this.y = top + cardHeight + gap;
    return this.y;
  }

  /**
   * Troop groups side by side: one column per troop, headed by the troop name
   * and its count, with that troop's combos stacked as cards down the column.
   * A column that runs past the page carries on under a repeated header.
   */
  comboColumns(groups) {
    const palette = this.palette;
    const count = groups.length;
    const gap = 10;
    const columnWidth = (this.width - gap * (count - 1)) / count;
    const headerHeight = 26;
    const cardGap = 4;
    const size = Math.min(38, Math.floor((columnWidth - 22) / 3));
    const portraitGap = Math.max(3, Math.min(6, (columnWidth - 16 - size * 3) / 2));
    const cardHeight = 22 + size + 23;
    const columnX = (index) =>
      this.rtl
        ? this.left + this.width - columnWidth - index * (columnWidth + gap)
        : this.left + index * (columnWidth + gap);

    const drawHeaders = () => {
      const top = this.ensure(headerHeight + cardHeight);
      const { ctx } = this;
      groups.forEach((group, index) => {
        const x = columnX(index);
        const tone = palette.troops[group.troop] || palette.accent;
        ctx.fillStyle = palette.raised;
        roundRect(ctx, x, top, columnWidth, headerHeight - 4, 6);
        ctx.fill();
        ctx.fillStyle = tone;
        roundRect(ctx, x, top, 4, headerHeight - 4, 2);
        ctx.fill();
        ctx.font = font(800, 11);
        ctx.textAlign = 'left';
        ctx.fillStyle = tone;
        const countText = String(group.count || '');
        ctx.font = font(600, 8);
        const countWidth = Math.min(ctx.measureText(countText).width, columnWidth / 2);
        ctx.font = font(800, 11);
        ctx.fillText(
          ellipsize(ctx, group.heading || '', columnWidth - countWidth - 22),
          x + 11,
          top + 15
        );
        ctx.font = font(600, 8);
        ctx.fillStyle = palette.muted;
        ctx.textAlign = 'right';
        ctx.fillText(ellipsize(ctx, countText, columnWidth / 2), x + columnWidth - 8, top + 15);
        ctx.textAlign = 'left';
      });
      this.y = top + headerHeight;
    };

    const drawCard = (combo, x, y, tone) => {
      const { ctx } = this;
      ctx.fillStyle = palette.surface;
      roundRect(ctx, x, y, columnWidth, cardHeight, 7);
      ctx.fill();
      ctx.strokeStyle = palette.line;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = tone;
      roundRect(ctx, x + 7, y + 6, 24, 14, 4);
      ctx.fill();
      ctx.fillStyle = palette.onAccent;
      ctx.font = font(800, 9);
      ctx.textAlign = 'center';
      ctx.fillText(ellipsize(ctx, `#${combo.rank ?? ''}`, 22), x + 19, y + 16);
      ctx.font = font(800, 11);
      ctx.fillStyle = palette.text;
      ctx.textAlign = 'right';
      ctx.fillText(ellipsize(ctx, String(combo.score ?? ''), 50), x + columnWidth - 8, y + 17);
      ctx.textAlign = 'left';

      const total = size * 3 + portraitGap * 2;
      const startX = x + (columnWidth - total) / 2;
      (combo.heroes || []).slice(0, 3).forEach((hero, heroIndex) => {
        const px = startX + heroIndex * (size + portraitGap);
        const py = y + 24;
        drawPortrait(ctx, combo.portraits?.[heroIndex], px, py, size, palette);
        if (combo.skins?.[heroIndex]) drawSkinBadge(ctx, px + size - 4, py + 4, palette);
        ctx.font = font(600, 7.5);
        ctx.textAlign = 'center';
        ctx.fillStyle = palette.text;
        wrapLines(ctx, hero, size + portraitGap - 1, 2).forEach((line, lineIndex) => {
          ctx.fillText(line, px + size / 2, py + size + 9 + lineIndex * 8.5);
        });
        ctx.textAlign = 'left';
      });
    };

    const rows = Math.max(0, ...groups.map((group) => group.combos.length));
    drawHeaders();
    for (let row = 0; row < rows; row += 1) {
      if (this.y + cardHeight > this.bottom) {
        this.newPage();
        drawHeaders();
      }
      const top = this.y;
      groups.forEach((group, index) => {
        const combo = group.combos[row];
        if (!combo) return;
        drawCard(combo, columnX(index), top, palette.troops[group.troop] || palette.accent);
      });
      this.y = top + cardHeight + cardGap;
    }
    this.y += 4;
    return this.y;
  }

  /** Hero entries in three columns: portrait, name, the key stats. */
  heroEntries(rows, portraits = []) {
    const palette = this.palette;
    const columns = 3;
    const gap = 10;
    const entryWidth = (this.width - gap * (columns - 1)) / columns;
    const entryHeight = 54;
    const size = 40;
    for (let index = 0; index < rows.length; index += columns) {
      const slice = rows.slice(index, index + columns);
      const top = this.ensure(entryHeight);
      // A row group that does not fit moves to the next page; draw there.
      const { ctx } = this;
      slice.forEach((row, column) => {
        const x = this.left + column * (entryWidth + gap);
        drawPortrait(ctx, portraits[index + column], x, top, size, palette);
        const textX = x + size + 8;
        const textWidth = entryWidth - size - 8;
        ctx.textAlign = 'left';
        ctx.fillStyle = palette.text;
        ctx.font = font(700, 11);
        ctx.fillText(ellipsize(ctx, cellText(row[0], this.copy), textWidth), textX, top + 12);
        ctx.font = font(500, 9);
        ctx.fillStyle = palette.muted;
        ctx.fillText(
          ellipsize(
            ctx,
            [row[1], row[2], row[3]].filter((value) => !isBlank(value)).join(' · '),
            textWidth
          ),
          textX,
          top + 26
        );
        ctx.fillText(
          ellipsize(
            ctx,
            [row[4], row[5]].filter((value) => !isBlank(value)).join(' · '),
            textWidth
          ),
          textX,
          top + 38
        );
      });
      this.y = top + entryHeight;
    }
    return this.y;
  }

  /** Skin tiles: portrait, skin name, type and tier. */
  skinTiles(rows, portraits = []) {
    const palette = this.palette;
    const columns = 6;
    const gap = 8;
    const tileWidth = (this.width - gap * (columns - 1)) / columns;
    const tileHeight = 82;
    const size = 42;
    for (let index = 0; index < rows.length; index += columns) {
      const slice = rows.slice(index, index + columns);
      const top = this.ensure(tileHeight);
      const { ctx } = this;
      slice.forEach((row, column) => {
        const x = this.left + column * (tileWidth + gap);
        drawPortrait(
          ctx,
          portraits[index + column],
          x + (tileWidth - size) / 2,
          top,
          size,
          palette
        );
        ctx.textAlign = 'center';
        ctx.fillStyle = palette.text;
        ctx.font = font(600, 8);
        wrapLines(ctx, cellText(row[1], this.copy), tileWidth, 2).forEach((line, lineIndex) => {
          ctx.fillText(line, x + tileWidth / 2, top + size + 10 + lineIndex * 9);
        });
        ctx.fillStyle = palette.muted;
        ctx.font = font(500, 8);
        ctx.fillText(
          ellipsize(
            ctx,
            [row[2], row[3]].filter((value) => !isBlank(value)).join(' · '),
            tileWidth
          ),
          x + tileWidth / 2,
          top + tileHeight - 4
        );
        ctx.textAlign = 'left';
      });
      this.y = top + tileHeight;
    }
    return this.y;
  }

  /** Height of one table strip: header, rows and, on the last strip, the total. */
  static stripHeight(rows, footer) {
    return TABLE_HEAD + rows * TABLE_ROW + (footer ? TABLE_ROW : 0);
  }

  /** Long text wraps instead of being cut: the lines per cell and each row's height. */
  #layRows(table) {
    const { ctx } = this;
    table.lines = table.rows.map((row) =>
      isGroupRow(row)
        ? []
        : table.columns.map((column, index) => {
            const text = cellText(row[index], this.copy);
            if (column?.align === 'num') return [text];
            ctx.font = font(index === 0 ? 700 : 500, 10);
            return wrapLines(ctx, text, table.widths[index] - CELL_PAD * 1.4, 9);
          })
    );
    table.heights = table.lines.map(
      (cells) => TABLE_ROW + (Math.max(1, ...cells.map((lines) => lines.length)) - 1) * 12.5
    );
  }

  /** Draw rows [from, to) of a table in a box; returns the height used. */
  #tableStrip(table, x, top, width, from, to, withFooter) {
    const { columns, rows, widths, footer } = table;
    if (!table.heights) this.#layRows(table);
    const { ctx, palette } = this;
    const drawRow = (values, y, { head = false, strong = false, lines = null } = {}) => {
      let cursor = this.rtl ? x + width : x;
      columns.forEach((column, index) => {
        const cell = widths[index];
        const start = this.rtl ? cursor - cell : cursor;
        const numeric = column?.align === 'num';
        const right = numeric !== this.rtl;
        ctx.textAlign = right ? 'right' : 'left';
        const blank = values[index] === null || values[index] === undefined;
        ctx.font = head ? font(700, 9.5) : font(strong || index === 0 ? 700 : 500, 10);
        if (head) ctx.fillStyle = palette.warm;
        else if (strong) ctx.fillStyle = palette.accent;
        else ctx.fillStyle = blank ? palette.muted : palette.text;
        const text = head ? String(column?.label ?? '') : cellText(values[index], this.copy);
        const textX = right ? start + cell - CELL_PAD : start + CELL_PAD;
        (lines?.[index] || [text]).forEach((line, lineIndex) => {
          ctx.fillText(
            ellipsize(ctx, line, cell - CELL_PAD * 1.4),
            textX,
            y + (head ? 15 : 14) + lineIndex * 12.5
          );
        });
        cursor += this.rtl ? -cell : cell;
      });
      ctx.textAlign = 'left';
    };
    const height =
      Sheet.stripHeight(0, withFooter && footer) +
      table.heights.slice(from, to).reduce((all, value) => all + value, 0);
    ctx.fillStyle = palette.surface;
    ctx.fillRect(x, top, width, height);
    ctx.fillStyle = palette.raised;
    ctx.fillRect(x, top, width, TABLE_HEAD);
    drawRow([], top, { head: true });
    let y = top + TABLE_HEAD;
    for (let index = from; index < to; index += 1) {
      const row = rows[index];
      const rowHeight = table.heights[index];
      if (isGroupRow(row)) {
        ctx.fillStyle = palette.raised;
        ctx.fillRect(x, y, width, TABLE_ROW);
        ctx.font = font(700, 10);
        ctx.fillStyle = palette.accent;
        ctx.textAlign = this.rtl ? 'right' : 'left';
        ctx.fillText(
          ellipsize(ctx, row.group, width - CELL_PAD * 2),
          this.rtl ? x + width - CELL_PAD : x + CELL_PAD,
          y + 14
        );
        ctx.textAlign = 'left';
      } else if (row.length && row.every((value) => value === null || value === undefined)) {
        // Nothing recorded at all: say so once, not in every column.
        drawRow([row[0], ...row.slice(1).map(() => '')], y);
      } else {
        if ((index - from) % 2) {
          ctx.fillStyle = palette.zebra;
          ctx.fillRect(x, y, width, rowHeight);
        }
        drawRow(row, y, { lines: table.lines[index] });
      }
      ctx.fillStyle = palette.line;
      ctx.fillRect(x, y + rowHeight - 0.5, width, 0.5);
      y += rowHeight;
    }
    if (withFooter && footer) {
      ctx.fillStyle = palette.totalFill;
      ctx.fillRect(x, y, width, TABLE_ROW);
      drawRow(footer, y, { strong: true });
    }
    return height;
  }

  /** What a table needs before it is placed. */
  measureTable(block) {
    const columns = block.columns || [];
    const rows = block.rows || [];
    const all = block.footer ? [...rows, block.footer] : rows;
    const natural = naturalWidths(this.ctx, columns, all, this.copy);
    return {
      columns,
      rows,
      footer: block.footer,
      natural,
      need: natural.reduce((a, b) => a + b, 0),
    };
  }

  /**
   * A table over the full width of the sheet. A narrow one with many rows runs in
   * two or three strips side by side instead of leaving the rest of the page
   * empty; the header repeats on every strip and page.
   */
  dataTable(block) {
    const table = this.measureTable(block);
    const { rows, footer } = table;
    const gap = 14;
    const fits = Math.floor((this.width + gap) / (table.need + gap));
    const strips = rows.length > 14 ? Math.max(1, Math.min(3, fits)) : 1;
    const width = (this.width - gap * (strips - 1)) / strips;
    table.widths = fitWidths(table.natural, table.columns, width);
    this.#layRows(table);
    const { heights } = table;
    const foot = footer ? TABLE_ROW : 0;
    const sum = (start, end) => heights.slice(start, end).reduce((all, value) => all + value, 0);
    let from = 0;
    while (from < rows.length) {
      this.ensure(TABLE_HEAD + Math.min(sum(from, from + 4) + foot, 110));
      const space = this.bottom - this.y - TABLE_HEAD;
      // Fill the page, or balance the strips when what is left fits on it.
      const target = Math.min(
        space,
        Math.ceil((sum(from) + foot) / strips / TABLE_ROW) * TABLE_ROW
      );
      const top = this.y;
      let tallest = 0;
      for (let strip = 0; strip < strips && from < rows.length; strip += 1) {
        let to = from;
        let used = 0;
        while (to < rows.length && used + heights[to] <= target + 0.5) {
          used += heights[to];
          to += 1;
        }
        if (to === from) to += 1;
        // A group title never ends a strip.
        while (to < rows.length && to - from > 1 && isGroupRow(rows[to - 1])) to -= 1;
        const last = to === rows.length && used + foot <= space;
        const x = this.rtl
          ? this.left + this.width - width - strip * (width + gap)
          : this.left + strip * (width + gap);
        tallest = Math.max(tallest, this.#tableStrip(table, x, top, width, from, to, last));
        from = to;
        if (from === rows.length && footer && !last) {
          this.newPage();
          this.y += this.#tableStrip(table, this.left, this.y, width, from, from, true) + 10;
          return this.y;
        }
      }
      this.y = top + tallest;
      if (from < rows.length) this.newPage();
    }
    this.y += 10;
    return this.y;
  }

  /** Bulleted lines, wrapped to the column. */
  #listLines(block, width) {
    this.ctx.font = font(500, 10);
    return (block.items || []).map((item) => wrapLines(this.ctx, item, width - 34, 4));
  }

  blockHeight(block, width) {
    if (block.type === 'list') {
      const lines = this.#listLines(block, width).reduce((all, item) => all + item.length, 0);
      return (block.title ? 18 : 0) + lines * 14 + (block.items || []).length * 3 + 18;
    }
    return Sheet.stripHeight(block.rows.length, block.footer);
  }

  drawBlock(block, x, top, width) {
    const { ctx, palette } = this;
    if (block.type !== 'list') {
      const table = this.measureTable(block);
      table.widths = fitWidths(table.natural, table.columns, width);
      return this.#tableStrip(table, x, top, width, 0, table.rows.length, true);
    }
    const height = this.blockHeight(block, width);
    const edge = this.rtl ? x + width - 12 : x + 12;
    const dir = this.rtl ? -1 : 1;
    ctx.fillStyle = palette.surface;
    ctx.fillRect(x, top, width, height);
    ctx.textAlign = this.rtl ? 'right' : 'left';
    let y = top + 20;
    if (block.title) {
      ctx.font = font(700, 9.5);
      ctx.fillStyle = palette.warm;
      ctx.fillText(ellipsize(ctx, block.title, width - 24), edge, y);
      y += 18;
    }
    for (const lines of this.#listLines(block, width)) {
      ctx.fillStyle = palette.accent;
      ctx.beginPath();
      ctx.arc(edge + dir * 2.5, y - 3.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = palette.text;
      ctx.font = font(500, 10);
      for (const line of lines) {
        ctx.fillText(line, edge + dir * 12, y);
        y += 14;
      }
      y += 3;
    }
    ctx.textAlign = 'left';
    return height;
  }

  /**
   * Subsections that fit half a page wide run in two columns, each into the
   * shorter one. False when the group is taller than a page: it prints one by one.
   */
  halvesHeight(entries) {
    const width = (this.width - 16) / 2;
    const heights = [0, 0];
    entries.forEach((entry) => {
      heights[heights[1] < heights[0] ? 1 : 0] += this.stackHeight(entry.blocks, width) + 32;
    });
    const height = Math.max(...heights);
    return height > this.bottom - SHEET.margin - 28 ? 96 : height;
  }

  halves(entries) {
    const gap = 16;
    const width = (this.width - gap) / 2;
    const heights = [0, 0];
    const placed = entries.map((entry) => {
      const column = heights[1] < heights[0] ? 1 : 0;
      const top = heights[column];
      heights[column] += this.stackHeight(entry.blocks, width) + 32;
      return { ...entry, column, top };
    });
    const height = Math.max(...heights);
    if (height > this.bottom - SHEET.margin - 28) return false;
    if (this.y + height > this.bottom) this.newPage();
    const base = this.y;
    placed.forEach(({ title, blocks, column, top }) => {
      const { ctx, palette } = this;
      const slot = this.rtl ? 1 - column : column;
      const x = this.left + slot * (width + gap);
      ctx.font = font(700, 11);
      ctx.fillStyle = palette.accent;
      ctx.textAlign = this.rtl ? 'right' : 'left';
      ctx.fillText(ellipsize(ctx, title, width), this.rtl ? x + width : x, base + top + 11);
      ctx.textAlign = 'left';
      let y = base + top + 20;
      for (const block of blocks) y += this.drawBlock(block, x, y, width) + 8;
    });
    this.y = base + height;
    return true;
  }

  stackHeight(blocks, width) {
    return blocks.reduce((all, block) => all + this.blockHeight(block, width) + 8, 0);
  }

  fitsHalf(blocks) {
    const width = (this.width - 16) / 2;
    return (
      blocks.every((block) => block.type === 'list' || this.measureTable(block).need <= width) &&
      this.stackHeight(blocks, width) < 420
    );
  }
}

/** Combo rows carry the lane's per-hero skin requirements alongside the data. */
function comboEntries(table) {
  const skinFlags = table.skinFlags || [];
  const portraits = table.portraits || [];
  return (table.rows || []).map((row, index) => ({
    rank: row[0],
    score: row[4],
    heroes: [row[1], row[2], row[3]],
    skins: skinFlags[index] || [],
    portraits: (portraits[index] || []).map((href) => href),
  }));
}

/** Combos tables as troop columns, with portraits resolved and skin marks in place. */
function drawComboColumns(sheet, blocks, images) {
  sheet.comboColumns(
    blocks.map((block) => ({
      troop: block.troop,
      heading: block.heading || '',
      count: block.count || '',
      combos: comboEntries(block).map((entry) => ({
        ...entry,
        portraits: entry.portraits.map((href) => images.get(href) || null),
      })),
    }))
  );
}

/** Group a combos table into rows of four, with the skin marks in place. */
function drawComboTable(sheet, table, images) {
  const entries = comboEntries(table);
  for (let index = 0; index < entries.length; index += 4) {
    sheet.comboRow(
      entries.slice(index, index + 4).map((entry) => ({
        ...entry,
        portraits: entry.portraits.map((href) => images.get(href) || null),
      }))
    );
  }
}

function tableBlocks(doc) {
  const blocks = [];
  for (const section of doc.sections || []) {
    const own = (section.blocks || []).filter((block) => block.type === 'table');
    const subs = [];
    for (const sub of section.subsections || []) {
      for (const block of sub.blocks || []) {
        if (block.type === 'table' || block.type === 'list') {
          subs.push({ block, title: sub.title, sub });
        }
      }
    }
    const hasRows = (block) => (block.rows || block.items || []).length > 0;
    if (own.some(hasRows) || subs.some((entry) => hasRows(entry.block))) {
      blocks.push({
        section,
        own: own.filter(hasRows),
        subs: subs.filter((entry) => hasRows(entry.block)),
      });
    }
  }
  return blocks;
}

/** True when a model carries at least one row worth drawing. */
export function documentHasContent(doc) {
  return tableBlocks(doc).some(({ own, subs }) =>
    [...own, ...subs.map((entry) => entry.block)].some(
      // A static reference table is not a sign that the reader chose anything.
      (block) => !block.static && (block.rows || block.items || []).length
    )
  );
}

/** Every portrait URL a document wants drawn. */
export function portraitUrls(doc) {
  const urls = [];
  for (const { own, subs } of tableBlocks(doc)) {
    for (const block of [...own, ...subs.map((entry) => entry.block)]) {
      for (const list of block.portraits || []) {
        if (Array.isArray(list)) {
          for (const href of list) if (typeof href === 'string' && href) urls.push(href);
        } else if (typeof list === 'string' && list) {
          urls.push(list);
        }
      }
    }
  }
  return [...new Set(urls)];
}

/**
 * Render a hub document model into A4 portrait page canvases.
 *
 * @param {object} options
 * @param {object} options.doc  the hub builder's document model
 * @param {object} options.copy hub PDF copy for the current language
 * @param {'dark'|'light'} [options.theme]
 * @param {string} [options.siteUrl]
 * @param {Map<string, CanvasImageSource>} [options.images] portrait URL -> image
 * @param {CanvasImageSource|null} [options.logo]
 * @returns {HTMLCanvasElement[]}
 */
export function renderHubPages({
  doc,
  copy,
  theme = 'dark',
  siteUrl = '',
  images = new Map(),
  logo = null,
  rtl = false,
  preview = false,
  onPage = null,
  total = 0,
}) {
  const palette = SHEET_PALETTES[SHEET_THEMES.includes(theme) ? theme : 'dark'];
  const sheet = new Sheet(palette, {
    title: doc.title,
    scope: sheetScope(doc),
    siteUrl,
    logo,
    copy,
    rtl,
    preview,
    onPage,
    total,
  });
  // Portraits arrive as URLs; the layouts draw images, so resolve them once.
  const resolve = (list) =>
    (list || []).map((href) =>
      typeof href === 'string' ? images.get(href) || null : href || null
    );

  for (const { section, own, subs } of tableBlocks(doc)) {
    // Short subsections run in two columns, on the same page as their section title.
    const grouped = [];
    for (const { block, title, sub } of subs) {
      const last = grouped.at(-1);
      if (last?.sub === sub) last.blocks.push(block);
      else grouped.push({ sub, title, blocks: [block] });
    }
    const plain = (entry) => entry.blocks.every((block) => !block.presentation);
    const half =
      grouped.length > 1 && grouped.every((entry) => plain(entry) && sheet.fitsHalf(entry.blocks));
    sheet.heading(section.title, {
      keepWith: half && !own.length ? sheet.halvesHeight(grouped) : 96,
    });
    for (const block of own) {
      if (block.presentation === 'hero-combos') drawComboTable(sheet, block, images);
      else if (block.presentation === 'hero-list')
        sheet.heroEntries(block.rows, resolve(block.portraits));
      else if (block.presentation === 'hero-skins')
        sheet.skinTiles(block.rows, resolve(block.portraits));
      else {
        sheet.dataTable(block);
      }
    }
    // Several troop groups of combos print as side-by-side columns.
    if (subs.length > 1 && subs.every(({ block }) => block.presentation === 'hero-combos')) {
      drawComboColumns(
        sheet,
        subs.map(({ block }) => block),
        images
      );
      continue;
    }
    if (half && sheet.halves(grouped)) continue;
    for (const { block, title } of subs) {
      const tone = block.troop ? palette.troops[block.troop] : palette.accent;
      sheet.label(title, { color: tone || palette.accent, size: 11, gap: 5, keepWith: 96 });
      if (block.presentation === 'hero-combos') drawComboTable(sheet, block, images);
      else if (block.presentation === 'hero-list')
        sheet.heroEntries(block.rows, resolve(block.portraits));
      else if (block.presentation === 'hero-skins')
        sheet.skinTiles(block.rows, resolve(block.portraits));
      else if (block.type === 'list') {
        sheet.ensure(sheet.blockHeight(block, sheet.width));
        sheet.y += sheet.drawBlock(block, sheet.left, sheet.y, sheet.width) + 10;
      } else sheet.dataTable(block);
    }
  }

  return sheet.finish();
}

/** Portraits, loaded cross-origin clean so the canvas is never tainted. */
export async function loadPortraits(urls, { timeout = 15000 } = {}) {
  const images = new Map();
  const list = [...new Set((urls || []).filter(Boolean))];
  await Promise.all(
    list.map(
      (url) =>
        new Promise((resolve) => {
          if (typeof Image === 'undefined') return resolve();
          const image = new Image();
          image.crossOrigin = 'anonymous';
          let settled = false;
          const done = () => {
            if (settled) return;
            settled = true;
            if (image.naturalWidth) images.set(url, image);
            resolve();
          };
          image.onload = done;
          image.onerror = done;
          setTimeout(done, timeout);
          image.src = url;
        })
    )
  );
  return images;
}

/** The logo lockup image the header draws. */
export async function loadLogo(url) {
  if (!url || typeof Image === 'undefined') return null;
  return new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = url;
  });
}

/** Stack pages into tall sheets, split before a browser refuses the canvas. */
export function stitchPages(
  canvases,
  { maxHeight = SHEET.maxPngHeight, background = '#ffffff' } = {}
) {
  if (!canvases.length) return [];
  const width = canvases[0].width;
  const pageHeight = canvases[0].height;
  const sheets = [];
  let stack = [];
  let height = 0;
  const flush = () => {
    if (!stack.length) return;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
    let y = 0;
    for (const page of stack) {
      ctx.drawImage(page, 0, y);
      y += page.height;
    }
    sheets.push(canvas);
    stack = [];
    height = 0;
  };
  for (const page of canvases) {
    if (height + pageHeight > maxHeight) flush();
    stack.push(page);
    height += pageHeight;
  }
  flush();
  return sheets;
}

/** One page as JPEG bytes, ready for the PDF writer. Synchronous, so the canvas can go. */
export function pageToJpeg(canvas, quality = 0.86) {
  const encoded = canvas.toDataURL('image/jpeg', quality).split(',')[1];
  if (!encoded) throw new Error('The page image could not be encoded.');
  return {
    bytes: Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0)),
    width: canvas.width,
    height: canvas.height,
  };
}

/** PNG blobs for the stacked sheet images. */
export async function pagesToPng(canvases) {
  const blobs = [];
  for (const canvas of canvases) {
    const blob = await new Promise((resolve) =>
      canvas.toBlob((value) => resolve(value), 'image/png')
    );
    if (!blob) throw new Error('The sheet image could not be encoded.');
    blobs.push(blob);
  }
  return blobs;
}
