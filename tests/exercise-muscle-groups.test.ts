import test from 'node:test';
import assert from 'node:assert/strict';

import { exerciseLibrary } from '../src/data/exerciseLibrary.ts';

const getExercise = (id: string) => {
  const exercise = exerciseLibrary.find((item) => item.id === id);
  assert.ok(exercise, `Missing exercise: ${id}`);
  return exercise;
};

test('leg-dominant lifts stay out of core', () => {
  for (const id of [
    'squat',
    'lunges',
    'deadlift',
    'bulgarian-split-squat',
    'goblet-squat',
    'kettlebell-sumo-squat',
    'barbell-squat',
    'dumbbell-lunge',
    'smith-machine-squat',
  ]) {
    const exercise = getExercise(id);
    assert.equal(exercise.muscleGroup.includes('core'), false);
    assert.equal(exercise.muscleGroup.includes('legs'), true);
  }
});

test('pressing exercises map to chest, shoulders, and arms', () => {
  for (const id of ['bench-press', 'incline-bench-press', 'decline-bench-press', 'push-up', 'pike-push-up']) {
    const exercise = getExercise(id);
    assert.equal(exercise.muscleGroup.includes('core'), false);
    assert.equal(exercise.muscleGroup.includes('chest'), true);
    assert.equal(exercise.muscleGroup.includes('shoulders'), true);
  }
});

test('one-arm push-up keeps its core demand', () => {
  const exercise = getExercise('one-arm-push-up');

  assert.equal(exercise.muscleGroup.includes('core'), true);
  assert.equal(exercise.muscleGroup.includes('chest'), true);
  assert.equal(exercise.muscleGroup.includes('shoulders'), true);
});

test('dumbbell fly and pullover stay on the chest line', () => {
  const fly = getExercise('dumbbell-fly');
  const pullover = getExercise('dumbbell-pullover');

  assert.equal(fly.muscleGroup.includes('chest'), true);
  assert.equal(fly.muscleGroup.includes('shoulders'), true);
  assert.equal(fly.muscleGroup.includes('core'), false);

  assert.equal(pullover.muscleGroup.includes('chest'), true);
  assert.equal(pullover.muscleGroup.includes('back'), true);
  assert.equal(pullover.muscleGroup.includes('arms'), true);
});
