// Hit-value buckets for the Admin analytics histogram.
//
// The buckets used to be fixed at "below 5K" ... "100K+", while demolition hits
// run into the millions, so every hit landed in the last bar (2026-11-27
// audit). The edges now follow the data: 1-2.5-5 steps from the smallest hit
// up to just above the largest. When that span needs more than MAX_BUCKETS
// bars, the lowest steps fold into one "< X" bar.

const STEPS = [1, 2.5, 5];
const MAX_BUCKETS = 8;

function compact(value) {
  if (value >= 1e9) return `${+(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `${+(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `${+(value / 1e3).toFixed(2)}K`;
  return String(+value.toFixed(2));
}

/** Largest 1-2.5-5 step that is <= value (value > 0). */
function stepAtOrBelow(value) {
  let magnitude = 10 ** Math.floor(Math.log10(value));
  // Guard float error in log10 (e.g. 1000 -> 2.9999999).
  if (magnitude * 10 <= value) magnitude *= 10;
  return STEPS.map((step) => step * magnitude)
    .filter((edge) => edge <= value)
    .at(-1);
}

/** Next 1-2.5-5 step after `edge`. */
function nextStep(edge) {
  const magnitude = 10 ** Math.floor(Math.log10(edge) + 1e-9);
  const step = Math.round((edge / magnitude) * 10) / 10;
  if (step < 2.5) return 2.5 * magnitude;
  if (step < 5) return 5 * magnitude;
  return 10 * magnitude;
}

/**
 * Bucket edges for positive hits between `minValue` and `maxValue`: every
 * 1-2.5-5 step from the one at or below the smallest hit to the first one above
 * the largest.
 */
export function hitValueEdges(minValue, maxValue = minValue) {
  const min = Number(minValue);
  const max = Number(maxValue);
  if (!Number.isFinite(min) || !Number.isFinite(max) || min <= 0 || max < min) return [];
  const edges = [stepAtOrBelow(min)];
  while (edges.at(-1) <= max) edges.push(nextStep(edges.at(-1)));
  return edges;
}

/**
 * [{ label, min, max }] for the given values; the first bucket starts at 0 and
 * the last ends at Infinity so every positive value has a bucket. Labels are
 * language-neutral ("< 10K", "250K–500K").
 */
export function hitValueBuckets(values) {
  const positives = (values || []).map(Number).filter((value) => value > 0 && value < Infinity);
  if (!positives.length) return [];
  let edges = hitValueEdges(Math.min(...positives), Math.max(...positives));
  let folded = false;
  if (edges.length - 1 > MAX_BUCKETS) {
    edges = edges.slice(-MAX_BUCKETS);
    folded = true;
  }
  const buckets = [];
  if (folded) buckets.push({ label: `< ${compact(edges[0])}`, min: 0, max: edges[0] });
  for (let index = 0; index < edges.length - 1; index += 1) {
    buckets.push({
      label: `${compact(edges[index])}–${compact(edges[index + 1])}`,
      min: edges[index],
      max: edges[index + 1],
    });
  }
  buckets[0].min = 0;
  buckets.at(-1).max = Infinity;
  return buckets;
}
