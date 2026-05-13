# Main Sync and UI Merge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sync the current `main` checkpoint to GitHub, merge `codex/public-ui-monochrome-cyan` into `main`, verify the merged `main` in the local preview, and then clean up extra local branches after confirmation.

**Architecture:** Treat this as two checkpoints. First, commit and push the current dirty `main` workspace so GitHub matches the current baseline. Second, commit the final monochrome-cyan UI changes in their worktree, merge that branch into `main`, and rebuild the merged result for visual confirmation. Keep workspace artifacts that are clearly local-only out of the sync commit.

**Tech Stack:** Git, React 19, Vite 7, Codex worktrees.

---

### Task 1: Capture and Push the Current `main` Baseline

**Files:**
- Modify: `package.json`, `package-lock.json`
- Modify: `src/components/ModifySessionModal.tsx`, `src/pages/Home.tsx`, `src/pages/Plan.tsx`, `src/pages/Settings.tsx`, `src/pages/Welcome.tsx`, `src/store/useAppStore.ts`, `src/types/index.ts`
- Create: `src/components/EditableNumberInput.tsx`, `src/components/SortableExerciseItem.tsx`, `src/utils/homePlan.ts`, `src/utils/numberInput.ts`, `src/utils/reorder.ts`, `src/utils/sessionReorder.ts`
- Create: `tests/exercise-muscle-groups.test.ts`, `tests/home-plan.test.ts`, `tests/number-input.test.ts`, `tests/plan-reorder.test.ts`, `tests/reorder.test.ts`, `tests/session-reorder.test.ts`
- Create: `tasks/lessons.md`, `tasks/todo.md`, `docs/superpowers/plans/2026-05-13-main-sync-and-ui-merge.md`, `CLAUDE.md`
- Create: `public/exercise-gifs/bent-knee-lying-twist.gif`, `public/exercise-gifs/bulgarian-split-squat.gif`, `public/exercise-gifs/goblet-squat.gif`, `public/exercise-gifs/kettlebell-sumo-squat.gif`, `public/se/`, `public/we/`

- [ ] **Step 1: Stage only app/source/docs assets that belong on GitHub**

```bash
git add -A . \
  ':(exclude).sisyphus' \
  ':(exclude)lessons.md' \
  ':(exclude)public/exercise-gifs/manual-review' \
  ':(exclude)public/exercise-gifs/manual-review-remaining'
```

- [ ] **Step 2: Commit the baseline**

```bash
git commit -m "chore: checkpoint main before ui merge"
```

- [ ] **Step 3: Push the baseline**

```bash
git push origin main
```

### Task 2: Finalize the Monochrome Cyan UI Branch

**Files:**
- Modify: `src/index.css`, `src/pages/Home.tsx`

- [ ] **Step 1: Commit the branch polish**

```bash
git add src/index.css src/pages/Home.tsx
git commit -m "chore: tune start button breathing"
```

- [ ] **Step 2: Push the branch**

```bash
git push origin codex/public-ui-monochrome-cyan
```

- [ ] **Step 3: Merge the branch into `main`**

```bash
git switch main
git merge --no-ff codex/public-ui-monochrome-cyan
```

### Task 3: Rebuild and Verify the Merged `main`

**Files:**
- Modify: merged `main` working tree only

- [ ] **Step 1: Rebuild the merged main branch**

```bash
npm run build
```

- [ ] **Step 2: Let the user refresh the Codex app preview**

```text
Open http://127.0.0.1:4174/ in the Codex app and refresh the page to inspect the merged main UI.
```

- [ ] **Step 3: After confirmation, clean extra local branches and worktrees**

```bash
git worktree remove --force /Users/memphis/.config/superpowers/worktrees/gymre/public-open-source
git worktree remove --force /Users/memphis/.config/superpowers/worktrees/gymre/public-ui-precision-cyan
git worktree remove --force /Users/memphis/.config/superpowers/worktrees/gymre/public-ui-soft-studio
```

- [ ] **Step 4: Push the finalized `main`**

```bash
git push origin main
```

### Self-Review

- [ ] The baseline commit on `main` includes the current app and docs changes but excludes local-only review artifacts.
- [ ] The monochrome-cyan branch has been committed and merged into `main`.
- [ ] The merged `main` passes `npm run build`.
- [ ] The user has manually confirmed the refreshed preview in the Codex app.
- [ ] Extra worktrees are removed only after confirmation.
