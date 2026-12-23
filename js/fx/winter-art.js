/**
 * The winter scene's drawings: the snow bank along the hub's tab bar and its
 * snowman. Flat hand-drawn SVG in the style of the site's dragon
 * (js/assistant-mark.js), coloured by css/winter-scene.css. No text, no ids.
 */

// Seeded waves, so the drifts look uneven but never jump about when the bar is
// measured again. The result runs from about 0.3 to 1.
const drift = (x, phase) =>
  0.65 +
  0.17 * Math.sin(x / 67 + phase) +
  0.13 * Math.sin(x / 29 + phase * 2.3) +
  0.05 * Math.sin(x / 13 + phase * 4.1);

const point = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;

// Curves through the midpoints of a line of points keep every bump soft.
function softLine(points) {
  let path = '';
  for (let index = 1; index < points.length - 1; index += 1) {
    const [x, y] = points[index];
    const [nextX, nextY] = points[index + 1];
    path += `Q${point(x, y)} ${point((x + nextX) / 2, (y + nextY) / 2)}`;
  }
  return `${path}L${point(...points.at(-1))}`;
}

// The ends need close points, or the round corner turns into a straight cut.
const END_POINTS = [0, 0.5, 2, 5, 9, 14];

function samplePoints(width) {
  const step = Math.max(6, Math.min(12, width / 40));
  const count = Math.max(4, Math.round((width - 40) / step));
  const middle = Array.from({ length: count + 1 }, (_, i) => 20 + ((width - 40) * i) / count);
  return [...END_POINTS, ...middle, ...END_POINTS.map((x) => width - x).reverse()];
}

/**
 * A snow bank `width` wide. y = 0 is the edge the snow lies on and snow piles
 * towards negative y. `depthAt(x)` is the most snow there is room for. It
 * rounds off over the bar's corners and hangs up to 4px over its edge; `hang`
 * = 0 keeps the underside flat, for the drift behind. Returns the closed
 * outline (`fill`) and its upper edge alone (`crest`).
 */
export function snowBankPath(width, depthAt, phase = 0, hang = 1) {
  const top = [];
  const under = [];
  for (const x of samplePoints(width)) {
    const near = Math.min(1, Math.min(x, width - x) / 20);
    const taper = Math.sqrt(near * (2 - near));
    const drop = 5.5 * (1 - taper);
    const sag = 1.9 + 1.2 * Math.sin(x / 19 + phase * 3) + 0.9 * Math.sin(x / 47 + phase);
    top.push([x, drop - depthAt(x) * drift(x, phase) * taper]);
    under.unshift([x, drop + sag * hang * taper]);
  }
  const crest = `M${point(...top[0])}${softLine(top)}`;
  return { crest, fill: `${crest}L${point(...under[0])}${softLine(under)}Z` };
}

/** The snowman's own box, in SVG units. His feet are at y = 76, inside the snow. */
export const SNOWMAN_BOX = Object.freeze({ width: 72, height: 78 });

const part = (name, body) => `<g class="winter-part winter-part--${name}">${body}</g>`;

// A small king for a castle game: gold crown, sky-blue scarf, and the crest's
// blue and gold on his shield. He is built from the ground up, in this order.
export const SNOWMAN_MARKUP =
  part(
    'body',
    '<ellipse class="ws-snow" cx="35" cy="59" rx="20" ry="18"/>' +
      '<path class="ws-shade" d="M50.5 47.6c7.3 8.3 6.2 22.4-5.5 27.3-6.7 2.9-15.4 2.6-21-.6 9.5 1.2 18.5-1.3 23-7.9 4-5.9 4.9-12.3 3.5-18.8z"/>'
  ) +
  part(
    'buttons',
    '<circle class="ws-coal" cx="36.5" cy="54" r="1.7"/><circle class="ws-coal" cx="37" cy="62" r="1.7"/>'
  ) +
  part(
    'twig',
    '<path class="ws-twig" d="M18.5 53C13 50 9.5 45 7.5 38.5M10.3 44.5 4.5 43M8.6 41l3.9-4.2"/>'
  ) +
  part(
    'head',
    '<circle class="ws-snow" cx="34" cy="30" r="13.5"/>' +
      '<path class="ws-shade" d="M44.2 21.2c4.6 5.3 4.3 14.2-1.2 18.9-4.6 3.9-11.3 4.3-16 1.3 7 .5 12.9-1.5 15.7-6.9 2.3-4.4 2.6-9 1.5-13.3z"/>'
  ) +
  part(
    'face',
    '<circle class="ws-coal" cx="27.5" cy="27.5" r="1.9"/><circle class="ws-coal" cx="37" cy="27.5" r="1.9"/>' +
      '<path class="ws-smile" d="M27.5 36.5c2.6 2.3 6.7 2.4 9.5.3"/>' +
      '<path class="ws-carrot" d="M32.6 29.2c2 .4 2.5 3 .8 4.1-3.9.9-8.2 1-13.2.2 3.8-2.3 8-3.8 12.4-4.3z"/>'
  ) +
  part(
    'scarf',
    '<path class="ws-scarf-dark" d="M24.5 44.5l7 1.5-1.5 16.5-8-1.8z"/>' +
      '<path class="ws-scarf-stripe" d="M23.7 51.3l7.2 1.5-.3 3-7.4-1.6z"/>' +
      '<path class="ws-scarf" d="M20.7 38.7c8.2 4.6 18.6 4.6 26.8 0 2 1.8 2.5 4.3 1.2 6.6-8.6 5-20.7 5-29.3 0-1.2-2.3-.7-4.8 1.3-6.6z"/>'
  ) +
  part(
    'shield',
    '<path class="ws-gold" d="M58 47.5c3.2 1.9 6.3 2.7 9.8 2.7.5 9.3-2.4 16-9.8 20-7.4-4-10.3-10.7-9.8-20 3.5 0 6.6-.8 9.8-2.7z"/>' +
      '<path class="ws-crest" d="M58 50.3c2.5 1.3 4.7 1.9 7.4 2.1.1 7-2.3 11.9-7.4 15-5.1-3.1-7.5-8-7.4-15 2.7-.2 4.9-.8 7.4-2.1z"/>' +
      '<path class="ws-gold" d="M56.9 52.5h2.2v4.8h4.7v2.2h-4.7v5.3h-2.2v-5.3h-4.7v-2.2h4.7z"/>'
  ) +
  part(
    'crown',
    '<g transform="rotate(7 35 18)"><path class="ws-gold" d="M23.5 19.5 21.3 6.8l7 4.9L34.5 3l6.2 8.7 7-4.9-2.2 12.7c-6.9 2.7-15.1 2.7-22 0z"/>' +
      '<path class="ws-gold-dark" d="M23.2 16.4c7.2 2.5 15.4 2.5 22.6 0l-.5 3.2c-6.9 2.6-14.7 2.6-21.6 0z"/>' +
      '<circle class="ws-gem" cx="34.5" cy="13.3" r="2"/></g>'
  );
