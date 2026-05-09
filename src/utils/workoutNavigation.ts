export type WorkoutStage = 'warmup' | 'workout' | 'cooldown';

interface SelectWorkoutExerciseArgs {
  isSessionActive: boolean;
  stage: WorkoutStage;
  targetIndex: number;
  exerciseIds: string[];
}

interface SelectWorkoutExerciseResult {
  currentExerciseIndex: number;
  expandedExerciseIds: string[];
}

export function selectWorkoutExercise({
  isSessionActive,
  stage,
  targetIndex,
  exerciseIds,
}: SelectWorkoutExerciseArgs): SelectWorkoutExerciseResult | null {
  if (!isSessionActive || stage !== 'workout') {
    return null;
  }

  if (targetIndex < 0 || targetIndex >= exerciseIds.length) {
    return null;
  }

  const targetExerciseId = exerciseIds[targetIndex];
  if (!targetExerciseId) {
    return null;
  }

  return {
    currentExerciseIndex: targetIndex,
    expandedExerciseIds: [targetExerciseId],
  };
}
