# Home Temporary Plan and Clearable Number Inputs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a one-time Home plan override that replaces today’s workout once, plus clearable numeric inputs everywhere the app edits numbers.

**Architecture:** Keep the Home override as a tiny persisted local-only state entry keyed by date. Resolve today’s effective action group by checking the override first, then the weekly plan, and consume the override on the first workout start so it cannot apply twice. For inputs, add one shared editable-number component and one parser/formatter utility, then replace every direct numeric field with that component so blank input stays blank while editing and normalizes back to `0` on commit.

**Tech Stack:** React 19, TypeScript, Zustand, Node test runner, Capacitor

---

### Task 1: Temporary Home Plan Override

**Files:**
- Modify: `src/types/index.ts`
- Create: `src/utils/homePlan.ts`
- Modify: `src/store/useAppStore.ts`
- Modify: `src/pages/Home.tsx`
- Modify: `src/components/ModifySessionModal.tsx`
- Modify: `src/utils/actionGroups.ts`
- Modify: `src/locales/zh.json`
- Modify: `src/locales/en.json`
- Create: `tests/home-plan.test.ts`
- Modify: `tests/action-groups.test.ts`
- Modify: `tasks/todo.md`

- [ ] **Step 1: Write the failing tests**

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveHomeActionGroup, consumeTemporaryActionGroupOverride } from '../src/utils/homePlan.ts';

test('temporary override wins for today and does not touch weekly plans', () => {
  const result = resolveHomeActionGroup(
    [
      { dayOfWeek: 1, actionGroupId: 'weekly-group' },
    ],
    [
      { id: 'weekly-group', name: 'Weekly', muscleGroups: ['chest'], exercises: [], warmup: [], cooldown: [] },
      { id: 'temp-group', name: 'Temp', muscleGroups: ['back'], exercises: [], warmup: [], cooldown: [] },
    ],
    1,
    '2026-05-11',
    { date: '2026-05-11', actionGroupId: 'temp-group' },
  );

  assert.equal(result.actionGroup?.id, 'temp-group');
  assert.equal(result.source, 'temporary');
});
```

```ts
test('consuming a temporary override clears only the matching date', () => {
  const result = consumeTemporaryActionGroupOverride(
    { date: '2026-05-11', actionGroupId: 'temp-group' },
    '2026-05-11',
  );

  assert.equal(result, null);
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `node --test tests/home-plan.test.ts tests/action-groups.test.ts`

Expected: fail because `src/utils/homePlan.ts` and the new store fields/actions do not exist yet.

- [ ] **Step 3: Implement the temporary override path**

```ts
export interface TemporaryActionGroupOverride {
  date: string;
  actionGroupId: string;
}

export function resolveHomeActionGroup(...) {
  // temporary override first, then weekly plan
}
```

```ts
// useAppStore.ts
temporaryActionGroupOverride: null,
setTemporaryActionGroupOverride: (override) => set({ temporaryActionGroupOverride: override }),
clearTemporaryActionGroupOverride: () => set({ temporaryActionGroupOverride: null }),
```

```tsx
// Home.tsx
// add a Home-level button that opens the existing action-group picker in temporary mode
// show a clear button when today's override exists
// consume the override on the first workout start
```

- [ ] **Step 4: Run the tests again and confirm they pass**

Run: `node --test tests/home-plan.test.ts tests/action-groups.test.ts tests/workout-history.test.ts`

Expected: pass with the override resolution and cleanup behavior green.

- [ ] **Step 5: Commit the temporary-plan work**

```bash
git add src/types/index.ts src/utils/homePlan.ts src/store/useAppStore.ts src/pages/Home.tsx src/components/ModifySessionModal.tsx src/utils/actionGroups.ts src/locales/zh.json src/locales/en.json tests/home-plan.test.ts tests/action-groups.test.ts tasks/todo.md
git commit -m "feat: add one-time home plan override"
```

### Task 2: Clearable Numeric Inputs

**Files:**
- Create: `src/utils/numberInput.ts`
- Create: `src/components/EditableNumberInput.tsx`
- Modify: `src/pages/Home.tsx`
- Modify: `src/components/ModifySessionModal.tsx`
- Modify: `src/pages/Plan.tsx`
- Modify: `src/pages/Settings.tsx`
- Modify: `src/pages/Welcome.tsx`
- Create: `tests/number-input.test.ts`
- Modify: `tasks/todo.md`

- [ ] **Step 1: Write the failing tests**

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseEditableNumber, formatEditableNumber } from '../src/utils/numberInput.ts';

test('empty numeric text normalizes to zero on commit', () => {
  assert.equal(parseEditableNumber('', 'integer'), null);
  assert.equal(formatEditableNumber(0, 'integer'), '0');
});

test('decimal mode preserves fractional input', () => {
  assert.equal(parseEditableNumber('12.5', 'decimal'), 12.5);
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `node --test tests/number-input.test.ts`

Expected: fail because the new utility does not exist yet.

- [ ] **Step 3: Implement the shared editable number input**

```ts
export type NumberInputMode = 'integer' | 'decimal';

export function parseEditableNumber(value: string, mode: NumberInputMode): number | null {
  // parse only valid committed numbers; blank stays blank until blur
}
```

```tsx
// EditableNumberInput.tsx
// keep a local string buffer
// allow blank text while focused
// commit 0 on blur if the field is empty
```

- [ ] **Step 4: Replace every direct numeric field**

```tsx
<EditableNumberInput value={configParams.sets} onChange={(value) => setConfigParams({...configParams, sets: value})} mode="integer" />
```

```tsx
<EditableNumberInput value={profileForm.weight ?? 0} onChange={(value) => setProfileForm({...profileForm, weight: value})} mode="decimal" />
```

- [ ] **Step 5: Run the tests and build**

Run:
- `node --test tests/number-input.test.ts tests/home-plan.test.ts tests/action-groups.test.ts`
- `npm run build`

Expected: all tests pass and the app still builds cleanly.

- [ ] **Step 6: Commit the input work**

```bash
git add src/utils/numberInput.ts src/components/EditableNumberInput.tsx src/pages/Home.tsx src/components/ModifySessionModal.tsx src/pages/Plan.tsx src/pages/Settings.tsx src/pages/Welcome.tsx tests/number-input.test.ts tasks/todo.md
git commit -m "feat: add clearable numeric inputs"
```

### Task 3: Final Verification and Notes

**Files:**
- Modify: `tasks/todo.md`
- Modify: `README.md`
- Modify: `s.md`

- [ ] **Step 1: Update docs and task list**

```md
- [x] 首页支持一次性临时动作组覆盖
- [x] 所有数字输入支持清空后重输
```

- [ ] **Step 2: Run the full verification pass**

Run:
- `node --test tests/home-plan.test.ts tests/number-input.test.ts tests/action-groups.test.ts tests/exercise-muscle-groups.test.ts tests/workout-history.test.ts`
- `npm run build`

Expected: green before release packaging.

- [ ] **Step 3: Commit the release-ready state**

```bash
git add README.md s.md tasks/todo.md
git commit -m "docs: record temporary plan and clearable inputs"
```
