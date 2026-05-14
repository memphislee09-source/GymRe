# Workout Modal UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Align the workout edit modal with the active app language and simplify its actions into a single save control plus a centered add button.

**Architecture:** Keep the change localized to `ModifySessionModal`. Read the current `i18n` language once, use it for all exercise-name rendering in this modal, and simplify the list view so the only primary actions are save and add. Preserve existing drag, edit, and replace-session behavior.

**Tech Stack:** React 19, TypeScript, i18next, Tailwind CSS, lucide-react

---

### Task 1: Normalize modal language rendering

**Files:**
- Modify: `src/components/ModifySessionModal.tsx`

- [ ] **Step 1: Replace direct `i18n.language === 'zh'` checks with a reusable `isChinese` flag**

```tsx
const isChinese = i18n.language.startsWith('zh');
```

- [ ] **Step 2: Update all workout-modal exercise name renderers to use the same flag**

```tsx
<h3>{isChinese ? ex.nameZh : (ex.nameEn || ex.nameZh)}</h3>
```

- [ ] **Step 3: Build to confirm the modal still compiles**

Run: `npm run build`
Expected: build succeeds with no TypeScript errors.

### Task 2: Simplify modal actions

**Files:**
- Modify: `src/components/ModifySessionModal.tsx`

- [ ] **Step 1: Replace the top-right text save action with a same-size icon button**

```tsx
<button
  onClick={handleSave}
  className="flex h-10 w-10 items-center justify-center rounded-full border border-sky-100 bg-sky-50 text-sky-600 transition-colors hover:bg-sky-100"
  aria-label={t('common.save')}
>
  <Save size={18} />
</button>
```

- [ ] **Step 2: Remove the "replace workout group" button from the list view**

```tsx
<div className="pt-3">
  <div className="flex justify-center">
    <button
      onClick={() => setView('add')}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-sky-400 hover:bg-sky-50 hover:text-sky-500"
      aria-label={t('home.addExercise')}
    >
      <Plus size={18} />
    </button>
  </div>
</div>
```

- [ ] **Step 3: Ensure the add and save buttons are visually matched in size**

```tsx
className="flex h-10 w-10 items-center justify-center rounded-full ..."
```

- [ ] **Step 4: Rebuild to verify the modal still works**

Run: `npm run build`
Expected: build succeeds and the modal opens with the simplified action set.

### Task 3: Record the task in the repo checklist

**Files:**
- Modify: `tasks/todo.md`

- [ ] **Step 1: Add a short checklist item for the workout modal UI polish**

```md
- [ ] 本轮训练弹窗 UI 收口
```

- [ ] **Step 2: Add a review note after verification**

```md
## Review
- 动作名称现在统一跟随设置中的当前语言。
- 弹窗列表页只保留保存和添加两个核心动作。
- 保存与添加按钮已统一为同尺寸圆形按钮。
```

- [ ] **Step 3: Keep the checklist concise and current**

Run: `sed -n '1,120p' tasks/todo.md`
Expected: the new task appears once, with a short review section.
