# 净时长分层显示 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add set-level, exercise-level, home summary, celebration, and stats-page net-duration display using the same partial-completion-safe timing rule.

**Architecture:** Put timing math in `src/utils/stats.ts` so set-level, exercise-level, and aggregated views all share one source of truth. Keep `Home.tsx` responsible for live workout display and post-workout cards, and keep `Stats.tsx` responsible for period filtering and chart/card wiring.

**Tech Stack:** React, TypeScript, Zustand state, date-fns, i18next, Vite.

---

### Task 1: Add net-duration helpers

**Files:**
- Modify: `src/utils/stats.ts`

- [ ] **Step 1: Write the helper signatures and tests in code**

```ts
export const calculateSetNetDurationSeconds = (set: WorkoutSet): number => {
  if (!set.completed || !set.startTime || !set.endTime) return 0;
  const start = new Date(set.startTime).getTime();
  const end = new Date(set.endTime).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
  return Math.round((end - start) / 1000);
};

export const calculateExerciseNetDurationSeconds = (
  exercises: { exerciseId: string; sets: WorkoutSet[] }[],
  exerciseId: string,
): number => {
  const exercise = exercises.find((item) => item.exerciseId === exerciseId);
  if (!exercise) return 0;
  return exercise.sets.reduce((total, set) => total + calculateSetNetDurationSeconds(set), 0);
};

export const calculateRecordNetDurationSeconds = (record: WorkoutRecord): number => {
  return record.exercises.reduce(
    (total, exercise) => total + exercise.sets.reduce((setTotal, set) => setTotal + calculateSetNetDurationSeconds(set), 0),
    0,
  );
};
```

- [ ] **Step 2: Implement the helpers and run a focused build**

Run: `npm run build`
Expected: pass

### Task 2: Show live set and exercise net duration in Home

**Files:**
- Modify: `src/pages/Home.tsx`
- Modify: `src/locales/zh.json`
- Modify: `src/locales/en.json`

- [ ] **Step 1: Add reusable labels and per-set/per-exercise net-duration UI**

```ts
const calculateNetDurationSeconds = (startTime?: string, endTime?: string) => { /* reuse helper */ };
```

```tsx
const setNetDurationSeconds = calculateSetNetDurationSeconds(set);
const exerciseNetDurationSeconds = exSession.sets.reduce(
  (total, currentSet) => total + calculateSetNetDurationSeconds(currentSet),
  0,
);
```

```tsx
{isCompleted && setNetDurationSeconds > 0 && (
  <p className="mt-1 text-[10px] text-emerald-600">
    {Math.floor(setNetDurationSeconds / 60)} min
  </p>
)}
```

```tsx
{exerciseNetDurationSeconds > 0 && (
  <p className="mt-0.5 text-[10px] text-emerald-600">
    {t('home.netDuration')}: {Math.floor(exerciseNetDurationSeconds / 60)} min
  </p>
)}
```

- [ ] **Step 2: Add daily net duration to the finished workout card and celebration overlay**

```tsx
const todayNetDurationSeconds = existingRecord
  ? calculateRecordNetDurationSeconds(existingRecord)
  : 0;
```

```tsx
<div>
  <p className="text-xs opacity-75 uppercase">{t('home.netDuration')}</p>
  <p className="text-xl font-bold">
    {Math.floor(todayNetDurationSeconds / 60)} <span className="text-xs font-normal">min</span>
  </p>
</div>
```

- [ ] **Step 3: Add translations**

```json
{
  "home": {
    "netDuration": "净时长"
  },
  "stats": {
    "netDuration": "净时长",
    "netDurationEn": "Net Duration"
  }
}
```

- [ ] **Step 4: Run build and inspect the workout screen**

Run: `npm run build`
Expected: pass

### Task 3: Wire net duration into stats

**Files:**
- Modify: `src/pages/Stats.tsx`
- Modify: `src/utils/stats.ts`
- Modify: `src/locales/zh.json`
- Modify: `src/locales/en.json`

- [ ] **Step 1: Extend metric types and summary calculation**

```ts
type MetricType = 'calories' | 'duration' | 'netDuration' | 'workouts' | 'sets' | 'volume';
```

```ts
const totalNetDurationMinutes = Math.round(
  filteredRecords.reduce((sum, record) => sum + calculateRecordNetDurationSeconds(record), 0) / 60,
);
```

- [ ] **Step 2: Add net-duration trend aggregation**

```ts
const valNetDuration = Math.round(
  matchRecords.reduce((sum, record) => sum + calculateRecordNetDurationSeconds(record), 0) / 60,
);
```

- [ ] **Step 3: Add the new stat card and chart labels**

```tsx
<button onClick={() => setActiveMetric('netDuration')}>
  <p>{t('stats.netDuration')}</p>
  <p className="text-2xl font-bold">{summary.totalNetDurationMinutes} <span className="text-sm font-normal">{t('stats.unitMin')}</span></p>
</button>
```

- [ ] **Step 4: Rebuild and verify the stats page**

Run: `npm run build`
Expected: pass

Run: open `http://127.0.0.1:5174/stats`
Expected: net duration card is visible and trend chart switches correctly

### Task 4: Update task notes and finish

**Files:**
- Modify: `tasks/todo.md`

- [ ] **Step 1: Mark the net-duration implementation items complete**
- [ ] **Step 2: Add a short review note with the new behavior and verification**
- [ ] **Step 3: Re-check git status**

Run: `git status --short`
Expected: only intended files changed
