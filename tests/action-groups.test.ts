import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createEmptyWeeklyPlans,
  createNewActionGroup,
  migrateLegacyPlanData,
  resolveActionGroupForDay,
} from '../src/utils/actionGroups.ts';

test('migrateLegacyPlanData converts legacy day plans into action groups and weekday assignments', () => {
  const result = migrateLegacyPlanData({
    plans: [
      {
        dayOfWeek: 1,
        muscleGroups: ['chest'],
        exercises: [
          { exerciseId: 'bench-press', targetSets: 4, targetReps: 10, targetLoad: 80 },
        ],
        warmup: [],
        cooldown: [],
      },
    ],
  });

  assert.equal(result.actionGroups.length, 1);
  assert.equal(result.weeklyPlans.length, 7);
  assert.equal(result.actionGroups[0].name, '动作组 1');
  assert.equal(result.weeklyPlans[0].actionGroupId, result.actionGroups[0].id);
});

test('createEmptyWeeklyPlans returns one placeholder per weekday', () => {
  const result = createEmptyWeeklyPlans();

  assert.equal(result.length, 7);
  assert.deepEqual(result.map((item) => item.dayOfWeek), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(result.every((item) => item.actionGroupId === null), true);
});

test('resolveActionGroupForDay returns the assigned action group for a weekday', () => {
  const result = resolveActionGroupForDay(
    [{ dayOfWeek: 1, actionGroupId: 'group-1' }],
    [{ id: 'group-1', name: 'Push', muscleGroups: ['chest'], exercises: [], warmup: [], cooldown: [] }],
    1,
  );

  assert.equal(result?.name, 'Push');
});

test('createNewActionGroup keeps group name and routines intact', () => {
  const group = createNewActionGroup(
    'Push Day',
    ['chest'],
    [{ exerciseId: 'bench-press', targetSets: 4, targetReps: 8, targetLoad: 80 }],
    [{ id: 'warm-1', nameZh: '热身', nameEn: 'Warm-up', target: '', durationOrReps: '5分钟' }],
    [{ id: 'cool-1', nameZh: '拉伸', nameEn: 'Cool-down', target: '', durationOrReps: '5分钟' }],
  );

  assert.equal(group.name, 'Push Day');
  assert.equal(group.warmup?.[0].id, 'warm-1');
  assert.equal(group.cooldown?.[0].id, 'cool-1');
});
