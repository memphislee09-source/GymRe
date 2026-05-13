import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { format, differenceInSeconds } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Check, Dumbbell, Play, ChevronDown, ChevronUp, Flame, Armchair, ArrowRight, PartyPopper, Trophy } from 'lucide-react';
import type { WorkoutRecord, WorkoutSet, RoutineItem, PlannedExercise, MuscleGroup } from '../types';
import clsx from 'clsx';
import { useNavigate } from 'react-router-dom';
import { haptics } from '../utils/haptics';
import { ImpactStyle, NotificationType } from '@capacitor/haptics';
import { MOTIVATIONAL_QUOTES } from '../data/tips';
import { WARMUP_ROUTINE, COOLDOWN_ROUTINE } from '../data/routines';
import { ModifySessionModal } from '../components/ModifySessionModal';
import { EditableNumberInput } from '../components/EditableNumberInput';
import { ExerciseGifButton, ExerciseGifModal } from '../components/ExerciseGifModal';
import { PageTransition } from '../components/PageTransition';
import { useTranslation } from 'react-i18next';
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
import { createTemporaryActionGroupOverride, resolveHomeActionGroup } from '../utils/homePlan';
import { getExerciseMediaById } from '../data/exerciseMedia';
import { estimateWorkoutCalories } from '../utils/calorieEstimation';
import { SortableExerciseItem } from '../components/SortableExerciseItem';

// Define RoutineItem locally or import if exported. Assuming it is in types.
// import type { RoutineItem } from '../types'; // already imported

