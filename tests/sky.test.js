import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SKIES, skyAfter, skyFor } from '../site/js/sky.js';

test('a new camp is sunny, and the sky changes with every trail walked', () => {
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5].map((trails) => skyAfter(trails)),
    ['sunny', 'night', 'sunny', 'rainy', 'sunny', 'night'],
  );
});

test('a camp sees every sky, and never the same one twice running', () => {
  const seen = Array.from({ length: 12 }, (_, trails) => skyAfter(trails));

  assert.deepEqual([...new Set(seen)].sort(), [...SKIES].sort());
  seen.slice(1).forEach((sky, at) => assert.notEqual(sky, seen[at]));
});

test('a count that isn’t one is a new camp’s sky', () => {
  for (const odd of [undefined, null, -1, 1.5, 'three']) assert.equal(skyAfter(odd), 'sunny');
});

test('a player’s pick wins over the camp’s own sky, and anything else doesn’t', () => {
  assert.equal(skyFor('rainy', 0), 'rainy');
  assert.equal(skyFor('night', 2), 'night');
  assert.equal(skyFor(undefined, 1), 'night');
  assert.equal(skyFor('snow', 3), 'rainy');
});
