import test from 'node:test';
import assert from 'node:assert/strict';
import { reorderActiveSessionExercises } from '../src/utils/sessionReorder.ts';

test('reordering a workout session keeps the same current exercise selected', () => {
  const result = reorderActiveSessionExercises(
    {
      currentExerciseIndex: 1,
      exercises: [
        { exerciseId: 'bench', sets: [] },
        { exerciseId: 'row', sets: [] },
        { exerciseId: 'squat', sets: [] },
      ],
    },
    1,
    0,
  );

  assert.deepEqual(result.exercises.map((item) => item.exerciseId), ['row', 'bench', 'squat']);
  assert.equal(result.currentExerciseIndex, 0);
});

test('reordering a workout session preserves the current item when exercise ids repeat', () => {
  const firstBench = { exerciseId: 'bench', sets: [] };
  const secondBench = { exerciseId: 'bench', sets: [] };

  const result = reorderActiveSessionExercises(
    {
      currentExerciseIndex: 1,
      exercises: [
        firstBench,
        secondBench,
        { exerciseId: 'row', sets: [] },
      ],
    },
    2,
    0,
  );

  assert.equal(result.currentExerciseIndex, 2);
  assert.equal(result.exercises[result.currentExerciseIndex], secondBench);
});
