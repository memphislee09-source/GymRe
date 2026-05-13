import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearTemporaryActionGroupOverrideForDeletedGroup,
  consumeTemporaryActionGroupOverride,
  resolveHomeActionGroup,
} from '../src/utils/homePlan.ts';

test('temporary override wins for today and leaves weekly plans untouched', () => {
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

test('stale override falls back to weekly plan and is marked stale', () => {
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
    { date: '2026-05-10', actionGroupId: 'temp-group' },
  );

  assert.equal(result.actionGroup?.id, 'weekly-group');
  assert.equal(result.source, 'weekly');
  assert.equal(result.shouldClearOverride, true);
});

test('consuming a temporary override clears only the matching day', () => {
  const result = consumeTemporaryActionGroupOverride(
    { date: '2026-05-11', actionGroupId: 'temp-group' },
    '2026-05-11',
  );

  assert.equal(result, null);
});

test('deleting the selected group clears the temporary override', () => {
  const result = clearTemporaryActionGroupOverrideForDeletedGroup(
    { date: '2026-05-11', actionGroupId: 'temp-group' },
    'temp-group',
  );

  assert.equal(result, null);
});

test('starting a session consumes the temporary override once', async () => {
  type StorageLike = {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
    removeItem: (key: string) => void;
    clear: () => void;
    key: (index: number) => string | null;
    readonly length: number;
  };

  const storage = (() => {
    const data = new Map<string, string>();
    return {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => {
        data.set(key, value);
      },
      removeItem: (key: string) => {
        data.delete(key);
      },
      clear: () => {
        data.clear();
      },
      key: (index: number) => Array.from(data.keys())[index] ?? null,
      get length() {
        return data.size;
      },
    };
  })();

  const originalLocalStorage = (globalThis as typeof globalThis & { localStorage?: StorageLike }).localStorage;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: storage,
  });

  try {
    const { useAppStore } = await import('../src/store/useAppStore.ts');

    useAppStore.getState().resetData();
    useAppStore.getState().addActionGroup({
      id: 'temp-group',
      name: 'Temp',
      muscleGroups: ['chest'],
      exercises: [],
      warmup: [],
      cooldown: [],
    });
    useAppStore.getState().setTemporaryActionGroupOverride({
      date: '2026-05-11',
      actionGroupId: 'temp-group',
    });

    useAppStore.getState().startSession(useAppStore.getState().actionGroups[0], '2026-05-11');

    assert.equal(useAppStore.getState().temporaryActionGroupOverride, null);
    assert.equal(useAppStore.getState().activeSession.currentActionGroupId, 'temp-group');
  } finally {
    if (originalLocalStorage) {
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: originalLocalStorage,
      });
    } else {
      delete (globalThis as typeof globalThis & { localStorage?: StorageLike }).localStorage;
    }
  }
});
