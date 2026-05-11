import { WARMUP_ROUTINE, COOLDOWN_ROUTINE } from '../data/routines.ts';
import type {
  ActionGroup,
  AppImportData,
  DailyPlan,
  LegacyAppData,
  WeeklyPlan,
  MuscleGroup,
  PlannedExercise,
  RoutineItem,
  WorkoutRecord,
  ActiveSessionState,
  Exercise,
  User,
} from '../types';

export interface LegacyPlanData {
  plans?: DailyPlan[];
}

export interface MigratedActionGroupData {
  actionGroups: ActionGroup[];
  weeklyPlans: WeeklyPlan[];
}

export interface NormalizedAppData {
  user: User | null;
  exercises: Exercise[];
  actionGroups: ActionGroup[];
  weeklyPlans: WeeklyPlan[];
  records: WorkoutRecord[];
  activeSession: ActiveSessionState | null;
}

function cloneRoutine(items?: RoutineItem[]): RoutineItem[] {
  return (items || []).map((item) => ({ ...item }));
}

function normalizeLegacyPlan(plan: DailyPlan, index: number): ActionGroup {
  return {
    id: `group-${plan.dayOfWeek}-${index}-${Date.now()}`,
    name: `动作组 ${index + 1}`,
    muscleGroups: [...plan.muscleGroups],
    exercises: plan.exercises.map((item) => ({ ...item })),
    warmup: cloneRoutine(plan.warmup || WARMUP_ROUTINE),
    cooldown: cloneRoutine(plan.cooldown || COOLDOWN_ROUTINE),
  };
}

export function createEmptyWeeklyPlans(): WeeklyPlan[] {
  return Array.from({ length: 7 }, (_, index) => ({
    dayOfWeek: index + 1,
    actionGroupId: null,
  }));
}

export function migrateLegacyPlanData(data: LegacyPlanData): MigratedActionGroupData {
  const legacyPlans = data.plans || [];
  if (legacyPlans.length === 0) {
    return {
      actionGroups: [],
      weeklyPlans: createEmptyWeeklyPlans(),
    };
  }

  const actionGroups = legacyPlans.map((plan, index) => normalizeLegacyPlan(plan, index));
  const weeklyPlans = createEmptyWeeklyPlans().map((weeklyPlan) => {
    const matchedIndex = legacyPlans.findIndex((plan) => plan.dayOfWeek === weeklyPlan.dayOfWeek);
    if (matchedIndex < 0) {
      return weeklyPlan;
    }
    return {
      ...weeklyPlan,
      actionGroupId: actionGroups[matchedIndex]?.id || null,
    };
  });

  return { actionGroups, weeklyPlans };
}

export function resolveActionGroupForDay(
  weeklyPlans: WeeklyPlan[],
  actionGroups: ActionGroup[],
  dayOfWeek: number,
): ActionGroup | null {
  const weeklyPlan = weeklyPlans.find((item) => item.dayOfWeek === dayOfWeek);
  if (!weeklyPlan?.actionGroupId) return null;
  return actionGroups.find((item) => item.id === weeklyPlan.actionGroupId) || null;
}

export function deleteActionGroupWithCleanup(
  actionGroups: ActionGroup[],
  weeklyPlans: WeeklyPlan[],
  id: string,
): { actionGroups: ActionGroup[]; weeklyPlans: WeeklyPlan[] } {
  return {
    actionGroups: actionGroups.filter((item) => item.id !== id),
    weeklyPlans: weeklyPlans.map((plan) => (plan.actionGroupId === id ? { ...plan, actionGroupId: null } : plan)),
  };
}

export function clearActionGroupAssignmentForDay(
  weeklyPlans: WeeklyPlan[],
  dayOfWeek: number,
): WeeklyPlan[] {
  return weeklyPlans.map((plan) => (plan.dayOfWeek === dayOfWeek ? { ...plan, actionGroupId: null } : plan));
}

export function normalizeImportedAppData(data: AppImportData | LegacyAppData): NormalizedAppData {
  if ('actionGroups' in data || 'weeklyPlans' in data) {
    return {
      user: data.user || null,
      exercises: data.exercises || [],
      actionGroups: data.actionGroups || [],
      weeklyPlans: data.weeklyPlans || createEmptyWeeklyPlans(),
      records: data.records || [],
      activeSession: data.activeSession || null,
    };
  }

  const legacyPlans = 'plans' in data ? data.plans || [] : [];
  const migrated = migrateLegacyPlanData({ plans: legacyPlans });
  return {
    user: data.user || null,
    exercises: data.exercises || [],
    actionGroups: migrated.actionGroups,
    weeklyPlans: migrated.weeklyPlans,
    records: data.records || [],
    activeSession: data.activeSession || null,
  };
}

export function createNewActionGroup(
  name: string,
  muscleGroups: MuscleGroup[],
  exercises: PlannedExercise[],
  warmup: RoutineItem[],
  cooldown: RoutineItem[],
): ActionGroup {
  return {
    id: `group-${Date.now()}`,
    name,
    muscleGroups: [...muscleGroups],
    exercises: exercises.map((item) => ({ ...item })),
    warmup: cloneRoutine(warmup),
    cooldown: cloneRoutine(cooldown),
  };
}
