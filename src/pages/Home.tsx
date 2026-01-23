import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { format, differenceInSeconds } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Check, Save, Dumbbell, Play, ChevronDown, ChevronUp, Flame, Armchair } from 'lucide-react';
import type { WorkoutRecord, WorkoutSet, PlannedExercise } from '../types';
import { WARMUP_ROUTINE, COOLDOWN_ROUTINE, type RoutineItem } from '../data/routines';
import clsx from 'clsx';
import { useNavigate } from 'react-router-dom';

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
}> = ({ title, icon, data, colorTheme, isExpanded, onToggle, completedItems, onItemToggle, isActive }) => {
  const progress = Math.round((completedItems.length / data.length) * 100);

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
    <div className={clsx("rounded-2xl border transition-all overflow-hidden", styles.bg, styles.border, !isActive && "opacity-60 pointer-events-none grayscale")}>
      <button 
        onClick={onToggle}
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
        <div className="px-4 pb-4 pt-1 space-y-2 animate-in slide-in-from-top-2 duration-200">
          {data.map((item) => {
            const isDone = completedItems.includes(item.id);
            return (
              <div 
                key={item.id} 
                onClick={() => onItemToggle(item.id)}
                className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-100 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
              >
                <div className={clsx(
                  "w-5 h-5 rounded border flex items-center justify-center transition-colors shrink-0",
                  isDone ? styles.fill + " border-transparent text-white" : "border-slate-300 bg-slate-50"
                )}>
                  {isDone && <Check size={12} strokeWidth={3} />}
                </div>
                <div>
                  <div className="flex justify-between items-center w-full">
                     <p className={clsx("font-bold text-sm", isDone ? "text-slate-400 line-through" : "text-slate-700")}>
                       {item.nameZh}
                     </p>
                     <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded ml-2 whitespace-nowrap">
                       {item.durationOrReps}
                     </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{item.instructions}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { user, plans, records, exercises, addRecord, activeSession, startSession, endSession } = useAppStore();
  
  // Date Logic
  const today = new Date();
  const dateStr = format(today, 'yyyy-MM-dd');
  const dayIndex = today.getDay();
  const appDay = dayIndex === 0 ? 7 : dayIndex; // 1-7 (Mon-Sun)

  // Check if already finished today
  const existingRecord = records.find((r) => r.date === dateStr);
  
  // Get Plan
  const plan = plans.find((p) => p.dayOfWeek === appDay);

  // Session State
  const [sessionData, setSessionData] = useState<{
    exerciseId: string;
    sets: WorkoutSet[];
  }[]>([]);

  // Expanded Exercise State (Accordion) - Default all collapsed
  const [expandedExercises, setExpandedExercises] = useState<string[]>([]);
  
  // Routine State
  const [showWarmup, setShowWarmup] = useState(false);
  const [showCooldown, setShowCooldown] = useState(false);
  const [completedWarmups, setCompletedWarmups] = useState<string[]>([]);
  const [completedCooldowns, setCompletedCooldowns] = useState<string[]>([]);

  // Initialize Session from Plan
  useEffect(() => {
    // Only init if we have a plan, no record for today, and no local session data yet
    // If activeSession exists in store (persisted), we should probably respect that? 
    // For simplicity, we trust the component state for now, but in a real app we'd sync this with store.
    if (plan && !existingRecord && sessionData.length === 0) {
      const initData = plan.exercises.map((p: PlannedExercise) => ({
        exerciseId: p.exerciseId,
        sets: Array.from({ length: p.targetSets }).map((_, idx) => ({
          id: `${p.exerciseId}-${idx}`,
          reps: p.targetReps,
          load: p.targetLoad,
          completed: false
        }))
      }));
      setSessionData(initData);
    }
  }, [plan, existingRecord, sessionData.length]);

  const toggleExerciseExpand = (id: string) => {
    setExpandedExercises(prev => 
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    );
  };

  const toggleSetComplete = (exIdx: number, setIdx: number) => {
    if (!activeSession.isActive) return; // Must start workout first

    const newData = [...sessionData];
    const currentSet = newData[exIdx].sets[setIdx];
    const now = new Date().toISOString();

    if (!currentSet.completed) {
      // Mark as complete
      newData[exIdx].sets[setIdx] = {
        ...currentSet,
        completed: true,
        endTime: now,
        startTime: currentSet.startTime || now // If not started explicitly, start=end (instant) or we could set start time when expanded? 
        // Better: Set start time when previous set finished? 
        // For simple logic: Just set endTime.
      };
    } else {
      // Uncheck
      newData[exIdx].sets[setIdx] = {
        ...currentSet,
        completed: false,
        endTime: undefined
      };
    }
    setSessionData(newData);
  };

  // Explicitly start a set (Play button logic - optional enhancement if we wanted row-level start)
  // Request says "Record start and completion time". 
  // We can just assume start time is when they click "Play" on the set row?
  // Let's stick to the checkbox being "Finish". "Start" can be implicit or explicit.
  // Let's add a "Start Set" button to the row.
  const startSet = (exIdx: number, setIdx: number) => {
    const newData = [...sessionData];
    newData[exIdx].sets[setIdx].startTime = new Date().toISOString();
    setSessionData(newData);
  };

  const updateSet = (exIdx: number, setIdx: number, field: 'reps' | 'load', value: number) => {
    const newData = [...sessionData];
    newData[exIdx].sets[setIdx] = { ...newData[exIdx].sets[setIdx], [field]: value };
    setSessionData(newData);
  };

  const handleStartWorkout = () => {
    startSession();
    // Auto expand Warmup and first exercise?
    setShowWarmup(true); 
    if (sessionData.length > 0) {
      setExpandedExercises([sessionData[0].exerciseId]);
    }
  };

  const finishWorkout = () => {
    if (!user || !activeSession.startTime) return;

    const endTime = new Date().toISOString();
    const durationSeconds = differenceInSeconds(new Date(endTime), new Date(activeSession.startTime));

    let totalCalories = 0;
    sessionData.forEach((exSession) => {
        const exDef = exercises.find((e) => e.id === exSession.exerciseId);
        const completedSets = exSession.sets.filter((s) => s.completed).length;
        if(exDef) {
            // Estimate based on time? Or volume?
            // Original logic: Sets * 2.5 mins. 
            // New logic: We have durationSeconds. But per-exercise duration is tricky unless we tracked it.
            // Let's stick to the estimate for calories but record the REAL total duration.
            const timeHours = (completedSets * 2.5) / 60;
            totalCalories += exDef.metValue * user.weight * timeHours;
        }
    });

    const record: WorkoutRecord = {
      id: Date.now().toString(),
      date: dateStr,
      startTime: activeSession.startTime,
      endTime,
      durationSeconds,
      exercises: sessionData,
      totalCalories: Math.round(totalCalories),
    };

    addRecord(record);
    endSession();
  };

  // RENDER: Rest Day
  if (!plan && !existingRecord) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] p-6 text-center">
        <div className="w-24 h-24 bg-sky-50 text-sky-300 rounded-full flex items-center justify-center mb-6">
          <Dumbbell size={48} />
        </div>
        <h2 className="text-2xl font-bold text-slate-700 mb-2">今天是休息日</h2>
        <p className="text-slate-500 mb-8">好好休息，恢复体力，为下一次训练做好准备。</p>
        <button 
            onClick={() => navigate('/plan')}
            className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold shadow-sm hover:border-sky-400 hover:text-sky-500 transition-colors"
        >
            去制定计划
        </button>
      </div>
    );
  }

  // RENDER: Summary View (Finished)
  if (existingRecord) {
    return (
      <div className="p-6 space-y-6">
        <div className="bg-sky-500 text-white p-6 rounded-2xl shadow-lg shadow-sky-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-3xl font-bold">已完成!</h2>
              <p className="opacity-90">{format(today, 'MMMdo EEEE', { locale: zhCN })}</p>
            </div>
            <div className="bg-white/20 p-2 rounded-lg">
              <Check size={24} />
            </div>
          </div>
          <div className="flex justify-between">
             <div>
                <p className="text-xs opacity-75 uppercase">消耗</p>
                <p className="text-xl font-bold">{existingRecord.totalCalories} <span className="text-xs font-normal">kcal</span></p>
             </div>
             <div>
                <p className="text-xs opacity-75 uppercase">时长</p>
                <p className="text-xl font-bold">
                    {Math.floor((existingRecord.durationSeconds || 0) / 60)} <span className="text-xs font-normal">min</span>
                </p>
             </div>
             <div>
                <p className="text-xs opacity-75 uppercase">动作</p>
                <p className="text-xl font-bold">{existingRecord.exercises.length} <span className="text-xs font-normal">个</span></p>
             </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-slate-700">训练详情</h3>
          {existingRecord.exercises.map((exRec, i) => {
             const exDef = exercises.find((e) => e.id === exRec.exerciseId);
             const completedSets = exRec.sets.filter((s) => s.completed).length;
             return (
               <div key={i} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex justify-between items-center">
                 <div>
                    <h4 className="font-bold text-slate-800">{exDef?.nameZh}</h4>
                    <p className="text-xs text-slate-500">{completedSets} / {exRec.sets.length} 组</p>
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
    );
  }

  // RENDER: Active/Pending Workout
  return (
    <div className="p-4 pb-24 space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">
           {format(today, 'MM月dd日')} · {['周日','周一','周二','周三','周四','周五','周六'][dayIndex]}
        </h1>
        <p className="text-slate-500 text-sm">今日目标: {plan?.muscleGroups.map((m) => exercises.find((e) => e.muscleGroup.includes(m))?.nameZh || '').join(', ') || '按计划执行'}</p>
      </header>

      {/* Start Button Overlay / Header Action */}
      {!activeSession.isActive && (
        <div className="bg-sky-50 border border-sky-100 p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
           <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center text-sky-600">
              <Play size={32} fill="currentColor" />
           </div>
           <div>
              <h3 className="text-lg font-bold text-slate-800">准备好了吗？</h3>
              <p className="text-slate-500 text-sm">开始记录今天的训练</p>
           </div>
           <button 
             onClick={handleStartWorkout}
             className="w-full py-3 bg-sky-500 text-white rounded-xl font-bold shadow-lg shadow-sky-200 hover:bg-sky-600 active:scale-95 transition-all"
           >
             开始训练
           </button>
        </div>
      )}

      {/* WARM UP SECTION */}
      <RoutineSection 
        title="训练前热身"
        icon={<Flame size={20} />}
        data={WARMUP_ROUTINE}
        colorTheme="orange"
        isExpanded={showWarmup}
        onToggle={() => setShowWarmup(!showWarmup)}
        completedItems={completedWarmups}
        onItemToggle={(id) => setCompletedWarmups(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])}
        isActive={activeSession.isActive}
      />

      {/* Exercises List */}
      <div className={clsx("space-y-4 transition-opacity duration-500", !activeSession.isActive && "opacity-50 pointer-events-none grayscale")}>
        {sessionData.map((exSession, exIdx) => {
          const exDef = exercises.find((e) => e.id === exSession.exerciseId);
          const isExpanded = expandedExercises.includes(exSession.exerciseId);
          const completedCount = exSession.sets.filter(s => s.completed).length;

          return (
            <div key={exSession.exerciseId} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden transition-all">
              {/* Exercise Header (Click to expand) */}
              <button 
                onClick={() => toggleExerciseExpand(exSession.exerciseId)}
                className="w-full bg-slate-50 px-4 py-4 flex justify-between items-center hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                   <div className={clsx("p-2 rounded-lg transition-colors", completedCount === exSession.sets.length ? "bg-emerald-100 text-emerald-600" : "bg-white text-sky-500")}>
                      <Dumbbell size={20} />
                   </div>
                   <div className="text-left">
                      <h3 className="font-bold text-slate-800 text-base">{exDef?.nameZh}</h3>
                      <p className="text-xs text-slate-400">
                        {completedCount}/{exSession.sets.length} 组
                      </p>
                   </div>
                </div>
                <div className="text-slate-400">
                  {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </div>
              </button>
              
              {/* Exercise Details (Accordion Body) */}
              {isExpanded && (
                <div className="p-3 border-t border-slate-100 animate-in slide-in-from-top-2 duration-200">
                  <div className="grid grid-cols-10 gap-2 text-[10px] text-slate-400 mb-2 px-2 text-center">
                     <div className="col-span-1">#</div>
                     <div className="col-span-3">次数</div>
                     <div className="col-span-3">负荷(kg)</div>
                     <div className="col-span-3">操作</div>
                  </div>
                  
                  {exSession.sets.map((set, setIdx) => {
                    const isStarted = !!set.startTime;
                    const isCompleted = set.completed;

                    return (
                      <div key={set.id} className={clsx("grid grid-cols-10 gap-2 items-center py-2 px-2 rounded-lg transition-colors mb-1", isCompleted ? "bg-emerald-50/50" : "bg-slate-50")}>
                        {/* Set Number (No #) */}
                        <div className="col-span-1 text-center font-bold text-slate-400">{setIdx + 1}</div>
                        
                        {/* Reps */}
                        <div className="col-span-3">
                          <input 
                            type="number"
                            className="w-full bg-white border border-slate-200 rounded py-1.5 text-center font-bold text-slate-700 focus:ring-2 focus:ring-sky-500 outline-none"
                            value={set.reps}
                            onChange={(e) => updateSet(exIdx, setIdx, 'reps', parseFloat(e.target.value))}
                            disabled={isCompleted}
                          />
                        </div>

                        {/* Load */}
                        <div className="col-span-3">
                          <input 
                            type="number"
                            className="w-full bg-white border border-slate-200 rounded py-1.5 text-center font-bold text-slate-700 focus:ring-2 focus:ring-sky-500 outline-none"
                            value={set.load}
                            onChange={(e) => updateSet(exIdx, setIdx, 'load', parseFloat(e.target.value))}
                            disabled={isCompleted}
                          />
                        </div>

                        {/* Action: Start or Finish */}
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
                                 "w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-sm",
                                 isCompleted 
                                   ? "bg-emerald-500 text-white shadow-emerald-200 scale-105" 
                                   : "bg-white border-2 border-sky-500 text-sky-500 animate-pulse"
                               )}
                             >
                               {isCompleted ? <Check size={16} /> : <div className="w-2.5 h-2.5 bg-sky-500 rounded-[1px]" />}
                             </button>
                           )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* COOL DOWN SECTION */}
      <RoutineSection 
        title="训练后拉伸"
        icon={<Armchair size={20} />}
        data={COOLDOWN_ROUTINE}
        colorTheme="indigo"
        isExpanded={showCooldown}
        onToggle={() => setShowCooldown(!showCooldown)}
        completedItems={completedCooldowns}
        onItemToggle={(id) => setCompletedCooldowns(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])}
        isActive={activeSession.isActive}
      />

      {activeSession.isActive && (
        <button
          onClick={finishWorkout}
          className="fixed bottom-20 left-4 right-4 py-4 bg-sky-500 text-white rounded-2xl font-bold shadow-xl shadow-sky-200/50 hover:bg-sky-600 active:scale-95 transition-all flex items-center justify-center gap-2 z-20"
        >
          <Save size={20} />
          完成训练 ({Math.floor(differenceInSeconds(new Date(), new Date(activeSession.startTime!)) / 60)} min)
        </button>
      )}
    </div>
  );
};

export default Home;
