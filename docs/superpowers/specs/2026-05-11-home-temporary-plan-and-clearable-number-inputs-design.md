# Home Temporary Plan and Clearable Number Inputs Design

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let users choose a one-time temporary action group from Home that replaces today's training plan without touching weekly scheduling, and make every numeric field clearable while editing.

**Architecture:** Add a small persisted temporary override record keyed by date and action-group id. Home resolves the effective action group by checking the override first, then the weekly plan, and consumes the override the first time a workout starts so it can only apply once. Numeric inputs move to a shared editable-number component backed by a tiny parser/formatter utility so the UI can display an empty field while focused and still commit numbers back into the existing numeric state model.

**Tech Stack:** React 19, TypeScript, Zustand, Node test runner, Capacitor

---

## Data Model

- `TemporaryActionGroupOverride` stores:
  - `date` as `yyyy-MM-dd`
  - `actionGroupId`
- The override is persisted with app state but is not included in export/import JSON.
- The override is local-only and is cleared by reset/import so it never leaks into a fresh backup state.
- The override is only valid when `date` matches the current day.
- Weekly plans remain unchanged; the override never mutates `weeklyPlans`.

## Home Flow

- When Home is idle or showing a rest day, it exposes a secondary action to choose a temporary plan for today.
- Choosing a group in this mode reuses the action-group list UI but stores the selected group as today’s override instead of writing to the weekly plan table.
- If a temporary override exists for today, Home renders that group as the effective plan, even when the normal weekly plan is empty.
- The temporary selection is consumed on the first workout start that uses it, then cleared from store state.
- If the selected action group is deleted, any matching temporary override is cleared with it.
- If the stored override is for a different date, Home ignores it and clears it as stale.
- `resetData()` and `importData()` clear any active override so a restored backup starts clean.

## Clearable Numeric Inputs

- Create a shared editable-number component that wraps text input with local string state.
- The component allows the user to erase the field completely while focused.
- While the field is empty, the parent state is not forced back to `0` on every keystroke.
- On blur or commit, an empty field normalizes back to `0` so the app keeps its current numeric data model.
- Use integer mode for sets and reps, decimal mode for weight, load, and MET values.
- Replace every direct `type="number"` field with the shared component so the behavior is consistent everywhere.

## Files

- Create: `src/components/EditableNumberInput.tsx`
- Create: `src/utils/numberInput.ts`
- Modify: `src/store/useAppStore.ts`
- Modify: `src/pages/Home.tsx`
- Modify: `src/components/ModifySessionModal.tsx`
- Modify: `src/utils/actionGroups.ts`
- Modify: `src/pages/Plan.tsx`
- Modify: `src/pages/Settings.tsx`
- Modify: `src/pages/Welcome.tsx`
- Modify: `src/locales/zh.json`
- Modify: `src/locales/en.json`
- Modify: `tests/action-groups.test.ts`
- Create: `tests/number-input.test.ts`
- Modify: `tasks/todo.md`

## Testing

- Add a unit test proving a temporary override wins over the weekly plan for the matching date.
- Add a unit test proving a used override is cleared after workout start.
- Add a unit test proving blank numeric input normalizes to `0` without bouncing back mid-edit.
- Add a unit test proving integer and decimal parsing behave correctly.
- Verify the app still builds after the UI replacement.

## Non-Goals

- No change to weekly plan persistence or the plan editor.
- No multi-day temporary plan queue.
- No schema change to workout records or stats.
- No redesign of the workout session flow beyond the temporary Home entry point.
