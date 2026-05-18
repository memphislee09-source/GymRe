import React, { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import { format, differenceInSeconds } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Check, Dumbbell, Play, ChevronDown, ChevronUp, ChevronRight, Flame, Armchair, ArrowRight, PartyPopper, Trophy, Shuffle, Coffee, LoaderCircle, Clock } from 'lucide-react';
import type { WorkoutRecord, WorkoutSet, RoutineItem, PlannedExercise, MuscleGroup } from '../types';
import clsx from 'clsx';
import { useNavigate } from 'react-router-dom';
import { haptics } from '../utils/haptics';
import { ImpactStyle, NotificationType } from '@capacitor/haptics';
import { MOTIVATIONAL_QUOTES } from '../data/tips';
import { WARMUP_ROUTINE, COOLDOWN_ROUTINE } from '../data/routines';
import { ModifySessionModal } from '../components/ModifySessionModal';
import { EditableNumberInput } from '../components/EditableNumberInput';
import { PageTransition } from '../components/PageTransition';
import { useTranslation } from 'react-i18next';
import {
  calculateExerciseNetDurationSeconds,
  calculateRecordNetDurationSeconds,
  calculateSetNetDurationSeconds,
  formatDurationSeconds,
} from '../utils/stats';
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  closestCenter,
  type DragEndEvent,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { selectWorkoutExercise } from '../utils/workoutNavigation';
import { estimateWorkoutCalories } from '../utils/calorieEstimation';
import { resolveHomeActionGroup } from '../utils/homePlan';
import { SortableExerciseItem } from '../components/SortableExerciseItem';

// Define RoutineItem locally or import if exported. Assuming it is in types.
// import type { RoutineItem } from '../types'; // already imported

