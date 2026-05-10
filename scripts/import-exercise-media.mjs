import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const defaultExercisesSource = path.join(repoRoot, 'src/data/exercises.ts');
const importedExercisesFile = path.join(repoRoot, 'src/data/importedExercises.generated.ts');
const importedExerciseMediaFile = path.join(repoRoot, 'src/data/importedExerciseMedia.generated.ts');
const publicGifDir = path.join(repoRoot, 'public/exercise-gifs');
const defaultVideoDir = '/Volumes/Movies/video';

const alias = (...phrases) => phrases.map((phrase) => phrase.toLowerCase());

const makeExercise = (id, nameZh, nameEn, muscleGroup, metValue, defaultSets, defaultReps) => ({
  id,
  nameZh,
  nameEn,
  muscleGroup,
  metValue,
  isCustom: false,
  defaultSets,
  defaultReps,
});

const EXERCISE_RULES = [
  {
    exerciseIds: ['dumbbell-bench-press', 'bench-press'],
    aliases: alias('dumbbell bench press'),
    exercise: makeExercise('dumbbell-bench-press', '哑铃卧推', 'Dumbbell Bench Press', ['chest', 'arms', 'shoulders'], 6.0, 4, 10),
  },
  {
    exerciseIds: ['cable-fly', 'cable-crossover'],
    aliases: alias('cable fly'),
    exercise: makeExercise('cable-fly', '绳索飞鸟', 'Cable Fly', ['chest'], 4.5, 3, 12),
  },
  {
    exerciseIds: ['barbell-squat', 'squat'],
    aliases: alias('barbell squat'),
    exercise: makeExercise('barbell-squat', '杠铃深蹲', 'Barbell Squat', ['legs', 'core'], 6.0, 4, 8),
  },
  {
    exerciseIds: ['smith-machine-squat', 'squat'],
    aliases: alias('smith machine squat'),
    exercise: makeExercise('smith-machine-squat', '史密斯深蹲', 'Smith Machine Squat', ['legs', 'core'], 6.0, 4, 8),
  },
  {
    exerciseIds: ['dumbbell-lunge', 'lunges'],
    aliases: alias('dumbbell lunge', 'dumbbell lunges'),
    exercise: makeExercise('dumbbell-lunge', '哑铃箭步蹲', 'Dumbbell Lunge', ['legs', 'core'], 5.5, 3, 10),
  },
  {
    exerciseIds: ['barbell-row'],
    aliases: alias('barbell row', 'barbell row variations'),
    exercise: makeExercise('barbell-row', '杠铃划船', 'Barbell Row', ['back', 'arms'], 5.5, 4, 10),
  },
  {
    exerciseIds: ['bent-over-row'],
    aliases: alias('row form check', 'row form'),
  },
  {
    exerciseIds: ['chest-supported-row'],
    aliases: alias('chest supported row'),
    exercise: makeExercise('chest-supported-row', '胸支撑划船', 'Chest Supported Row', ['back', 'arms'], 5.0, 4, 10),
  },
  {
    exerciseIds: ['seated-row'],
    aliases: alias('back muscles with cable rows', 'cable rows'),
  },
  {
    exerciseIds: ['t-bar-row'],
    aliases: alias('t bar row', 't bar rows'),
    exercise: makeExercise('t-bar-row', 'T杠划船', 'T Bar Row', ['back', 'arms'], 5.5, 4, 10),
  },
  {
    exerciseIds: ['landmine-row'],
    aliases: alias('landmine row'),
    exercise: makeExercise('landmine-row', '地雷杆划船', 'Landmine Row', ['back', 'arms'], 5.5, 4, 10),
  },
  {
    exerciseIds: ['cable-curl', 'bicep-curl'],
    aliases: alias('cable curl'),
    exercise: makeExercise('cable-curl', '绳索弯举', 'Cable Curl', ['arms'], 3.5, 3, 12),
  },
  {
    exerciseIds: ['rope-tricep-pushdown', 'tricep-extension'],
    aliases: alias('cable triceps', 'cable tricep', 'tricep pushdown', 'tricep pushdowns'),
    exercise: makeExercise('rope-tricep-pushdown', '绳索三头下压', 'Rope Tricep Pushdown', ['arms'], 3.5, 3, 12),
  },
  {
    exerciseIds: ['dumbbell-pullover'],
    aliases: alias('dumbbell pullover', 'pullover'),
    exercise: makeExercise('dumbbell-pullover', '哑铃上拉', 'Dumbbell Pullover', ['chest', 'back', 'arms'], 5.0, 3, 12),
  },
  {
    exerciseIds: ['hip-thrust'],
    aliases: alias('hip thrust', 'hip thrusts'),
    exercise: makeExercise('hip-thrust', '臀推', 'Hip Thrust', ['legs'], 5.5, 4, 10),
  },
  {
    exerciseIds: ['donkey-kick'],
    aliases: alias('donkey kick', 'donkey kicks'),
    exercise: makeExercise('donkey-kick', '驴踢', 'Donkey Kick', ['legs'], 4.0, 3, 15),
  },
  {
    exerciseIds: ['pike-push-up'],
    aliases: alias('pike push up', 'pike push ups'),
    exercise: makeExercise('pike-push-up', '倒V俯卧撑', 'Pike Push Up', ['shoulders', 'arms', 'core'], 5.0, 3, 8),
  },
  {
    exerciseIds: ['one-arm-push-up'],
    aliases: alias('one arm push up', 'one arm push ups'),
    exercise: makeExercise('one-arm-push-up', '单臂俯卧撑', 'One Arm Push Up', ['chest', 'arms', 'core'], 5.0, 3, 5),
  },
  {
    exerciseIds: ['overhead-press', 'dumbbell-shoulder-press'],
    aliases: alias('shoulder press', 'overhead press', 'dumbbell shoulder press'),
  },
  {
    exerciseIds: ['lateral-raise'],
    aliases: alias('side delts', 'side delt', 'lateral raise'),
  },
  {
    exerciseIds: ['push-up'],
    aliases: alias('push up', 'push ups'),
  },
  {
    exerciseIds: ['pull-up'],
    aliases: alias('pull up', 'pull ups'),
  },
  {
    exerciseIds: ['lat-pulldown'],
    aliases: alias('lat pulldown', 'pulldown'),
  },
  {
    exerciseIds: ['leg-press'],
    aliases: alias('leg press'),
  },
  {
    exerciseIds: ['leg-extension'],
    aliases: alias('leg extension'),
  },
  {
    exerciseIds: ['leg-curl'],
    aliases: alias('leg curl'),
  },
  {
    exerciseIds: ['calf-raise'],
    aliases: alias('calf raise', 'calves'),
  },
  {
    exerciseIds: ['plank'],
    aliases: alias('plank', 'common plank mistake'),
  },
  {
    exerciseIds: ['bench-press'],
    aliases: alias('bench press'),
  },
  {
    exerciseIds: ['dumbbell-fly'],
    aliases: alias('chest fly', 'dumbbell fly'),
  },
  {
    exerciseIds: ['bicep-curl'],
    aliases: alias('bicep curl', 'biceps curl', 'single arm dumbbell curls', 'hammer curl'),
  },
  {
    exerciseIds: ['tricep-extension'],
    aliases: alias('tricep extension', 'skull crusher', 'dips'),
  },
  {
    exerciseIds: ['squat'],
    aliases: alias('squat'),
  },
];

