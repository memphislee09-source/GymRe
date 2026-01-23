import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, Exercise, DailyPlan, WorkoutRecord } from '../types';
import { defaultExercises } from '../data/exercises';

interface AppState {
  user: User | null;
  exercises: Exercise[];
  plans: DailyPlan[];
  records: WorkoutRecord[];
  
  // Current active session state (persisted to handle reloads)
  activeSession: {
    isActive: boolean;
    startTime: string | null;
  };

  setUser: (user: User) => void;
  addExercise: (exercise: Exercise) => void;
  updatePlan: (plan: DailyPlan) => void;
  addRecord: (record: WorkoutRecord) => void;
  updateRecord: (record: WorkoutRecord) => void;
  
  startSession: () => void;
  endSession: () => void;
  
  resetData: () => void;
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
      },

      setUser: (user: User) => set({ user }),
      
      addExercise: (exercise: Exercise) => set((state: AppState) => ({ 
        exercises: [...state.exercises, exercise] 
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

      startSession: () => set({
        activeSession: {
          isActive: true,
          startTime: new Date().toISOString()
        }
      }),

      endSession: () => set({
        activeSession: {
          isActive: false,
          startTime: null
        }
      }),

      resetData: () => set({ 
        user: null, 
        exercises: defaultExercises, 
        plans: [], 
        records: [],
        activeSession: { isActive: false, startTime: null }
      }),
    }),
    {
      name: 'gymre-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
