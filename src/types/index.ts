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