const RoutineSection: React.FC<{
  title: string;
  icon: React.ReactNode;
  data: RoutineItem[];
  colorTheme: 'orange' | 'indigo' | 'sky' | 'emerald';
  isExpanded: boolean;
  onToggle: () => void;
  completedItems: string[];
  onItemToggle: (id: string) => void;
  isActive: boolean;
  actionButton?: React.ReactNode;
}> = ({ title, icon, data, colorTheme, isExpanded, onToggle, completedItems, onItemToggle, isActive, actionButton }) => {
  const { i18n } = useTranslation(); // Need i18n for translation
  const progress = data.length > 0 ? Math.round((completedItems.length / data.length) * 100) : 0;
  // Theme styles
  const styles = {
    orange: {
      bg: 'bg-orange-50',
      border: 'border-orange-100',
      text: 'text-orange-600',
      fill: 'bg-orange-500',
      headerHover: 'hover:bg-orange-100',
    },
    indigo: {
      bg: 'bg-indigo-50',
      border: 'border-indigo-100',
      text: 'text-indigo-600',
      fill: 'bg-indigo-500',
      headerHover: 'hover:bg-indigo-100',
    },
    sky: {
      bg: 'bg-sky-50',
      border: 'border-sky-100',
      text: 'text-sky-600',
      fill: 'bg-sky-500',
      headerHover: 'hover:bg-sky-100',
    },
    emerald: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-100',
      text: 'text-emerald-600',
      fill: 'bg-emerald-500',
      headerHover: 'hover:bg-emerald-100',
    }
  }[colorTheme];

  return (
    <div className={clsx("rounded-2xl border transition-all overflow-hidden", styles.bg, styles.border)}>
      <button 
        onClick={() => {
          haptics.impact(ImpactStyle.Light);
          onToggle();
        }}
        className={clsx("w-full min-h-[80px] px-4 py-3.5 flex items-center justify-between transition-colors", styles.headerHover)}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className={clsx("shrink-0", styles.text)}>
            {icon}
          </div>
          <div className="min-w-0 flex-1 text-left">
            <h3 className={clsx("font-bold text-slate-800")}>{title}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="h-1.5 flex-1 min-w-0 rounded-full bg-white overflow-hidden">
                <div 
                  className={clsx("h-full transition-all duration-500", styles.fill)} 
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-500 font-medium">{progress}%</p>
            </div>
          </div>
        </div>
        <div className="text-slate-400">
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      </button>
      {isExpanded && (
        <div className={clsx("px-4 pb-4 pt-1 space-y-2 animate-in slide-in-from-top-2 duration-200", !isActive && "pointer-events-none")}>
          {data.map((item) => {
            const freshItem = [...WARMUP_ROUTINE, ...COOLDOWN_ROUTINE].find(r => r.id === item.id) || item;
            const isDone = completedItems.includes(item.id);
            return (
              <div 
                key={item.id} 
                onClick={() => {
                  haptics.impact(ImpactStyle.Light);
                  onItemToggle(item.id);
                }}
                className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-100 shadow-sm active:scale-95 transition-all cursor-pointer"
              >
                <div className={clsx(
                  "w-5 h-5 rounded border flex items-center justify-center transition-colors shrink-0",
                  isDone ? styles.fill + " border-transparent text-white" : "border-slate-300 bg-slate-50"
                )}>
                  {isDone && <Check size={12} strokeWidth={3} />}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center w-full">
                     <p className={clsx("font-bold text-sm", isDone ? "text-slate-400 line-through" : "text-slate-700")}>
                       {i18n.language.startsWith('zh') ? freshItem.nameZh : (freshItem.nameEn || freshItem.nameZh)}
                     </p>
                     <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded ml-2 whitespace-nowrap">
                       {i18n.language.startsWith('zh') ? freshItem.durationOrReps : (freshItem.durationOrRepsEn || freshItem.durationOrReps)}
                     </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">
                    {i18n.language.startsWith('zh') ? freshItem.instructions : (freshItem.instructionsEn || freshItem.instructions)}
                  </p>
                </div>
              </div>
            );
          })}
          {actionButton && (
            <div className="pt-2">
              {actionButton}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const actionShortcutCardClass =
  'w-full min-h-[80px] overflow-hidden rounded-2xl border border-emerald-100 bg-emerald-50/80 text-left shadow-sm transition-all hover:bg-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:ring-offset-2';

const ActionShortcutCard: React.FC<{
  title: string;
  icon: React.ReactNode;
  onClick: () => void;
}> = ({ title, icon, onClick }) => (
  <button type="button" onClick={onClick} className={actionShortcutCardClass}>
    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
      <div className="flex min-w-0 items-center gap-3">
        <div className="shrink-0 text-emerald-600">{icon}</div>
        <div className="min-w-0">
          <h3 className="truncate font-bold text-slate-800">{title}</h3>
        </div>
      </div>
      <ChevronRight size={20} className="shrink-0 text-slate-400" />
    </div>
  </button>
);

const CelebrationOverlay: React.FC<{ onClose: () => void, stats: { duration: number, calories: number, sets: number, netDuration: number } }> = ({ onClose, stats }) => {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-sky-500 text-white p-6 animate-in fade-in zoom-in duration-300">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-4 h-4 bg-yellow-300 rounded-full animate-bounce delay-100 opacity-50"></div>
        <div className="absolute top-1/3 right-1/4 w-3 h-3 bg-sky-300 rounded-full animate-ping delay-300 opacity-50"></div>
        <div className="absolute bottom-1/3 left-1/2 w-5 h-5 bg-white rounded-full animate-pulse delay-500 opacity-30"></div>
      </div>
      
      <Trophy size={64} className="mb-6 animate-bounce text-yellow-300 drop-shadow-lg" />
      
      <h2 className="text-4xl font-extrabold mb-2 text-center drop-shadow-md">{t('home.greatJob')}</h2>
      <p className="text-xl opacity-90 mb-8 text-center font-medium">{t('home.goalMet')}</p>
      
      <div className="grid w-full max-w-sm grid-cols-2 gap-3 mb-12">
        <div className="rounded-2xl bg-white/10 p-4 text-center backdrop-blur-sm">
          <p className="text-xs opacity-75 uppercase mb-1">{t('home.duration')}</p>
          <p className="text-xl font-bold">{Math.floor(stats.duration / 60)}<span className="text-xs font-normal ml-1">min</span></p>
        </div>
        <div className="rounded-2xl bg-white/10 p-4 text-center backdrop-blur-sm">
          <p className="text-xs opacity-75 uppercase mb-1">{t('home.netDuration')}</p>
          <p className="text-xl font-bold">{Math.floor(stats.netDuration / 60)}<span className="text-xs font-normal ml-1">min</span></p>
        </div>
        <div className="rounded-2xl bg-white/10 p-4 text-center backdrop-blur-sm">
          <p className="text-xs opacity-75 uppercase mb-1">{t('stats.totalCalories')}</p>
          <p className="text-xl font-bold">{stats.calories}<span className="text-xs font-normal ml-1">cal</span></p>
        </div>
        <div className="rounded-2xl bg-white/10 p-4 text-center backdrop-blur-sm">
          <p className="text-xs opacity-75 uppercase mb-1">{t('stats.totalSets')}</p>
          <p className="text-xl font-bold">{stats.sets}<span className="text-xs font-normal ml-1">{t('stats.unitSets')}</span></p>
        </div>
      </div>
      
      <button 
        onClick={() => {
          haptics.impact(ImpactStyle.Medium);
          onClose();
        }}
        className="w-full max-w-xs py-4 bg-white text-sky-600 rounded-2xl font-bold shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"
      >
        <Check size={20} />
        {t('home.completeAndExit')}
      </button>
    </div>
  );
};

const Home: React.FC = () => {
  const { t, i18n } = useTranslation();
  
  // Helper for name display (similar to Plan.tsx)
  const getName = (item: any) => {
    if (!item) return '';
    if (i18n.language.startsWith('zh')) {
        return item.nameZh;
    }
    return item.nameEn || item.nameZh;
  };

  const navigate = useNavigate();
  const {
    user, actionGroups, weeklyPlans, records, exercises, addRecord, activeSession,
    temporaryActionGroupOverride, setTemporaryActionGroupOverride,
    startSession, endSession, setSessionStage, setSessionExerciseIndex,
    updateActiveSessionExercises, reorderActiveSessionExercises, toggleActiveSessionWarmup, toggleActiveSessionCooldown
  } = useAppStore();
  
  // Date Logic
  const today = new Date();
  const dateStr = format(today, 'yyyy-MM-dd');
  const dayIndex = today.getDay();
  const appDay = dayIndex === 0 ? 7 : dayIndex; // 1-7 (Mon-Sun)

  // Check if already finished today
  const existingRecord = records.find((r) => r.date === dateStr);
  
  // Get Permanent Plan
  const homePlan = resolveHomeActionGroup(
    weeklyPlans,
    actionGroups,
    appDay,
    dateStr,
    temporaryActionGroupOverride,
  );
  const plan = homePlan.actionGroup;

  useEffect(() => {
    if (homePlan.shouldClearOverride) {
      setTemporaryActionGroupOverride(null);
    }
  }, [homePlan.shouldClearOverride, setTemporaryActionGroupOverride]);

  // Expanded Exercise State (Accordion)
  const [expandedExercises, setExpandedExercises] = useState<string[]>([]);
  const [completedSetRevealIds, setCompletedSetRevealIds] = useState<string[]>([]);
  const completedSetRevealTimersRef = useRef<Map<string, number>>(new Map());
  
  // Preview Expansion State (for Idle mode)
  const [previewWarmupOpen, setPreviewWarmupOpen] = useState(false);
  const [previewCooldownOpen, setPreviewCooldownOpen] = useState(false);
  
  // Celebration State
  const [showCelebration, setShowCelebration] = useState(false);
  const [lastWorkoutStats, setLastWorkoutStats] = useState({ duration: 0, calories: 0, sets: 0, netDuration: 0 });

  // Modify Modal State
  const [showModifyModal, setShowModifyModal] = useState(false);
  const [modifyModalInitialView, setModifyModalInitialView] = useState<'list' | 'replace'>('list');
  const workoutSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
  );

  // Tips State
  const [dailyQuote] = useState(() => {
    // Pick a random key index
    const randomIndex = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
    return MOTIVATIONAL_QUOTES[randomIndex];
  });

  useEffect(() => {
    return () => {
      completedSetRevealTimersRef.current.forEach((timerId) => {
        window.clearTimeout(timerId);
      });
      completedSetRevealTimersRef.current.clear();
    };
  }, []);

  const clearCompletedSetReveal = (setId: string) => {
    const timerId = completedSetRevealTimersRef.current.get(setId);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      completedSetRevealTimersRef.current.delete(setId);
    }
    setCompletedSetRevealIds((prev) => prev.filter((id) => id !== setId));
  };

  const scheduleCompletedSetReveal = (setId: string) => {
    clearCompletedSetReveal(setId);
    const timerId = window.setTimeout(() => {
      completedSetRevealTimersRef.current.delete(setId);
      setCompletedSetRevealIds((prev) => (prev.includes(setId) ? prev : [...prev, setId]));
    }, 1000);
    completedSetRevealTimersRef.current.set(setId, timerId);
  };

  const handleReplaceActionGroup = () => {
    haptics.impact(ImpactStyle.Medium);
    setModifyModalInitialView('replace');
    setShowModifyModal(true);
  };

  // Sync expanded state with current active exercise index
  useEffect(() => {
    if (activeSession.isActive && activeSession.stage === 'workout' && activeSession.exercises.length > 0) {
      const currentIndex = activeSession.currentExerciseIndex;
      if (activeSession.exercises[currentIndex]) {
        setExpandedExercises([activeSession.exercises[currentIndex].exerciseId]);
      }
    } else {
      setExpandedExercises([]);
    }
  }, [activeSession.stage, activeSession.currentExerciseIndex, activeSession.isActive, activeSession.exercises]);

  // Actions
  const toggleExerciseExpand = (id: string) => {
    setExpandedExercises(prev => 
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    );
  };

  const handleExerciseHeaderClick = (exerciseId: string, exerciseIndex: number) => {
    const selection = selectWorkoutExercise({
      isSessionActive: activeSession.isActive,
      stage: activeSession.stage,
      targetIndex: exerciseIndex,
      exerciseIds: activeSession.exercises.map((exercise) => exercise.exerciseId),
    });

    if (selection) {
      haptics.impact(ImpactStyle.Light);
      setSessionExerciseIndex(selection.currentExerciseIndex);
      setExpandedExercises(selection.expandedExerciseIds);
      return;
    }

    toggleExerciseExpand(exerciseId);
  };

  const getWorkoutExerciseSortId = (exerciseId: string, index: number) => `${exerciseId}-${index}`;

  const handleWorkoutDragEnd = (event: DragEndEvent) => {
    if (!event.over || event.active.id === event.over.id) return;
    if (!activeSession.isActive || activeSession.stage !== 'workout') return;

    const fromIndex = activeSession.exercises.findIndex((item, index) => getWorkoutExerciseSortId(item.exerciseId, index) === event.active.id);
    const toIndex = activeSession.exercises.findIndex((item, index) => getWorkoutExerciseSortId(item.exerciseId, index) === event.over?.id);
    if (fromIndex < 0 || toIndex < 0) return;
    reorderActiveSessionExercises(fromIndex, toIndex);
  };

  const toggleSetComplete = (exIdx: number, setIdx: number) => {
    if (!activeSession.isActive) return;

    const newData = [...activeSession.exercises];
    const currentSet = newData[exIdx].sets[setIdx];
    const now = new Date().toISOString();

    if (!currentSet.completed) {
      haptics.impact(ImpactStyle.Heavy);
      newData[exIdx].sets[setIdx] = {
        ...currentSet,
        completed: true,
        endTime: now,
        startTime: currentSet.startTime || now 
      };
      scheduleCompletedSetReveal(currentSet.id);
    } else {
      haptics.impact(ImpactStyle.Light);
      newData[exIdx].sets[setIdx] = {
        ...currentSet,
        completed: false,
        endTime: undefined
      };
      clearCompletedSetReveal(currentSet.id);
    }
    updateActiveSessionExercises(newData);
  };

  const startSet = (exIdx: number, setIdx: number) => {
    const newData = [...activeSession.exercises];
    newData[exIdx].sets[setIdx].startTime = new Date().toISOString();
    updateActiveSessionExercises(newData);
  };

  const updateSet = (exIdx: number, setIdx: number, field: 'reps' | 'load', value: number) => {
    const newData = [...activeSession.exercises];
    newData[exIdx].sets[setIdx] = { ...newData[exIdx].sets[setIdx], [field]: value };
    updateActiveSessionExercises(newData);
  };

  const handleStartWorkout = () => {
    if (plan) {
      haptics.impact(ImpactStyle.Medium);
      haptics.notification(NotificationType.Success);
      startSession(plan);
    }
  };

  const activeActionGroup = activeSession.currentActionGroupId
    ? actionGroups.find((group) => group.id === activeSession.currentActionGroupId) || plan
    : plan;
  const handleWarmupComplete = () => {
    haptics.impact(ImpactStyle.Medium);
    setSessionStage('workout');
    setSessionExerciseIndex(0);
  };

  const handleNextExercise = () => {
    haptics.impact(ImpactStyle.Medium);
    const nextIndex = activeSession.currentExerciseIndex + 1;
    if (nextIndex < activeSession.exercises.length) {
      setSessionExerciseIndex(nextIndex);
    } else {
      setSessionStage('cooldown');
    }
  };

  const finishWorkout = () => {
    if (!user || !activeSession.startTime) return;
    
    haptics.notification(NotificationType.Success);

    const endTime = new Date().toISOString();
    const durationSeconds = differenceInSeconds(new Date(endTime), new Date(activeSession.startTime));

    const totalCalories = estimateWorkoutCalories(activeSession.exercises, exercises, user.weight);
    const netDurationSeconds = calculateRecordNetDurationSeconds({
      id: Date.now().toString(),
      date: dateStr,
      startTime: activeSession.startTime,
      endTime,
      durationSeconds,
      exercises: activeSession.exercises,
      totalCalories,
    });

    const record: WorkoutRecord = {
      id: Date.now().toString(),
      date: dateStr,
      startTime: activeSession.startTime,
      endTime,
      durationSeconds,
      exercises: activeSession.exercises,
      totalCalories,
    };

    addRecord(record);
    
    // Show Celebration
    const completedSetCount = activeSession.exercises.reduce(
      (sum, exercise) => sum + exercise.sets.filter((set) => set.completed).length,
      0,
    );
    setLastWorkoutStats({
      duration: durationSeconds,
      calories: totalCalories,
      sets: completedSetCount,
      netDuration: netDurationSeconds,
    });
    setShowCelebration(true);
    
    endSession();
  };
  // RENDER: Rest Day
  if (!plan && !existingRecord && !activeSession.isActive) {
    return (
      <PageTransition>
        <div className="flex flex-col items-center justify-center min-h-[80vh] p-6 text-center">
          <Coffee size={48} className="mb-6 text-sky-300" />
          <h2 className="text-2xl font-bold text-slate-700 mb-2">{t('home.restDay')}</h2>
          <p className="text-slate-500 mb-8">{t('home.restDayTip')}</p>
          <button 
              onClick={() => navigate('/plan')}
              className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold shadow-sm hover:border-sky-400 hover:text-sky-500 transition-colors"
          >
              {t('nav.plan')}
          </button>
        </div>
      </PageTransition>
    );
  }

  // RENDER: Summary View (Finished)
  if (existingRecord) {
    const todayNetDurationSeconds = calculateRecordNetDurationSeconds(existingRecord);
    return (
      <>
        {showCelebration && <CelebrationOverlay onClose={() => setShowCelebration(false)} stats={lastWorkoutStats} />}
        <PageTransition>
          <div className="p-6 space-y-6">
            <div className="bg-sky-500 text-white p-6 rounded-2xl shadow-lg shadow-sky-200">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-3xl font-bold">{t('home.sessionFinished')}</h2>
                  <p className="opacity-90">{format(today, 'MMMdo EEEE', { locale: zhCN })}</p>
                </div>
                <Check size={24} className="text-white" />
              </div>
              <div className="grid grid-cols-2 gap-3 text-center">
                 <div>
                    <p className="text-xs opacity-75 uppercase">{t('home.calories')}</p>
                    <p className="text-xl font-bold">{existingRecord.totalCalories} <span className="text-xs font-normal">kcal</span></p>
                 </div>
                 <div>
                    <p className="text-xs opacity-75 uppercase">{t('home.duration')}</p>
                    <p className="text-xl font-bold">
                        {Math.floor((existingRecord.durationSeconds || 0) / 60)} <span className="text-xs font-normal">min</span>
                    </p>
                 </div>
                <div>
                    <p className="text-xs opacity-75 uppercase">{t('home.netDuration')}</p>
                    <p className="text-xl font-bold">
                        {Math.floor(todayNetDurationSeconds / 60)} <span className="text-xs font-normal">min</span>
                    </p>
                </div>
                <div>
                    <p className="text-xs opacity-75 uppercase">{t('stats.totalSets')}</p>
                    <p className="text-xl font-bold">
                        {existingRecord.exercises.reduce(
                          (sum, exercise) => sum + exercise.sets.filter((set) => set.completed).length,
                          0,
                        )}{' '}
                        <span className="text-xs font-normal">{t('stats.unitSets')}</span>
                    </p>
                </div>
              </div>
            </div>
            <div className="pt-2 text-center">
              <p className="text-xs text-slate-400 italic font-medium px-8">
                "{t('home.finishTip')}"
              </p>
            </div>
            <div className="space-y-4">
              <h3 className="font-bold text-slate-700">{t('home.todayWorkout')}</h3>
              {existingRecord.exercises.map((exRec, i) => {
                 const exDef = exercises.find((e) => e.id === exRec.exerciseId);
                 const completedSets = exRec.sets.filter((s) => s.completed).length;
                 const exerciseNetDurationSeconds = calculateExerciseNetDurationSeconds(exRec.sets);
                 return (
                   <div key={i} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
                  <div className="min-w-0">
                        <h4 className="font-bold text-slate-800">{getName(exDef)}</h4>
                        <p className="text-xs text-slate-500">{completedSets} / {exRec.sets.length} {t('home.sets')}</p>
                     </div>
                     {exerciseNetDurationSeconds > 0 ? (
                       <div className="justify-self-center whitespace-nowrap text-sm font-bold text-emerald-600">
                         {t('home.netDuration')} {formatDurationSeconds(exerciseNetDurationSeconds)}
                       </div>
                     ) : (
                       <div />
                     )}
                     <div className="justify-self-end text-right">
                        {exRec.sets.some((s) => s.load > 0) && (
                            <p className="text-sm font-bold text-sky-600">
                                Max {Math.max(...exRec.sets.map((s) => s.load))}kg
                            </p>
                        )}
                     </div>
                   </div>
                 )
              })}
            </div>
          </div>
        </PageTransition>
      </>
    );
  }

  // RENDER: Active/Pending Workout
  const currentStage = activeSession.isActive ? activeSession.stage : 'idle';
  const displayExercises = activeSession.isActive ? activeSession.exercises : (plan?.exercises.map((p: PlannedExercise) => ({
    exerciseId: p.exerciseId,
    sets: Array.from({ length: p.targetSets }).map((_, idx) => ({
      id: `${p.exerciseId}-${idx}`,
      reps: p.targetReps,
      load: p.targetLoad,
      completed: false,
      startTime: undefined, // Explicitly undefined to match WorkoutSet type
      endTime: undefined
    } as WorkoutSet))
  })) || []);
  const displayWarmup = activeSession.isActive ? activeSession.warmup : (plan?.warmup || []);
  const displayCooldown = activeSession.isActive ? activeSession.cooldown : (plan?.cooldown || []);
  const completedWarmups = activeSession.isActive ? activeSession.completedWarmups : [];
  const completedCooldowns = activeSession.isActive ? activeSession.completedCooldowns : [];
  const workoutDragEnabled = currentStage === 'workout' && displayExercises.length > 1;
  const workoutSortableIds = displayExercises.map((item, index) => getWorkoutExerciseSortId(item.exerciseId, index));

  return (
    <PageTransition>
      <div className="p-4 pb-24 space-y-6">
        <header>
          <h1 className="text-2xl font-bold text-slate-900">
             {format(today, 'MM/dd')} · {t(`plan.${['sunday','monday','tuesday','wednesday','thursday','friday','saturday'][dayIndex]}`)}
          </h1>
          <p className="text-slate-500 text-sm">{t('plan.targetMuscle')}: {activeActionGroup?.muscleGroups.map((m: MuscleGroup) => t(`muscle.${m}`)).join(', ') || t('plan.unassigned')}</p>
        </header>

      {/* Start Button Overlay / Header Action */}
      {!activeSession.isActive && (
        <div className="relative flex min-h-[240px] items-center justify-center animate-theme-enter">
             <button 
               onClick={handleStartWorkout}
               aria-label={t('home.startWorkout')}
               className="group relative flex h-[72px] w-[72px] items-center justify-center rounded-full bg-sky-100 text-sky-600 ring-[3px] ring-sky-50 shadow-[0_9px_18px_rgba(14,165,233,0.18)] transition-transform duration-300 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-sky-300 focus:ring-offset-2 before:absolute before:inset-0 before:content-[''] before:rounded-full before:bg-[radial-gradient(circle,_rgba(255,255,255,0.65),_rgba(255,255,255,0.12)_70%,_transparent_100%)] animate-start-breathe sm:h-[80px] sm:w-[80px] sm:ring-[4px]"
             >
               <Play size={36} fill="currentColor" className="relative translate-x-0.5 transition-transform duration-300 group-hover:translate-x-1 group-active:scale-95" />
             </button>
        </div>
      )}
      {/* WARM UP STAGE */}
      {(currentStage === 'warmup' || currentStage === 'idle') && (
        <div className={clsx("transition-all duration-500", currentStage !== 'warmup' && currentStage !== 'idle' && "opacity-50 hidden")}>
          <RoutineSection 
            title={t('home.warmup')}
            icon={<Flame size={20} />}
            data={displayWarmup}
            colorTheme="orange"
            isExpanded={currentStage === 'warmup' ? true : previewWarmupOpen} 
            onToggle={() => currentStage === 'idle' && setPreviewWarmupOpen(!previewWarmupOpen)} 
            completedItems={completedWarmups}
            onItemToggle={(id) => activeSession.isActive ? toggleActiveSessionWarmup(id) : null}
            isActive={currentStage === 'warmup'}
            actionButton={
              currentStage === 'warmup' ? (
                <button 
                  onClick={handleWarmupComplete}
                  className="w-full mt-4 py-3 bg-orange-500 text-white rounded-xl font-bold shadow-md shadow-orange-200 hover:bg-orange-600 flex items-center justify-center gap-2"
                >
                  {t('home.startWorkout')} <ArrowRight size={18} />
                </button>
              ) : undefined
            }
          />
        </div>
      )}

      {/* EXERCISE STAGE */}
      {(currentStage === 'workout' || currentStage === 'idle') && (
        <div className={clsx("space-y-4 transition-opacity duration-500", currentStage !== 'workout' && currentStage !== 'idle' && "hidden")}>
          {/* EXERCISE LIST */}
          <DndContext
            sensors={workoutSensors}
            collisionDetection={closestCenter}
            onDragEnd={handleWorkoutDragEnd}
          >
            <SortableContext items={workoutSortableIds} strategy={verticalListSortingStrategy}>
              <div className="space-y-4">
          {displayExercises.map((exSession, exIdx) => {
            const exDef = exercises.find((e) => e.id === exSession.exerciseId);
            const isCurrent = activeSession.currentExerciseIndex === exIdx;
            
            const isExpanded = expandedExercises.includes(exSession.exerciseId);
            const completedCount = exSession.sets.filter(s => s.completed).length;
            const isExerciseComplete = completedCount === exSession.sets.length;
            const exerciseNetDurationSeconds = calculateExerciseNetDurationSeconds(exSession.sets);
            const sortableId = getWorkoutExerciseSortId(exSession.exerciseId, exIdx);

            return (
              <SortableExerciseItem
                key={sortableId}
                id={sortableId}
                className="relative"
                dragAriaLabel={t('home.dragToReorder')}
                disabled={!workoutDragEnabled}
              >
              <div 
                className={clsx(
                  "overflow-hidden rounded-2xl border shadow-sm transition-all duration-300",
                  isCurrent
                    ? "border-emerald-300 bg-white ring-2 ring-emerald-100"
                    : isExerciseComplete
                      ? "border-emerald-100 bg-emerald-50/40"
                      : "border-slate-100 bg-white"
                )}
              >
                {/* Exercise Header */}
                <div className={clsx(
                  "w-full px-4 py-4 flex items-center justify-between transition-colors",
                  isCurrent ? "bg-emerald-50 hover:bg-emerald-100" : "bg-slate-50 hover:bg-slate-100"
                )}>
                  <button
                    type="button"
                    onClick={() => handleExerciseHeaderClick(exSession.exerciseId, exIdx)}
                    className="relative flex min-w-0 flex-1 items-center gap-2 pl-8 pr-28 text-left"
                  >
                    <div className="min-w-0 flex-1 text-left w-full">
                      <div className="flex min-w-0 items-center gap-2">
                        <h3 className="min-w-0 truncate font-bold text-slate-800 text-base">{getName(exDef)}</h3>
                        {isCurrent && currentStage === 'workout' && (
                          <span className="shrink-0 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm shadow-emerald-200">
                            {t('home.currentExercise')}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {exSession.sets.length} {t('home.sets')}
                      </p>
                    </div>
                    {exerciseNetDurationSeconds > 0 && (
                      <div className="pointer-events-none absolute right-4 top-1/2 flex -translate-y-1/2 items-center gap-1.5 text-emerald-600">
                        <Clock size={16} strokeWidth={2.2} className="shrink-0" />
                        <p className="text-base font-semibold tabular-nums leading-none whitespace-nowrap">
                          {formatDurationSeconds(exerciseNetDurationSeconds)}
                        </p>
                      </div>
                    )}
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleExerciseHeaderClick(exSession.exerciseId, exIdx)}
                    className="rounded-full p-1 text-slate-400 transition-colors hover:bg-emerald-100 hover:text-emerald-700"
                      aria-label={isExpanded ? t('plan.collapse') : t('plan.expand')}
                    >
                      {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>
                  </div>
                </div>
                
                {/* Exercise Details (Accordion Body) */}
                {isExpanded && (
                  <div className="p-3 border-t border-slate-100 animate-in slide-in-from-top-2 duration-200">
                    <div className={clsx(
                      "grid grid-cols-10 gap-2 text-[10px] mb-2 px-2 text-center",
                      currentStage === 'workout' ? "text-emerald-400" : "text-slate-400"
                    )}>
                       <div className="col-span-1">#</div>
                       <div className="col-span-3">{t('home.reps')}</div>
                       <div className="col-span-3">{t('home.load')}</div>
                       <div className="col-span-3"></div>
                    </div>
                    {exSession.sets.map((set, setIdx) => {
                      const isStarted = !!set.startTime;
                      const isCompleted = set.completed;
                      const setNetDurationSeconds = calculateSetNetDurationSeconds(set);
                      const shouldShowSetNetDuration = isCompleted && completedSetRevealIds.includes(set.id);

                      return (
                        <div key={set.id} className={clsx("grid grid-cols-10 gap-2 items-center py-2 px-2 rounded-lg transition-colors mb-1", isCompleted ? "bg-emerald-50/50" : "bg-slate-50")}>
                          <div className="col-span-1 text-center font-bold text-slate-400">{setIdx + 1}</div>
                          <div className="col-span-3">
                            <EditableNumberInput 
                              className="w-full bg-white border border-slate-200 rounded py-1.5 text-center font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none disabled:bg-slate-50 disabled:text-slate-500"
                              value={set.reps}
                              onChange={(value) => updateSet(exIdx, setIdx, 'reps', value)}
                              mode="integer"
                              disabled={isCompleted || !activeSession.isActive}
                            />
                          </div>
                          <div className="col-span-3">
                            <EditableNumberInput 
                              className="w-full bg-white border border-slate-200 rounded py-1.5 text-center font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none disabled:bg-slate-50 disabled:text-slate-500"
                              value={set.load}
                              onChange={(value) => updateSet(exIdx, setIdx, 'load', value)}
                              mode="decimal"
                              disabled={isCompleted || !activeSession.isActive}
                            />
                          </div>
                          <div className="col-span-3 flex flex-col items-center gap-0.5">
                             <div className="flex min-h-[1.5rem] items-center justify-center gap-1">
                               {!isStarted && !isCompleted && (
                                 <button
                                   onClick={() => startSet(exIdx, setIdx)}
                                   className="p-1 text-slate-400 transition-colors hover:text-emerald-600"
                                 >
                                   <Play size={14} fill="currentColor" />
                                 </button>
                              )}
                              {(isStarted || isCompleted) && (
                                <button
                                   type="button"
                                   onClick={() => toggleSetComplete(exIdx, setIdx)}
                                   className={clsx(
                                     "flex items-center justify-center transition-all active:scale-90",
                                     shouldShowSetNetDuration ? "px-1 py-0.5" : "p-1",
                                     isCompleted ? "text-emerald-600" : "text-emerald-500"
                                   )}
                                 >
                                 {isCompleted
                                   ? shouldShowSetNetDuration
                                     ? (
                                       <span className="text-base font-normal text-slate-700 leading-none tabular-nums whitespace-nowrap">
                                         {formatDurationSeconds(setNetDurationSeconds)}
                                       </span>
                                     )
                                     : <Check size={16} />
                                   : <LoaderCircle size={16} className="animate-spin" />}
                                 </button>
                              )}
                             </div>
                          </div>
                        </div>
                      );
                    })}
                    {/* Next Action Button for Current Exercise */}
                    {isCurrent && currentStage === 'workout' && (
                      <div className="mt-4 pt-2 border-t border-slate-100">
                        <button 
                          onClick={handleNextExercise}
                          className={clsx(
                            "w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all",
                            completedCount === exSession.sets.length 
                              ? "bg-emerald-500 text-white shadow-lg shadow-emerald-200 hover:bg-emerald-600" 
                              : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                          )}
                        >
                          {exIdx === displayExercises.length - 1 ? t('home.cooldown') : t('common.next')}
                          <ArrowRight size={18} />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
              </SortableExerciseItem>
            );
          })}
              </div>
            </SortableContext>
          </DndContext>

          {/* Modify Plan Button (Only in Workout Stage) */}
          {currentStage === 'workout' && (
            <div className="pt-2 pb-4">
              <ActionShortcutCard
                title={t('home.modifyWorkout')}
                icon={<Dumbbell size={22} />}
                onClick={() => {
                  haptics.impact(ImpactStyle.Medium);
                  setModifyModalInitialView('list');
                  setShowModifyModal(true);
                }}
              />
              <div className="mt-3">
                <ActionShortcutCard
                  title={t('home.replaceActionGroup')}
                  icon={<Shuffle size={22} />}
                  onClick={handleReplaceActionGroup}
                />
              </div>
            </div>
          )}
        </div>
      )}
      {/* COOL DOWN STAGE */}
      {(currentStage === 'cooldown' || currentStage === 'idle') && (
        <div className={clsx("transition-all duration-500", currentStage !== 'cooldown' && currentStage !== 'idle' && "hidden")}>
          <RoutineSection 
            title={t('home.cooldown')}
            icon={<Armchair size={20} />}
            data={displayCooldown}
            colorTheme="indigo"
            isExpanded={currentStage === 'cooldown' ? true : previewCooldownOpen}
            onToggle={() => currentStage === 'idle' && setPreviewCooldownOpen(!previewCooldownOpen)} 
            completedItems={completedCooldowns}
            onItemToggle={(id) => activeSession.isActive ? toggleActiveSessionCooldown(id) : null}
            isActive={currentStage === 'cooldown'}
            actionButton={
              currentStage === 'cooldown' ? (
                <button 
                  onClick={finishWorkout}
                  className="w-full mt-4 py-3 bg-indigo-500 text-white rounded-xl font-bold shadow-md shadow-indigo-200 hover:bg-indigo-600 flex items-center justify-center gap-2"
                >
                  <PartyPopper size={18} />
                  {t('home.finishSession')}
                </button>
              ) : undefined
            }
          />
        </div>
      )}

      {!activeSession.isActive && plan && (
        <div className="pt-2">
          <ActionShortcutCard
            title={t('home.replaceActionGroup')}
            icon={<Shuffle size={22} />}
            onClick={handleReplaceActionGroup}
          />
        </div>
      )}

      {/* Daily Quote */}
      <div className="pt-8 pb-4 text-center">
        <p className="text-xs text-slate-400 italic font-medium px-8">
            "{t(dailyQuote)}"
        </p>
      </div>

      {/* Modify Session Modal */}
      <ModifySessionModal
        isOpen={showModifyModal}
        onClose={() => setShowModifyModal(false)}
        currentExercises={activeSession.exercises}
        defaultMuscle={activeActionGroup?.muscleGroups[0] || "all"}
        initialView={modifyModalInitialView === 'replace' ? 'replace' : 'list'}
        onSave={(newExercises) => {
          updateActiveSessionExercises(newExercises);
          haptics.notification(NotificationType.Success);
        }}
      />
      </div>
    </PageTransition>
  );
};

export default Home;
