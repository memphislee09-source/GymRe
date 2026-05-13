import test from 'node:test';
import assert from 'node:assert/strict';
import { moveItemInArray } from '../src/utils/reorder.ts';

test('reordering draft planned exercises changes order only', () => {
  const exercises = [
    { exerciseId: 'bench', targetSets: 3, targetReps: 8, targetLoad: 80 },
    { exerciseId: 'row', targetSets: 3, targetReps: 10, targetLoad: 60 },
  ];

  const result = moveItemInArray(exercises, 0, 1);

  assert.deepEqual(result.map((item) => item.exerciseId), ['row', 'bench']);
  assert.deepEqual(exercises.map((item) => item.exerciseId), ['bench', 'row']);
});
