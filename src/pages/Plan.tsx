import React, { useState, useMemo, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import type { MuscleGroup, PlannedExercise, Exercise, RoutineItem } from '../types';
import { WARMUP_ROUTINE, COOLDOWN_ROUTINE } from '../data/routines';
import { PLAN_FOOTER_TIP, EDUCATIONAL_CONTENT } from '../data/tips';
import { Plus, Trash2, Save, Dumbbell, ChevronRight, ArrowLeft, Flame, Activity, X, ChevronUp, Edit2 } from 'lucide-react';
import clsx from 'clsx';
import { haptics } from '../utils/haptics';
import { NotificationType } from '@capacitor/haptics';
import { useBackButton } from '../hooks/useBackButton';
import { PageTransition } from '../components/PageTransition';
// Removed uuid import as it's not installed

const DAYS = [
  { id: 1, label: '周一' },
  { id: 2, label: '周二' },
  { id: 3, label: '周三' },
  { id: 4, label: '周四' },
  { id: 5, label: '周五' },
  { id: 6, label: '周六' },
  { id: 7, label: '周日' },
];

const MUSCLE_GROUPS: { value: MuscleGroup; label: string }[] = [
  { value: 'chest', label: '胸部' },
  { value: 'back', label: '背部' },
  { value: 'legs', label: '腿部' },
  { value: 'shoulders', label: '肩部' },
  { value: 'arms', label: '手臂' },
  { value: 'core', label: '核心' },
  { value: 'cardio', label: '有氧' },
];

const Plan: React.FC = () => {
  const { plans, updatePlan, exercises } = useAppStore();
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Editing State
  const [editingMuscles, setEditingMuscles] = useState<MuscleGroup[]>([]);
  const [editingExercises, setEditingExercises] = useState<PlannedExercise[]>([]);
  const [editingWarmup, setEditingWarmup] = useState<RoutineItem[]>([]);
  const [editingCooldown, setEditingCooldown] = useState<RoutineItem[]>([]);
  const [editWarmupExpanded, setEditWarmupExpanded] = useState(false);
  const [editCooldownExpanded, setEditCooldownExpanded] = useState(false);
  
  // Refs
  const addExercisesRef = useRef<HTMLDivElement>(null);

  const handleToggleMuscle = (muscleValue: MuscleGroup) => {
    const isSelected = editingMuscles.includes(muscleValue);
    
    if (isSelected) {
      setEditingMuscles(editingMuscles.filter((m) => m !== muscleValue));
    } else {
      setEditingMuscles([...editingMuscles, muscleValue]);
      // Scroll to exercises section when adding a muscle
      // Small delay to allow the UI to update (e.g. the section to appear)
      setTimeout(() => {
        addExercisesRef.current?.scrollIntoView({ 
          behavior: 'smooth',
          block: 'center' // Center it so the user sees the options clearly
        });
      }, 100);
    }
  };
  
  // Custom Routine Item Input State
  const [showAddRoutineModal, setShowAddRoutineModal] = useState<'warmup' | 'cooldown' | null>(null);
  const [newRoutineName, setNewRoutineName] = useState('');
  const [newRoutineDuration, setNewRoutineDuration] = useState('');

  // Handle Android Back Button
  // Priority: 1. Close Add Routine Modal 2. Exit Edit Mode
  useBackButton(() => {
    if (showAddRoutineModal) {
      setShowAddRoutineModal(null);
    } else if (isEditing) {
      setIsEditing(false);
    }
  }, isEditing || !!showAddRoutineModal);

  // Get current plan for selected day
  const currentPlan = useMemo(() => 
    selectedDay ? plans.find((p) => p.dayOfWeek === selectedDay) : null, 
    [plans, selectedDay]
  );

  // Initialize edit state when entering edit mode
  const startEditing = () => {
    setEditingMuscles(currentPlan?.muscleGroups || []);
    setEditingExercises(currentPlan?.exercises || []);
    // Default to standard routines if not present in plan
    setEditingWarmup(currentPlan?.warmup || [...WARMUP_ROUTINE]);
    setEditingCooldown(currentPlan?.cooldown || [...COOLDOWN_ROUTINE]);
    setEditWarmupExpanded(false);
    setEditCooldownExpanded(false);
    setIsEditing(true);
  };

  const savePlan = () => {
    if (selectedDay) {
      haptics.notification(NotificationType.Success);
      updatePlan({
        dayOfWeek: selectedDay,
        muscleGroups: editingMuscles,
        exercises: editingExercises,
        warmup: editingWarmup,
        cooldown: editingCooldown,
      });
      setIsEditing(false);
    }
  };

  const handleDayClick = (dayId: number) => {
    setSelectedDay(dayId);
    setIsEditing(false); // Reset editing state when entering detail view
  };

  const handleBackToOverview = () => {
    setSelectedDay(null);
    setIsEditing(false);
  };

  // Filter exercises available to add based on selected muscles
  const availableExercises = useMemo(() => {
    if (editingMuscles.length === 0) return [];
    return exercises.filter((ex) => 
      ex.muscleGroup.some((m) => editingMuscles.includes(m))
    );
  }, [exercises, editingMuscles]);

  const addExerciseToPlan = (exercise: Exercise) => {
    setEditingExercises([
      ...editingExercises,
      {
        exerciseId: exercise.id,
        targetSets: exercise.defaultSets || 4,
        targetReps: exercise.defaultReps || 10,
        targetLoad: 0, 
      }
    ]);
  };

  const removeExerciseFromPlan = (index: number) => {
    const newEx = [...editingExercises];
    newEx.splice(index, 1);
    setEditingExercises(newEx);
  };

  const updateExerciseParam = (index: number, field: keyof PlannedExercise, value: number) => {
    const newEx = [...editingExercises];
    newEx[index] = { ...newEx[index], [field]: value };
    setEditingExercises(newEx);
  };

  // Routine Management
  const removeRoutineItem = (type: 'warmup' | 'cooldown', id: string) => {
    if (type === 'warmup') {
      setEditingWarmup(editingWarmup.filter(item => item.id !== id));
    } else {
      setEditingCooldown(editingCooldown.filter(item => item.id !== id));
    }
  };

  const addCustomRoutineItem = () => {
    if (!newRoutineName || !newRoutineDuration || !showAddRoutineModal) return;

    const newItem: RoutineItem = {
      id: `custom-${Date.now()}`,
      nameZh: newRoutineName,
      nameEn: 'Custom Exercise',
      target: 'Custom',
      durationOrReps: newRoutineDuration,
      isCustom: true
    };

    if (showAddRoutineModal === 'warmup') {
      setEditingWarmup([...editingWarmup, newItem]);
    } else {
      setEditingCooldown([...editingCooldown, newItem]);
    }

    // Reset and close
    setNewRoutineName('');
    setNewRoutineDuration('');
    setShowAddRoutineModal(null);
  };

  // VIEW: Weekly Overview
  if (selectedDay === null) {
    return (
      <PageTransition className="flex flex-col h-full bg-slate-50 p-4 pb-24">
        <h1 className="text-2xl font-bold mb-6 text-slate-900">周计划</h1>
        <div className="space-y-3">
          {DAYS.map((day) => {
             const dayPlan = plans.find(p => p.dayOfWeek === day.id);
             const hasPlan = dayPlan && dayPlan.exercises.length > 0;
             
             return (
               <button
                 key={day.id}
                 onClick={() => handleDayClick(day.id)}
                 className="w-full bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between hover:bg-slate-50 transition-colors"
               >
                 <div className="flex items-center gap-4">
                   <div className={clsx("w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm", hasPlan ? "bg-sky-100 text-sky-600" : "bg-slate-100 text-slate-400")}>
                     {day.label}
                   </div>
                   <div className="text-left">
                     {hasPlan ? (
                       <>
                         <p className="font-bold text-slate-800 text-sm">
                           {dayPlan.muscleGroups.map(m => MUSCLE_GROUPS.find(mg => mg.value === m)?.label).join(', ')}
                         </p>
                         <p className="text-xs text-slate-500">{dayPlan.exercises.length} 个动作</p>
                       </>
                     ) : (
                       <p className="text-slate-400 text-sm">休息日</p>
                     )}
                   </div>
                 </div>
                 <ChevronRight className="text-slate-300" size={20} />
                 </button>
               );
            })}
          </div>
      </PageTransition>
    );
  }

  // VIEW: Detail / Edit for Selected Day
  return (
    <>
      <PageTransition className="flex flex-col h-[calc(100vh-4rem)] bg-slate-50 relative">
      {/* Top Bar */}
      <div className="bg-white px-4 py-3 flex items-center justify-between border-b border-slate-100">
         <div className="flex items-center gap-2">
           <button onClick={handleBackToOverview} className="p-1 -ml-1 text-slate-600">
             <ArrowLeft size={24} />
           </button>
           <h1 className="text-lg font-bold">{DAYS.find(d => d.id === selectedDay)?.label}计划</h1>
         </div>
         {/* Removed the top right button as requested */}
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-32">
        {!isEditing ? (
          // === VIEW MODE ===
          <div className="space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-slate-500 text-sm mt-1">
                  {currentPlan ? `目标: ${currentPlan.muscleGroups.map((m) => MUSCLE_GROUPS.find((mg) => mg.value === m)?.label).join(', ')}` : '未制定计划'}
                </p>
              </div>
            </div>

            {currentPlan?.exercises.length ? (
              <>
                {/* 1. Warm-up Section (Read-only) */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                  <div className="flex items-center gap-2 mb-3 text-orange-500 font-bold">
                    <Flame size={18} />
                    <h3>热身 ({currentPlan.warmup?.length || 0})</h3>
                  </div>
                  <div className="space-y-2">
                    {(currentPlan.warmup || []).map(item => (
                      <div key={item.id} className="text-sm text-slate-600 flex justify-between">
                        <span>{item.nameZh}</span>
                        <span className="text-slate-400">{item.durationOrReps}</span>
                      </div>
                    ))}
                    {(!currentPlan.warmup || currentPlan.warmup.length === 0) && (
                      <p className="text-xs text-slate-400">无热身安排</p>
                    )}
                  </div>
                </div>

                {/* 2. Main Workout Section (Read-only) */}
                <div className="space-y-3">
                   <h3 className="font-bold text-slate-800 flex items-center gap-2">
                     <Dumbbell size={18} className="text-sky-500"/> 
                     训练内容
                   </h3>
                   {currentPlan.exercises.map((planItem, idx) => {
                     const exDef = exercises.find((e) => e.id === planItem.exerciseId);
                     return (
                       <div key={idx} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                         <div className="flex items-center gap-3">
                           <div>
                             <h3 className="font-bold text-slate-900">{exDef?.nameZh || '未知动作'}</h3>
                             <p className="text-xs text-slate-500">
                               {planItem.targetSets}组 × {planItem.targetReps}次 {planItem.targetLoad > 0 && `@ ${planItem.targetLoad}kg`}
                             </p>
                           </div>
                         </div>
                       </div>
                     );
                   })}
                </div>

                {/* 3. Cool-down Section (Read-only) */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                  <div className="flex items-center gap-2 mb-3 text-indigo-500 font-bold">
                    <Activity size={18} />
                    <h3>拉伸 ({currentPlan.cooldown?.length || 0})</h3>
                  </div>
                  <div className="space-y-2">
                    {(currentPlan.cooldown || []).map(item => (
                      <div key={item.id} className="text-sm text-slate-600 flex justify-between">
                        <span>{item.nameZh}</span>
                        <span className="text-slate-400">{item.durationOrReps}</span>
                      </div>
                    ))}
                     {(!currentPlan.cooldown || currentPlan.cooldown.length === 0) && (
                      <p className="text-xs text-slate-400">无拉伸安排</p>
                    )}
                  </div>
                </div>
                
                {/* Floating Edit Button for existing plan */}
                <div className="flex justify-center mt-8">
                  <button 
                    onClick={startEditing}
                    className="flex items-center gap-2 px-6 py-3 bg-sky-100 text-sky-700 rounded-full font-bold shadow-sm hover:bg-sky-200 transition-colors"
                  >
                     修改计划
                  </button>
                </div>
              </>
            ) : (
              // Empty State - Click to create
              <div className="flex flex-col items-center">
                <div 
                  onClick={startEditing}
                  className="w-full flex flex-col items-center justify-center py-16 text-slate-400 cursor-pointer hover:bg-slate-100 rounded-2xl transition-colors border-2 border-dashed border-slate-200 mb-8"
                >
                  <div className="w-20 h-20 bg-sky-50 rounded-full flex items-center justify-center mb-4 text-sky-500">
                    <Plus size={40} />
                  </div>
                  <p className="font-bold text-lg text-slate-600">点击制定计划</p>
                  <p className="text-sm">包含热身、训练和拉伸</p>
                  
                  <div className="mt-6 mx-4 px-2 py-2 bg-amber-50 text-amber-600 rounded-lg text-xs font-bold border border-amber-100 italic whitespace-nowrap">
                    {PLAN_FOOTER_TIP}
                  </div>
                </div>

                <div className="text-left bg-white p-5 rounded-2xl shadow-sm border border-slate-100 w-full">
                    <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                        <span className="text-xl">💡</span> 计划制定指南
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4 text-justify">
                        {EDUCATIONAL_CONTENT.intro}
                    </p>
                    <ul className="space-y-2">
                        {EDUCATIONAL_CONTENT.points.map((point, index) => (
                            <li key={index} className="flex gap-3 text-sm text-slate-600">
                                <span className="font-bold text-sky-500 shrink-0">{index + 1}.</span>
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>
                </div>
              </div>
            )}
          </div>
        ) : (
          // === EDIT MODE ===
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">编辑计划</h2>
              <div className="flex gap-2">
                 {/* Top buttons removed as requested */}
              </div>
            </div>

            {/* Step 1: Muscle Groups */}
            <div className="bg-sky-50 p-5 rounded-2xl shadow-md border-2 border-sky-400 space-y-4 animate-in zoom-in-95 duration-300">
              <label className="text-lg font-bold text-sky-800 block flex items-center gap-2">
                <Dumbbell size={20} className="fill-sky-800" />
                选择训练部位
              </label>
              <div className="flex flex-wrap gap-2">
                {MUSCLE_GROUPS.map((group) => (
                  <button
                    key={group.value}
                    onClick={() => handleToggleMuscle(group.value)}
                    className={clsx(
                      "px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all active:scale-95",
                      editingMuscles.includes(group.value)
                        ? "bg-sky-500 text-white border-sky-500 shadow-lg shadow-sky-200 scale-105"
                        : "bg-white border-slate-200 text-slate-600 hover:border-sky-300"
                    )}
                  >
                    {group.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Warm-up */}
            <div className="bg-white p-4 rounded-xl shadow-sm space-y-3">
               <div className="flex justify-between items-center">
                 <div className="flex items-center gap-2">
                   <label className="text-sm font-bold text-orange-600 flex items-center gap-1">
                     <Flame size={14} /> 1. 热身环节
                   </label>
                   {!editWarmupExpanded && (
                     <span className="text-xs text-slate-400">({editingWarmup.length}个动作)</span>
                   )}
                 </div>
                 <button 
                   onClick={() => setEditWarmupExpanded(!editWarmupExpanded)}
                   className="text-xs text-slate-500 font-medium flex items-center gap-1 bg-slate-100 px-2 py-1 rounded hover:bg-slate-200 transition-colors"
                 >
                   {editWarmupExpanded ? <ChevronUp size={14} /> : <Edit2 size={12} />}
                   {editWarmupExpanded ? '收起' : '编辑'}
                 </button>
               </div>
               
               {editWarmupExpanded && (
                 <div className="space-y-2 animate-in slide-in-from-top-2 duration-200">
                   {editingWarmup.map((item) => (
                     <div key={item.id} className="flex justify-between items-center p-2 bg-slate-50 rounded-lg border border-slate-100">
                       <div>
                         <div className="text-sm font-medium text-slate-800">{item.nameZh}</div>
                         <div className="text-xs text-slate-400">{item.durationOrReps}</div>
                       </div>
                       <button onClick={() => removeRoutineItem('warmup', item.id)} className="text-slate-400 hover:text-red-500">
                         <Trash2 size={16} />
                       </button>
                     </div>
                   ))}
                   {editingWarmup.length === 0 && <p className="text-xs text-slate-400 text-center py-2">暂无热身动作</p>}
                   
                   <button 
                     onClick={() => setShowAddRoutineModal('warmup')}
                     className="w-full py-2 text-xs text-sky-600 font-bold border border-dashed border-sky-300 rounded-lg hover:bg-sky-50 transition-colors mt-2"
                   >
                     + 添加热身动作
                   </button>
                 </div>
               )}
            </div>

            {/* Step 3: Exercises List */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700 block">2. 训练动作</label>
              
              {editingExercises.map((planItem, index) => {
                 const exDef = exercises.find((e) => e.id === planItem.exerciseId);
                 return (
                   <div key={index} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 animate-in slide-in-from-right duration-300">
                      <div className="flex justify-between items-start mb-3">
                        <span className="font-bold text-slate-800">{exDef?.nameZh}</span>
                        <button onClick={() => removeExerciseFromPlan(index)} className="text-red-400 p-1">
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                           <label className="text-[10px] text-slate-400 block mb-1">组数</label>
                           <input 
                              type="number" 
                              className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-center font-bold focus:ring-1 focus:ring-sky-500 outline-none"
                              value={planItem.targetSets}
                              onChange={(e) => updateExerciseParam(index, 'targetSets', parseInt(e.target.value) || 0)}
                              onFocus={(e) => e.target.select()}
                           />
                        </div>
                        <div>
                           <label className="text-[10px] text-slate-400 block mb-1">次数</label>
                           <input 
                              type="number" 
                              className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-center font-bold focus:ring-1 focus:ring-sky-500 outline-none"
                              value={planItem.targetReps}
                              onChange={(e) => updateExerciseParam(index, 'targetReps', parseInt(e.target.value) || 0)}
                              onFocus={(e) => e.target.select()}
                           />
                        </div>
                        <div>
                           <label className="text-[10px] text-slate-400 block mb-1">负荷(kg)</label>
                           <input 
                              type="number" 
                              className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-center font-bold focus:ring-1 focus:ring-sky-500 outline-none"
                              value={planItem.targetLoad}
                              onChange={(e) => updateExerciseParam(index, 'targetLoad', parseInt(e.target.value) || 0)}
                              onFocus={(e) => e.target.select()}
                           />
                        </div>
                      </div>
                   </div>
                 );
              })}

              {/* Add Button for Exercises */}
              {editingMuscles.length > 0 && (
                <div className="mt-4" ref={addExercisesRef}>
                  <p className="text-xs text-slate-400 mb-2">点击添加动作:</p>
                  <div className="grid grid-cols-2 gap-2">
                    {availableExercises.map((ex) => (
                      <button
                        key={ex.id}
                        onClick={() => addExerciseToPlan(ex)}
                        className="text-left px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm hover:border-sky-400 hover:text-sky-500 active:scale-95 transition-all truncate"
                      >
                        + {ex.nameZh}
                      </button>
                    ))}
                    {availableExercises.length === 0 && (
                      <p className="text-xs text-slate-400 col-span-2">该部位暂无动作，请先去设置页添加</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Step 4: Cool-down */}
            <div className="bg-white p-4 rounded-xl shadow-sm space-y-3">
               <div className="flex justify-between items-center">
                 <div className="flex items-center gap-2">
                   <label className="text-sm font-bold text-indigo-600 flex items-center gap-1">
                     <Activity size={14} /> 3. 拉伸/放松
                   </label>
                   {!editCooldownExpanded && (
                     <span className="text-xs text-slate-400">({editingCooldown.length}个动作)</span>
                   )}
                 </div>
                 <button 
                   onClick={() => setEditCooldownExpanded(!editCooldownExpanded)}
                   className="text-xs text-slate-500 font-medium flex items-center gap-1 bg-slate-100 px-2 py-1 rounded hover:bg-slate-200 transition-colors"
                 >
                   {editCooldownExpanded ? <ChevronUp size={14} /> : <Edit2 size={12} />}
                   {editCooldownExpanded ? '收起' : '编辑'}
                 </button>
               </div>
               
               {editCooldownExpanded && (
                 <div className="space-y-2 animate-in slide-in-from-top-2 duration-200">
                   {editingCooldown.map((item) => (
                     <div key={item.id} className="flex justify-between items-center p-2 bg-slate-50 rounded-lg border border-slate-100">
                       <div>
                         <div className="text-sm font-medium text-slate-800">{item.nameZh}</div>
                         <div className="text-xs text-slate-400">{item.durationOrReps}</div>
                       </div>
                       <button onClick={() => removeRoutineItem('cooldown', item.id)} className="text-slate-400 hover:text-red-500">
                         <Trash2 size={16} />
                       </button>
                     </div>
                   ))}
                   {editingCooldown.length === 0 && <p className="text-xs text-slate-400 text-center py-2">暂无拉伸动作</p>}
                   
                   <button 
                     onClick={() => setShowAddRoutineModal('cooldown')}
                     className="w-full py-2 text-xs text-sky-600 font-bold border border-dashed border-sky-300 rounded-lg hover:bg-sky-50 transition-colors mt-2"
                   >
                     + 添加拉伸动作
                   </button>
                 </div>
               )}
            </div>

            {/* Bottom Buttons */}
            <div className="pt-4 pb-8 space-y-3">
              <button 
                onClick={savePlan}
                className="w-full py-3 bg-sky-500 text-white rounded-xl font-bold shadow-lg shadow-sky-200 flex items-center justify-center gap-2 hover:bg-sky-600 active:scale-95 transition-all"
              >
                <Save size={20} />
                保存计划
              </button>
              
              <button 
                onClick={() => setIsEditing(false)}
                className="w-full py-3 text-slate-500 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-slate-100 active:scale-95 transition-all"
              >
                取消
              </button>
            </div>

          </div>
        )}
      </div>
      </PageTransition>

      {/* Add Custom Routine Modal Overlay */}
      {showAddRoutineModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xs rounded-xl p-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold">添加{showAddRoutineModal === 'warmup' ? '热身' : '拉伸'}动作</h3>
              <button onClick={() => setShowAddRoutineModal(null)} className="text-slate-400">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">动作名称</label>
                <input 
                  autoFocus
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                  placeholder="例如: 慢跑"
                  value={newRoutineName}
                  onChange={(e) => setNewRoutineName(e.target.value)}
                  onFocus={(e) => e.target.select()}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">时长/次数</label>
                <input 
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                  placeholder="例如: 5分钟"
                  value={newRoutineDuration}
                  onChange={(e) => setNewRoutineDuration(e.target.value)}
                  onFocus={(e) => e.target.select()}
                />
              </div>
              <button 
                onClick={addCustomRoutineItem}
                disabled={!newRoutineName || !newRoutineDuration}
                className="w-full bg-sky-500 text-white py-2 rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                确认添加
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Plan;
