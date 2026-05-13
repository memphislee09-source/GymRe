# Calorie Calculation Correction Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Update workout calorie estimates so they account for body weight and completed training volume while keeping the MET baseline intact.

**Architecture:** Extract calorie math into a pure utility under `src/utils/` so the formula can be tested without rendering `Home.tsx`. Reuse the existing `calculateVolumeLoad` helper from `src/utils/stats.ts` to avoid duplicating set-volume logic. Keep the stored record shape unchanged; only the calculation at workout completion changes.

**Tech Stack:** React 19, TypeScript, Node test runner, existing workout utilities

---

### Task 1: Add a pure calorie estimator

**Files:**
- Create: `src/utils/calorieEstimation.ts`
- Create: `tests/calorie-estimation.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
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

  const light = estimateWorkoutCalories(workout, [{ id: 'bench-press', metValue: 6 }], 60);
  const heavy = estimateWorkoutCalories(workout, [{ id: 'bench-press', metValue: 6 }], 90);

  assert.ok(heavy > light);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/calorie-estimation.test.ts`
Expected: module/function not found until the utility exists.

- [ ] **Step 3: Write minimal implementation**

Implement:

```ts
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function estimateWorkoutCalories(workout, exercises, userWeightKg) {
  return Math.round(
    workout.reduce((total, sessionExercise) => {
      const exercise = exercises.find((item) => item.id === sessionExercise.exerciseId);
      if (!exercise) return total;

      const completedSets = sessionExercise.sets.filter((set) => set.completed);
      const activeMinutes = completedSets.length * 2.5;
      const volumeLoad = completedSets.reduce((sum, set) => sum + set.reps * set.load, 0);
      const relativeVolume = volumeLoad / Math.max(userWeightKg, 1);
      const loadFactor = clamp(0.85, 1.25, 1 + 0.15 * Math.log1p(relativeVolume / 20));
      const baseCalories = exercise.metValue * 3.5 * userWeightKg / 200 * activeMinutes;

      return total + baseCalories * loadFactor;
    }, 0),
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/calorie-estimation.test.ts`
Expected: PASS.

### Task 2: Switch workout completion to the new estimator

**Files:**
- Modify: `src/pages/Home.tsx`
- Modify: `src/utils/stats.ts` if any helper reuse becomes necessary

- [ ] **Step 1: Add a regression test for the workout finish path**

Add a test that proves a zero-load bodyweight exercise still returns nonzero calories and that a larger completed volume increases calories for the same weight.

- [ ] **Step 2: Run the test and confirm failure**

Run: `node --test tests/calorie-estimation.test.ts`
Expected: the new assertions fail until the estimator is wired into the completion path.

- [ ] **Step 3: Update `finishWorkout`**

Replace the inline calorie loop in `Home.tsx` with a call to `estimateWorkoutCalories(activeSession.exercises, exercises, user.weight)` and keep `Math.round(...)` at the end only if the helper does not already round.

- [ ] **Step 4: Re-run tests and build**

Run: `node --test tests/calorie-estimation.test.ts && npm run build`
Expected: both pass.

### Task 3: Verify and record the change

**Files:**
- Modify: `tasks/todo.md`

- [ ] **Step 1: Mark the calorie work complete**

Update the current task list to show the new formula and tests are done.

- [ ] **Step 2: Run the final verification**

Run: `npm run build`
Expected: exit code 0.

- [ ] **Step 3: Commit**

```bash
git add src/utils/calorieEstimation.ts src/pages/Home.tsx tests/calorie-estimation.test.ts tasks/todo.md
git commit -m "feat: improve workout calorie estimation"
```

### Self-Review

- The plan covers the formula change, the new utility, the Home completion path, and verification.
- No placeholder steps remain.
- The helper signature should stay aligned with `Home.tsx` and the test file.
- The stored workout record schema does not change, so `Stats.tsx` remains compatible.
