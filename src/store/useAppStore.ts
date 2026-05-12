import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  ActionGroup,
  AppImportData,
  Exercise,
  LegacyAppData,
  RoutineItem,
  User,
  WeeklyPlan,
  WorkoutRecord,
  WorkoutSet,
  ActiveSessionState,
} from '../types';
import { WARMUP_ROUTINE, COOLDOWN_ROUTINE } from '../data/routines';
import {
  createEmptyWeeklyPlans,
  clearActionGroupAssignmentForDay,
  deleteActionGroupWithCleanup,
  resolveActionGroupForDay,
  normalizeImportedAppData,
} from '../utils/actionGroups';
import { createSessionExercisesFromGroup } from '../utils/workoutHistory';
import {
  clearTemporaryActionGroupOverrideForDeletedGroup,
  consumeTemporaryActionGroupOverride,
} from '../utils/homePlan';
import { reorderActiveSessionExercises as reorderSessionExercises } from '../utils/sessionReorder';
import { defaultExercises } from '../data/exercises';
import { importedExercises } from '../data/importedExercises.generated.ts';

const buildDefaultExerciseLibrary = (): Exercise[] => [...defaultExercises, ...importedExercises];

const defaultExerciseLibrary = buildDefaultExerciseLibrary();

const mergeExerciseLibrary = (exercises: Exercise[]): Exercise[] => {
  const byId = new Map(defaultExerciseLibrary.map((exercise) => [exercise.id, exercise]));
  for (const exercise of exercises) {
    const existing = byId.get(exercise.id);
    byId.set(exercise.id, {
      ...(existing || exercise),
      ...exercise,
    });
  }
  return [...byId.values()];
};

export interface AppState {
  user: User | null;
  exercises: Exercise[];
  actionGroups: ActionGroup[];
  weeklyPlans: WeeklyPlan[];
  records: WorkoutRecord[];
  temporaryActionGroupOverride: { date: string; actionGroupId: string } | null;

  activeSession: ActiveSessionState;

  setUser: (user: User) => void;
  addExercise: (exercise: Exercise) => void;
  updateExercise: (exercise: Exercise) => void;
  deleteExercise: (id: string) => void;

  addActionGroup: (group: ActionGroup) => void;
  updateActionGroup: (group: ActionGroup) => void;
  deleteActionGroup: (id: string) => void;
  assignActionGroupToDay: (dayOfWeek: number, actionGroupId: string | null) => void;
  setTemporaryActionGroupOverride: (override: { date: string; actionGroupId: string } | null) => void;
  updateWeekdayPlans: (weeklyPlans: WeeklyPlan[]) => void;

  addRecord: (record: WorkoutRecord) => void;
  updateRecord: (record: WorkoutRecord) => void;

  startSession: (group: ActionGroup) => void;
  replaceActiveSessionActionGroup: (group: ActionGroup, records: WorkoutRecord[]) => void;
  setSessionStage: (stage: ActiveSessionState['stage']) => void;
  setSessionExerciseIndex: (index: number) => void;
  updateActiveSessionExercises: (exercises: { exerciseId: string; sets: WorkoutSet[] }[]) => void;
  reorderActiveSessionExercises: (fromIndex: number, toIndex: number) => void;
  toggleActiveSessionWarmup: (id: string) => void;
  toggleActiveSessionCooldown: (id: string) => void;
  endSession: () => void;

  resetData: () => void;
  importData: (data: AppImportData | LegacyAppData) => void;
  resolveActionGroupForDay: typeof resolveActionGroupForDay;
}

const cloneRoutine = (items: RoutineItem[] = []) => items.map((item) => ({ ...item }));

const createEmptySession = (): ActiveSessionState => ({
  isActive: false,
  startTime: null,
  stage: 'warmup',
  currentExerciseIndex: 0,
  currentActionGroupId: null,
  exercises: [],
  warmup: [],
  cooldown: [],
  completedWarmups: [],
  completedCooldowns: [],
});

