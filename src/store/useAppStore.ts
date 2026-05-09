import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, Exercise, DailyPlan, WorkoutRecord, WorkoutSet, RoutineItem } from '../types';
import { defaultExercises } from '../data/exercises';
import { WARMUP_ROUTINE, COOLDOWN_ROUTINE } from '../data/routines';

interface AppState {
  user: User | null;
  exercises: Exercise[];
  plans: DailyPlan[];
  records: WorkoutRecord[];
  
  // Current active session state (persisted to handle reloads)
  activeSession: {
    isActive: boolean;
    startTime: string | null;
    stage: 'warmup' | 'workout' | 'cooldown';
    currentExerciseIndex: number;
    exercises: { exerciseId: string; sets: WorkoutSet[] }[];
    warmup: RoutineItem[];
    cooldown: RoutineItem[];
    completedWarmups: string[];
    completedCooldowns: string[];
  };

  setUser: (user: User) => void;
  addExercise: (exercise: Exercise) => void;
  updatePlan: (plan: DailyPlan) => void;
  addRecord: (record: WorkoutRecord) => void;
  updateRecord: (record: WorkoutRecord) => void;
  
  startSession: (plan: DailyPlan) => void;
  setSessionStage: (stage: 'warmup' | 'workout' | 'cooldown') => void;
  setSessionExerciseIndex: (index: number) => void;
  updateActiveSessionExercises: (exercises: { exerciseId: string; sets: WorkoutSet[] }[]) => void;
  toggleActiveSessionWarmup: (id: string) => void;
  toggleActiveSessionCooldown: (id: string) => void;
  endSession: () => void;
  
  resetData: () => void;
  importData: (data: Partial<AppState>) => void;
  deleteExercise: (id: string) => void;
  updateExercise: (exercise: Exercise) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      exercises: defaultExercises,
      plans: [],
      records: [],
      
      activeSession: {
        isActive: false,
        startTime: null,
        stage: 'warmup',
        currentExerciseIndex: 0,
        exercises: [],
        warmup: [],
        cooldown: [],
        completedWarmups: [],
        completedCooldowns: [],
      },

      setUser: (user: User) => set({ user }),
      
      importData: (data: Partial<AppState>) => set((state) => ({
        ...state,
        ...data,
        activeSession: data.activeSession || state.activeSession, 
        user: data.user || state.user,
        exercises: data.exercises || state.exercises,
        plans: data.plans || state.plans,
        records: data.records || state.records,
      })),

      addExercise: (exercise: Exercise) => set((state: AppState) => ({
        exercises: [...state.exercises, exercise] 
      })),

      deleteExercise: (id: string) => set((state: AppState) => ({
        exercises: state.exercises.filter((e) => e.id !== id)
      })),

      updateExercise: (updatedExercise: Exercise) => set((state: AppState) => ({
        exercises: state.exercises.map((e) => e.id === updatedExercise.id ? updatedExercise : e)
      })),
      
      updatePlan: (newPlan: DailyPlan) => set((state: AppState) => {
        const existingPlanIndex = state.plans.findIndex((p: DailyPlan) => p.dayOfWeek === newPlan.dayOfWeek);
        if (existingPlanIndex >= 0) {
          const updatedPlans = [...state.plans];
          updatedPlans[existingPlanIndex] = newPlan;
          return { plans: updatedPlans };
        }
        return { plans: [...state.plans, newPlan] };
      }),
      
      addRecord: (record: WorkoutRecord) => set((state: AppState) => ({ 
        records: [...state.records, record] 
      })),
      
      updateRecord: (updatedRecord: WorkoutRecord) => set((state: AppState) => ({
        records: state.records.map((r: WorkoutRecord) => r.id === updatedRecord.id ? updatedRecord : r)
      })),

      startSession: (plan: DailyPlan) => set({
        activeSession: {
          isActive: true,
          startTime: new Date().toISOString(),
          stage: 'warmup',
          currentExerciseIndex: 0,
          exercises: plan.exercises.map((p) => ({
            exerciseId: p.exerciseId,
            sets: Array.from({ length: p.targetSets }).map((_, idx) => ({
              id: `${p.exerciseId}-${idx}-${Date.now()}`,
              reps: p.targetReps,
              load: p.targetLoad,
              completed: false
            }))
          })),
          warmup: plan.warmup && plan.warmup.length > 0 ? plan.warmup : WARMUP_ROUTINE,
          cooldown: plan.cooldown && plan.cooldown.length > 0 ? plan.cooldown : COOLDOWN_ROUTINE,
          completedWarmups: [],
          completedCooldowns: [],
        }
      }),

      setSessionStage: (stage) => set((state) => ({
        activeSession: { ...state.activeSession, stage }
      })),

      setSessionExerciseIndex: (index) => set((state) => ({
        activeSession: { ...state.activeSession, currentExerciseIndex: index }
      })),

      updateActiveSessionExercises: (exercises) => set((state) => ({
        activeSession: { ...state.activeSession, exercises }
      })),

      toggleActiveSessionWarmup: (id) => set((state) => {
        const { completedWarmups } = state.activeSession;
        return {
          activeSession: {
            ...state.activeSession,
            completedWarmups: completedWarmups.includes(id)
              ? completedWarmups.filter((i) => i !== id)
              : [...completedWarmups, id]
          }
        };
      }),

      toggleActiveSessionCooldown: (id) => set((state) => {
        const { completedCooldowns } = state.activeSession;
        return {
          activeSession: {
            ...state.activeSession,
            completedCooldowns: completedCooldowns.includes(id)
              ? completedCooldowns.filter((i) => i !== id)
              : [...completedCooldowns, id]
          }
        };
      }),

      endSession: () => set({
        activeSession: {
          isActive: false,
          startTime: null,
          stage: 'warmup',
          currentExerciseIndex: 0,
          exercises: [],
          warmup: [],
          cooldown: [],
          completedWarmups: [],
          completedCooldowns: [],
        }
      }),

      resetData: () => set({ 
        user: null, 
        exercises: defaultExercises, 
        plans: [], 
        records: [],
        activeSession: { 
          isActive: false, 
          startTime: null, 
          stage: 'warmup', 
          currentExerciseIndex: 0,
          exercises: [],
          warmup: [],
          cooldown: [],
          completedWarmups: [],
          completedCooldowns: [],
        }
      }),
    }),
    {
      name: 'gymre-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
