import React, { useState, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import type { MuscleGroup, PlannedExercise, Exercise } from '../types';
import { Plus, Trash2, Save, Dumbbell, ChevronRight, ArrowLeft } from 'lucide-react';
import clsx from 'clsx';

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

  // Get current plan for selected day
  const currentPlan = useMemo(() => 
    selectedDay ? plans.find((p) => p.dayOfWeek === selectedDay) : null, 
    [plans, selectedDay]
  );

  // Initialize edit state when entering edit mode
  const startEditing = () => {
    setEditingMuscles(currentPlan?.muscleGroups || []);
    setEditingExercises(currentPlan?.exercises || []);
    setIsEditing(true);
  };

  const savePlan = () => {
    if (selectedDay) {
      updatePlan({
        dayOfWeek: selectedDay,
        muscleGroups: editingMuscles,
        exercises: editingExercises,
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

  // VIEW: Weekly Overview
  if (selectedDay === null) {
    return (
      <div className="flex flex-col h-full bg-slate-50 p-4 pb-24">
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
      </div>
    );
  }

  // VIEW: Detail / Edit for Selected Day
  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-slate-50">
      <div className="bg-white px-4 py-3 flex items-center gap-2 border-b border-slate-100">
         <button onClick={handleBackToOverview} className="p-1 -ml-1 text-slate-600">
           <ArrowLeft size={24} />
         </button>
         <h1 className="text-lg font-bold">{DAYS.find(d => d.id === selectedDay)?.label}计划</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-24">
        {!isEditing ? (
          // VIEW MODE
          <div className="space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-slate-500 text-sm mt-1">
                  {currentPlan ? `目标: ${currentPlan.muscleGroups.map((m) => MUSCLE_GROUPS.find((mg) => mg.value === m)?.label).join(', ')}` : '未制定计划'}
                </p>
              </div>
              <button
                onClick={startEditing}
                className="px-4 py-2 bg-sky-100 text-sky-700 rounded-lg font-bold text-sm hover:bg-sky-200 transition-colors"
              >
                {currentPlan ? '修改计划' : '制定计划'}
              </button>
            </div>

            {currentPlan?.exercises.length ? (
              <div className="grid gap-3">
                {currentPlan.exercises.map((planItem, idx) => {
                  const exDef = exercises.find((e) => e.id === planItem.exerciseId);
                  return (
                    <div key={idx} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                          <Dumbbell size={20} />
                        </div>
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
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                  <Plus size={32} />
                </div>
                <p>点击上方按钮开始制定计划</p>
              </div>
            )}
          </div>
        ) : (
          // EDIT MODE
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">编辑计划</h2>
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1.5 text-slate-500 text-sm font-medium"
                >
                  取消
                </button>
                <button 
                  onClick={savePlan}
                  className="px-3 py-1.5 bg-sky-500 text-white rounded-lg text-sm font-bold flex items-center gap-1 shadow-md shadow-sky-200"
                >
                  <Save size={14} />
                  保存
                </button>
              </div>
            </div>

            {/* Step 1: Muscle Groups */}
            <div className="bg-white p-4 rounded-xl shadow-sm space-y-3">
              <label className="text-sm font-bold text-slate-700">1. 选择训练部位</label>
              <div className="flex flex-wrap gap-2">
                {MUSCLE_GROUPS.map((group) => (
                  <button
                    key={group.value}
                    onClick={() => {
                      setEditingMuscles((prev) => 
                        prev.includes(group.value) 
                          ? prev.filter((m) => m !== group.value)
                          : [...prev, group.value]
                      );
                    }}
                    className={clsx(
                      "px-3 py-1.5 rounded-lg text-sm font-medium border transition-all active:scale-95",
                      editingMuscles.includes(group.value)
                        ? "bg-sky-500 text-white border-sky-500 shadow-md shadow-sky-200"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    {group.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Exercises List */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700">2. 安排动作</label>
              
              {editingExercises.map((planItem, index) => {
                 const exDef = exercises.find((e) => e.id === planItem.exerciseId);
                 return (
                   <div key={index} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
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
                           />
                        </div>
                        <div>
                           <label className="text-[10px] text-slate-400 block mb-1">次数</label>
                           <input 
                              type="number" 
                              className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-center font-bold focus:ring-1 focus:ring-sky-500 outline-none"
                              value={planItem.targetReps}
                              onChange={(e) => updateExerciseParam(index, 'targetReps', parseInt(e.target.value) || 0)}
                           />
                        </div>
                        <div>
                           <label className="text-[10px] text-slate-400 block mb-1">负荷(kg)</label>
                           <input 
                              type="number" 
                              className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-center font-bold focus:ring-1 focus:ring-sky-500 outline-none"
                              value={planItem.targetLoad}
                              onChange={(e) => updateExerciseParam(index, 'targetLoad', parseInt(e.target.value) || 0)}
                           />
                        </div>
                      </div>
                   </div>
                 );
              })}

              {/* Add Button for Exercises */}
              {editingMuscles.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs text-slate-400 mb-2">点击添加动作:</p>
                  <div className="grid grid-cols-2 gap-2">
                    {availableExercises.map((ex) => (
                      <button
                        key={ex.id}
                        onClick={() => addExerciseToPlan(ex)}
                        className="text-left px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm hover:border-sky-400 hover:text-sky-500 transition-colors truncate"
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
          </div>
        )}
      </div>
    </div>
  );
};

export default Plan;
