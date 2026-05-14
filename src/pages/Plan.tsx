import React, { useMemo, useState } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../store/useAppStore';
import type { ActionGroup, MuscleGroup, PlannedExercise, RoutineItem, Exercise } from '../types';
import { createNewActionGroup, resolveActionGroupForDay } from '../utils/actionGroups';
import { WARMUP_ROUTINE, COOLDOWN_ROUTINE } from '../data/routines';
import { EDUCATIONAL_CONTENT_KEYS, MOTIVATIONAL_QUOTES } from '../data/tips';
import { useBackButton } from '../hooks/useBackButton';
import { PageTransition } from '../components/PageTransition';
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
import { SortableExerciseItem } from '../components/SortableExerciseItem';
import { moveItemInArray } from '../utils/reorder';
import { haptics } from '../utils/haptics';
import { NotificationType, ImpactStyle } from '@capacitor/haptics';
import {
  Activity,
  ArrowLeft,
  Dumbbell,
  ChevronDown,
  Edit2,
  Flame,
  Plus,
  Save,
  Trash2,
  X,
  ChevronRight,
} from 'lucide-react';

type PlanView = 'overview' | 'list' | 'editor';
type RoutineTarget = 'warmup' | 'cooldown' | null;

interface ActionGroupDraft {
  id: string | null;
  name: string;
  muscleGroups: MuscleGroup[];
  exercises: PlannedExercise[];
  warmup: RoutineItem[];
  cooldown: RoutineItem[];
}

const DAYS = [
  { id: 1, key: 'monday' },
  { id: 2, key: 'tuesday' },
  { id: 3, key: 'wednesday' },
  { id: 4, key: 'thursday' },
  { id: 5, key: 'friday' },
  { id: 6, key: 'saturday' },
  { id: 7, key: 'sunday' },
];

const cloneRoutineItems = (items: RoutineItem[]) => items.map((item) => ({ ...item }));
const modalWidthClass = 'w-[calc(100vw-1.5rem)] max-w-[400px]';

const createBlankDraft = (): ActionGroupDraft => ({
  id: null,
  name: '',
  muscleGroups: [],
  exercises: [],
  warmup: cloneRoutineItems(WARMUP_ROUTINE),
  cooldown: cloneRoutineItems(COOLDOWN_ROUTINE),
});

