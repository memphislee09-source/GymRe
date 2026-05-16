# Stitch-Assisted UI Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign GymRe's interface without changing product behavior by using Stitch to define the visual system first, then refactoring shared UI primitives and page composition to match it.

**Architecture:** Split the work into two hard phases. First, prepare a precise Stitch input package, export `DESIGN.md` plus key screens, and approve one direction before touching UI code. Second, translate the approved design into a small shared UI layer (`tokens + shell + primitives`) and then refactor pages in descending order of product importance: `Home`, `Plan + ModifySessionModal`, then `Stats / Settings / Welcome`. Keep store shape, routes, translations, session flow, and import/export behavior unchanged unless a bug is directly exposed during the refactor.

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, Vite 7, Capacitor 8, i18next, Node test runner, Stitch `DESIGN.md`

---

### Task 1: Prepare the Stitch input package

**Files:**
- Create: `design/stitch/stitch-brief-v1.md`
- Create: `design/stitch/stitch-input-checklist.md`
- Create: `design/stitch/screen-map.md`
- Create: `design/stitch/component-inventory.md`
- Create: `design/stitch/baseline/README.md`
- Modify: `tasks/todo.md`

- [ ] **Step 1: Create the design intake directory structure**

```text
design/stitch/
  baseline/
    README.md
  stitch-brief-v1.md
  stitch-input-checklist.md
  screen-map.md
  component-inventory.md
```

- [ ] **Step 2: Write the Stitch brief with hard product constraints**

```md
# GymRe Stitch Brief v1

## Product
- Existing Android workout tracker
- Mobile-first, single-column, bottom navigation
- Bilingual UI: Chinese and English
- Local-first, no server workflow

## Hard Constraints
- Do not change functionality
- Do not change route structure
- Do not add or remove tabs
- Keep `Home`, `Plan`, `Stats`, `Settings`
- Keep workout states: idle, warmup, workout, cooldown, completed
- Keep plan editing, workout modification modal, action-group replacement, stats filters, settings import/export

## Design Goals
- Unify page structure, cards, buttons, chips, and modals
- Improve hierarchy and scan speed
- Keep density practical for repeated workout use
- Make the interface calmer and more consistent
- Avoid decorative variation between screens

## Anti-Goals
- No feature invention
- No marketing hero layouts
- No oversized empty space
- No decorative gradients as the main concept
- No desktop-first composition

## Required Output
1. Three visual directions for `Home idle`, `Home workout`, `Plan overview`
2. One recommended direction with rationale
3. `DESIGN.md`
4. Screen exports
5. Optional HTML/CSS export if available
```

- [ ] **Step 3: Write the screen map and component inventory so Stitch gets real context**

```md
# Screen Map

- `src/pages/Home.tsx`
  - idle state
  - warmup expanded
  - workout in progress
  - completed overlay
- `src/pages/Plan.tsx`
  - weekday overview
  - action-group list
  - action-group editor
- `src/components/ModifySessionModal.tsx`
  - list view
  - add view
  - config view
  - replace view
- `src/pages/Stats.tsx`
  - metric cards
  - range switcher
  - charts
- `src/pages/Settings.tsx`
  - main settings view
  - exercise library
  - profile modal
- `src/pages/Welcome.tsx`
  - language choice
  - profile setup
```

```md
# Component Inventory

- app shell: `src/components/Layout.tsx`
- bottom nav: `src/components/BottomNav.tsx`
- page transition: `src/components/PageTransition.tsx`
- sortable list item / drag handle: `src/components/SortableExerciseItem.tsx`
- reusable numeric input: `src/components/EditableNumberInput.tsx`
- workout modal: `src/components/ModifySessionModal.tsx`
```

- [ ] **Step 4: Capture the baseline screens that will be uploaded to Stitch**

Save these files under `design/stitch/baseline/`:

```text
home-idle.png
home-workout.png
home-completed.png
plan-overview.png
plan-editor.png
stats.png
settings-main.png
settings-library.png
modify-session-modal-list.png
modify-session-modal-replace.png
welcome-language.png
```

Use the local preview rather than static code snippets so Stitch sees the real current density, spacing, and interaction state.

- [ ] **Step 5: Record the intake package in the task log and commit it**

```bash
git add design/stitch/stitch-brief-v1.md design/stitch/stitch-input-checklist.md design/stitch/screen-map.md design/stitch/component-inventory.md design/stitch/baseline/README.md tasks/todo.md
git commit -m "docs: add stitch design intake package"
```

### Task 2: Run Stitch round 1 and store the approved outputs

