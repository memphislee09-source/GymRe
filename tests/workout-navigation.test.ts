import test from 'node:test';
import assert from 'node:assert/strict';

import { selectWorkoutExercise } from '../src/utils/workoutNavigation.ts';

test('selectWorkoutExercise focuses the tapped exercise during workout', () => {
  const result = selectWorkoutExercise({
    isSessionActive: true,
    stage: 'workout',
    targetIndex: 2,
    exerciseIds: ['bench-press', 'squat', 'deadlift'],
  });

  assert.deepEqual(result, {
    currentExerciseIndex: 2,
    expandedExerciseIds: ['deadlift'],
  });
});

test('selectWorkoutExercise does nothing outside the workout stage', () => {
  const result = selectWorkoutExercise({
    isSessionActive: true,
    stage: 'warmup',
    targetIndex: 1,
    exerciseIds: ['bench-press', 'squat', 'deadlift'],
  });

  assert.equal(result, null);
});

test('selectWorkoutExercise ignores invalid target indexes', () => {
  const result = selectWorkoutExercise({
    isSessionActive: true,
    stage: 'workout',
    targetIndex: 5,
    exerciseIds: ['bench-press', 'squat', 'deadlift'],
  });

  assert.equal(result, null);
});
