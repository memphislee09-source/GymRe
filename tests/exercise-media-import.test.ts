import test from 'node:test';
import assert from 'node:assert/strict';

import { classifyExerciseVideo } from '../scripts/import-exercise-media.mjs';

test('classifies a strict single-move tutorial as dumbbell bench press', () => {
  const result = classifyExerciseVideo('Perfect Dumbbell Bench Press Form 🏋️ ｜ 3D Animatio.mp4');

  assert.equal(result?.exerciseId, 'dumbbell-bench-press');
});

test('classifies a clear cable fly tutorial', () => {
  const result = classifyExerciseVideo('Perfect Cable Fly ❌ Stop Cheating.mp4');

  assert.equal(result?.exerciseId, 'cable-fly');
});

test('classifies a smith machine squat tutorial as its own exercise', () => {
  const result = classifyExerciseVideo('Perfect Smith Machine Squat ✔️.mp4');

  assert.equal(result?.exerciseId, 'smith-machine-squat');
});

test('classifies a barbell row variations tutorial as barbell row', () => {
  const result = classifyExerciseVideo('Barbell Row Variations 🚨｜｜workout factory.mp4');

  assert.equal(result?.exerciseId, 'barbell-row');
});

test('classifies a plank mistake tutorial as plank', () => {
  const result = classifyExerciseVideo('Common Plank Mistake｜｜ workout factory.mp4');

  assert.equal(result?.exerciseId, 'plank');
});

test('classifies a side delt tutorial as lateral raise', () => {
  const result = classifyExerciseVideo('parfact your form for bigger side delts｜｜workout factory ✅💪.mp4');

  assert.equal(result?.exerciseId, 'lateral-raise');
});

test('classifies cable row form as seated row', () => {
  const result = classifyExerciseVideo('Back muscles with cable rows Explained in 30 Seconds!🎉.mp4');

  assert.equal(result?.exerciseId, 'seated-row');
});

test('rejects broad workout compilation titles', () => {
  const result = classifyExerciseVideo('3D Back Workout 💥 ｜ Build a Strong Back.mp4');

  assert.equal(result, null);
});
