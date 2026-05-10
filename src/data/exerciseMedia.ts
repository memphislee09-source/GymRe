import { importedExerciseMedia } from './importedExerciseMedia.generated.ts';
import { defaultExercises } from './exercises.ts';
import { importedExercises } from './importedExercises.generated.ts';

export interface ExerciseMedia {
  gifPath: string;
  sourceVideoName?: string;
}

export const getExerciseMediaById = (exerciseId: string): ExerciseMedia | null => {
  const media = importedExerciseMedia[exerciseId];
  if (media) {
    return { gifPath: media.gifPath, sourceVideoName: media.sourceVideoName };
  }

  const exercise = [...defaultExercises, ...importedExercises].find((item) => item.id === exerciseId);
  if (!exercise?.gifPath) return null;
  return { gifPath: exercise.gifPath, sourceVideoName: exercise.nameEn };
};

export const hasExerciseGif = (exerciseId: string): boolean => {
  return Boolean(getExerciseMediaById(exerciseId));
};
