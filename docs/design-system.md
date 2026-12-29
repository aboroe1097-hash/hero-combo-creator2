# Design system

The rules behind every margin, frame and corner in the toolkit. They borrow from everyday things, so nobody has to stop and think about them. `tests/unit/design-scale.test.mjs` checks the space, corner, type and icon rules below.

## Four rules

1. **A ruler has fixed marks.** Space comes from one scale. If a value is not on it, use the nearest one that is.
2. **Drawers fit the cabinet.** A corner inside a frame is the frame's corner less the gap between them: 14px outside, 4px gap, 10px inside.
3. **One frame per picture.** A group gets one border. Inside it, groups are parted by space and at most one line, never by another box.
4. **A handle looks like a handle.** Only things you can press have a border and a fill like a button. Notes and counts are plain text.

## Space

`0 1 2 4 6 8 10 12 14 16 18 20 24`, then every multiple of 4. Prefer the named steps in new work.

| Token | Value | Use it for |
|---|---|---|
| `--ff-space-1` | 4px | Inside a tray of tabs, icon to its count |
| `--ff-space-2` | 8px | Between buttons in a row, label to its field |
| `--ff-space-3` | 12px | Inside a small card, between cards on a phone |
| `--ff-space-4` | 16px | Inside a card, between cards on a computer |
| `--ff-space-5` | 24px | Between unrelated groups |
| `--ff-space-6` | 32px | Between sections of a page |

Closer means related. The gap between two groups is always larger than the gaps inside them.

**Page edge.** On a phone the header and the bottom bar sit 8px from the screen edge and all content sits 16px from it. The shell sets both, so a hub or tool adds no side padding of its own.

## Corners

| Part | Modern token | Value |
|---|---|---|
| Frame: a card on the page, dialog, sheet | `--pn-r-xl` | 14px |
| Inside a frame: row, tile, tray of tabs | `--pn-r-lg` | 10px |
| Control: button, field, tab | `--pn-r-md` | 8px |
| Small tag, key hint | `--pn-r-sm` | 6px |
| Pill: count, status, switch | | 999px |

## Borders

One 1px line, `--pn-border`. Use `--pn-border-strong` for hover and for a button that sits on a raised bar. Use `--pn-accent-line` only for what is selected. Colour never marks a border for decoration.

## Buttons

One filled button per group: the thing most people came to do. The rest are outlined. An action that removes work keeps the outline and uses red text. A control is at least 44px tall on a phone.

## Type

One font, Sora, from `fonts/` on our own site. Arabic pages add IBM Plex Sans Arabic; other pages never load it. Cyrillic letters use Onest, which loads only when a page shows some. All are set by `--ff-font-ui`, so no rule names a font. Digits all have the same width, so numbers line up in columns without a second font.

| Size | Use it for |
|---|---|
| 12px | Labels, counts, buttons in dense tools. Nothing is smaller. |
| 14px | Fields, secondary text |
| 16px | Reading text, card titles |
| 20px | Section titles, key numbers |
| 24px | Page titles on a phone |
| 32px | Page titles on a computer |

A title may slide between two of these sizes with the screen width (`clamp()`), but starts and ends on one.

Three weights: 400 to read, 600 for labels and buttons, 700 for titles and key numbers.

If 12px text does not fit, shorten the words, let them wrap or give them room. Do not shrink them.

## Icons

One outline set on a 24 by 24 grid: `fill="none"`, `stroke="currentColor"`, `stroke-width="1.75"`, round caps and joins. Show them at 16, 20 or 24px. The dots of the More icon are the one exception, at width 3.

- Every tool has an icon of its own. Two tools never share one.
- An action keeps one icon everywhere: search, close, check, sun, moon, person.
- Brand logos, game art, charts, the arrows of a tech tree and the Velo mark are not icons and keep their own drawing.

| Tool | Icon |
|---|---|
| Heroes & Combos | Two people |
| Research & Towers | Flask |
| Class Development | Bars |
| DM Materials | Shield with armour bands |
| VTS Eden | Folded map |
| Strife over Dragon | Crossed swords |
| VTS Admin | Padlock |
| Arcade | Game pad |
| Battle Simulator | Target |
