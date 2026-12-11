import assert from 'node:assert/strict';
import test from 'node:test';
import { hitValueBuckets, hitValueEdges } from '../../js/hit-distribution.js';

const bucketOf = (buckets, value) => buckets.find((b) => value >= b.min && value < b.max).label;

test('million-scale hits spread across buckets instead of one bar', () => {
  const hits = [360_000, 600_000, 1_100_000, 1_820_000, 2_440_000];
  const buckets = hitValueBuckets(hits);
  assert.deepEqual(
    buckets.map((b) => b.label),
    ['250K–500K', '500K–1M', '1M–2.5M']
  );
  assert.equal(new Set(hits.map((value) => bucketOf(buckets, value))).size, 3);
});

test('a wide spread folds the smallest steps into one "<" bar', () => {
  const hits = [1_200, 7_000, 40_000, 300_000, 900_000, 2_440_000];
  const labels = hitValueBuckets(hits).map((b) => b.label);
  assert.equal(labels.length, 8);
  assert.equal(labels[0], '< 10K');
  assert.equal(labels.at(-1), '1M–2.5M');
});

test('small hits keep a small scale and the buckets cover every positive value', () => {
  const buckets = hitValueBuckets([800, 4_000, 9_500]);
  assert.deepEqual(
    buckets.map((b) => b.label),
    ['500–1K', '1K–2.5K', '2.5K–5K', '5K–10K']
  );
  assert.equal(buckets[0].min, 0);
  assert.equal(buckets.at(-1).max, Infinity);
  for (let index = 1; index < buckets.length; index += 1) {
    assert.equal(buckets[index].min, buckets[index - 1].max);
  }
});

test('edges land exactly on steps, including powers of ten', () => {
  assert.deepEqual(hitValueEdges(1000, 1000), [1000, 2500]);
  assert.deepEqual(hitValueEdges(2500, 4999), [2500, 5000]);
  assert.deepEqual(
    hitValueBuckets([5000]).map((b) => b.label),
    ['5K–10K']
  );
});

test('no positive hits means no buckets', () => {
  assert.deepEqual(hitValueBuckets([0, -5, NaN]), []);
  assert.deepEqual(hitValueEdges(0), []);
});
