import React, { useState, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import { 
  BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { eachDayOfInterval, format, subDays, subMonths, eachWeekOfInterval, endOfWeek, startOfWeek, eachMonthOfInterval } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import clsx from 'clsx';
import type { Exercise, MuscleGroup, WorkoutRecord, WorkoutSet } from '../types';

type DateRange = 'week' | 'month' | 'quarter' | 'year';
type MetricType = 'calories' | 'duration' | 'workouts' | 'sets';

const Stats: React.FC = () => {
  const { records, exercises } = useAppStore();
  const [range, setRange] = useState<DateRange>('week');
  const [activeMetric, setActiveMetric] = useState<MetricType>('calories');

  // Calculate Summary (Totals across all time? Or just selected range? Typically Summary is "All Time" or "Selected Range". 
  // Let's make Summary depend on Range for "dynamic" feeling, or stick to All Time?
  // Request says "Default displays calorie stats chart... click top total count to show count chart".
  // This implies the cards act as selectors. Usually cards show the total for the *current view*, or all time.
  // Let's make them show totals for the *Selected Range* to be consistent with the chart below.
  const summary = useMemo(() => {
    // Filter records by range first
    const today = new Date();
    let startDate = subDays(today, 6); // default week
    if (range === 'month') startDate = subDays(today, 29);
    if (range === 'quarter') startDate = subMonths(today, 3);
    if (range === 'year') startDate = subMonths(today, 12);

    const filteredRecords = records.filter(r => new Date(r.date) >= startDate && new Date(r.date) <= today);

    return {
      totalWorkouts: filteredRecords.length,
      totalCalories: filteredRecords.reduce((sum: number, r: WorkoutRecord) => sum + r.totalCalories, 0),
      totalSets: filteredRecords.reduce((sum: number, r: WorkoutRecord) => sum + r.exercises.reduce((s: number, e: { sets: WorkoutSet[] }) => s + e.sets.filter((x: WorkoutSet) => x.completed).length, 0), 0),
      totalDurationMinutes: Math.round(filteredRecords.reduce((sum: number, r: WorkoutRecord) => sum + (r.durationSeconds || 0), 0) / 60)
    };
  }, [records, range]);

  // Calculate Chart Data
  const chartData = useMemo(() => {
    const today = new Date();
    let dataPoints: { date: Date; label: string }[] = [];

    if (range === 'week') {
      const start = subDays(today, 6);
      dataPoints = eachDayOfInterval({ start, end: today }).map(d => ({ date: d, label: format(d, 'EEE', { locale: zhCN }) }));
    } else if (range === 'month') {
      const start = subDays(today, 29);
      dataPoints = eachDayOfInterval({ start, end: today }).map(d => ({ date: d, label: format(d, 'MM/dd') }));
    } else if (range === 'quarter') {
      // Weekly bars for quarter
      const start = subMonths(today, 3);
      // Align to weeks
      const weeks = eachWeekOfInterval({ start, end: today }, { locale: zhCN });
      // Filter out weeks before strict start? Or just show weeks.
      dataPoints = weeks.map(d => ({ date: d, label: format(d, 'MM/dd') }));
    } else if (range === 'year') {
      // Monthly bars for year
      const start = subMonths(today, 12);
      dataPoints = eachMonthOfInterval({ start, end: today }).map(d => ({ date: d, label: format(d, 'yyyy/MM') }));
    }

    return dataPoints.map((point) => {
      // Aggregation Logic
      let matchRecords: WorkoutRecord[] = [];
      
      if (range === 'week' || range === 'month') {
        // Daily match
        const dayStr = format(point.date, 'yyyy-MM-dd');
        matchRecords = records.filter(r => r.date === dayStr);
      } else if (range === 'quarter') {
        // Weekly match
        const weekStart = startOfWeek(point.date, { locale: zhCN });
        const weekEnd = endOfWeek(point.date, { locale: zhCN });
        matchRecords = records.filter(r => {
           const d = new Date(r.date);
           return d >= weekStart && d <= weekEnd;
        });
      } else if (range === 'year') {
        // Monthly match
        const mStr = format(point.date, 'yyyy-MM');
        matchRecords = records.filter(r => r.date.startsWith(mStr));
      }

      const valCalories = matchRecords.reduce((sum, r) => sum + r.totalCalories, 0);
      const valDuration = Math.round(matchRecords.reduce((sum, r) => sum + (r.durationSeconds || 0), 0) / 60);
      const valWorkouts = matchRecords.length;
      const valSets = matchRecords.reduce((sum, r) => sum + r.exercises.reduce((s, e) => s + e.sets.filter(x => x.completed).length, 0), 0);

      // Return dynamic value based on activeMetric, but actually let's return all and let Bar choose dataKey
      // Recharts is flexible.
      return {
        label: point.label,
        calories: valCalories,
        duration: valDuration,
        workouts: valWorkouts,
        sets: valSets,
        // The one we care about for the chart main display
        value: activeMetric === 'calories' ? valCalories : 
               activeMetric === 'duration' ? valDuration : 
               activeMetric === 'workouts' ? valWorkouts : valSets
      };
    });
  }, [records, range, activeMetric]);

  // Calculate Muscle Distribution (All Time? Or Range? Range makes sense)
  const muscleData = useMemo(() => {
    // Filter records by range first (Same logic as summary)
    const today = new Date();
    let startDate = subDays(today, 6);
    if (range === 'month') startDate = subDays(today, 29);
    if (range === 'quarter') startDate = subMonths(today, 3);
    if (range === 'year') startDate = subMonths(today, 12);

    const filteredRecords = records.filter(r => new Date(r.date) >= startDate && new Date(r.date) <= today);

    const counts: Record<string, number> = {};
    filteredRecords.forEach((r: WorkoutRecord) => {
      r.exercises.forEach((e) => {
        const exDef = exercises.find((def: Exercise) => def.id === e.exerciseId);
        if (exDef) {
          exDef.muscleGroup.forEach((m: MuscleGroup) => {
            counts[m] = (counts[m] || 0) + 1;
          });
        }
      });
    });

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [records, exercises, range]);

  // Sky/Fresh Color Palette
  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1'];
  
  const MUSCLE_LABELS: Record<string, string> = {
      chest: '胸部', back: '背部', legs: '腿部', shoulders: '肩部', 
      arms: '手臂', core: '核心', cardio: '有氧', other: '其他'
  };

  const getMetricTitle = () => {
    switch(activeMetric) {
      case 'calories': return '卡路里消耗 (kcal)';
      case 'duration': return '训练时长 (min)';
      case 'workouts': return '训练次数 (次)';
      case 'sets': return '完成组数 (组)';
    }
  };

  const getMetricColor = () => {
    switch(activeMetric) {
      case 'calories': return '#f97316'; // Orange
      case 'duration': return '#10b981'; // Emerald
      case 'workouts': return '#0ea5e9'; // Sky
      case 'sets': return '#8b5cf6'; // Violet
    }
  };

  return (
    <div className="p-4 pb-24 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">数据统计</h1>
        {/* Range Selector */}
        <div className="bg-white rounded-lg p-1 border border-slate-200 flex text-xs font-medium overflow-x-auto no-scrollbar max-w-[60%]">
          {(['week', 'month', 'quarter', 'year'] as DateRange[]).map((r) => (
            <button 
              key={r}
              onClick={() => setRange(r)}
              className={clsx(
                "px-3 py-1 rounded-md transition-all whitespace-nowrap", 
                range === r ? "bg-slate-900 text-white shadow-sm" : "text-slate-500"
              )}
            >
              {r === 'week' ? '本周' : r === 'month' ? '本月' : r === 'quarter' ? '季度' : '本年'}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Summary Cards (Metric Selectors) */}
      <div className="grid grid-cols-2 gap-3">
        <button 
          onClick={() => setActiveMetric('workouts')}
          className={clsx(
            "p-4 rounded-2xl shadow-lg transition-all text-left relative overflow-hidden",
            activeMetric === 'workouts' ? "bg-sky-500 text-white ring-2 ring-sky-300 ring-offset-2" : "bg-white border border-slate-100 text-slate-800 hover:bg-slate-50"
          )}
        >
          <p className={clsx("text-xs mb-1", activeMetric === 'workouts' ? "opacity-75" : "text-slate-400")}>总次数</p>
          <p className="text-2xl font-bold">{summary.totalWorkouts}</p>
        </button>

        <button 
          onClick={() => setActiveMetric('duration')}
          className={clsx(
            "p-4 rounded-2xl shadow-lg transition-all text-left relative overflow-hidden",
            activeMetric === 'duration' ? "bg-emerald-400 text-white ring-2 ring-emerald-200 ring-offset-2" : "bg-white border border-slate-100 text-slate-800 hover:bg-slate-50"
          )}
        >
          <p className={clsx("text-xs mb-1", activeMetric === 'duration' ? "opacity-75" : "text-slate-400")}>总时长</p>
          <p className="text-2xl font-bold">{summary.totalDurationMinutes} <span className="text-sm font-normal">min</span></p>
        </button>

        <button 
          onClick={() => setActiveMetric('calories')}
          className={clsx(
            "p-4 rounded-2xl shadow-lg transition-all text-left relative overflow-hidden",
            activeMetric === 'calories' ? "bg-orange-400 text-white ring-2 ring-orange-200 ring-offset-2" : "bg-white border border-slate-100 text-slate-800 hover:bg-slate-50"
          )}
        >
          <p className={clsx("text-xs mb-1", activeMetric === 'calories' ? "opacity-75" : "text-slate-400")}>总消耗</p>
          <p className="text-2xl font-bold">{summary.totalCalories} <span className="text-sm font-normal">kcal</span></p>
        </button>

        <button 
          onClick={() => setActiveMetric('sets')}
          className={clsx(
            "p-4 rounded-2xl shadow-lg transition-all text-left relative overflow-hidden",
            activeMetric === 'sets' ? "bg-indigo-400 text-white ring-2 ring-indigo-200 ring-offset-2" : "bg-white border border-slate-100 text-slate-800 hover:bg-slate-50"
          )}
        >
          <p className={clsx("text-xs mb-1", activeMetric === 'sets' ? "opacity-75" : "text-slate-400")}>完成组数</p>
          <p className="text-2xl font-bold">{summary.totalSets}</p>
        </button>
      </div>

      {/* Dynamic Activity Chart */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 transition-all">
        <h3 className="font-bold text-slate-700 mb-4 transition-all" style={{ color: getMetricColor() }}>
          {getMetricTitle()}趋势
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis 
                dataKey="label" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#94a3b8' }} 
                dy={10}
                interval={range === 'month' ? 4 : range === 'quarter' ? 2 : 0} // Adjust tick interval for crowded charts
              />
              <Tooltip 
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar 
                dataKey="value" 
                fill={getMetricColor()} 
                radius={[4, 4, 0, 0]} 
                barSize={range === 'month' ? 6 : range === 'quarter' ? 12 : 20}
                animationDuration={500}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Muscle Distribution (Always visible, filtered by range) */}
      {muscleData.length > 0 && (
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-700 mb-4">训练部位分布</h3>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={muscleData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {muscleData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2 justify-center mt-4">
            {muscleData.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-1 text-xs text-slate-500">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                {MUSCLE_LABELS[entry.name] || entry.name} ({entry.value})
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Stats;
