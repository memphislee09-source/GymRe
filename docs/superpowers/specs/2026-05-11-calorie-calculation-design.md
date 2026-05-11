# Calorie Calculation Correction Design

**Goal:** Make workout calorie estimates account for user body weight and exercise load while keeping the existing MET-based baseline intact.

**Architecture:** Move workout calorie math out of `Home.tsx` into a pure utility that combines three pieces: MET baseline, body-weight normalization, and a capped load correction derived from completed-set volume. Reuse the existing `calculateVolumeLoad` helper so the new formula stays consistent with stats calculations. Keep historical workout records unchanged; only future workouts use the new estimate.

**Tech Stack:** React 19, TypeScript, Node test runner, existing workout history utilities

---

## Formula

For each completed exercise in the active session:

- `completedSets = sets.filter((set) => set.completed)`
- `activeMinutes = completedSets.length * 2.5`
- `volumeLoad = sum(reps * load)` for completed sets only
- `relativeVolume = volumeLoad / max(userWeightKg, 1)`
- `loadFactor = clamp(0.85, 1.25, 1 + 0.15 * log1p(relativeVolume / 20))`
- `baseCalories = metValue * 3.5 * userWeightKg / 200 * activeMinutes`
- `exerciseCalories = baseCalories * loadFactor`

The session total is the sum of all exercise calories, rounded once at the end.

## Why This Shape

- The MET formula remains the baseline because it is the standard public calculation for exercise energy expenditure.
- Body weight belongs in the baseline, not as a second multiplier later.
- Load should adjust calories modestly, not dominate the result, so the factor is capped.
- Normalizing load by body weight keeps the same external weight from inflating heavy and light users equally.
- Bodyweight exercises still burn calories through the MET baseline even when external load is zero.

## Files

- Create: `src/utils/calorieEstimation.ts`
- Modify: `src/pages/Home.tsx`
- Create: `tests/calorie-estimation.test.ts`
- Modify: `tasks/todo.md`

## Behavior

- `Home.tsx` computes the workout total by calling the new utility when the user finishes a session.
- The utility accepts the user weight, the active session exercises, and the exercise catalog so it can read each exercise’s `metValue`.
- The utility uses only completed sets when counting volume load and active minutes.
- The utility does not mutate records, plans, or exercise definitions.
- The existing stats page continues to read `totalCalories` from stored records without any schema change.

## Testing

- Add a unit test showing a heavier user gets a higher calorie estimate for the same session.
- Add a unit test showing a higher volume load increases calories for the same MET, weight, and set count.
- Add a unit test showing a zero-load bodyweight exercise still returns nonzero calories from the MET baseline.
- Verify `npm run build` after the code change.

## Non-Goals

- No migration of old workout records.
- No user-facing calorie settings.
- No EPOC or post-workout afterburn model.
- No change to the stats schema or display model.
