import React, { useState } from 'react';
import { X, Plus, Trash2, ArrowUp, ArrowDown, Search } from 'lucide-react';
import clsx from 'clsx';
import type { ActionGroup, MuscleGroup, WorkoutSet } from '../types';
import { useAppStore } from '../store/useAppStore';
import { useBackButton } from '../hooks/useBackButton';
import { useTranslation } from 'react-i18next';
import { getLatestExerciseLoad } from '../utils/workoutHistory';
import { haptics } from '../utils/haptics';
import { NotificationType } from '@capacitor/haptics';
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
import { SortableExerciseItem } from './SortableExerciseItem';
import { moveItemInArray } from '../utils/reorder';

interface ModifySessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentExercises: { exerciseId: string; sets: WorkoutSet[] }[];
  defaultMuscle?: MuscleGroup | "all";
  initialView?: 'list' | 'add' | 'config' | 'replace';
  onSave: (newExercises: { exerciseId: string; sets: WorkoutSet[] }[]) => void;
}

export const ModifySessionModal: React.FC<ModifySessionModalProps> = ({ isOpen, onClose, currentExercises, onSave, defaultMuscle = "all", initialView = 'list' }) => {
  const { t, i18n } = useTranslation();
  
  const muscleGroups: { value: MuscleGroup; label: string }[] = [
    { value: 'chest', label: t('muscle.chest') },
    { value: 'back', label: t('muscle.back') },
    { value: 'legs', label: t('muscle.legs') },
    { value: 'shoulders', label: t('muscle.shoulders') },
    { value: 'arms', label: t('muscle.arms') },
    { value: 'core', label: t('muscle.core') },
    { value: 'cardio', label: t('muscle.cardio') },
  ];

  const {
    exercises,
    actionGroups,
    activeSession,
    records,
    replaceActiveSessionActionGroup,
  } = useAppStore();
  const [localExercises, setLocalExercises] = useState(currentExercises);
  const [view, setView] = useState<'list' | 'add' | 'config' | 'replace'>('list');
  
  // Add View State
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Config View State
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [configParams, setConfigParams] = useState({ sets: 3, reps: 10, load: 0 });
  const modifySensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
  );

  // Handle Android Back Button
  useBackButton(() => {
    if (!isOpen) return;

    if (view === 'add') {
      setView('list');
    } else if (view === 'config') {
      setView('add');
    } else if (view === 'replace') {
      if (initialView === 'replace') {
        onClose();
      } else {
        setView('list');
      }
    } else {
      onClose();
    }
  }, isOpen);

  // Reset local state when opening
  React.useEffect(() => {
    if (isOpen) {
      setSelectedMuscle(defaultMuscle);
      setLocalExercises(currentExercises);
      setView(initialView);
      setConfigParams({ sets: 3, reps: 10, load: 0 });
    }
  }, [isOpen, currentExercises, defaultMuscle, initialView]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(localExercises);
    onClose();
  };

  const handleRemove = (index: number) => {
    setLocalExercises(prev => prev.filter((_, i) => i !== index));
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === localExercises.length - 1) return;
    
    setLocalExercises(prev => {
      const newList = [...prev];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      [newList[index], newList[targetIndex]] = [newList[targetIndex], newList[index]];
      return newList;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (!event.over || event.active.id === event.over.id) return;

    setLocalExercises((current) => {
      const fromIndex = current.findIndex((item, index) => `${item.exerciseId}-${index}` === event.active.id);
      const toIndex = current.findIndex((item, index) => `${item.exerciseId}-${index}` === event.over?.id);
      if (fromIndex < 0 || toIndex < 0) return current;
      return moveItemInArray(current, fromIndex, toIndex);
    });
  };

  const handleSelectExercise = (exerciseId: string) => {
    setSelectedExerciseId(exerciseId);
    // Try to find default values from exercise definition if available, otherwise defaults
    const exDef = exercises.find(e => e.id === exerciseId);
    setConfigParams({ 
        sets: exDef?.defaultSets || 3, 
        reps: exDef?.defaultReps || 10, 
        load: getLatestExerciseLoad(records, exerciseId) || 0
    });
    setView('config');
  };

  const handleReplaceActionGroup = (group: ActionGroup) => {
    replaceActiveSessionActionGroup(group, records);
    haptics.notification(NotificationType.Success);
    onClose();
  };

  const handleConfirmAdd = () => {
    if (!selectedExerciseId) return;

    const newSets: WorkoutSet[] = Array.from({ length: configParams.sets }).map((_, i) => ({
      id: `${selectedExerciseId}-${Date.now()}-${i}`,
      reps: configParams.reps,
      load: configParams.load,
      completed: false
    }));

    setLocalExercises(prev => [
      ...prev,
      { exerciseId: selectedExerciseId, sets: newSets }
    ]);
    setView('list');
    setSelectedExerciseId(null);
  };

  const filteredLibrary = exercises.filter(e => {
    const matchSearch = e.nameZh.includes(searchTerm) || e.nameEn.toLowerCase().includes(searchTerm.toLowerCase());
    const matchMuscle = selectedMuscle === 'all' || e.muscleGroup.includes(selectedMuscle);
    return matchSearch && matchMuscle;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg h-[90vh] sm:h-auto sm:max-h-[85vh] sm:rounded-2xl rounded-t-2xl flex flex-col shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
        
        {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-slate-100">
          {view === 'add' ? (
            <button 
              onClick={() => setView('list')}
              className="text-slate-500 hover:text-slate-800"
            >
              {t('common.cancel')}
            </button>
          ) : view === 'config' ? (
            <button 
              onClick={() => setView('add')}
              className="text-slate-500 hover:text-slate-800"
            >
              {t('common.back')}
          </button>
          ) : view === 'replace' ? (
            <button 
              onClick={() => (initialView === 'replace' ? onClose() : setView('list'))}
              className="text-slate-500 hover:text-slate-800"
            >
              {initialView === 'replace' ? <X size={24} /> : t('common.back')}
            </button>
          ) : (
            <button 
              onClick={onClose}
              className="text-slate-500 hover:text-slate-800"
            >
              <X size={24} />
            </button>
          )}
          
          <h2 className="text-lg font-bold text-slate-800">
            {view === 'add'
              ? t('home.addExercise')
              : view === 'config'
                ? t('home.addExercise')
                : view === 'replace'
                  ? t('home.replaceActionGroup')
                  : t('home.modifyWorkout')}
          </h2>
          
          {view === 'list' ? (
            <button 
              onClick={handleSave}
              className="text-sky-500 font-bold"
            >
              {t('common.save')}
            </button>
          ) : (
             <div className="w-8" /> // Spacer
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-50">
          {view === 'list' ? (
            <div className="space-y-3">
              {localExercises.length === 0 && (
                <div className="text-center py-10 text-slate-400">
                  <p>{t('plan.clickToCreate')}</p>
                </div>
              )}
              <DndContext sensors={modifySensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext
                  items={localExercises.map((item, index) => `${item.exerciseId}-${index}`)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-3">
                    {localExercises.map((item, index) => {
                      const exDef = exercises.find(e => e.id === item.exerciseId);
                      const sortableId = `${item.exerciseId}-${index}`;
                      return (
                        <SortableExerciseItem
                          key={sortableId}
                          id={sortableId}
                          dragAriaLabel={t('plan.dragToReorder')}
                          className="relative"
                          disabled={localExercises.length < 2}
                        >
                          <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                            <div>
                              <h3 className="font-bold text-slate-800">{i18n.language === 'zh' ? exDef?.nameZh : (exDef?.nameEn || exDef?.nameZh)}</h3>
                              <p className="text-xs text-slate-400">{item.sets.length} {t('home.sets')}</p>
                            </div>
                            <div className="flex items-center gap-2 pl-10">
                              <button 
                                onClick={() => handleMove(index, 'up')}
                                disabled={index === 0}
                                className="p-1.5 text-slate-400 hover:text-slate-600 disabled:opacity-30"
                              >
                                <ArrowUp size={18} />
                              </button>
                              <button 
                                onClick={() => handleMove(index, 'down')}
                                disabled={index === localExercises.length - 1}
                                className="p-1.5 text-slate-400 hover:text-slate-600 disabled:opacity-30"
                              >
                                <ArrowDown size={18} />
                              </button>
                              <div className="w-px h-4 bg-slate-200 mx-1" />
                              <button 
                                onClick={() => handleRemove(index)}
                                className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </div>
                        </SortableExerciseItem>
                      );
                    })}
                  </div>
                </SortableContext>
              </DndContext>

              <button 
                onClick={() => setView('add')}
                className="w-full py-3 mt-4 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 font-bold flex items-center justify-center gap-2 hover:border-sky-400 hover:text-sky-500 hover:bg-sky-50 transition-all"
              >
                <Plus size={20} />
                {t('home.addExercise')}
              </button>
              <button
                onClick={() => setView('replace')}
                className="w-full py-3 border border-slate-200 rounded-xl text-slate-600 font-bold flex items-center justify-center gap-2 hover:border-sky-400 hover:text-sky-500 hover:bg-sky-50 transition-all"
              >
                {t('home.replaceActionGroup')}
              </button>
            </div>
          ) : view === 'replace' ? (
            <div className="space-y-3">
              <div className="rounded-2xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm text-sky-700">
                {t('home.replaceActionGroupHint')}
              </div>
              {actionGroups.length === 0 ? (
                <div className="py-10 text-center text-slate-400">
                  <p>{t('plan.noActionGroups')}</p>
                </div>
              ) : (
                actionGroups.map((group) => (
                  <button
                    key={group.id}
                    onClick={() => handleReplaceActionGroup(group)}
                    className={clsx(
                      "w-full bg-white p-4 rounded-xl border flex items-center justify-between text-left hover:border-sky-300 transition-colors",
                      activeSession.currentActionGroupId === group.id ? "border-sky-400 ring-2 ring-sky-100" : "border-slate-100",
                    )}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900">{group.name}</h3>
                        {activeSession.currentActionGroupId === group.id && (
                          <span className="rounded-full bg-sky-500 px-2 py-0.5 text-[10px] font-bold text-white">
                            {t('home.currentExercise')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {group.muscleGroups
                          .map((groupName) => muscleGroups.find((item) => item.value === groupName)?.label)
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {group.exercises.length} {t('plan.unitExercises')}
                      </p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-sky-50 text-sky-500 flex items-center justify-center">
                      <Plus size={18} />
                    </div>
                  </button>
                ))
              )}
            </div>
          ) : view === 'config' ? (
             // Config View
             <div className="space-y-6 animate-in slide-in-from-right duration-200">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center">
                    <h3 className="text-xl font-bold text-slate-800 mb-1">
                        {i18n.language === 'zh' ? exercises.find(e => e.id === selectedExerciseId)?.nameZh : (exercises.find(e => e.id === selectedExerciseId)?.nameEn || exercises.find(e => e.id === selectedExerciseId)?.nameZh)}
                    </h3>
                    <p className="text-slate-400 text-sm">{t('plan.target')}</p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-slate-100 text-center">
                        <label className="block text-xs text-slate-400 mb-2 uppercase font-bold">{t('home.sets')}</label>
                        <input 
                            type="number" 
                            value={configParams.sets}
                            onChange={(e) => setConfigParams({...configParams, sets: parseInt(e.target.value) || 0})}
                            onFocus={(e) => e.target.select()}
                            className="w-full text-center text-2xl font-bold text-slate-800 focus:outline-none border-b-2 border-slate-100 focus:border-sky-500 transition-colors pb-1"
                        />
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-slate-100 text-center">
                        <label className="block text-xs text-slate-400 mb-2 uppercase font-bold">{t('home.reps')}</label>
                        <input 
                            type="number" 
                            value={configParams.reps}
                            onChange={(e) => setConfigParams({...configParams, reps: parseInt(e.target.value) || 0})}
                            onFocus={(e) => e.target.select()}
                            className="w-full text-center text-2xl font-bold text-slate-800 focus:outline-none border-b-2 border-slate-100 focus:border-sky-500 transition-colors pb-1"
                        />
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-slate-100 text-center">
                        <label className="block text-xs text-slate-400 mb-2 uppercase font-bold">{t('home.load')}</label>
                        <input 
                            type="number" 
                            value={configParams.load}
                            onChange={(e) => setConfigParams({...configParams, load: parseInt(e.target.value) || 0})}
                            onFocus={(e) => e.target.select()}
                            className="w-full text-center text-2xl font-bold text-slate-800 focus:outline-none border-b-2 border-slate-100 focus:border-sky-500 transition-colors pb-1"
                        />
                    </div>
                </div>

                <button 
                    onClick={handleConfirmAdd}
                    className="w-full py-4 bg-sky-500 text-white rounded-xl font-bold shadow-lg shadow-sky-200 hover:bg-sky-600 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                    <Plus size={20} />
                    {t('plan.confirmAdd')}
                </button>
             </div>
          ) : (
            // Add View
            <div className="space-y-4">
              {/* Search & Filter */}
              <div className="sticky top-0 bg-slate-50 pt-2 pb-4 z-10 space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    type="text"
                    placeholder={t('common.loading').replace('...', '') + '...'}
                    className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                  <button
                    onClick={() => setSelectedMuscle('all')}
                    className={clsx(
                      "px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
                      selectedMuscle === 'all' ? "bg-slate-800 text-white" : "bg-white border border-slate-200 text-slate-600"
                    )}
                  >
                    {t('stats.all')}
                  </button>
                  {muscleGroups.map((group) => (
                    <button
                      key={group.value}
                      onClick={() => setSelectedMuscle(group.value)}
                      className={clsx(
                        "px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
                        selectedMuscle === group.value ? "bg-slate-800 text-white" : "bg-white border border-slate-200 text-slate-600"
                      )}
                    >
                      {group.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* List */}
              <div className="grid gap-2">
                {filteredLibrary.map(ex => (
                  <div
                    key={ex.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectExercise(ex.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        handleSelectExercise(ex.id);
                      }
                    }}
                    className="bg-white p-4 rounded-xl border border-slate-100 flex items-center justify-between hover:border-sky-300 transition-colors text-left"
                  >
                    <div>
                      <h3 className="font-bold text-slate-900">{i18n.language === 'zh' ? ex.nameZh : (ex.nameEn || ex.nameZh)}</h3>
                      <div className="flex gap-2 mt-1">
                        {ex.muscleGroup.map(m => (
                          <span key={m} className="text-[10px] bg-slate-100 text-slate-500 px-1.5 rounded">
                            {muscleGroups.find(mg => mg.value === m)?.label}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-sky-50 text-sky-500 flex items-center justify-center">
                        <Plus size={18} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
