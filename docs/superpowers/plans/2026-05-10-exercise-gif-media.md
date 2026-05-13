# Exercise GIF Media Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Import single-exercise tutorial videos from `/Volumes/Movies/video` into GIF-backed exercise records, expand the exercise library with the matching movements, and show a play button wherever a GIF exists.

**Architecture:** Keep the raw MP4 library outside the repo and generate only compressed GIF assets plus a deterministic exercise metadata file inside the app. Add one reusable media model on `Exercise`, one import script that classifies filenames and emits assets, and one shared modal/button pair that the workout screen, action-group editor, and exercise library can all reuse.

**Tech Stack:** Node.js scripts, `ffmpeg`, React 19, TypeScript, Zustand, Capacitor/Vite static asset handling.

---

### Task 1: Define the media model and asset layout

**Files:**
- Modify: `src/types/index.ts`
- Modify: `src/data/exercises.ts`
- Create: `public/exercise-gifs/` (generated assets only)
- Create: `src/data/exerciseMedia.ts`

- [ ] **Step 1: Write the failing test**

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { getExerciseMediaById } from '../src/data/exerciseMedia.ts';

test('returns null for exercises without gif media', () => {
  assert.equal(getExerciseMediaById('bench-press'), null);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/exercise-media.test.ts`
Expected: FAIL because `src/data/exerciseMedia.ts` does not exist yet.

- [ ] **Step 3: Write minimal implementation**

```ts
export interface ExerciseMedia {
  gifPath: string;
  sourceVideoName?: string;
}

export const exerciseMedia: Record<string, ExerciseMedia> = {};

export const getExerciseMediaById = (exerciseId: string) => exerciseMedia[exerciseId] ?? null;
```

Update `Exercise` to include `gifPath?: string` and keep existing import/export paths stable.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/exercise-media.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/types/index.ts src/data/exercises.ts src/data/exerciseMedia.ts tests/exercise-media.test.ts
git commit -m "feat: add exercise media model"
```

### Task 2: Build the video-to-GIF import script

**Files:**
- Create: `scripts/import-exercise-media.mjs`
- Create: `scripts/exercise-media-map.json`
- Create: `tests/exercise-media-import.test.ts`
- Modify: `.gitignore`

- [ ] **Step 1: Write the failing test**

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyExerciseVideo } from '../scripts/exercise-media-map.mjs';

test('classifies a strict single-move tutorial as a bench press asset', () => {
  const result = classifyExerciseVideo('Perfect Dumbbell Bench Press Form 🏋️ ｜ 3D Animatio.mp4');
  assert.equal(result.exerciseId, 'bench-press');
});

test('rejects a broad workout compilation title', () => {
  const result = classifyExerciseVideo('3D Back Workout 💥 ｜ Build a Strong Back.mp4');
  assert.equal(result.exerciseId, null);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/exercise-media-import.test.ts`
Expected: FAIL because the importer/classifier is not implemented yet.

- [ ] **Step 3: Write minimal implementation**

```js
export function classifyExerciseVideo(filename) {
  const normalized = filename.toLowerCase();
  if (normalized.includes('bench press')) return { exerciseId: 'bench-press' };
  if (normalized.includes('push up')) return { exerciseId: 'push-up' };
  return { exerciseId: null };
}
```

Implement the real matcher table in the script so that it:
- accepts only single-exercise tutorial titles
- rejects generic workout / routine / compilation / overview titles
- emits GIFs into `public/exercise-gifs/`
- generates `src/data/exerciseMedia.ts` and a companion JSON map
- keeps the raw MP4 files out of git

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/exercise-media-import.test.ts`
Expected: PASS.

Then run the importer against `/Volumes/Movies/video` and inspect:

```bash
node scripts/import-exercise-media.mjs --input /Volumes/Movies/video --output public/exercise-gifs
```

Expected: only single-move tutorials generate GIFs and media entries; broad titles are skipped.

- [ ] **Step 5: Commit**

```bash
git add scripts/import-exercise-media.mjs scripts/exercise-media-map.json src/data/exerciseMedia.ts public/exercise-gifs .gitignore tests/exercise-media-import.test.ts
git commit -m "feat: import exercise gif assets"
```

### Task 3: Surface media metadata in the exercise library and workout session

**Files:**
- Modify: `src/pages/Settings.tsx`
- Modify: `src/pages/Home.tsx`
- Modify: `src/pages/Plan.tsx`
- Modify: `src/components/ModifySessionModal.tsx`
- Create: `src/components/ExerciseGifModal.tsx`
- Create: `src/components/ExerciseMediaButton.tsx`

- [ ] **Step 1: Write the failing test**

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { hasExerciseGif } from '../src/data/exerciseMedia.ts';

test('returns true only for exercises with imported gif media', () => {
  assert.equal(hasExerciseGif('bench-press'), true);
  assert.equal(hasExerciseGif('unknown-exercise'), false);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/exercise-media.test.ts`
Expected: FAIL until the media map is populated by Task 2.

- [ ] **Step 3: Write minimal implementation**

```tsx
function ExerciseMediaButton({ exerciseId, onOpen }) {
  const media = getExerciseMediaById(exerciseId);
  if (!media?.gifPath) return null;
  return (
    <button type="button" onClick={onOpen} aria-label="Play exercise gif">
      <Play size={16} />
    </button>
  );
}
```

Wire the button into:
- the workout exercise cards in `Home.tsx`
- each exercise row in the action-group editor in `ModifySessionModal.tsx`
- each exercise card in the exercise library list in `Settings.tsx`

Use one shared `ExerciseGifModal` that renders the GIF, exercise name, and close button. No GIF means no button.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run build`
Expected: PASS, with the play button visible only for exercises that have `gifPath`.

- [ ] **Step 5: Commit**

```bash
git add src/pages/Home.tsx src/pages/Plan.tsx src/pages/Settings.tsx src/components/ModifySessionModal.tsx src/components/ExerciseGifModal.tsx src/components/ExerciseMediaButton.tsx
git commit -m "feat: show exercise gif previews"
```

### Task 4: Update import/export and docs

**Files:**
- Modify: `src/pages/Settings.tsx`
- Modify: `README.md`
- Modify: `s.md`
- Modify: `tasks/todo.md`

- [ ] **Step 1: Write the failing test**

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { exportableExerciseShape } from '../src/data/exerciseMedia.ts';

test('exported exercise shape includes gifPath for supported media', () => {
  assert.equal(exportableExerciseShape().includes('gifPath'), true);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/exercise-media.test.ts`
Expected: FAIL until export/import helpers reflect the new field.

- [ ] **Step 3: Write minimal implementation**

Update export/import so `gifPath` survives backup and restore, and document:
- the source directory `/Volumes/Movies/video`
- the fact that only single-exercise tutorial videos are imported
- the `public/exercise-gifs/` output path
- how to rerun the importer when the video library changes

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/pages/Settings.tsx README.md s.md tasks/todo.md
git commit -m "docs: document exercise media import flow"
```

### Task 5: Verify on device

**Files:**
- None

- [ ] **Step 1: Run the full verification suite**

Run:
```bash
node --test tests/exercise-media.test.ts tests/exercise-media-import.test.ts tests/action-groups.test.ts tests/workout-history.test.ts tests/workout-navigation.test.ts
npm run build
npx cap sync android
JAVA_HOME=/Users/memphis/.gradle/jdks/eclipse_adoptium-21-aarch64-os_x.2/jdk-21.0.7+6/Contents/Home ./android/gradlew -p android :app:installGoogleDebug --no-daemon
```

Expected: all tests pass, build succeeds, APK installs cleanly.

- [ ] **Step 2: Confirm UI behavior in the simulator**

Verify:
- workout cards show play buttons only when the exercise has a GIF
- action-group editor rows show play buttons only when media exists
- exercise library rows show play buttons only when media exists
- tapping the button opens the GIF modal and the GIF animates
- exercises without media do not render a dead button or empty placeholder

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "chore: verify exercise gif media flow"
```

## Self-Review

- Coverage check: import/classification, media model, UI wiring, docs, and device verification all have tasks.
- Placeholder scan: no TBD/TODO placeholders remain in the plan.
- Type consistency: `Exercise.gifPath`, `ExerciseMedia`, `getExerciseMediaById`, and `classifyExerciseVideo` are used consistently across tasks.
- Scope check: the plan is split into one media import pipeline and one UI surfacing pass, which is small enough to implement cleanly.
