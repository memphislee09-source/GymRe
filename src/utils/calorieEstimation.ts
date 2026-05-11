import type { Exercise, WorkoutSet } from '../types';
import { calculateVolumeLoad } from './stats.ts';

type SessionExercise = {
  exerciseId: string;
  sets: WorkoutSet[];
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function estimateWorkoutCalories(
  sessionExercises: SessionExercise[],
  exercises: Exercise[],
  userWeightKg: number,
): number {
  const safeWeight = Math.max(userWeightKg, 1);

  const totalCalories = sessionExercises.reduce((total, sessionExercise) => {
    const exercise = exercises.find((item) => item.id === sessionExercise.exerciseId);
    if (!exercise) return total;

    const completedSets = sessionExercise.sets.filter((set) => set.completed);
    if (completedSets.length === 0) return total;

    const activeMinutes = completedSets.length * 2.5;
    const volumeLoad = calculateVolumeLoad(completedSets);
    const relativeVolume = volumeLoad / safeWeight;
    const loadFactor = clamp(0.85, 1.25, 1 + 0.15 * Math.log1p(relativeVolume / 20));
    const baseCalories = (exercise.metValue * 3.5 * safeWeight / 200) * activeMinutes;

    return total + baseCalories * loadFactor;
  }, 0);

  return Math.round(totalCalories);
}
