import type { Exercise } from '../types';

export const defaultExercises: Exercise[] = [
  // Chest
  {
    id: 'bench-press',
    nameZh: '平板卧推',
    nameEn: 'Bench Press',
    muscleGroup: ['chest', 'arms'],
    metValue: 6.0,
    isCustom: false,
    defaultSets: 4,
    defaultReps: 10
  },
  {
    id: 'incline-bench-press',
    nameZh: '上斜卧推',
    nameEn: 'Incline Bench Press',
    muscleGroup: ['chest', 'shoulders'],
    metValue: 6.0,
    isCustom: false,
    defaultSets: 4,
    defaultReps: 10
  },
  {
    id: 'decline-bench-press',
    nameZh: '下斜卧推',
    nameEn: 'Decline Bench Press',
    muscleGroup: ['chest', 'arms'],
    metValue: 6.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 10
  },
  {
    id: 'dumbbell-fly',
    nameZh: '哑铃飞鸟',
    nameEn: 'Dumbbell Fly',
    muscleGroup: ['chest'],
    metValue: 5.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 12
  },
  {
    id: 'push-up',
    nameZh: '俯卧撑',
    nameEn: 'Push Up',
    muscleGroup: ['chest', 'core', 'arms'],
    metValue: 4.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 15
  },
  {
    id: 'cable-crossover',
    nameZh: '绳索夹胸',
    nameEn: 'Cable Crossover',
    muscleGroup: ['chest'],
    metValue: 4.5,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 12
  },

  // Back
  {
    id: 'deadlift',
    nameZh: '硬拉',
    nameEn: 'Deadlift',
    muscleGroup: ['back', 'legs', 'core'],
    metValue: 6.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 5
  },
  {
    id: 'pull-up',
    nameZh: '引体向上',
    nameEn: 'Pull Up',
    muscleGroup: ['back', 'arms'],
    metValue: 5.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 8
  },
  {
    id: 'lat-pulldown',
    nameZh: '高位下拉',
    nameEn: 'Lat Pulldown',
    muscleGroup: ['back', 'arms'],
    metValue: 5.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 12
  },
  {
    id: 'bent-over-row',
    nameZh: '俯身划船',
    nameEn: 'Bent Over Row',
    muscleGroup: ['back', 'arms'],
    metValue: 5.5,
    isCustom: false,
    defaultSets: 4,
    defaultReps: 10
  },
  {
    id: 'seated-row',
    nameZh: '坐姿划船',
    nameEn: 'Seated Cable Row',
    muscleGroup: ['back', 'arms'],
    metValue: 5.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 12
  },
  {
    id: 'dumbbell-row',
    nameZh: '单臂哑铃划船',
    nameEn: 'One Arm Dumbbell Row',
    muscleGroup: ['back', 'arms'],
    metValue: 5.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 10
  },

  // Legs
  {
    id: 'squat',
    nameZh: '深蹲',
    nameEn: 'Squat',
    muscleGroup: ['legs', 'core'],
    metValue: 6.0,
    isCustom: false,
    defaultSets: 4,
    defaultReps: 8
  },
  {
    id: 'leg-press',
    nameZh: '倒蹬机',
    nameEn: 'Leg Press',
    muscleGroup: ['legs'],
    metValue: 5.5,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 12
  },
  {
    id: 'leg-extension',
    nameZh: '坐姿腿屈伸',
    nameEn: 'Leg Extension',
    muscleGroup: ['legs'],
    metValue: 4.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 12
  },
  {
    id: 'leg-curl',
    nameZh: '俯卧腿弯举',
    nameEn: 'Leg Curl',
    muscleGroup: ['legs'],
    metValue: 4.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 12
  },
  {
    id: 'lunges',
    nameZh: '箭步蹲',
    nameEn: 'Lunges',
    muscleGroup: ['legs', 'core'],
    metValue: 5.5,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 10
  },
  {
    id: 'calf-raise',
    nameZh: '提踵',
    nameEn: 'Calf Raise',
    muscleGroup: ['legs'],
    metValue: 3.5,
    isCustom: false,
    defaultSets: 4,
    defaultReps: 15
  },

  // Shoulders
  {
    id: 'overhead-press',
    nameZh: '站姿推举',
    nameEn: 'Overhead Press',
    muscleGroup: ['shoulders', 'arms'],
    metValue: 5.0,
    isCustom: false,
    defaultSets: 4,
    defaultReps: 10
  },
  {
    id: 'dumbbell-shoulder-press',
    nameZh: '哑铃推举',
    nameEn: 'Dumbbell Shoulder Press',
    muscleGroup: ['shoulders', 'arms'],
    metValue: 5.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 10
  },
  {
    id: 'lateral-raise',
    nameZh: '侧平举',
    nameEn: 'Lateral Raise',
    muscleGroup: ['shoulders'],
    metValue: 4.0,
    isCustom: false,
    defaultSets: 4,
    defaultReps: 12
  },
  {
    id: 'front-raise',
    nameZh: '前平举',
    nameEn: 'Front Raise',
    muscleGroup: ['shoulders'],
    metValue: 4.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 12
  },
  {
    id: 'face-pull',
    nameZh: '面拉',
    nameEn: 'Face Pull',
    muscleGroup: ['shoulders', 'back'],
    metValue: 4.5,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 15
  },

  // Arms
  {
    id: 'bicep-curl',
    nameZh: '二头弯举',
    nameEn: 'Bicep Curl',
    muscleGroup: ['arms'],
    metValue: 3.5,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 12
  },
  {
    id: 'hammer-curl',
    nameZh: '锤式弯举',
    nameEn: 'Hammer Curl',
    muscleGroup: ['arms'],
    metValue: 3.5,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 12
  },
  {
    id: 'tricep-extension',
    nameZh: '三头下压',
    nameEn: 'Tricep Extension',
    muscleGroup: ['arms'],
    metValue: 3.5,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 12
  },
  {
    id: 'skull-crusher',
    nameZh: '仰卧臂屈伸',
    nameEn: 'Skull Crusher',
    muscleGroup: ['arms'],
    metValue: 4.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 10
  },
  {
    id: 'dips',
    nameZh: '双杠臂屈伸',
    nameEn: 'Dips',
    muscleGroup: ['arms', 'chest', 'shoulders'],
    metValue: 5.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 10
  },

  // Core
  {
    id: 'plank',
    nameZh: '平板支撑',
    nameEn: 'Plank',
    muscleGroup: ['core'],
    metValue: 3.5,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 60 // seconds
  },
  {
    id: 'crunch',
    nameZh: '卷腹',
    nameEn: 'Crunch',
    muscleGroup: ['core'],
    metValue: 3.5,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 20
  },
  {
    id: 'leg-raise',
    nameZh: '悬垂举腿',
    nameEn: 'Hanging Leg Raise',
    muscleGroup: ['core'],
    metValue: 4.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 15
  },
  {
    id: 'russian-twist',
    nameZh: '俄罗斯转体',
    nameEn: 'Russian Twist',
    muscleGroup: ['core'],
    metValue: 4.0,
    isCustom: false,
    defaultSets: 3,
    defaultReps: 30
  },

  // Cardio
  {
    id: 'running',
    nameZh: '跑步',
    nameEn: 'Running',
    muscleGroup: ['cardio', 'legs'],
    metValue: 8.0,
    isCustom: false,
    defaultSets: 1,
    defaultReps: 30 // minutes
  },
  {
    id: 'cycling',
    nameZh: '单车',
    nameEn: 'Cycling',
    muscleGroup: ['cardio', 'legs'],
    metValue: 7.0,
    isCustom: false,
    defaultSets: 1,
    defaultReps: 30 // minutes
  },
  {
    id: 'jump-rope',
    nameZh: '跳绳',
    nameEn: 'Jump Rope',
    muscleGroup: ['cardio', 'legs'],
    metValue: 10.0,
    isCustom: false,
    defaultSets: 1,
    defaultReps: 15 // minutes
  },
  {
    id: 'rowing',
    nameZh: '划船机',
    nameEn: 'Rowing',
    muscleGroup: ['cardio', 'back', 'legs'],
    metValue: 7.0,
    isCustom: false,
    defaultSets: 1,
    defaultReps: 20 // minutes
  },
  {
    id: 'elliptical',
    nameZh: '椭圆机',
    nameEn: 'Elliptical',
    muscleGroup: ['cardio', 'legs'],
    metValue: 6.0,
    isCustom: false,
    defaultSets: 1,
    defaultReps: 30 // minutes
  }
];
