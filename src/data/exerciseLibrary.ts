import { defaultExercises } from './exercises.ts';
import { importedExercises } from './importedExercises.generated.ts';
import { importedExerciseMedia } from './importedExerciseMedia.generated.ts';
import type { Exercise } from '../types';

const applyMedia = (exercise: Exercise): Exercise => {
  const media = importedExerciseMedia[exercise.id];
  if (!media) return exercise;
  return {
    ...exercise,
    gifPath: exercise.gifPath || media.gifPath,
  };
};

export const exerciseLibrary: Exercise[] = [
  ...defaultExercises.map(applyMedia),
  ...importedExercises.map(applyMedia),
];
