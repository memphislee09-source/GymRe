import { defaultExercises } from './exercises.ts';
import { importedExercises } from './importedExercises.generated.ts';
import type { Exercise } from '../types';

export const exerciseLibrary: Exercise[] = [
  ...defaultExercises,
  ...importedExercises,
];