function normalizeTitle(value) {
  return value
    .replace(/\.[^.]+$/, '')
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function looksMultiExercise(rawTitle) {
  return /\bvs\b|\bversus\b|\bcombo\b|[+]/i.test(rawTitle);
}

function scoreVideoTitle(rawTitle) {
  const title = normalizeTitle(rawTitle);
  let score = title.length;

  if (/\bperfect\b|\bproper\b|\bright\b|\bform\b|\bguide\b|\btutorial\b/.test(title)) {
    score -= 20;
  }

  if (/\bwrong\b|\bmistake\b|\bstop doing\b/.test(title)) {
    score -= 10;
  }

  if (/\bworkout\b|\broutine\b|\bchallenge\b/.test(title)) {
    score += 15;
  }

  return score;
}

export function classifyExerciseVideo(fileName) {
  const rawTitle = fileName.replace(/\.[^.]+$/, '');
  if (looksMultiExercise(rawTitle)) {
    return null;
  }

  const normalized = normalizeTitle(rawTitle);

  for (const rule of EXERCISE_RULES) {
    if (rule.aliases.some((phrase) => normalized.includes(phrase))) {
      return {
        exerciseId: rule.exerciseIds[0],
        exerciseSpec: rule.exercise || null,
        sourceVideoName: rawTitle,
      };
    }
  }

  return null;
}

async function readDefaultExerciseIds() {
  const content = await fs.readFile(defaultExercisesSource, 'utf8');
  const ids = [...content.matchAll(/id:\s*'([^']+)'/g)].map((match) => match[1]);
  return new Set(ids);
}

async function scanVideoDirectory(videoDir) {
  const entries = await fs.readdir(videoDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.mp4') && !entry.name.startsWith('._'))
    .map((entry) => ({
      fileName: entry.name,
      filePath: path.join(videoDir, entry.name),
      baseName: entry.name.replace(/\.[^.]+$/, ''),
    }))
    .sort((a, b) => a.fileName.localeCompare(b.fileName));
}

async function runCommand(command, args) {
  return await new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`${command} ${args.join(' ')} failed with code ${code}: ${stderr}`));
      }
    });
  });
}

