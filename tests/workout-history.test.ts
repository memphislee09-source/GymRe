import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createSessionExercisesFromGroup,
  getLatestExerciseLoad,
  getLatestExerciseLoads,
} from '../src/utils/workoutHistory.ts';

test('getLatestExerciseLoads returns the most recent loads for the exercise', () => {
  const loads = getLatestExerciseLoads(
    [
      {
        id: 'record-1',
        date: '2026-05-01',
        startTime: '2026-05-01T08:00:00.000Z',
        exercises: [
          {
            exerciseId: 'bench-press',
            sets: [
              { id: 'a', reps: 8, load: 70, completed: true },
              { id: 'b', reps: 8, load: 72.5, completed: true },
            ],
          },
        ],
        totalCalories: 0,
      },
      {
        id: 'record-2',
        date: '2026-05-08',
        startTime: '2026-05-08T08:00:00.000Z',
        exercises: [
          {
            exerciseId: 'bench-press',
            sets: [
              { id: 'c', reps: 8, load: 75, completed: true },
              { id: 'd', reps: 8, load: 77.5, completed: true },
            ],
          },
        ],
        totalCalories: 0,
      },
    ],
    'bench-press',
  );

  assert.deepEqual(loads, [75, 77.5]);
});

test('getLatestExerciseLoad returns the latest set load for the exercise', () => {
  const load = getLatestExerciseLoad(
    [
      {
        id: 'record-1',
        date: '2026-05-08',
        startTime: '2026-05-08T08:00:00.000Z',
        exercises: [
          {
            exerciseId: 'squat',
            sets: [
              { id: 'a', reps: 5, load: 100, completed: true },
              { id: 'b', reps: 5, load: 110, completed: true },
            ],
          },
        ],
        totalCalories: 0,
      },
    ],
    'squat',
  );

  assert.equal(load, 110);
});

test('createSessionExercisesFromGroup preloads historical load without changing target load definitions', () => {
  const exercises = createSessionExercisesFromGroup(
    {
      id: 'group-1',
      name: 'Push',
      muscleGroups: ['chest'],
      exercises: [
        { exerciseId: 'bench-press', targetSets: 3, targetReps: 8, targetLoad: 80 },
      ],
    },
    [
      {
        id: 'record-1',
        date: '2026-05-08',
        startTime: '2026-05-08T08:00:00.000Z',
        exercises: [
          {
            exerciseId: 'bench-press',
            sets: [
              { id: 'a', reps: 8, load: 70, completed: true },
              { id: 'b', reps: 8, load: 72.5, completed: true },
            ],
          },
        ],
        totalCalories: 0,
      },
    ],
  );

  assert.deepEqual(exercises[0].sets.map((set) => set.load), [72.5, 72.5, 72.5]);
});
