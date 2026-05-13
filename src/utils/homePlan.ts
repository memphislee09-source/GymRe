import type { ActionGroup, TemporaryActionGroupOverride, WeeklyPlan } from '../types';
import { resolveActionGroupForDay } from './actionGroups.ts';

export type HomePlanSource = 'temporary' | 'weekly' | 'none';

export interface HomePlanResolution {
  actionGroup: ActionGroup | null;
  source: HomePlanSource;
  shouldClearOverride: boolean;
}

export function createTemporaryActionGroupOverride(
  date: string,
  actionGroupId: string,
): TemporaryActionGroupOverride {
  return { date, actionGroupId };
}

export function resolveHomeActionGroup(
  weeklyPlans: WeeklyPlan[],
  actionGroups: ActionGroup[],
  dayOfWeek: number,
  todayDate: string,
  temporaryActionGroupOverride: TemporaryActionGroupOverride | null,
): HomePlanResolution {
  const weeklyActionGroup = resolveActionGroupForDay(weeklyPlans, actionGroups, dayOfWeek);

  if (!temporaryActionGroupOverride) {
    return {
      actionGroup: weeklyActionGroup,
      source: weeklyActionGroup ? 'weekly' : 'none',
      shouldClearOverride: false,
    };
  }

  if (temporaryActionGroupOverride.date !== todayDate) {
    return {
      actionGroup: weeklyActionGroup,
      source: weeklyActionGroup ? 'weekly' : 'none',
      shouldClearOverride: true,
    };
  }

  const temporaryActionGroup = actionGroups.find((item) => item.id === temporaryActionGroupOverride.actionGroupId) || null;

  if (!temporaryActionGroup) {
    return {
      actionGroup: weeklyActionGroup,
      source: weeklyActionGroup ? 'weekly' : 'none',
      shouldClearOverride: true,
    };
  }

  return {
    actionGroup: temporaryActionGroup,
    source: 'temporary',
    shouldClearOverride: false,
  };
}

export function consumeTemporaryActionGroupOverride(
  temporaryActionGroupOverride: TemporaryActionGroupOverride | null,
  todayDate: string,
): TemporaryActionGroupOverride | null {
  if (!temporaryActionGroupOverride) return null;
  return temporaryActionGroupOverride.date === todayDate ? null : temporaryActionGroupOverride;
}

export function clearTemporaryActionGroupOverrideForDeletedGroup(
  temporaryActionGroupOverride: TemporaryActionGroupOverride | null,
  deletedActionGroupId: string,
): TemporaryActionGroupOverride | null {
  if (!temporaryActionGroupOverride) return null;
  return temporaryActionGroupOverride.actionGroupId === deletedActionGroupId ? null : temporaryActionGroupOverride;
}