const RoutineSection: React.FC<{
  title: string;
  icon: React.ReactNode;
  data: RoutineItem[];
  colorTheme: 'orange' | 'indigo';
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
      iconBg: 'bg-orange-100',
    },
    indigo: {
      bg: 'bg-indigo-50',
      border: 'border-indigo-100',
      text: 'text-indigo-600',
      fill: 'bg-indigo-500',
      headerHover: 'hover:bg-indigo-100',
      iconBg: 'bg-indigo-100',
    }
  }[colorTheme];

  return (
    <div className={clsx("rounded-2xl border transition-all overflow-hidden", styles.bg, styles.border)}>
      <button 
        onClick={() => {
          haptics.impact(ImpactStyle.Light);
          onToggle();
        }}
        className={clsx("w-full px-4 py-3 flex items-center justify-between transition-colors", styles.headerHover)}
      >
        <div className="flex items-center gap-3">
          <div className={clsx("p-2 rounded-lg", styles.iconBg, styles.text)}>
            {icon}
          </div>
          <div className="text-left">
            <h3 className={clsx("font-bold text-slate-800")}>{title}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="w-16 h-1.5 bg-white rounded-full overflow-hidden">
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

const CelebrationOverlay: React.FC<{ onClose: () => void, stats: { duration: number, calories: number, exercises: number } }> = ({ onClose, stats }) => {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-sky-500 text-white p-6 animate-in fade-in zoom-in duration-300">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-4 h-4 bg-yellow-300 rounded-full animate-bounce delay-100 opacity-50"></div>
        <div className="absolute top-1/3 right-1/4 w-3 h-3 bg-pink-300 rounded-full animate-ping delay-300 opacity-50"></div>
        <div className="absolute bottom-1/3 left-1/2 w-5 h-5 bg-white rounded-full animate-pulse delay-500 opacity-30"></div>
      </div>
      
      <div className="bg-white/20 p-6 rounded-full mb-6 animate-bounce">
        <Trophy size={64} className="text-yellow-300 drop-shadow-lg" />
      </div>
      
      <h2 className="text-4xl font-extrabold mb-2 text-center drop-shadow-md">{t('home.greatJob')}</h2>
      <p className="text-xl opacity-90 mb-8 text-center font-medium">{t('home.goalMet')}</p>
      
      <div className="grid grid-cols-3 gap-4 w-full max-w-sm mb-12">
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center">
          <p className="text-xs opacity-75 uppercase mb-1">{t('home.duration')}</p>
          <p className="text-xl font-bold">{Math.floor(stats.duration / 60)}<span className="text-xs font-normal ml-1">min</span></p>
        </div>
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center">
          <p className="text-xs opacity-75 uppercase mb-1">{t('home.totalCalories')}</p>
          <p className="text-xl font-bold">{stats.calories}<span className="text-xs font-normal ml-1">cal</span></p>
        </div>
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center">
          <p className="text-xs opacity-75 uppercase mb-1">{t('home.exercises')}</p>
          <p className="text-xl font-bold">{stats.exercises}<span className="text-xs font-normal ml-1">{t('plan.exercisesCount').replace(/[0-9]/g, '')}</span></p>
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

  const getWorkoutExerciseSortId = (exerciseId: string, index: number) => `${exerciseId}-${index}`;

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
  const todayKey = dateStr;

  // Check if already finished today
  const existingRecord = records.find((r) => r.date === dateStr);
  
  // Get effective plan for today
  const planResolution = resolveHomeActionGroup(
    weeklyPlans,
    actionGroups,
    appDay,
    todayKey,
    temporaryActionGroupOverride,
  );

  useEffect(() => {
    if (planResolution.shouldClearOverride) {
      setTemporaryActionGroupOverride(null);
    }
  }, [planResolution.shouldClearOverride, setTemporaryActionGroupOverride]);

  // Expanded Exercise State (Accordion)
  const [expandedExercises, setExpandedExercises] = useState<string[]>([]);
  
  // Preview Expansion State (for Idle mode)
  const [previewWarmupOpen, setPreviewWarmupOpen] = useState(false);
  const [previewCooldownOpen, setPreviewCooldownOpen] = useState(false);
  
  // Celebration State
  const [showCelebration, setShowCelebration] = useState(false);
  const [lastWorkoutStats, setLastWorkoutStats] = useState({ duration: 0, calories: 0, exercises: 0 });

  // Modify Modal State
  const [showModifyModal, setShowModifyModal] = useState(false);
  const [modifyModalInitialView, setModifyModalInitialView] = useState<'list' | 'replace'>('list');
  const [modifyModalSelectionMode, setModifyModalSelectionMode] = useState<'session' | 'temporary'>('session');
  const [previewExercise, setPreviewExercise] = useState<{ name: string; gifPath: string } | null>(null);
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

  const handleWorkoutDragEnd = (event: DragEndEvent) => {
    if (!event.over || event.active.id === event.over.id) return;
    if (!activeSession.isActive || activeSession.stage !== 'workout') return;

    const fromIndex = activeSession.exercises.findIndex((item, index) => getWorkoutExerciseSortId(item.exerciseId, index) === event.active.id);
    const toIndex = activeSession.exercises.findIndex((item, index) => getWorkoutExerciseSortId(item.exerciseId, index) === event.over?.id);

    if (fromIndex < 0 || toIndex < 0) return;
    reorderActiveSessionExercises(fromIndex, toIndex);
  };

  const openExercisePreview = (exerciseId: string) => {
    const exercise = exercises.find((item) => item.id === exerciseId);
    const media = getExerciseMediaById(exerciseId);
    if (!exercise || !media) return;
    setPreviewExercise({
      name: getName(exercise),
      gifPath: media.gifPath,
    });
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
    } else {
      haptics.impact(ImpactStyle.Light);
      newData[exIdx].sets[setIdx] = {
        ...currentSet,
        completed: false,
        endTime: undefined
      };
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
    if (planResolution.actionGroup) {
      haptics.notification(NotificationType.Success);
      startSession(planResolution.actionGroup, todayKey);
    }
  };

  const activeActionGroup = activeSession.currentActionGroupId
    ? actionGroups.find((group) => group.id === activeSession.currentActionGroupId) || planResolution.actionGroup
    : planResolution.actionGroup;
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
    setLastWorkoutStats({
      duration: durationSeconds,
      calories: totalCalories,
      exercises: activeSession.exercises.length
    });
    setShowCelebration(true);
    
    endSession();
  };
  // RENDER: Rest Day
  if (!planResolution.actionGroup && !existingRecord && !activeSession.isActive) {
    return (
      <PageTransition>
        <div className="flex flex-col items-center justify-center min-h-[80vh] p-6 text-center">
          <div className="w-24 h-24 bg-sky-50 text-sky-300 rounded-full flex items-center justify-center mb-6">
            <Dumbbell size={48} />
          </div>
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
                <div className="bg-white/20 p-2 rounded-lg">
                  <Check size={24} />
                </div>
              </div>
              <div className="flex justify-between">
                 <div>
                    <p className="text-xs opacity-75 uppercase">{t('stats.totalCalories')}</p>
                    <p className="text-xl font-bold">{existingRecord.totalCalories} <span className="text-xs font-normal">kcal</span></p>
                 </div>
                 <div>
                    <p className="text-xs opacity-75 uppercase">{t('home.duration')}</p>
                    <p className="text-xl font-bold">
                        {Math.floor((existingRecord.durationSeconds || 0) / 60)} <span className="text-xs font-normal">min</span>
                    </p>
                 </div>
                 <div>
                    <p className="text-xs opacity-75 uppercase">{t('stats.totalWorkouts')}</p>
                    <p className="text-xl font-bold">{existingRecord.exercises.length} <span className="text-xs font-normal">{t('home.addExercise').replace('Add ','')}</span></p>
                 </div>
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="font-bold text-slate-700">{t('home.todayWorkout')}</h3>
              {existingRecord.exercises.map((exRec, i) => {
                 const exDef = exercises.find((e) => e.id === exRec.exerciseId);
                 const completedSets = exRec.sets.filter((s) => s.completed).length;
                 return (
                   <div key={i} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex justify-between items-center">
                     <div>
                        <h4 className="font-bold text-slate-800">{getName(exDef)}</h4>
                        <p className="text-xs text-slate-500">{completedSets} / {exRec.sets.length} {t('home.sets')}</p>
                     </div>
                     <div className="text-right">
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
  const displayExercises = activeSession.isActive ? activeSession.exercises : (planResolution.actionGroup?.exercises.map((p: PlannedExercise) => ({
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
  const displayWarmup = activeSession.isActive ? activeSession.warmup : (planResolution.actionGroup?.warmup || []);
  const displayCooldown = activeSession.isActive ? activeSession.cooldown : (planResolution.actionGroup?.cooldown || []);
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
          {planResolution.source === 'temporary' && (
            <p className="mt-1 text-xs font-bold text-amber-600">
              {t('home.temporaryPlanActive')}
            </p>
          )}
        </header>

      {/* Start Button Overlay / Header Action */}
      {!activeSession.isActive && (
        <div className="bg-sky-50 border border-sky-100 p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
           <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center text-sky-600">
              <Play size={32} fill="currentColor" />
           </div>
           <div>
              <h3 className="text-lg font-bold text-slate-800">{t('home.startWorkout')}?</h3>
              <p className="text-slate-500 text-sm">{t('home.todayWorkout')}</p>
           </div>
           <button 
             onClick={handleStartWorkout}
             className="w-full py-3 bg-sky-500 text-white rounded-xl font-bold shadow-lg shadow-sky-200 hover:bg-sky-600 active:scale-95 transition-all"
           >
             {t('home.startWorkout')}
           </button>
           <button
             onClick={() => {
               haptics.impact(ImpactStyle.Medium);
               setModifyModalSelectionMode('temporary');
               setModifyModalInitialView('replace');
               setShowModifyModal(true);
             }}
             className="w-full py-3 bg-white text-sky-600 rounded-xl font-bold border border-sky-200 hover:bg-sky-50 active:scale-95 transition-all"
           >
             {planResolution.source === 'temporary' ? t('home.changeTemporaryPlan') : t('home.chooseTemporaryPlan')}
           </button>
           {planResolution.source === 'temporary' && (
             <button
               onClick={() => setTemporaryActionGroupOverride(null)}
               className="text-xs font-bold text-slate-500 underline underline-offset-2"
             >
               {t('home.clearTemporaryPlan')}
             </button>
           )}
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
          <DndContext sensors={workoutSensors} collisionDetection={closestCenter} onDragEnd={handleWorkoutDragEnd}>
            <SortableContext items={workoutSortableIds} strategy={verticalListSortingStrategy}>
              <div className="space-y-4">
                {displayExercises.map((exSession, exIdx) => {
                  const exDef = exercises.find((e) => e.id === exSession.exerciseId);
                  const isCurrent = activeSession.currentExerciseIndex === exIdx;

                  const isExpanded = expandedExercises.includes(exSession.exerciseId);
                  const completedCount = exSession.sets.filter(s => s.completed).length;
                  const isExerciseComplete = completedCount === exSession.sets.length;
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
                          "bg-white rounded-2xl shadow-sm border overflow-hidden transition-all duration-300 pl-12",
                          isCurrent ? "border-sky-400 ring-2 ring-sky-100 scale-[1.02]" : "border-slate-100",
                          isExerciseComplete && !isCurrent ? "border-emerald-100" : ""
                        )}
                      >
                        {/* Exercise Header */}
                        <div className={clsx(
                          "w-full px-4 py-4 flex items-center justify-between transition-colors",
                          isCurrent ? "bg-sky-50 hover:bg-sky-100" : "bg-slate-50 hover:bg-slate-100"
                        )}>
                          <button
                            type="button"
                            onClick={() => handleExerciseHeaderClick(exSession.exerciseId, exIdx)}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left"
                          >
                            <div className={clsx("p-2 rounded-lg transition-colors", isExerciseComplete ? "bg-emerald-100 text-emerald-600" : "bg-white text-sky-500")}>
                              <Dumbbell size={20} />
                            </div>
                            <div className="min-w-0 text-left">
                              <div className="flex items-center gap-2">
                                <h3 className="truncate font-bold text-slate-800 text-base">{getName(exDef)}</h3>
                                {isCurrent && currentStage === 'workout' && (
                                  <span className="rounded-full bg-sky-500 px-2 py-0.5 text-[10px] font-bold text-white">
                                    {t('home.currentExercise')}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-400">
                                {exSession.sets.length} {t('home.sets')}
                              </p>
                            </div>
                          </button>
                          <div className="flex items-center gap-1 shrink-0">
                            {getExerciseMediaById(exSession.exerciseId) && (
                              <ExerciseGifButton onClick={() => openExercisePreview(exSession.exerciseId)} />
                            )}
                            <button
                              type="button"
                              onClick={() => handleExerciseHeaderClick(exSession.exerciseId, exIdx)}
                              className="rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-200"
                              aria-label={isExpanded ? t('plan.collapse') : t('plan.expand')}
                            >
                              {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                            </button>
                          </div>
                        </div>

                        {/* Exercise Details (Accordion Body) */}
                        {isExpanded && (
                          <div className="p-3 border-t border-slate-100 animate-in slide-in-from-top-2 duration-200">
                            <div className="grid grid-cols-10 gap-2 text-[10px] text-slate-400 mb-2 px-2 text-center">
                               <div className="col-span-1">#</div>
                               <div className="col-span-3">{t('home.reps')}</div>
                               <div className="col-span-3">{t('home.load')}</div>
                               <div className="col-span-3"></div>
                            </div>
                            {exSession.sets.map((set, setIdx) => {
                              const isStarted = !!set.startTime;
                              const isCompleted = set.completed;

                              return (
                                <div key={set.id} className={clsx("grid grid-cols-10 gap-2 items-center py-2 px-2 rounded-lg transition-colors mb-1", isCompleted ? "bg-emerald-50/50" : "bg-slate-50")}>
                                  <div className="col-span-1 text-center font-bold text-slate-400">{setIdx + 1}</div>
                                  <div className="col-span-3">
                                    <EditableNumberInput
                                      className="w-full bg-white border border-slate-200 rounded py-1.5 text-center font-bold text-slate-700 focus:ring-2 focus:ring-sky-500 outline-none disabled:bg-slate-50 disabled:text-slate-500"
                                      value={set.reps}
                                      onChange={(value) => updateSet(exIdx, setIdx, 'reps', value)}
                                      mode="integer"
                                      disabled={isCompleted || !activeSession.isActive}
                                    />
                                  </div>
                                  <div className="col-span-3">
                                    <EditableNumberInput
                                      className="w-full bg-white border border-slate-200 rounded py-1.5 text-center font-bold text-slate-700 focus:ring-2 focus:ring-sky-500 outline-none disabled:bg-slate-50 disabled:text-slate-500"
                                      value={set.load}
                                      onChange={(value) => updateSet(exIdx, setIdx, 'load', value)}
                                      mode="decimal"
                                      disabled={isCompleted || !activeSession.isActive}
                                    />
                                  </div>
                                  <div className="col-span-3 flex justify-center gap-1">
                                     {!isStarted && !isCompleted && (
                                       <button
                                         onClick={() => startSet(exIdx, setIdx)}
                                         className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-sky-500 hover:border-sky-500 transition-all"
                                       >
                                         <Play size={14} fill="currentColor" />
                                       </button>
                                     )}
                                     {(isStarted || isCompleted) && (
                                       <button
                                         onClick={() => toggleSetComplete(exIdx, setIdx)}
                                         className={clsx(
                                           "w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-sm active:scale-90",
                                           isCompleted 
                                             ? "bg-emerald-500 text-white shadow-emerald-200 animate-pop" 
                                             : "bg-white border-2 border-sky-500 text-sky-500"
                                         )}
                                       >
                                         {isCompleted ? <Check size={16} /> : <div className="w-2.5 h-2.5 bg-sky-500 rounded-[1px]" />}
                                       </button>
                                     )}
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
                                      ? "bg-sky-500 text-white shadow-lg shadow-sky-200 hover:bg-sky-600" 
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
              <button
                onClick={() => {
                  haptics.impact(ImpactStyle.Medium);
                  setModifyModalSelectionMode('session');
                  setModifyModalInitialView('list');
                  setShowModifyModal(true);
                }}
                className="w-full py-3 bg-slate-100 text-slate-500 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-200 hover:text-slate-700 transition-all border border-slate-200 border-dashed"
              >
                <Dumbbell size={18} />
                {t('home.modifyWorkout')}
              </button>
              <button
                onClick={() => {
                  haptics.impact(ImpactStyle.Medium);
                  setModifyModalSelectionMode('session');
                  setModifyModalInitialView('replace');
                  setShowModifyModal(true);
                }}
                className="w-full mt-3 py-3 bg-white text-sky-600 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-sky-50 transition-all border border-sky-200 border-dashed"
              >
                {t('home.replaceActionGroup')}
              </button>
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

      {/* Daily Quote */}
      <div className="pt-8 pb-4 text-center">
        <p className="text-xs text-slate-400 italic font-medium px-8">
            "{t(dailyQuote)}"
        </p>
      </div>

      {/* Modify Session Modal */}
      <ModifySessionModal
        isOpen={showModifyModal}
        onClose={() => {
          setShowModifyModal(false);
          setModifyModalSelectionMode('session');
        }}
        currentExercises={activeSession.exercises}
        defaultMuscle={activeActionGroup?.muscleGroups[0] || "all"}
        initialView={modifyModalInitialView === 'replace' ? 'replace' : 'list'}
        selectionMode={modifyModalSelectionMode}
        onSelectActionGroup={(group) => {
          setTemporaryActionGroupOverride(createTemporaryActionGroupOverride(todayKey, group.id));
          setShowModifyModal(false);
          setModifyModalSelectionMode('session');
        }}
        onSave={(newExercises) => {
          updateActiveSessionExercises(newExercises);
          haptics.notification(NotificationType.Success);
        }}
      />
      <ExerciseGifModal
        isOpen={!!previewExercise}
        exerciseName={previewExercise?.name || ''}
        gifPath={previewExercise?.gifPath || ''}
        onClose={() => setPreviewExercise(null)}
      />
      </div>
    </PageTransition>
  );
};

export default Home;