**Files:**
- Create: `design/stitch/v1/DESIGN.md`
- Create: `design/stitch/v1/notes.md`
- Create: `design/stitch/v1/review.md`
- Create: `design/stitch/v1/screens/home-idle.png`
- Create: `design/stitch/v1/screens/home-workout.png`
- Create: `design/stitch/v1/screens/plan-overview.png`
- Create: `design/stitch/v1/screens/plan-editor.png`
- Create: `design/stitch/v1/screens/stats.png`
- Create: `design/stitch/v1/screens/settings-main.png`
- Create: `design/stitch/v1/screens/modify-session-modal.png`
- Create: `design/stitch/v1/export/index.html`
- Create: `design/stitch/v1/export/styles.css`
- Modify: `tasks/todo.md`

- [ ] **Step 1: Ask Stitch for only the first-round screens, not the whole app**

Paste this request after uploading the files from `design/stitch/baseline/`:

```md
Redesign the UI of this existing app without changing functionality.

Round 1 scope only:
- Home idle
- Home workout
- Plan overview

Requirements:
- Produce 3 distinct directions
- Recommend 1 direction and explain why
- Preserve the existing mobile single-column structure
- Keep information density practical for repeated daily use
- Keep the current navigation and workout flow intact
- Reuse one visual language across cards, buttons, chips, and modals

After we pick a direction, extend it to:
- Plan editor
- Stats
- Settings
- Modify session modal
```

- [ ] **Step 2: Export the Stitch artifacts into the repo instead of relying on a private link**

Required exports:

```text
design/stitch/v1/DESIGN.md
design/stitch/v1/screens/*.png
design/stitch/v1/notes.md
```

Optional but useful:

```text
design/stitch/v1/export/index.html
design/stitch/v1/export/styles.css
```

- [ ] **Step 3: Review the Stitch output against product constraints before any UI code changes**

Write `design/stitch/v1/review.md` with this checklist:

```md
# Stitch Review v1

- [ ] No feature invention
- [ ] No route or tab changes
- [ ] Home still supports existing state flow
- [ ] Plan still supports overview, list, and editor behavior
- [ ] Visual language is consistent across cards, chips, and modal surfaces
- [ ] Density is practical on a phone
- [ ] Chinese text still has enough width and line-height
- [ ] Bottom navigation remains usable with thumb reach
```

- [ ] **Step 4: Stop here unless the user explicitly approves the exported direction**

Do not refactor UI code until `design/stitch/v1/DESIGN.md` and the chosen direction are both present in the repository and accepted.

- [ ] **Step 5: Commit the accepted Stitch artifacts**

```bash
git add design/stitch/v1/DESIGN.md design/stitch/v1/notes.md design/stitch/v1/review.md design/stitch/v1/screens design/stitch/v1/export tasks/todo.md
git commit -m "docs: add approved stitch direction"
```

### Task 3: Translate the approved design into a repo UI contract

**Files:**
- Create: `design/stitch/v1/mapping.md`
- Modify: `tasks/todo.md`

- [ ] **Step 1: Map Stitch tokens to the app shell and surface system**

Document the exact handoff in `design/stitch/v1/mapping.md`:

```md
# Stitch Mapping

## Tokens
- app background
- shell background
- neutral surface
- elevated surface
- border
- primary text
- secondary text
- accent
- success
- danger

## Primitives to build
- `PageHeader`
- `SurfaceCard`
- `Button`
- `Chip`
- `IconButton`
- `ModalShell`
- `EmptyState`

## Screen ownership
- `Home` -> `src/pages/Home.tsx`
- `Plan` -> `src/pages/Plan.tsx`
- `Workout modal` -> `src/components/ModifySessionModal.tsx`
- `Stats` -> `src/pages/Stats.tsx`
- `Settings` -> `src/pages/Settings.tsx`
- `Welcome` -> `src/pages/Welcome.tsx`
```

- [ ] **Step 2: Explicitly mark what must not change during the refactor**

Add a section to `design/stitch/v1/mapping.md`:

```md
## Frozen Behavior
- Zustand store shape
- route paths
- i18n keys unless a label needs a new helper string
- workout session stage transitions
- import/export payload shape
- drag reorder behavior
```

- [ ] **Step 3: Record the code-level rollout order**

Append this order to `design/stitch/v1/mapping.md`:

