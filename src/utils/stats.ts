import type { WorkoutRecord, WorkoutSet } from '../types';

/**
 * Calculates the estimated One Rep Max (1RM) using the Epley formula.
 * Formula: 1RM = Weight * (1 + Reps / 30)
 * Note: Only valid for reps > 0. If reps = 1, 1RM = Weight.
 */
export const calculate1RM = (load: number, reps: number): number => {
  if (reps === 0) return 0;
  if (reps === 1) return load;
  return Math.round(load * (1 + reps / 30));
};

/**
 * Calculates the total volume load for a set of sets.
 * Volume Load = Sum(Reps * Load)
 */
export const calculateVolumeLoad = (sets: WorkoutSet[]): number => {
  return sets
    .filter(s => s.completed)
    .reduce((total, set) => total + (set.reps * set.load), 0);
};

export const formatDurationSeconds = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const wholeSeconds = Math.floor(seconds);
  const minutes = Math.floor(wholeSeconds / 60);
  const remainingSeconds = wholeSeconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export const calculateSetNetDurationSeconds = (set: WorkoutSet): number => {
  if (!set.completed || !set.startTime || !set.endTime) return 0;

  const start = new Date(set.startTime).getTime();
  const end = new Date(set.endTime).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;

  return Math.round((end - start) / 1000);
};

export const calculateExerciseNetDurationSeconds = (sets: WorkoutSet[]): number => {
  return sets.reduce((total, set) => total + calculateSetNetDurationSeconds(set), 0);
};

export const calculateRecordNetDurationSeconds = (record: WorkoutRecord): number => {
  return record.exercises.reduce(
    (total, exercise) => total + calculateExerciseNetDurationSeconds(exercise.sets),
    0,
  );
};

/**
 * Extracts 1RM history for a specific exercise from all workout records.
 * Returns an array sorted by date.
 */
export const getExerciseStatsHistory = (records: WorkoutRecord[], exerciseId: string) => {
  const history: { date: string; oneRM: number; volume: number; maxLoad: number }[] = [];

  records.forEach(record => {
    const exerciseData = record.exercises.find(e => e.exerciseId === exerciseId);
    if (!exerciseData) return;

    const completedSets = exerciseData.sets.filter(s => s.completed && s.load > 0 && s.reps > 0);
    if (completedSets.length === 0) return;

    // Calculate max 1RM for this session
    let sessionMax1RM = 0;
    let sessionMaxLoad = 0;

    completedSets.forEach(set => {
      const oneRM = calculate1RM(set.load, set.reps);
      if (oneRM > sessionMax1RM) sessionMax1RM = oneRM;
      if (set.load > sessionMaxLoad) sessionMaxLoad = set.load;
    });

    const sessionVolume = calculateVolumeLoad(completedSets);

    history.push({
      date: record.date,
      oneRM: sessionMax1RM,
      volume: sessionVolume,
      maxLoad: sessionMaxLoad,
    });
  });

  // Sort by date ascending
  return history.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};