const Plan: React.FC = () => {
  const { t, i18n } = useTranslation();
  const {
    actionGroups,
    weeklyPlans,
    exercises,
    addActionGroup,
    updateActionGroup,
    deleteActionGroup,
    assignActionGroupToDay,
  } = useAppStore();

  const [view, setView] = useState<PlanView>('overview');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [draft, setDraft] = useState<ActionGroupDraft>(createBlankDraft());
  const [routineTarget, setRoutineTarget] = useState<RoutineTarget>(null);
  const [routineName, setRoutineName] = useState('');
  const [routineDuration, setRoutineDuration] = useState('');
  const [expandedGroupId, setExpandedGroupId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [planFooterQuote] = useState(() => MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
  const planSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
  );

  const MUSCLE_GROUPS: { value: MuscleGroup; label: string }[] = [
    { value: 'chest', label: t('muscle.chest') },
    { value: 'back', label: t('muscle.back') },
    { value: 'legs', label: t('muscle.legs') },
    { value: 'shoulders', label: t('muscle.shoulders') },
    { value: 'arms', label: t('muscle.arms') },
    { value: 'core', label: t('muscle.core') },
    { value: 'cardio', label: t('muscle.cardio') },
  ];

  const selectedDayLabel = selectedDay ? t(`plan.${DAYS.find((day) => day.id === selectedDay)?.key || 'monday'}`) : '';

  const selectedActionGroup = useMemo(
    () => (selectedDay ? resolveActionGroupForDay(weeklyPlans, actionGroups, selectedDay) : null),
    [weeklyPlans, actionGroups, selectedDay],
  );

  const orderedActionGroups = useMemo(() => {
    if (!selectedActionGroup) return actionGroups;
    return [
      selectedActionGroup,
      ...actionGroups.filter((group) => group.id !== selectedActionGroup.id),
    ];
  }, [actionGroups, selectedActionGroup]);

  const draftAvailableExercises = useMemo(() => {
    if (draft.muscleGroups.length === 0) return [];
    return exercises.filter((exercise) =>
      exercise.muscleGroup.some((group) => draft.muscleGroups.includes(group)),
    );
  }, [draft.muscleGroups, exercises]);

  const getDraftExerciseSortId = (exerciseId: string, index: number) => `${exerciseId}-${index}`;

  const handleDraftDragEnd = (event: DragEndEvent) => {
    if (!event.over || event.active.id === event.over.id) return;

    setDraft((current) => {
      const oldIndex = current.exercises.findIndex(
        (item, index) => getDraftExerciseSortId(item.exerciseId, index) === event.active.id,
      );
      const newIndex = current.exercises.findIndex(
        (item, index) => getDraftExerciseSortId(item.exerciseId, index) === event.over?.id,
      );

      if (oldIndex < 0 || newIndex < 0) return current;
      return { ...current, exercises: moveItemInArray(current.exercises, oldIndex, newIndex) };
    });
  };

  const closeRoutineModal = () => {
    setRoutineTarget(null);
    setRoutineName('');
    setRoutineDuration('');
  };

  const openCreateGroup = () => {
    setDraft(createBlankDraft());
    setView('editor');
  };

  const openEditGroup = (group: ActionGroup) => {
    setDraft({
      id: group.id,
      name: group.name,
      muscleGroups: [...group.muscleGroups],
      exercises: group.exercises.map((item) => ({ ...item })),
      warmup: cloneRoutineItems(group.warmup || []),
      cooldown: cloneRoutineItems(group.cooldown || []),
    });
    setView('editor');
  };

  const resetToList = () => {
    setDraft(createBlankDraft());
    setRoutineTarget(null);
    setRoutineName('');
    setRoutineDuration('');
    setExpandedGroupId(null);
    setView('list');
  };

  const resetToOverview = () => {
    resetToList();
    setSelectedDay(null);
    setView('overview');
  };

  useBackButton(() => {
    if (routineTarget) {
      closeRoutineModal();
      return;
    }

    if (expandedGroupId) {
      setExpandedGroupId(null);
      return;
    }

    if (view === 'editor') {
      resetToList();
      return;
    }

    if (view === 'list') {
      resetToOverview();
    }
  }, view !== 'overview' || !!routineTarget);

  const toggleMuscle = (muscle: MuscleGroup) => {
    setDraft((current) => ({
      ...current,
      muscleGroups: current.muscleGroups.includes(muscle)
        ? current.muscleGroups.filter((item) => item !== muscle)
        : [...current.muscleGroups, muscle],
    }));
  };

  const addExerciseToDraft = (exercise: Exercise) => {
    setDraft((current) => ({
      ...current,
      exercises: [
        ...current.exercises,
        {
          exerciseId: exercise.id,
          targetSets: exercise.defaultSets || 3,
          targetReps: exercise.defaultReps || 10,
          targetLoad: 0,
        },
      ],
    }));
  };

  const updateExercise = (index: number, field: keyof PlannedExercise, value: number) => {
    setDraft((current) => {
      const next = [...current.exercises];
      next[index] = { ...next[index], [field]: value };
      return { ...current, exercises: next };
    });
  };

  const removeExercise = (index: number) => {
    setDraft((current) => ({
      ...current,
      exercises: current.exercises.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const addCustomRoutineItem = () => {
    if (!routineTarget || !routineName.trim() || !routineDuration.trim()) return;

    const newItem: RoutineItem = {
      id: `custom-${Date.now()}`,
      nameZh: routineName.trim(),
      nameEn: routineName.trim(),
      target: t('common.create'),
      durationOrReps: routineDuration.trim(),
      durationOrRepsEn: routineDuration.trim(),
      isCustom: true,
    };

    setDraft((current) => ({
      ...current,
      [routineTarget]: [...current[routineTarget], newItem],
    }));
    closeRoutineModal();
  };

  const removeRoutineItem = (target: Exclude<RoutineTarget, null>, id: string) => {
    setDraft((current) => ({
      ...current,
      [target]: current[target].filter((item) => item.id !== id),
    }));
  };

  const saveGroup = () => {
    if (!draft.name.trim() || draft.muscleGroups.length === 0 || draft.exercises.length === 0) {
      return;
    }

    const group = draft.id
      ? {
          id: draft.id,
          name: draft.name.trim(),
          muscleGroups: [...draft.muscleGroups],
          exercises: draft.exercises.map((item) => ({ ...item })),
          warmup: cloneRoutineItems(draft.warmup),
          cooldown: cloneRoutineItems(draft.cooldown),
        }
      : createNewActionGroup(
          draft.name.trim(),
          draft.muscleGroups,
          draft.exercises,
          draft.warmup,
          draft.cooldown,
        );

    if (draft.id) {
      updateActionGroup(group);
    } else {
      addActionGroup(group);
    }

    haptics.notification(NotificationType.Success);
    resetToList();
  };

  const handleDeleteGroup = () => {
    if (!draft.id) return;
    setDeleteTarget({ id: draft.id, name: draft.name || t('plan.groupName') });
  };

  const confirmDeleteGroup = () => {
    if (!deleteTarget) return;

    deleteActionGroup(deleteTarget.id);
    haptics.notification(NotificationType.Success);
    setDeleteTarget(null);
    resetToList();
  };

  const resolveExerciseName = (exerciseId: string) => {
    const exercise = exercises.find((item) => item.id === exerciseId);
    if (!exercise) return exerciseId;
    return i18n.language.startsWith('zh') ? exercise.nameZh : (exercise.nameEn || exercise.nameZh);
  };

  const guideCard = (
    <div className="mt-6 space-y-3 rounded-2xl border border-cyan-100 bg-[linear-gradient(180deg,rgba(236,253,245,0.55),rgba(255,255,255,0.92))] p-4 shadow-sm">
      <h3 className="font-bold text-sky-950 flex items-center gap-2">
        <span className="text-xl">💡</span> {t('plan.guideTitle')}
      </h3>
      <p className="text-sm text-slate-700 leading-relaxed text-justify">
        {t(EDUCATIONAL_CONTENT_KEYS.intro)}
      </p>
      <ul className="space-y-2">
        {EDUCATIONAL_CONTENT_KEYS.points.map((pointKey, index) => (
          <li key={pointKey} className="flex gap-3 text-sm text-slate-700">
            <span className="font-bold text-cyan-500 shrink-0">{index + 1}.</span>
            <span>{t(pointKey)}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  if (view === 'overview') {
    return (
      <PageTransition className="flex flex-col h-full p-4 pb-24">
        <h1 className="text-2xl font-bold mb-6 text-sky-950">{t('plan.weeklyPlan')}</h1>
        <div className="space-y-3">
          {DAYS.map((day) => {
            const dayPlan = weeklyPlans.find((plan) => plan.dayOfWeek === day.id);
            const group = dayPlan?.actionGroupId
              ? actionGroups.find((item) => item.id === dayPlan.actionGroupId) || null
              : null;

            return (
              <button
                key={day.id}
                onClick={() => {
                  setSelectedDay(day.id);
                  setView('list');
                }}
                className={clsx(
                  'w-full p-4 rounded-2xl shadow-sm border flex items-center justify-between transition-all',
                  group
                    ? 'bg-[linear-gradient(135deg,rgba(217,249,252,0.96),rgba(255,255,255,0.98))] border-cyan-100 hover:border-cyan-200 hover:shadow-md'
                    : 'bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(236,254,245,0.92))] border-slate-100 hover:border-sky-200 hover:shadow-md',
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={clsx(
                    'w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-sm',
                    group ? 'bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-400 text-white' : 'bg-slate-100 text-slate-400',
                  )}>
                    {day.id}
                  </div>
                  <div className="text-left">
                    {group ? (
                      <>
                        <p className="font-bold text-sky-950 text-sm">{group.name}</p>
                        <p className="text-xs text-slate-600">
                          {group.muscleGroups.map((muscle) => MUSCLE_GROUPS.find((item) => item.value === muscle)?.label).filter(Boolean).join(', ')}
                        </p>
                      </>
                    ) : (
                      <p className="text-slate-500 text-sm">{t('plan.restDay')}</p>
                    )}
                  </div>
                </div>
                <ChevronRight className="text-cyan-300" size={20} />
              </button>
            );
          })}
        </div>
        <div className="mt-6 text-center">
          <p className="text-xs text-slate-500 italic font-medium px-8">
            "{t(planFooterQuote)}"
          </p>
        </div>
      </PageTransition>
    );
  }

  if (view === 'list') {
    return (
      <PageTransition className="flex flex-col h-[calc(100vh-4rem)] relative">
        <div className="bg-[linear-gradient(135deg,rgba(14,165,233,0.08),rgba(255,255,255,0.98),rgba(16,185,129,0.08))] px-4 py-3 flex items-center justify-between border-b border-cyan-100">
          <div className="flex items-center gap-2">
            <button onClick={resetToOverview} className="p-1 -ml-1 text-sky-700 transition-colors hover:text-sky-900">
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-lg font-bold text-sky-950">{selectedDayLabel}</h1>
              <p className="text-xs text-slate-600">{t('plan.actionGroupList')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={openCreateGroup}
              className="p-2 text-sky-600 transition-colors hover:text-sky-700"
              aria-label={t('plan.addActionGroup')}
            >
              <Dumbbell size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pb-28 space-y-4">
          {orderedActionGroups.length > 0 ? (
            <div className="space-y-3">
              {orderedActionGroups.map((group) => {
                const isSelected = selectedActionGroup?.id === group.id;
                const isExpanded = expandedGroupId === group.id;
                const muscleText = group.muscleGroups
                  .map((muscle) => MUSCLE_GROUPS.find((item) => item.value === muscle)?.label)
                  .filter(Boolean)
                  .join(', ');
                const exerciseCount = group.exercises.length;
                return (
                  <div key={group.id} className="space-y-2">
                    <div
                      className={clsx(
                        'w-full bg-white p-4 rounded-2xl border shadow-sm flex items-start justify-between gap-3',
                        isSelected ? 'border-cyan-300 ring-2 ring-cyan-100 bg-[linear-gradient(135deg,rgba(236,254,255,0.98),rgba(255,255,255,0.98))]' : 'border-slate-100 hover:border-cyan-200',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (!selectedDay) return;
                          assignActionGroupToDay(selectedDay, isSelected ? null : group.id);
                          haptics.impact(ImpactStyle.Light);
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 truncate">{group.name}</h3>
                          {isSelected && (
                            <span className="rounded-full bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-400 px-2 py-0.5 text-[10px] font-bold text-white">
                              {t('plan.selected')}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-1 truncate">
                          {muscleText}
                          {muscleText ? ' · ' : ''}
                          {exerciseCount} {t('plan.exercisesCount')}
                        </p>
                      </button>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setExpandedGroupId(isExpanded ? null : group.id)}
                          className="p-2 text-slate-500 transition-colors hover:text-cyan-700"
                          aria-label={isExpanded ? t('plan.collapse') : t('plan.expand')}
                          aria-expanded={isExpanded}
                        >
                          <ChevronDown className={clsx('transition-transform', isExpanded && 'rotate-180')} size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditGroup(group)}
                          className="p-2 text-slate-500 transition-colors hover:text-cyan-700 shrink-0"
                          aria-label={t('plan.editActionGroup')}
                        >
                          <Edit2 size={16} />
                        </button>
                      </div>
                    </div>
                    {isExpanded && (
                      <div className="bg-[linear-gradient(180deg,rgba(250,253,255,0.98),rgba(241,252,248,0.96))] rounded-2xl border border-cyan-100 shadow-sm p-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-amber-600 uppercase tracking-wide">{t('plan.warmupSection')}</p>
                          <div className="space-y-2">
                            {group.warmup && group.warmup.length > 0 ? group.warmup.map((item) => (
                                <div key={item.id} className="rounded-xl border border-amber-100 bg-[linear-gradient(180deg,rgba(255,251,235,0.94),rgba(255,255,255,0.98))] px-3 py-2">
                                  <p className="text-sm font-medium text-sky-950">
                                  {i18n.language.startsWith('zh') ? item.nameZh : (item.nameEn || item.nameZh)}
                                </p>
                                  <p className="text-xs text-slate-500">
                                  {i18n.language.startsWith('zh') ? item.durationOrReps : (item.durationOrRepsEn || item.durationOrReps)}
                                </p>
                              </div>
                            )) : (
                              <p className="text-xs text-slate-500">{t('plan.noWarmup')}</p>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="text-xs font-bold text-sky-600 uppercase tracking-wide">{t('plan.workoutSection')}</p>
                          <div className="space-y-2">
                            {group.exercises.length > 0 ? group.exercises.map((exercise, index) => (
                                <div key={`${exercise.exerciseId}-${index}`} className="rounded-xl border border-cyan-100 bg-[linear-gradient(180deg,rgba(236,254,255,0.92),rgba(255,255,255,0.98))] px-3 py-2">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-sky-950">{resolveExerciseName(exercise.exerciseId)}</p>
                                    <p className="text-xs text-slate-500">
                                      {exercise.targetSets} {t('home.sets')} · {exercise.targetReps} {t('home.reps')} · {exercise.targetLoad}kg
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )) : (
                              <p className="text-xs text-slate-500">{t('plan.noExercises')}</p>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="text-xs font-bold text-emerald-600 uppercase tracking-wide">{t('plan.cooldownSection')}</p>
                          <div className="space-y-2">
                            {group.cooldown && group.cooldown.length > 0 ? group.cooldown.map((item) => (
                                <div key={item.id} className="rounded-xl border border-emerald-100 bg-[linear-gradient(180deg,rgba(236,253,245,0.94),rgba(255,255,255,0.98))] px-3 py-2">
                                  <p className="text-sm font-medium text-sky-950">
                                  {i18n.language.startsWith('zh') ? item.nameZh : (item.nameEn || item.nameZh)}
                                </p>
                                  <p className="text-xs text-slate-500">
                                  {i18n.language.startsWith('zh') ? item.durationOrReps : (item.durationOrRepsEn || item.durationOrReps)}
                                </p>
                              </div>
                            )) : (
                              <p className="text-xs text-slate-500">{t('plan.noCooldown')}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-dashed border-cyan-200 p-8 text-center space-y-3 shadow-sm">
              <p className="text-slate-600">{t('plan.noActionGroups')}</p>
              <button
                onClick={openCreateGroup}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-cyan-700 transition-colors hover:text-cyan-900"
              >
                <Dumbbell size={18} />
                {t('plan.addActionGroup')}
              </button>
            </div>
          )}

          {guideCard}
        </div>
      </PageTransition>
    );
  }

  return (
    <>
      <PageTransition className="flex flex-col h-[calc(100vh-4rem)] relative">
        <div className="bg-[linear-gradient(135deg,rgba(14,165,233,0.08),rgba(255,255,255,0.98),rgba(16,185,129,0.08))] px-4 py-3 flex items-center justify-between border-b border-cyan-100">
          <div className="flex items-center gap-2 min-w-0">
            <button onClick={resetToList} className="p-1 -ml-1 text-sky-700 shrink-0 transition-colors hover:text-sky-900">
              <ArrowLeft size={24} />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-bold truncate text-sky-950">
                {draft.id ? t('plan.editActionGroup') : t('plan.newActionGroup')}
              </h1>
              <p className="text-xs text-slate-600 truncate">{draft.name || t('plan.groupNamePlaceholder')}</p>
            </div>
          </div>
          <button
            onClick={saveGroup}
            disabled={!draft.name.trim() || draft.muscleGroups.length === 0 || draft.exercises.length === 0}
            className="inline-flex h-12 w-12 items-center justify-center text-sky-600 transition-colors hover:text-sky-700 active:scale-95 disabled:opacity-40"
            aria-label={t('common.save')}
          >
            <Save size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pb-28 space-y-4">
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-cyan-100 space-y-3">
              <label className="block text-sm font-bold text-sky-900">{t('plan.groupName')}</label>
              <input
                value={draft.name}
                onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
                placeholder={t('plan.groupNamePlaceholder')}
                className="w-full rounded-xl border border-cyan-100 bg-cyan-50/60 px-4 py-3 text-sky-950 outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div className="bg-[linear-gradient(180deg,rgba(236,254,255,0.96),rgba(255,255,255,0.98))] p-5 rounded-2xl shadow-sm border border-cyan-100 space-y-3">
              <div className="flex items-center gap-2 text-cyan-800 font-bold">
                <Dumbbell size={18} />
                {t('plan.selectMuscles')}
              </div>
              <div className="flex flex-wrap gap-2">
                {MUSCLE_GROUPS.map((group) => (
                <button
                  key={group.value}
                  onClick={() => toggleMuscle(group.value)}
                    className={clsx(
                      'px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all active:scale-95',
                      draft.muscleGroups.includes(group.value)
                        ? 'bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-400 text-white border-cyan-500 shadow-lg shadow-cyan-200'
                        : 'bg-white border-cyan-100 text-slate-600 hover:border-cyan-300 hover:text-cyan-700',
                    )}
                >
                  {group.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-sm border border-amber-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-600 font-bold">
                <Flame size={18} />
                {t('plan.warmupSection')}
              </div>
              <button
                onClick={() => setRoutineTarget('warmup')}
                  className="text-amber-700 transition-colors hover:text-amber-900"
                  aria-label={t('plan.addWarmup')}
                >
                  <Plus size={24} />
                </button>
            </div>
            <div className="space-y-2">
              {draft.warmup.map((item) => {
                const source = [...WARMUP_ROUTINE, ...COOLDOWN_ROUTINE].find((routine) => routine.id === item.id) || item;
                return (
                    <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-amber-100 bg-[linear-gradient(180deg,rgba(255,251,235,0.94),rgba(255,255,255,0.98))] p-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-sky-950 truncate">
                          {i18n.language.startsWith('zh') ? source.nameZh : (source.nameEn || source.nameZh)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {i18n.language.startsWith('zh') ? source.durationOrReps : (source.durationOrRepsEn || source.durationOrReps)}
                        </p>
                      </div>
                      <button
                        onClick={() => removeRoutineItem('warmup', item.id)}
                        className="text-slate-400 hover:text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
                {draft.warmup.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-2">{t('plan.noWarmup')}</p>
                )}
              </div>
            </div>

            <div className="space-y-3">
            <label className="block text-sm font-bold text-sky-900">{t('plan.workoutSection')}</label>
            <DndContext sensors={planSensors} collisionDetection={closestCenter} onDragEnd={handleDraftDragEnd}>
              <SortableContext
                items={draft.exercises.map((item, index) => getDraftExerciseSortId(item.exerciseId, index))}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3">
            {draft.exercises.map((planItem, index) => {
              const exDef = exercises.find((exercise) => exercise.id === planItem.exerciseId);
              const sortableId = getDraftExerciseSortId(planItem.exerciseId, index);
              return (
                <SortableExerciseItem
                  key={sortableId}
                  id={sortableId}
                  dragAriaLabel={t('plan.dragToReorder')}
                  className="relative"
                  disabled={draft.exercises.length < 2}
                >
                <div className="bg-[linear-gradient(180deg,rgba(236,254,255,0.92),rgba(255,255,255,0.98))] p-4 rounded-2xl shadow-sm border border-cyan-100 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 pl-10">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sky-950">{i18n.language.startsWith('zh') ? exDef?.nameZh : (exDef?.nameEn || exDef?.nameZh)}</h3>
                      </div>
                      <p className="text-xs text-slate-600">{planItem.exerciseId}</p>
                    </div>
                      <button onClick={() => removeExercise(index)} className="text-slate-400 transition-colors hover:text-red-500">
                        <Trash2 size={16} />
                      </button>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div>
                      <label className="text-[10px] text-slate-500 block mb-1 text-center">{t('home.sets')}</label>
                      <input
                        type="number"
                        className="w-full bg-cyan-50/70 border border-cyan-100 rounded-xl px-2 py-2 text-center font-bold outline-none focus:ring-1 focus:ring-cyan-500"
                        value={planItem.targetSets}
                        onChange={(event) => updateExercise(index, 'targetSets', parseInt(event.target.value, 10) || 0)}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500 block mb-1 text-center">{t('home.reps')}</label>
                      <input
                        type="number"
                        className="w-full bg-cyan-50/70 border border-cyan-100 rounded-xl px-2 py-2 text-center font-bold outline-none focus:ring-1 focus:ring-cyan-500"
                        value={planItem.targetReps}
                        onChange={(event) => updateExercise(index, 'targetReps', parseInt(event.target.value, 10) || 0)}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500 block mb-1 text-center">{t('home.load')}</label>
                      <input
                        type="number"
                        className="w-full bg-cyan-50/70 border border-cyan-100 rounded-xl px-2 py-2 text-center font-bold outline-none focus:ring-1 focus:ring-cyan-500"
                        value={planItem.targetLoad}
                        onChange={(event) => updateExercise(index, 'targetLoad', parseInt(event.target.value, 10) || 0)}
                      />
                    </div>
                  </div>
                </div>
                </SortableExerciseItem>
              );
            })}
                </div>
              </SortableContext>
            </DndContext>

            <div className="bg-white p-4 rounded-2xl shadow-sm border border-cyan-100 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-sky-900">{t('home.addExercise')}</label>
                <span className="text-xs text-slate-500">{draft.muscleGroups.length === 0 ? t('plan.selectMuscles') : `${draftAvailableExercises.length} ${t('plan.exercisesCount')}`}</span>
              </div>
              {draft.muscleGroups.length === 0 ? (
                <p className="text-xs text-slate-500">{t('plan.selectMuscles')}</p>
              ) : draftAvailableExercises.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {draftAvailableExercises.map((exercise) => (
                    <button
                      key={exercise.id}
                      onClick={() => addExerciseToDraft(exercise)}
                      className="text-left px-3 py-2 bg-cyan-50/70 border border-cyan-100 rounded-xl text-sm hover:border-cyan-400 hover:text-cyan-700 active:scale-95 transition-all truncate"
                    >
                      + {i18n.language.startsWith('zh') ? exercise.nameZh : exercise.nameEn}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">{t('plan.noExercises')}</p>
              )}
            </div>
          </div>

            <div className="bg-[linear-gradient(180deg,rgba(236,254,255,0.96),rgba(255,255,255,0.98))] p-4 rounded-2xl shadow-sm border border-cyan-100 space-y-3">
              <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-600 font-bold">
                <Activity size={18} />
                {t('plan.cooldownSection')}
              </div>
              <button
                onClick={() => setRoutineTarget('cooldown')}
                className="text-emerald-700 transition-colors hover:text-emerald-900"
                aria-label={t('plan.addCooldown')}
              >
                <Plus size={24} />
              </button>
            </div>
            <div className="space-y-2">
              {draft.cooldown.map((item) => {
                const source = [...WARMUP_ROUTINE, ...COOLDOWN_ROUTINE].find((routine) => routine.id === item.id) || item;
                return (
                    <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-[linear-gradient(180deg,rgba(236,253,245,0.94),rgba(255,255,255,0.98))] p-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-sky-950 truncate">
                          {i18n.language.startsWith('zh') ? source.nameZh : (source.nameEn || source.nameZh)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {i18n.language.startsWith('zh') ? source.durationOrReps : (source.durationOrRepsEn || source.durationOrReps)}
                        </p>
                      </div>
                      <button
                      onClick={() => removeRoutineItem('cooldown', item.id)}
                      className="text-slate-400 transition-colors hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
              {draft.cooldown.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-2">{t('plan.noCooldown')}</p>
              )}
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-evenly gap-6">
              <button
                onClick={saveGroup}
                disabled={!draft.name.trim() || draft.muscleGroups.length === 0 || draft.exercises.length === 0}
                className="flex h-12 w-12 items-center justify-center rounded-full text-sky-600 transition-colors hover:text-sky-700 active:scale-95 disabled:opacity-40"
                aria-label={t('common.save')}
              >
                <Save size={22} />
              </button>

              <button
                onClick={handleDeleteGroup}
                disabled={!draft.id}
                className="flex h-12 w-12 items-center justify-center text-red-600 transition-colors hover:text-red-700 active:scale-95 disabled:opacity-40"
                aria-label={t('plan.deleteActionGroup')}
              >
                <Trash2 size={22} />
              </button>

              <button
                onClick={resetToList}
                className="flex h-12 w-12 items-center justify-center text-slate-500 transition-colors hover:text-slate-700 active:scale-95"
                aria-label={t('common.cancel')}
              >
                <X size={22} />
              </button>
            </div>
          </div>

        </div>
      </PageTransition>

      {routineTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`bg-white ${modalWidthClass} rounded-2xl p-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold">{t('plan.addCustom')}</h3>
              <button onClick={closeRoutineModal} className="text-slate-400">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">{t('plan.actionName')}</label>
                <input
                  autoFocus
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                  placeholder={t('plan.exampleName')}
                  value={routineName}
                  onChange={(event) => setRoutineName(event.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">{t('plan.actionDuration')}</label>
                <input
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                  placeholder={t('plan.exampleDuration')}
                  value={routineDuration}
                  onChange={(event) => setRoutineDuration(event.target.value)}
                />
              </div>
              <button
                onClick={addCustomRoutineItem}
                disabled={!routineName.trim() || !routineDuration.trim()}
                className="w-full bg-sky-500 text-white py-2 rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {t('plan.confirmAdd')}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className={`bg-white ${modalWidthClass} rounded-2xl p-5 shadow-2xl animate-in zoom-in-95 duration-200`}>
            <h3 className="text-lg font-bold text-slate-900">{t('plan.deleteActionGroup')}</h3>
            <p className="mt-2 text-sm text-slate-600">
              {t('common.delete')} "{deleteTarget.name}"?
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-slate-200 py-3 font-bold text-slate-600"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                onClick={confirmDeleteGroup}
                className="flex-1 rounded-xl bg-red-600 py-3 font-bold text-white"
              >
                {t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Plan;
