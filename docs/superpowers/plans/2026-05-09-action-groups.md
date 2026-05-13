# Action Groups Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace per-day plan editing with reusable action groups, then assign one group to each weekday and keep Home in sync.

**Architecture:** Add a normalized store shape with `actionGroups` and `weeklyPlans`, plus migration from legacy `plans`. Extract pure helpers for migration and day resolution so the UI can stay thin. Rebuild the `Plan` page as three small views inside the existing route: weekday overview, action-group list, and action-group editor. Update `Home` and `Settings` to read and export the new shape.

**Tech Stack:** React 19, TypeScript, Zustand, React Router, i18next, Node test runner

---

### Task 1: Add normalized action-group utilities

**Files:**
- Create: `src/utils/actionGroups.ts`
- Create: `tests/action-groups.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { migrateLegacyPlans, resolveActionGroupForDay } from '../src/utils/actionGroups.ts';

test('migrateLegacyPlans converts a legacy day plan into an action group and assignment', () => {
  const migrated = migrateLegacyPlans({
    plans: [{
      dayOfWeek: 1,
      muscleGroups: ['chest'],
      exercises: [{ exerciseId: 'bench-press', targetSets: 4, targetReps: 10, targetLoad: 80 }],
      warmup: [],
      cooldown: [],
    }],
  });

  assert.equal(migrated.actionGroups.length, 1);
  assert.equal(migrated.weeklyPlans.find((p) => p.dayOfWeek === 1)?.actionGroupId, migrated.actionGroups[0].id);
});

test('resolveActionGroupForDay returns the assigned group for a weekday', () => {
  const result = resolveActionGroupForDay(
    [{ dayOfWeek: 1, actionGroupId: 'group-1' }],
    [{ id: 'group-1', name: 'Push', muscleGroups: ['chest'], exercises: [], warmup: [], cooldown: [] }],
    1
  );

  assert.equal(result?.name, 'Push');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/action-groups.test.ts`
Expected: module/function not found until the helper exists.

- [ ] **Step 3: Write minimal implementation**

Implement `migrateLegacyPlans`, `resolveActionGroupForDay`, and `createEmptyWeeklyPlans`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/action-groups.test.ts`
Expected: PASS.

### Task 2: Move store state to action groups

**Files:**
- Modify: `src/types/index.ts`
- Modify: `src/store/useAppStore.ts`

- [ ] **Step 1: Add the failing store migration test**

Add a test case in `tests/action-groups.test.ts` that imports the store-normalization helper and asserts legacy `plans` load into `actionGroups`/`weeklyPlans`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/action-groups.test.ts`
Expected: helper/export missing.

- [ ] **Step 3: Update state shape and migration**

Replace `plans: DailyPlan[]` with `actionGroups: ActionGroup[]` and `weeklyPlans: WeeklyPlan[]`, then use a persist migration to upgrade old localStorage snapshots.

- [ ] **Step 4: Run tests to verify it passes**

Run: `node --test tests/action-groups.test.ts`
Expected: PASS.

### Task 3: Rebuild the Plan route around day -> group -> editor

**Files:**
- Modify: `src/pages/Plan.tsx`
- Modify: `src/locales/zh.json`
- Modify: `src/locales/en.json`

- [ ] **Step 1: Write a failing UI-focused smoke test**

Add a small route/state test or pure helper test for `getPlanViewTitle` / `getDaySummaryLabel` if the page is split into helpers.

- [ ] **Step 2: Run it and watch it fail**

Run: `node --test tests/action-groups.test.ts`

- [ ] **Step 3: Implement the three views**

Weekday overview, action-group list for the selected day, action-group editor with name field and the planning-guide card at the bottom.

- [ ] **Step 4: Verify the new flow in the browser**

Run: `npm run build`

### Task 4: Wire Home, Settings, export/import

**Files:**
- Modify: `src/pages/Home.tsx`
- Modify: `src/pages/Settings.tsx`
- Modify: `src/components/ModifySessionModal.tsx` if needed

- [ ] **Step 1: Write the failing import/export test**

Add a test that exports a new payload and imports a legacy payload through the normalizer.

- [ ] **Step 2: Run the test and confirm failure**

Run: `node --test tests/action-groups.test.ts`

- [ ] **Step 3: Update Home and Settings**

Home resolves today’s assigned group, Settings exports `actionGroups` + `weeklyPlans`, and import accepts both shapes.

- [ ] **Step 4: Re-run build**

Run: `npm run build`

### Task 5: Verify on Android

**Files:**
- No new files unless a runtime bug forces a small fix

- [ ] **Step 1: Build web assets**

Run: `npm run build`

- [ ] **Step 2: Sync Capacitor**

Run: `npx cap sync android`

- [ ] **Step 3: Install on emulator**

Run: `ANDROID_SERIAL=emulator-5554 ./gradlew :app:installGoogleDebug --no-daemon`

- [ ] **Step 4: Launch and inspect the app**

Run: `adb -s emulator-5554 shell am start -n com.gymre.app/.MainActivity`

