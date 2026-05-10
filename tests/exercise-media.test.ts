import test from 'node:test';
import assert from 'node:assert/strict';

import { getExerciseMediaById, hasExerciseGif } from '../src/data/exerciseMedia.ts';

test('returns gif media for imported exercises that have tutorial videos', () => {
  const media = getExerciseMediaById('dumbbell-bench-press');

  assert.ok(media);
  assert.ok(media.gifPath.startsWith('/exercise-gifs/'));
});

test('reports gif presence for imported exercises that have tutorial videos', () => {
  assert.equal(hasExerciseGif('cable-fly'), true);
});

test('reports no gif for exercises without media', () => {
  assert.equal(hasExerciseGif('non-existent-exercise'), false);
});
