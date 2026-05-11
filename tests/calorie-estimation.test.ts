import test from 'node:test';
import assert from 'node:assert/strict';

import { estimateWorkoutCalories } from '../src/utils/calorieEstimation.ts';

test('heavier users burn more calories for the same completed workout', () => {
  const workout = [
    {
      exerciseId: 'bench-press',
      sets: [
        { id: 'a', reps: 8, load: 60, completed: true },
        { id: 'b', reps: 8, load: 60, completed: true },
      ],
    },
  ];

  const exercises = [{ id: 'bench-press', metValue: 6, nameZh: '', nameEn: '', muscleGroup: [], isCustom: false }];

  const light = estimateWorkoutCalories(workout, exercises, 60);
  const heavy = estimateWorkoutCalories(workout, exercises, 90);

  assert.ok(heavy > light);
});

test('higher completed volume increases calories for the same exercise and weight', () => {
  const lightVolume = [
    {
      exerciseId: 'squat',
      sets: [
        { id: 'a', reps: 5, load: 80, completed: true },
        { id: 'b', reps: 5, load: 80, completed: true },
      ],
    },
  ];

  const heavyVolume = [
    {
      exerciseId: 'squat',
      sets: [
        { id: 'a', reps: 8, load: 100, completed: true },
        { id: 'b', reps: 8, load: 100, completed: true },
      ],
    },
  ];

  const exercises = [{ id: 'squat', metValue: 6, nameZh: '', nameEn: '', muscleGroup: [], isCustom: false }];

  const low = estimateWorkoutCalories(lightVolume, exercises, 75);
  const high = estimateWorkoutCalories(heavyVolume, exercises, 75);

  assert.ok(high > low);
});

test('bodyweight exercises still produce calories from the MET baseline', () => {
  const workout = [
    {
      exerciseId: 'push-up',
      sets: [
        { id: 'a', reps: 12, load: 0, completed: true },
        { id: 'b', reps: 12, load: 0, completed: true },
      ],
    },
  ];

  const exercises = [{ id: 'push-up', metValue: 6, nameZh: '', nameEn: '', muscleGroup: [], isCustom: false }];

  assert.ok(estimateWorkoutCalories(workout, exercises, 70) > 0);
});