```md
1. `src/index.css`
2. `src/components/Layout.tsx`
3. `src/components/BottomNav.tsx`
4. `src/components/ui/*`
5. `src/pages/Home.tsx`
6. `src/pages/Plan.tsx`
7. `src/components/ModifySessionModal.tsx`
8. `src/pages/Stats.tsx`
9. `src/pages/Settings.tsx`
10. `src/pages/Welcome.tsx`
```

- [ ] **Step 4: Commit the mapping document**

```bash
git add design/stitch/v1/mapping.md tasks/todo.md
git commit -m "docs: map stitch design to app ui contract"
```

### Task 4: Build the shared UI foundation in code

**Files:**
- Create: `src/components/ui/PageHeader.tsx`
- Create: `src/components/ui/SurfaceCard.tsx`
- Create: `src/components/ui/Button.tsx`
- Create: `src/components/ui/Chip.tsx`
- Create: `src/components/ui/IconButton.tsx`
- Create: `src/components/ui/ModalShell.tsx`
- Create: `src/components/ui/EmptyState.tsx`
- Modify: `src/index.css`
- Modify: `src/components/Layout.tsx`
- Modify: `src/components/BottomNav.tsx`
- Modify: `tasks/todo.md`

- [ ] **Step 1: Replace broad theme overrides with explicit tokens and component-friendly classes**

In `src/index.css`, keep the existing mobile shell idea but collapse the current scattered overrides into stable tokens and a small reusable layer:

```css
:root {
  --app-bg: ...;
  --app-shell: ...;
  --app-surface: ...;
  --app-surface-strong: ...;
  --app-border: ...;
  --app-text: ...;
  --app-muted: ...;
  --app-accent: ...;
  --app-success: ...;
  --app-danger: ...;
}
```

Avoid adding another round of `:is(...)[class*='bg-white']` theme hacks. Put the design decisions into primitives instead.

- [ ] **Step 2: Build the shared primitives before refactoring any page**

Use these minimal interfaces:

```tsx
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {}
export function SurfaceCard({ children, tone = 'default', className }: { children: React.ReactNode; tone?: 'default' | 'soft' | 'accent'; className?: string }) {}
export function Button({ variant = 'primary', size = 'md', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md' | 'icon' }) {}
export function Chip({ active, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {}
export function IconButton({ label, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {}
export function ModalShell({ title, leading, trailing, children }: { title: string; leading?: React.ReactNode; trailing?: React.ReactNode; children: React.ReactNode }) {}
export function EmptyState({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {}
```

- [ ] **Step 3: Move shell-level styling into `Layout` and `BottomNav`**

`src/components/Layout.tsx` should own:
- app shell width
- safe-area top padding
- background layer
- content container spacing

`src/components/BottomNav.tsx` should own:
- floating nav container
- active tab emphasis
- inactive tab contrast
- safe-area bottom padding

- [ ] **Step 4: Verify the foundation without touching behavior**

Run:

```bash
npm run build
```

Expected: build succeeds and the only visible differences are shell and primitive styling, not state flow changes.

- [ ] **Step 5: Commit the UI foundation**

```bash
git add src/index.css src/components/Layout.tsx src/components/BottomNav.tsx src/components/ui tasks/todo.md
git commit -m "refactor: add shared ui foundation"
```

### Task 5: Refactor `Home` around the new UI language

**Files:**
- Create: `src/components/home/ActionShortcutCard.tsx`
- Create: `src/components/home/RoutineSectionCard.tsx`
- Create: `src/components/home/WorkoutExerciseCard.tsx`
- Create: `src/components/home/CelebrationOverlay.tsx`
- Modify: `src/pages/Home.tsx`
- Modify: `tasks/todo.md`

- [ ] **Step 1: Extract the repeated Home display blocks instead of piling more JSX into `Home.tsx`**

Move the existing local structures into dedicated display components:

```text
RoutineSectionCard -> warmup / cooldown blocks
ActionShortcutCard -> adjust / replace workout shortcuts
WorkoutExerciseCard -> workout list item
CelebrationOverlay -> completed state overlay
```

- [ ] **Step 2: Rebuild the page structure with shared primitives**

`src/pages/Home.tsx` should read like this after the refactor:

```tsx
<PageTransition>
  <div className="...">
    <PageHeader ... />
    <SurfaceCard ... />   // today's plan / session status
    <RoutineSectionCard ... />
    <RoutineSectionCard ... />
    <ActionShortcutCard ... />
    <WorkoutExerciseCard ... />
  </div>
</PageTransition>
```

Keep all existing handlers and store interactions intact. This task is presentation refactoring, not session logic work.

- [ ] **Step 3: Manually verify all Home states in the browser**

Check these states:

```text
idle with assigned action group
idle with no assigned action group
warmup expanded
workout in progress
cooldown expanded
completed overlay
```

Also confirm:
- drag handle still does not overlap titles
- current exercise emphasis still works
- Chinese and English names still fit

- [ ] **Step 4: Re-run the current logic regression tests and build**

Run:

```bash
node --test tests/home-plan.test.ts tests/session-reorder.test.ts tests/workout-history.test.ts tests/workout-navigation.test.ts
npm run build
```

Expected: tests stay green and the app still builds.

- [ ] **Step 5: Commit the Home refactor**

```bash
git add src/components/home src/pages/Home.tsx tasks/todo.md
git commit -m "refactor: rebuild home ui around shared primitives"
```

### Task 6: Refactor `Plan` and `ModifySessionModal` as one editing system

**Files:**
- Create: `src/components/plan/DayAssignmentCard.tsx`
- Create: `src/components/plan/ActionGroupCard.tsx`
- Create: `src/components/plan/PlannedExerciseCard.tsx`
- Modify: `src/pages/Plan.tsx`
- Modify: `src/components/ModifySessionModal.tsx`
- Modify: `tasks/todo.md`

- [ ] **Step 1: Standardize list, editor, and modal surfaces around the same primitives**

Use the same components for:
- plan day cards
- action-group list items
- draft planned exercise rows
- modal headers
- filter chips
- empty states

The goal is that `Plan` and `ModifySessionModal` feel like the same editing system, not two unrelated UIs.

- [ ] **Step 2: Keep `Plan` view behavior frozen while replacing layout structure**

Preserve these states exactly:

```text
overview
list
editor
routine item modal
delete confirmation modal
```

Do not change:
- back-button behavior
- reorder behavior
- assignment logic
- save and delete flows

- [ ] **Step 3: Rebuild `ModifySessionModal` on top of `ModalShell`**

Preserve the existing internal views:

```text
list
add
config
replace
```

Unify:
- width
- header spacing
- back / close affordances
- search field framing
- chip styling
- action button sizing

- [ ] **Step 4: Verify plan and modal flows manually, then re-run the relevant tests**

Manual checks:

```text
overview -> list -> editor -> save
editor delete confirmation
modal list -> add -> config -> save
modal replace action group
drag reorder in both plan editor and workout modal
```

Run:

```bash
node --test tests/action-groups.test.ts tests/plan-reorder.test.ts tests/reorder.test.ts tests/session-reorder.test.ts
npm run build
```

- [ ] **Step 5: Commit the editing-system refactor**

```bash
git add src/components/plan src/pages/Plan.tsx src/components/ModifySessionModal.tsx tasks/todo.md
git commit -m "refactor: unify plan and session editing ui"
```

### Task 7: Bring `Stats`, `Settings`, and `Welcome` onto the same system and finish verification

**Files:**
- Modify: `src/pages/Stats.tsx`
- Modify: `src/pages/Settings.tsx`
- Modify: `src/pages/Welcome.tsx`
- Modify: `tasks/todo.md`

- [ ] **Step 1: Refactor `Stats` to use the shared shell without flattening its useful color cues**

Keep metric-specific colors for charts and summaries, but move these into the shared page structure:
- page header
- range switcher framing
- metric card sizing
- chart container surface

- [ ] **Step 2: Refactor `Settings` and `Welcome` to match the same density and component language**

Standardize:
- section spacing
- list row padding
- modal framing
- input framing
- primary and secondary actions

Keep:
- import/export/reset behavior
- exercise library filters
- first-run flow

- [ ] **Step 3: Run the full verification pass**

Run:

```bash
node --test tests/*.test.ts
npm run build
```

Expected:
- all current Node tests pass
- build passes
- `npm run lint` is **not** a completion gate for this plan because the repo currently has unrelated pre-existing lint failures in generated Android asset output and existing source files

- [ ] **Step 4: Verify the app visually in both web preview and Android shell**

Run:

```bash
npx cap sync android
cd android && ./gradlew :app:assembleGoogleDebug --no-daemon
```

Manual checks:
- Home safe areas still look correct on device
- bottom nav does not collide with Android gesture area
- modal heights still fit on smaller screens
- no text clipping in Chinese

- [ ] **Step 5: Write the review note and commit the finished refactor**

Add a concise review block to `tasks/todo.md`, then commit:

```bash
git add src/pages/Stats.tsx src/pages/Settings.tsx src/pages/Welcome.tsx tasks/todo.md
git commit -m "refactor: finish stitch-aligned ui rollout"
```

### Self-Review

- [ ] The plan keeps Stitch approval as a hard gate before UI code changes.
- [ ] The rollout order starts with shared primitives, not page-by-page style duplication.
- [ ] Home, Plan, and the workout modal are treated as the highest-risk pages and get dedicated verification.
- [ ] Verification uses the strongest practical checks available in this repo today: `node --test`, `npm run build`, browser review, and Android shell review.
- [ ] The plan does not rely on `npm run lint` because the current repo baseline is already red for unrelated reasons.
