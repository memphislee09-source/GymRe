import type { ActiveSessionState } from '../types';
import { moveItemInArray } from './reorder.ts';

export function reorderActiveSessionExercises(
  session: Pick<ActiveSessionState, 'currentExerciseIndex' | 'exercises'>,
  fromIndex: number,
  toIndex: number,
): Pick<ActiveSessionState, 'currentExerciseIndex' | 'exercises'> {
  const currentExercise = session.exercises[session.currentExerciseIndex] ?? null;
  const exercises = moveItemInArray(session.exercises, fromIndex, toIndex);
  const currentExerciseIndex = currentExercise
    ? exercises.findIndex((item) => item === currentExercise)
    : 0;

  return {
    currentExerciseIndex: currentExerciseIndex < 0 ? 0 : currentExerciseIndex,
    exercises,
  };
}
