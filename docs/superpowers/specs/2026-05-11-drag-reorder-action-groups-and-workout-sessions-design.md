# Drag Reordering for Action Groups and Workout Sessions

## Goal
Let users reorder exercises by drag-and-drop in two places:

1. While creating or editing an action group, reorder the template exercises.
2. During an active workout, reorder the current session exercises once, without changing the action group template or weekly plan.

## Scope
- Action group editor: reorder `draft.exercises` before save.
- Workout stage: reorder `activeSession.exercises` in the current session only.
- Use a drag handle so dragging does not conflict with tapping cards, deleting items, or editing numeric fields.

## Non-Goals
- No drag reorder for warm-up or cool-down routines.
- No persistence of workout-session reorder after the session ends.
- No change to weekly plan assignment behavior.
- No cross-group move between different action groups.

## Proposed Design

### 1. Shared sortable behavior
Use `@dnd-kit/core` plus `@dnd-kit/sortable` for touch-friendly drag and drop.

Add one small shared helper for immutable array reordering, and reuse it in both flows:
- Editor flow: reorder the local draft array.
- Workout flow: reorder the active session array through the store.

### 2. Action group editor flow
In the Plan page editor:
- Each planned exercise row gets a visible drag handle.
- Dragging changes `draft.exercises` order only.
- Delete and numeric inputs remain separate controls, so accidental drags are avoided.
- Saving the action group preserves the new order.

### 3. Workout flow
In the Home workout stage:
- Each exercise card gets a drag handle.
- Reordering updates only `activeSession.exercises`.
- The current exercise should stay the same item after reorder; only its index changes.
- `currentExerciseIndex` must be recalculated after reorder so the workout continues from the same exercise.
- The feature is active only while `activeSession.isActive` and `stage === 'workout'`.

## Data Flow
- No schema change is required for saved action groups or workout records.
- Sortable item ids are view-level only and can be derived from the current array order.
- Home reorder uses store state because it needs to keep `currentExerciseIndex` aligned with the moved item.

## Edge Cases
- If a session has fewer than 2 exercises, hide the drag handle.
- If the dragged item is the current exercise, keep it current after the move.
- If the user ends the workout, the reordered session is discarded with the session state.
- Duplicate exercise entries remain governed by the app’s existing exercise identity model; the feature should not introduce a new persistence key just for sorting.

## Testing
- Add a pure helper test for moving an item in an array.
- Add a store-level test proving workout-session reorder keeps the same current exercise selected.
- Add a Plan editor test that reordering preserves exercise data and changes order only.
- Verify in the browser/simulator that:
  - drag handles appear where expected,
  - tapping cards still works,
  - workout reorder does not mutate the action group template.

## Success Criteria
- Editing an action group lets the user reorder exercises before saving.
- Training lets the user reorder the current workout session once without changing the template.
- The currently active exercise stays active after session reorder.
- Existing tap/edit/delete interactions still work normally.
