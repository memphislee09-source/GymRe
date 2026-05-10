import type { ActionGroup, PlannedExercise, WorkoutRecord, WorkoutSet } from '../types';

const getRecordTimestamp = (record: WorkoutRecord): number => {
  const source = record.endTime || record.startTime || `${record.date}T00:00:00.000Z`;
  const timestamp = new Date(source).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

export function getLatestExerciseLoads(records: WorkoutRecord[], exerciseId: string): number[] {
  const latestRecord = [...records]
    .filter((record) => record.exercises.some((exercise) => exercise.exerciseId === exerciseId))
    .sort((a, b) => getRecordTimestamp(a) - getRecordTimestamp(b))
    .at(-1);

  const exerciseData = latestRecord?.exercises.find((exercise) => exercise.exerciseId === exerciseId);
  return exerciseData?.sets.filter((set) => set.completed && set.load > 0).map((set) => set.load) || [];
}

export function getLatestExerciseLoad(records: WorkoutRecord[], exerciseId: string): number | null {
  const loads = getLatestExerciseLoads(records, exerciseId);
  if (loads.length === 0) return null;
  return loads[loads.length - 1] ?? null;
}

export function createSessionExercisesFromGroup(
  group: ActionGroup,
  records: WorkoutRecord[],
): { exerciseId: string; sets: WorkoutSet[] }[] {
  return group.exercises.map((planItem: PlannedExercise) => {
    const historicalLoad = getLatestExerciseLoad(records, planItem.exerciseId) ?? planItem.targetLoad;

    return {
      exerciseId: planItem.exerciseId,
      sets: Array.from({ length: planItem.targetSets }).map((_, index) => ({
        id: `${planItem.exerciseId}-${index}-${Date.now()}`,
        reps: planItem.targetReps,
        load: historicalLoad,
        completed: false,
      })),
    };
  });
}
