# Drag Reorder Action Groups and Workout Sessions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add drag-and-drop exercise reordering to the action-group editor and to active workout sessions, with editor changes saved to the template and workout changes applied only once to the current session.

**Architecture:** Use a small shared sortable list component built on `@dnd-kit/core` and `@dnd-kit/sortable`. Keep the action-group editor reorder local to the draft state, and keep workout reorder in the store so `currentExerciseIndex` can be recalculated after a move. The two flows share the same reorder helper but differ in persistence: saved template vs one-time session state.

**Tech Stack:** React 19, TypeScript, Zustand, `@dnd-kit/core`, `@dnd-kit/sortable`, Node test runner, Capacitor

---

### Task 1: Add Reorder Primitives and Tests

**Files:**
- Create: `src/utils/reorder.ts`
- Create: `tests/reorder.test.ts`
- Modify: `tasks/todo.md`

- [ ] **Step 1: Write the failing test**

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { moveItemInArray } from '../src/utils/reorder.ts';

test('moveItemInArray moves one item without mutating the input array', () => {
  const input = ['a', 'b', 'c', 'd'];
  const result = moveItemInArray(input, 1, 3);

  assert.deepEqual(result, ['a', 'c', 'd', 'b']);
  assert.deepEqual(input, ['a', 'b', 'c', 'd']);
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `node --test tests/reorder.test.ts`

Expected: fail because `src/utils/reorder.ts` does not exist yet.

- [ ] **Step 3: Implement the helper**

```ts
export function moveItemInArray<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  const next = [...items];
  const [item] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, item);
  return next;
}
```

- [ ] **Step 4: Run the test again and confirm it passes**

Run: `node --test tests/reorder.test.ts`

Expected: pass.

- [ ] **Step 5: Update task tracking**

Mark the reorder primitive task complete in `tasks/todo.md`.

---

### Task 2: Reorder Active Workout Sessions

**Files:**
- Modify: `src/store/useAppStore.ts`
- Create: `src/utils/sessionReorder.ts`
- Modify: `src/pages/Home.tsx`
- Create: `tests/session-reorder.test.ts`
- Modify: `tasks/todo.md`

- [ ] **Step 1: Write the failing test**

```ts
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
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `node --test tests/session-reorder.test.ts`

Expected: fail because the reorder helper does not exist yet.

- [ ] **Step 3: Implement session reorder**

```ts
export function reorderActiveSessionExercises(session, fromIndex: number, toIndex: number) {
  const exercises = moveItemInArray(session.exercises, fromIndex, toIndex);
  const movedItem = session.exercises[fromIndex];
  const currentExerciseId = session.exercises[session.currentExerciseIndex]?.exerciseId;
  const currentExerciseIndex = exercises.findIndex((item) => item.exerciseId === currentExerciseId);

  return {
    ...session,
    exercises,
    currentExerciseIndex: currentExerciseIndex < 0 ? 0 : currentExerciseIndex,
  };
}
```

Wire this through the store:
- add a store action that replaces `activeSession.exercises` and recalculates `currentExerciseIndex`
- call it from Home drag end when `stage === 'workout'`

Add a drag handle to workout items in `Home.tsx`, and keep tap-to-switch behavior intact.

- [ ] **Step 4: Run the test and build**

Run:
- `node --test tests/session-reorder.test.ts tests/home-plan.test.ts`
- `npm run build`

Expected: green.

- [ ] **Step 5: Update task tracking**

Mark the workout-session reorder task complete in `tasks/todo.md`.

---

### Task 3: Reorder Action Group Drafts

**Files:**
- Modify: `src/pages/Plan.tsx`
- Modify: `src/utils/actionGroups.ts` only if a shared helper is needed
- Create: `tests/plan-reorder.test.ts`
- Modify: `tasks/todo.md`

- [ ] **Step 1: Write the failing test**

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { moveItemInArray } from '../src/utils/reorder.ts';

test('reordering a draft action group changes order only', () => {
  const exercises = [
    { exerciseId: 'bench', targetSets: 3, targetReps: 8, targetLoad: 80 },
    { exerciseId: 'row', targetSets: 3, targetReps: 10, targetLoad: 60 },
  ];

  const result = moveItemInArray(exercises, 0, 1);

  assert.deepEqual(result.map((item) => item.exerciseId), ['row', 'bench']);
  assert.deepEqual(exercises.map((item) => item.exerciseId), ['bench', 'row']);
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `node --test tests/plan-reorder.test.ts`

Expected: fail because the test file does not exist yet.

- [ ] **Step 3: Implement the editor drag flow**

Use `@dnd-kit/core` and `@dnd-kit/sortable` in `Plan.tsx`:

```tsx
<DndContext onDragEnd={handleDraftDragEnd}>
  <SortableContext items={draft.exercises.map((item) => item.exerciseId)}>
    {draft.exercises.map((planItem, index) => (
      <SortableExerciseRow key={planItem.exerciseId} id={planItem.exerciseId}>
        ...
      </SortableExerciseRow>
    ))}
  </SortableContext>
</DndContext>
```

The row should keep delete buttons and numeric inputs working, with a dedicated drag handle.

- [ ] **Step 4: Run the test and build**

Run:
- `node --test tests/plan-reorder.test.ts tests/reorder.test.ts`
- `npm run build`

Expected: green.

- [ ] **Step 5: Update task tracking**

Mark the editor reorder task complete in `tasks/todo.md`.

---

### Task 4: Verify UI and Release Prep

**Files:**
- Modify: `README.md`
- Modify: `s.md`
- Modify: `tasks/todo.md`

- [ ] **Step 1: Update docs and task list**

Add a short note that:
- action-group editor supports drag reorder
- workout sessions support one-time reorder

- [ ] **Step 2: Run the full verification pass**

Run:
- `node --test tests/reorder.test.ts tests/session-reorder.test.ts tests/plan-reorder.test.ts tests/home-plan.test.ts tests/number-input.test.ts tests/action-groups.test.ts tests/workout-history.test.ts`
- `npm run build`
- `npx cap sync android`

Expected: all green.

- [ ] **Step 3: Commit the finished work**

```bash
git add src README.md s.md tests tasks/todo.md
git commit -m "feat: add drag reorder for action groups and workouts"
```

---

## Review Checklist
- [x] Every spec requirement has a task.
- [x] No placeholder text remains.
- [x] The workout-session reorder is explicitly one-time and does not mutate templates.
- [x] The editor reorder and workout reorder are separated so persistence rules do not conflict.
