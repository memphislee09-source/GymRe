export type MuscleGroup = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core' | 'cardio' | 'other';

export interface RoutineItem {
  id: string;
  nameZh: string;
  nameEn: string;
  target: string;
  durationOrReps: string; // e.g., "30秒" or "15次"
  durationOrRepsEn?: string; // e.g., "30s" or "15 reps"
  instructions?: string;
  instructionsEn?: string;
  isCustom?: boolean; // Added to distinguish user added items
}

export interface User {
  name: string;
  birthDate: string; // ISO date string
  weight: number; // kg
  gender: 'male' | 'female' | 'other';
  height?: number; // cm, optional but good for BMI/Calories
}

export interface Exercise {
  id: string;
  nameZh: string;
  nameEn: string;
  muscleGroup: MuscleGroup[];
  metValue: number; // Metabolic Equivalent of Task
  isCustom: boolean;
  defaultReps?: number;
  defaultSets?: number;
  gifPath?: string;
}

export interface WorkoutSet {
  id: string;
  reps: number;
  load: number; // kg
  completed: boolean;
  startTime?: string; // ISO string when set started
  endTime?: string; // ISO string when set completed
}

export interface PlannedExercise {
  exerciseId: string;
  targetSets: number;
  targetReps: number;
  targetLoad: number;
}

export interface ActionGroup {
  id: string;
  name: string;
  muscleGroups: MuscleGroup[];
  exercises: PlannedExercise[];
  warmup?: RoutineItem[];
  cooldown?: RoutineItem[];
}

export interface WeeklyPlan {
  dayOfWeek: number; // 1-7 (Mon-Sun)
  actionGroupId: string | null;
}

export interface TemporaryActionGroupOverride {
  date: string;
  actionGroupId: string;
}

export interface DailyPlan {
  dayOfWeek: number; // 1-7 (Mon-Sun)
  muscleGroups: MuscleGroup[];
  exercises: PlannedExercise[];
  warmup?: RoutineItem[];
  cooldown?: RoutineItem[];
}

export interface WorkoutRecord {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  startTime: string;
  endTime?: string;
  durationSeconds?: number; // Total workout duration in seconds
  exercises: {
    exerciseId: string;
    sets: WorkoutSet[];
  }[];
  totalCalories: number;
  note?: string;
}

export interface ActiveSessionState {
  isActive: boolean;
  startTime: string | null;
  stage: 'warmup' | 'workout' | 'cooldown';
  currentExerciseIndex: number;
  currentActionGroupId: string | null;
  exercises: {
    exerciseId: string;
    sets: WorkoutSet[];
  }[];
  warmup: RoutineItem[];
  cooldown: RoutineItem[];
  completedWarmups: string[];
  completedCooldowns: string[];
}

export interface AppImportData {
  user?: User | null;
  exercises?: Exercise[];
  actionGroups?: ActionGroup[];
  weeklyPlans?: WeeklyPlan[];
  records?: WorkoutRecord[];
  activeSession?: ActiveSessionState;
}

export interface LegacyAppData {
  user?: User | null;
  exercises?: Exercise[];
  plans?: DailyPlan[];
  records?: WorkoutRecord[];
  activeSession?: ActiveSessionState;
}
