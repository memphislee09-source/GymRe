import type { RoutineItem } from '../types';

// Data sourced from NASM, ACSM, Mayo Clinic
export const WARMUP_ROUTINE: RoutineItem[] = [
  { 
    id: 'wu-1', 
    nameZh: '摆钟式摆腿 (前后)', 
    nameEn: 'Leg Swings (Front/Back)', 
    target: '髋关节/腿后侧', 
    durationOrReps: '每侧 10-15 次',
    durationOrRepsEn: '10-15 reps/side',
    instructions: '手扶固定物，单腿前后摆动，保持核心收紧，不要弓背。'
  },
  { 
    id: 'wu-2', 
    nameZh: '摆钟式摆腿 (左右)', 
    nameEn: 'Leg Swings (Side/Side)', 
    target: '内收肌/外展肌', 
    durationOrReps: '每侧 10-15 次',
    durationOrRepsEn: '10-15 reps/side',
    instructions: '手扶固定物，单腿左右摆动，幅度由小到大。'
  },
  { 
    id: 'wu-3', 
    nameZh: '手臂绕环', 
    nameEn: 'Arm Circles', 
    target: '肩关节', 
    durationOrReps: '30-60 秒',
    durationOrRepsEn: '30-60 sec',
    instructions: '双臂侧平举，画圈绕环，先小圈后大圈，正反方向各半。'
  },
  { 
    id: 'wu-4', 
    nameZh: '行走箭步蹲转体', 
    nameEn: 'Lunge with Twist', 
    target: '髋屈肌/脊柱', 
    durationOrReps: '左右各 5 次',
    durationOrRepsEn: '5 reps/side',
    instructions: '向前弓步蹲，同时向伸出腿的一侧转体，感受髋部和脊柱的拉伸。'
  },
  { 
    id: 'wu-5', 
    nameZh: '毛毛虫式爬行', 
    nameEn: 'Inchworm', 
    target: '全身/核心', 
    durationOrReps: '6-8 次',
    durationOrRepsEn: '6-8 reps',
    instructions: '站立俯身手触地，爬行至俯卧撑位，再双脚向前走近双手。'
  },
  { 
    id: 'wu-6', 
    nameZh: '开合跳', 
    nameEn: 'Jumping Jacks', 
    target: '全身/心肺', 
    durationOrReps: '30-60 秒',
    durationOrRepsEn: '30-60 sec',
    instructions: '标准的开合跳动作，快速提升体温和心率。'
  }
];

export const COOLDOWN_ROUTINE: RoutineItem[] = [
  { 
    id: 'cd-1', 
    nameZh: '胸大肌拉伸', 
    nameEn: 'Doorway Chest Stretch', 
    target: '胸部', 
    durationOrReps: '30 秒',
    durationOrRepsEn: '30 sec',
    instructions: '手臂抵住门框或墙角，身体前倾，感受胸部拉伸。'
  },
  { 
    id: 'cd-2', 
    nameZh: '上背部拉伸', 
    nameEn: 'Upper Back Stretch', 
    target: '背部', 
    durationOrReps: '30 秒',
    durationOrRepsEn: '30 sec',
    instructions: '双手胸前交叉抱住肩膀（拥抱自己）或十指交叉向前推，含胸拱背。'
  },
  { 
    id: 'cd-3', 
    nameZh: '股四头肌拉伸', 
    nameEn: 'Quad Stretch', 
    target: '大腿前侧', 
    durationOrReps: '每侧 30 秒',
    durationOrRepsEn: '30 sec/side',
    instructions: '站立单腿屈膝，手抓住脚踝向后提，保持膝盖并拢。'
  },
  { 
    id: 'cd-4', 
    nameZh: '腘绳肌拉伸', 
    nameEn: 'Hamstring Stretch', 
    target: '大腿后侧', 
    durationOrReps: '每侧 30 秒',
    durationOrRepsEn: '30 sec/side',
    instructions: '坐姿或站姿，单腿伸直，身体前倾去触碰脚尖，背部尽量挺直。'
  },
  { 
    id: 'cd-5', 
    nameZh: '肱三头肌拉伸', 
    nameEn: 'Triceps Stretch', 
    target: '手臂后侧', 
    durationOrReps: '每侧 30 秒',
    durationOrRepsEn: '30 sec/side',
    instructions: '手臂上举屈肘，另一只手轻轻向后推肘关节。'
  },
  { 
    id: 'cd-6', 
    nameZh: '婴儿式放松', 
    nameEn: 'Child\'s Pose', 
    target: '下背部/全身', 
    durationOrReps: '30-60 秒',
    durationOrRepsEn: '30-60 sec',
    instructions: '跪姿，臀部坐于脚后跟，身体前趴，双手向前延伸。'
  }
];