const normalizeSession = (session?: Partial<ActiveSessionState> | null): ActiveSessionState => {
  if (!session) return createEmptySession();

  return {
    isActive: session.isActive ?? false,
    startTime: session.startTime ?? null,
    stage: session.stage ?? 'warmup',
    currentExerciseIndex: session.currentExerciseIndex ?? 0,
    currentActionGroupId: session.currentActionGroupId ?? null,
    exercises: session.exercises ?? [],
    warmup: session.warmup ?? [],
    cooldown: session.cooldown ?? [],
    completedWarmups: session.completedWarmups ?? [],
    completedCooldowns: session.completedCooldowns ?? [],
  };
};

const migrateImportData = (data: AppImportData | LegacyAppData): Partial<AppState> => {
  const normalized = normalizeImportedAppData(data);
  return {
    user: normalized.user,
    exercises: normalized.exercises.length ? mergeExerciseLibrary(normalized.exercises) : defaultExerciseLibrary,
    actionGroups: normalized.actionGroups,
    weeklyPlans: normalized.weeklyPlans,
    records: normalized.records,
    temporaryActionGroupOverride: null,
    activeSession: normalizeSession(normalized.activeSession),
  };
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      exercises: defaultExerciseLibrary,
      actionGroups: [],
      weeklyPlans: createEmptyWeeklyPlans(),
      records: [],
      temporaryActionGroupOverride: null,
      activeSession: createEmptySession(),

      setUser: (user: User) => set({ user }),

      importData: (data: AppImportData | LegacyAppData) => set(() => migrateImportData(data)),

      addExercise: (exercise: Exercise) => set((state) => ({
        exercises: [...state.exercises, exercise],
      })),

      updateExercise: (updatedExercise: Exercise) => set((state) => ({
        exercises: state.exercises.map((e) => (e.id === updatedExercise.id ? updatedExercise : e)),
      })),

      deleteExercise: (id: string) => set((state) => ({
        exercises: state.exercises.filter((e) => e.id !== id),
      })),

      addActionGroup: (group: ActionGroup) => set((state) => ({
        actionGroups: [...state.actionGroups, group],
      })),

      updateActionGroup: (group: ActionGroup) => set((state) => ({
        actionGroups: state.actionGroups.map((item) => (item.id === group.id ? group : item)),
      })),

      deleteActionGroup: (id: string) => set((state) => ({
        ...deleteActionGroupWithCleanup(state.actionGroups, state.weeklyPlans, id),
        temporaryActionGroupOverride: clearTemporaryActionGroupOverrideForDeletedGroup(state.temporaryActionGroupOverride, id),
      })),

      assignActionGroupToDay: (dayOfWeek: number, actionGroupId: string | null) => set((state) => ({
        weeklyPlans: actionGroupId === null
          ? clearActionGroupAssignmentForDay(
            state.weeklyPlans.some((plan) => plan.dayOfWeek === dayOfWeek)
              ? state.weeklyPlans
              : [...state.weeklyPlans, { dayOfWeek, actionGroupId: null }],
            dayOfWeek,
          )
          : state.weeklyPlans.some((plan) => plan.dayOfWeek === dayOfWeek)
            ? state.weeklyPlans.map((plan) => (plan.dayOfWeek === dayOfWeek ? { ...plan, actionGroupId } : plan))
            : [...state.weeklyPlans, { dayOfWeek, actionGroupId }],
      })),

      setTemporaryActionGroupOverride: (override) => set({
        temporaryActionGroupOverride: override,
      }),

      updateWeekdayPlans: (weeklyPlans: WeeklyPlan[]) => set({ weeklyPlans }),

      addRecord: (record: WorkoutRecord) => set((state) => ({
        records: [...state.records, record],
      })),

      updateRecord: (updatedRecord: WorkoutRecord) => set((state) => ({
        records: state.records.map((r) => (r.id === updatedRecord.id ? updatedRecord : r)),
      })),

      startSession: (group: ActionGroup) => set((state) => ({
        activeSession: {
          isActive: true,
          startTime: new Date().toISOString(),
          stage: 'warmup',
          currentExerciseIndex: 0,
          currentActionGroupId: group.id,
          exercises: createSessionExercisesFromGroup(group, state.records),
          warmup: cloneRoutine(group.warmup?.length ? group.warmup : WARMUP_ROUTINE),
          cooldown: cloneRoutine(group.cooldown?.length ? group.cooldown : COOLDOWN_ROUTINE),
          completedWarmups: [],
          completedCooldowns: [],
        },
        temporaryActionGroupOverride: consumeTemporaryActionGroupOverride(
          state.temporaryActionGroupOverride,
          new Date().toISOString().slice(0, 10),
        ),
      })),

      replaceActiveSessionActionGroup: (group: ActionGroup, records: WorkoutRecord[]) => set((state) => ({
        activeSession: {
          ...state.activeSession,
          startTime: state.activeSession.startTime ?? new Date().toISOString(),
          currentExerciseIndex: 0,
          currentActionGroupId: group.id,
          exercises: createSessionExercisesFromGroup(group, records),
          warmup: cloneRoutine(group.warmup?.length ? group.warmup : WARMUP_ROUTINE),
          cooldown: cloneRoutine(group.cooldown?.length ? group.cooldown : COOLDOWN_ROUTINE),
          completedWarmups: [],
          completedCooldowns: [],
        },
      })),

      setSessionStage: (stage) => set((state) => ({
        activeSession: { ...state.activeSession, stage },
      })),

      setSessionExerciseIndex: (index) => set((state) => ({
        activeSession: { ...state.activeSession, currentExerciseIndex: index },
      })),

      updateActiveSessionExercises: (exercises) => set((state) => ({
        activeSession: { ...state.activeSession, exercises },
      })),

      reorderActiveSessionExercises: (fromIndex: number, toIndex: number) => set((state) => ({
        activeSession: {
          ...state.activeSession,
          ...reorderSessionExercises(state.activeSession, fromIndex, toIndex),
        },
      })),

      toggleActiveSessionWarmup: (id) => set((state) => {
        const { completedWarmups } = state.activeSession;
        return {
          activeSession: {
            ...state.activeSession,
            completedWarmups: completedWarmups.includes(id)
              ? completedWarmups.filter((i) => i !== id)
              : [...completedWarmups, id],
          },
        };
      }),

      toggleActiveSessionCooldown: (id) => set((state) => {
        const { completedCooldowns } = state.activeSession;
        return {
          activeSession: {
            ...state.activeSession,
            completedCooldowns: completedCooldowns.includes(id)
              ? completedCooldowns.filter((i) => i !== id)
              : [...completedCooldowns, id],
          },
        };
      }),

      endSession: () => set({
        activeSession: createEmptySession(),
      }),

      resetData: () => set({
        user: null,
        exercises: defaultExerciseLibrary,
        actionGroups: [],
        weeklyPlans: createEmptyWeeklyPlans(),
        records: [],
        temporaryActionGroupOverride: null,
        activeSession: createEmptySession(),
      }),

      resolveActionGroupForDay: (weeklyPlans, actionGroups, dayOfWeek) =>
        resolveActionGroupForDay(weeklyPlans, actionGroups, dayOfWeek),
    }),
    {
      name: 'gymre-storage',
      storage: createJSONStorage(() => localStorage),
      version: 3,
      migrate: (persistedState: unknown) => {
        const data = persistedState as AppImportData | LegacyAppData;

        const normalized = normalizeImportedAppData(data);
        return {
          ...data,
          user: normalized.user,
          exercises: normalized.exercises.length ? mergeExerciseLibrary(normalized.exercises) : defaultExerciseLibrary,
          actionGroups: normalized.actionGroups,
          weeklyPlans: normalized.weeklyPlans,
          records: normalized.records,
          activeSession: normalizeSession(normalized.activeSession),
        };
      },
    },
  ),
);