async function convertVideoToGif(inputPath, outputPath) {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'gymre-gif-'));
  const palettePath = path.join(tempDir, 'palette.png');
  const clipSeconds = '6';
  const scale = '360:-1';

  try {
    await runCommand('ffmpeg', [
      '-y',
      '-ss',
      '0',
      '-t',
      clipSeconds,
      '-i',
      inputPath,
      '-vf',
      `fps=10,scale=${scale}:flags=lanczos,palettegen`,
      palettePath,
    ]);

    await runCommand('ffmpeg', [
      '-y',
      '-ss',
      '0',
      '-t',
      clipSeconds,
      '-i',
      inputPath,
      '-i',
      palettePath,
      '-filter_complex',
      `fps=10,scale=${scale}:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer`,
      '-loop',
      '0',
      outputPath,
    ]);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}

function pickBestCandidate(existing, candidate) {
  if (!existing) return candidate;
  if (candidate.score < existing.score) return candidate;
  return existing;
}

async function buildImportArtifacts(videoDir) {
  const defaultExerciseIds = await readDefaultExerciseIds();
  const videos = await scanVideoDirectory(videoDir);
  const candidatesByExerciseId = new Map();
  const importedExercises = new Map();

  for (const video of videos) {
    const classified = classifyExerciseVideo(video.fileName);
    if (!classified) continue;

    const score = scoreVideoTitle(video.fileName);
    const candidate = {
      ...classified,
      score,
      video,
      gifExerciseId: classified.exerciseId,
    };

    candidatesByExerciseId.set(
      classified.exerciseId,
      pickBestCandidate(candidatesByExerciseId.get(classified.exerciseId), candidate),
    );

    if (classified.exerciseSpec && !defaultExerciseIds.has(classified.exerciseSpec.id)) {
      importedExercises.set(classified.exerciseSpec.id, {
        ...classified.exerciseSpec,
        gifPath: `/exercise-gifs/${classified.exerciseSpec.id}.gif`,
      });
    }
  }

  const mediaById = {};
  for (const [exerciseId, candidate] of candidatesByExerciseId) {
    mediaById[exerciseId] = {
      gifPath: `/exercise-gifs/${candidate.gifExerciseId}.gif`,
      sourceVideoName: candidate.video.baseName,
      sourceVideoFile: candidate.video.fileName,
    };
  }

  return {
    videos,
    candidatesByExerciseId,
    importedExercises: [...importedExercises.values()].sort((a, b) => a.id.localeCompare(b.id)),
    mediaById,
  };
}

async function writeGeneratedFiles(artifacts) {
  const importsSource = `import type { Exercise } from '../types';\n\nexport const importedExercises: Exercise[] = ${JSON.stringify(artifacts.importedExercises, null, 2)};\n`;
  const mediaSource = `export interface ImportedExerciseMedia {\n  gifPath: string;\n  sourceVideoName: string;\n  sourceVideoFile: string;\n}\n\nexport const importedExerciseMedia: Record<string, ImportedExerciseMedia> = ${JSON.stringify(artifacts.mediaById, null, 2)};\n`;

  await fs.writeFile(importedExercisesFile, importsSource, 'utf8');
  await fs.writeFile(importedExerciseMediaFile, mediaSource, 'utf8');
}

async function ensureOutputDir() {
  await fs.mkdir(publicGifDir, { recursive: true });
}

async function main() {
  const videoDir = process.argv[2] || defaultVideoDir;
  await ensureOutputDir();
  const artifacts = await buildImportArtifacts(videoDir);

  for (const candidate of artifacts.candidatesByExerciseId.values()) {
    const outputPath = path.join(publicGifDir, `${candidate.gifExerciseId}.gif`);
    await convertVideoToGif(candidate.video.filePath, outputPath);
    console.log(`gif: ${candidate.video.fileName} -> ${outputPath}`);
  }

  await writeGeneratedFiles(artifacts);
  console.log(`matched ${artifacts.candidatesByExerciseId.size} exercises`);
  console.log(`new exercises ${artifacts.importedExercises.length}`);
}

const executedPath = process.argv[1] ? pathToFileURL(process.argv[1]).href : null;

if (executedPath && import.meta.url === executedPath) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
