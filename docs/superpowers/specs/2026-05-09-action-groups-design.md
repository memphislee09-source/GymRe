# Action Groups Redesign Design

**Goal:** Split reusable workout definitions from per-day scheduling so users can create and edit action groups, then assign a group to each weekday.

**Architecture:** Store action groups and weekday assignments separately. The `Plan` route becomes a three-step flow: weekday overview, action-group list for the selected day, and action-group editor for create/edit. The editor reuses the existing exercise/warmup/cooldown form, while the old empty-plan screen is removed. The home screen resolves the current day through the assignment table and then loads the linked action group.

**Tech Stack:** React 19, TypeScript, Zustand, React Router, i18next, Capacitor

---

## Data Model

- `ActionGroup` stores:
  - `id`
  - `name`
  - `muscleGroups`
  - `exercises`
  - `warmup`
  - `cooldown`
- `WeeklyPlan` stores:
  - `dayOfWeek`
  - `actionGroupId`

Legacy `DailyPlan` data is migrated into this shape on load:

- Each old day-specific plan becomes one action group.
- The weekday keeps a pointer to the new group.
- If a weekday had no legacy plan, it stays unassigned.

## User Flow

### Weekday Overview

- The plan tab shows Monday through Sunday.
- Tapping a day opens that day’s action-group list.
- The summary row shows the assigned group name if one exists.

### Action-Group List

- The selected day shows all saved action groups.
- Tapping a group assigns it to that day.
- The row also includes an edit button for modifying the group.
- The top-right add button opens the editor in create mode.

### Action-Group Editor

- The editor reuses the current plan-editing layout:
  - group name
  - muscle groups
  - warmup
  - workout exercises
  - cooldown
- The “计划制定指南” card moves to the bottom of this editor.
- Saving a new group returns to the list and keeps the group available for assignment.
- Saving an edit updates the group in place and preserves any current weekday assignment.

## Home Screen Behavior

- Today resolves to `weeklyPlans[dayOfWeek] -> actionGroups[groupId]`.
- If a day has no assignment, Home shows the rest-day state.
- Workout start, warmup, workout, and cooldown all use the assigned group’s data.

## Settings / Backup

- Export includes `actionGroups` and `weeklyPlans`.
- Import accepts both the new shape and legacy `plans` backups.

## Testing

- Add tests for legacy-to-new migration.
- Add tests for day-to-group resolution.
- Keep the existing workout navigation test.
- Verify the app still builds after the UI split.

## Non-Goals

- No new cloud sync.
- No redesign of the workout session flow.
- No deletion of the profile/onboarding flow.
