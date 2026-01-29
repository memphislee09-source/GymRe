import React, { useState, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid
} from 'recharts';
import { 
  eachDayOfInterval, format, startOfWeek, endOfWeek, 
  startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, 
  startOfYear, endOfYear, eachWeekOfInterval, 
  eachMonthOfInterval, eachYearOfInterval, min 
} from 'date-fns';
import { zhCN } from 'date-fns/locale';
import clsx from 'clsx';
import type { Exercise, MuscleGroup, WorkoutRecord, WorkoutSet } from '../types';

type DateRange = 'week' | 'month' | 'quarter' | 'year' | 'all';
type MetricType = 'calories' | 'duration' | 'workouts' | 'sets' | 'volume';

import { PageTransition } from '../components/PageTransition';
import { calculateVolumeLoad, getExerciseStatsHistory } from '../utils/stats';
import { useTranslation } from 'react-i18next';

const Stats: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { records, exercises } = useAppStore();
  const [range, setRange] = useState<DateRange>('week');
  const [activeMetric, setActiveMetric] = useState<MetricType>('calories');

  // Calculate Date Range Bounds
  const { startDate, endDate } = useMemo(() => {
    const today = new Date();
    let start = today;
    let end = today;

    if (range === 'week') {
      start = startOfWeek(today, { weekStartsOn: 1 });
      end = endOfWeek(today, { weekStartsOn: 1 });
    } else if (range === 'month') {
      start = startOfMonth(today);
      end = endOfMonth(today);
    } else if (range === 'quarter') {
      start = startOfQuarter(today);
      end = endOfQuarter(today);
    } else if (range === 'year') {
      start = startOfYear(today);
      end = endOfYear(today);
    } else if (range === 'all') {
      // Find min date from records
      const recordDates = records.map(r => new Date(r.date));
      if (recordDates.length > 0) {
        start = min(recordDates);
        // If min date is later than start of this year, just use start of this year for cleaner chart?
        // Or strictly use min record date. Let's use start of that year to look nice on chart.
        start = startOfYear(start); 
      } else {
        start = startOfYear(today);
      }
      end = today;
    }

    return { startDate: start, endDate: end };
  }, [range, records]);

  // Calculate Summary based on Range
  const summary = useMemo(() => {
    // Filter records using string comparison to ensure consistency with chart data
    // and avoid timezone/Date object parsing issues
    const startStr = format(startDate, 'yyyy-MM-dd');
    const endStr = format(endDate, 'yyyy-MM-dd');

    const filteredRecords = records.filter(r => {
        return r.date >= startStr && r.date <= endStr;
    });

    return {
      totalWorkouts: filteredRecords.length,
      totalCalories: filteredRecords.reduce((sum: number, r: WorkoutRecord) => sum + r.totalCalories, 0),
      totalSets: filteredRecords.reduce((sum: number, r: WorkoutRecord) => sum + r.exercises.reduce((s: number, e: { sets: WorkoutSet[] }) => s + e.sets.filter((x: WorkoutSet) => x.completed).length, 0), 0),
      totalDurationMinutes: Math.round(filteredRecords.reduce((sum: number, r: WorkoutRecord) => sum + (r.durationSeconds || 0), 0) / 60),
      // Store total volume in KG (raw), convert to Tons in UI
      totalVolume: filteredRecords.reduce((sum: number, r: WorkoutRecord) => sum + r.exercises.reduce((s, e) => s + calculateVolumeLoad(e.sets), 0), 0)
    };
  }, [records, startDate, endDate]);

  // Calculate Chart Data
  const chartData = useMemo(() => {
    let dataPoints: { date: Date; label: string }[] = [];

    if (range === 'week') {
      dataPoints = eachDayOfInterval({ start: startDate, end: endDate }).map(d => ({ date: d, label: format(d, 'EEE', { locale: zhCN }) }));
    } else if (range === 'month') {
      dataPoints = eachDayOfInterval({ start: startDate, end: endDate }).map(d => ({ date: d, label: format(d, 'MM/dd') }));
    } else if (range === 'quarter') {
      // Weekly bars
      const weeks = eachWeekOfInterval({ start: startDate, end: endDate }, { locale: zhCN, weekStartsOn: 1 });
      dataPoints = weeks.map(d => ({ date: d, label: format(d, 'MM/dd') }));
    } else if (range === 'year') {
      // Monthly bars
      dataPoints = eachMonthOfInterval({ start: startDate, end: endDate }).map(d => ({ date: d, label: format(d, 'M月') }));
    } else if (range === 'all') {
      // Yearly bars
      dataPoints = eachYearOfInterval({ start: startDate, end: endDate }).map(d => ({ date: d, label: format(d, 'yyyy') }));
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
        const weekStart = startOfWeek(point.date, { locale: zhCN, weekStartsOn: 1 });
        const weekEnd = endOfWeek(point.date, { locale: zhCN, weekStartsOn: 1 });
        matchRecords = records.filter(r => {
           const d = new Date(r.date);
           return d >= weekStart && d <= weekEnd;
        });
      } else if (range === 'year') {
        // Monthly match
        const mStr = format(point.date, 'yyyy-MM');
        matchRecords = records.filter(r => r.date.startsWith(mStr));
      } else if (range === 'all') {
        // Yearly match
        const yStr = format(point.date, 'yyyy');
        matchRecords = records.filter(r => r.date.startsWith(yStr));
      }

      const valCalories = matchRecords.reduce((sum, r) => sum + r.totalCalories, 0);
      const valDuration = Math.round(matchRecords.reduce((sum, r) => sum + (r.durationSeconds || 0), 0) / 60);
      const valWorkouts = matchRecords.length;
      const valSets = matchRecords.reduce((sum, r) => sum + r.exercises.reduce((s, e) => s + e.sets.filter(x => x.completed).length, 0), 0);
      const valVolume = matchRecords.reduce((sum, r) => sum + r.exercises.reduce((s, e) => s + calculateVolumeLoad(e.sets), 0), 0);

      return {
        label: point.label,
        calories: valCalories,
        duration: valDuration,
        workouts: valWorkouts,
        sets: valSets,
        volume: valVolume,
        value: activeMetric === 'calories' ? valCalories : 
               activeMetric === 'duration' ? valDuration : 
               activeMetric === 'workouts' ? valWorkouts : 
               activeMetric === 'sets' ? valSets : valVolume
      };
    });
  }, [records, range, activeMetric, startDate, endDate]);

  // Calculate Muscle Distribution
  const muscleData = useMemo(() => {
    // Filter records by range first (using string comparison for consistency with summary)
    const startStr = format(startDate, 'yyyy-MM-dd');
    const endStr = format(endDate, 'yyyy-MM-dd');

    const filteredRecords = records.filter(r => {
        return r.date >= startStr && r.date <= endStr;
    });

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
  }, [records, exercises, startDate, endDate]);

  // 1RM & Progress Logic
  const validExercises = useMemo(() => {
    const usedIds = new Set<string>();
    records.forEach(r => r.exercises.forEach(e => usedIds.add(e.exerciseId)));
    return exercises.filter(e => usedIds.has(e.id));
  }, [records, exercises]);

  const [selectedExerciseId, setSelectedExerciseId] = useState<string>('');
  const activeExerciseId = selectedExerciseId || (validExercises.length > 0 ? validExercises[0].id : '');

  const oneRMData = useMemo(() => {
    if (!activeExerciseId) return [];
    return getExerciseStatsHistory(records, activeExerciseId).map(item => ({
        ...item,
        dateLabel: format(new Date(item.date), 'MM/dd')
    }));
  }, [records, activeExerciseId]);

  // Sky/Fresh Color Palette
  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1'];
  
  // MUSCLE_LABELS map using translations
  const MUSCLE_LABELS: Record<string, string> = {
      chest: t('muscle.chest'), back: t('muscle.back'), legs: t('muscle.legs'), shoulders: t('muscle.shoulders'), 
      arms: t('muscle.arms'), core: t('muscle.core'), cardio: t('muscle.cardio'), other: t('muscle.other')
  };

  const getMetricTitle = () => {
    switch(activeMetric) {
      case 'calories': return `${t('stats.totalCalories')} (${t('stats.unitKcal')})`;
      case 'duration': return `${t('stats.totalDuration')} (${t('stats.unitMin')})`;
      case 'workouts': return `${t('stats.totalWorkouts')} (${t('stats.unitTimes')})`;
      case 'sets': return `${t('stats.totalSets')} (${t('stats.unitSets')})`;
      case 'volume': return `${t('stats.totalVolume')} (${t('stats.unitKg')})`;
    }
  };

  const getMetricColor = () => {
    switch(activeMetric) {
      case 'calories': return '#f97316'; // Orange
      case 'duration': return '#10b981'; // Emerald
      case 'workouts': return '#0ea5e9'; // Sky
      case 'sets': return '#8b5cf6'; // Violet
      case 'volume': return '#ec4899'; // Pink
    }
  };

  const getMetricUnit = () => {
    switch(activeMetric) {
      case 'calories': return t('stats.unitKcal');
      case 'duration': return t('stats.unitMin');
      case 'workouts': return t('stats.unitTimes');
      case 'sets': return t('stats.unitSets');
      case 'volume': return t('stats.unitKg');
    }
  };

  const getMetricLabel = () => {
    switch(activeMetric) {
      case 'calories': return t('home.calories'); // Assuming 'home.calories' exists or map to stats
      case 'duration': return t('home.duration');
      case 'workouts': return t('stats.totalWorkouts').replace('Total ', ''); // Simple hack or specific key
      case 'sets': return t('home.sets');
      case 'volume': return t('stats.totalVolume').replace('Total ', '');
    }
  };

  return (
    <PageTransition>
      <div className="p-4 pb-24 space-y-6">
        <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">{t('stats.title')}</h1>
        {/* Range Selector */}
        <div className="bg-white rounded-lg p-1 border border-slate-200 flex text-xs font-medium overflow-x-auto no-scrollbar max-w-[65%]">
          {(['week', 'month', 'quarter', 'year', 'all'] as DateRange[]).map((r) => (
            <button 
              key={r}
              onClick={() => setRange(r)}
              className={clsx(
                "px-3 py-1 rounded-md transition-all whitespace-nowrap", 
                range === r ? "bg-slate-900 text-white shadow-sm" : "text-slate-500"
              )}
            >
              {t(`stats.${r}`)}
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
          <p className={clsx("text-xs mb-1", activeMetric === 'workouts' ? "opacity-75" : "text-slate-400")}>{t('stats.totalWorkouts')}</p>
          <p className="text-2xl font-bold">{summary.totalWorkouts}</p>
        </button>

        <button 
          onClick={() => setActiveMetric('duration')}
          className={clsx(
            "p-4 rounded-2xl shadow-lg transition-all text-left relative overflow-hidden",
            activeMetric === 'duration' ? "bg-emerald-400 text-white ring-2 ring-emerald-200 ring-offset-2" : "bg-white border border-slate-100 text-slate-800 hover:bg-slate-50"
          )}
        >
          <p className={clsx("text-xs mb-1", activeMetric === 'duration' ? "opacity-75" : "text-slate-400")}>{t('stats.totalDuration')}</p>
          <p className="text-2xl font-bold">{summary.totalDurationMinutes} <span className="text-sm font-normal">{t('stats.unitMin')}</span></p>
        </button>

        <button 
          onClick={() => setActiveMetric('calories')}
          className={clsx(
            "p-4 rounded-2xl shadow-lg transition-all text-left relative overflow-hidden",
            activeMetric === 'calories' ? "bg-orange-400 text-white ring-2 ring-orange-200 ring-offset-2" : "bg-white border border-slate-100 text-slate-800 hover:bg-slate-50"
          )}
        >
          <p className={clsx("text-xs mb-1", activeMetric === 'calories' ? "opacity-75" : "text-slate-400")}>{t('stats.totalCalories')}</p>
          <p className="text-2xl font-bold">{summary.totalCalories} <span className="text-sm font-normal">{t('stats.unitKcal')}</span></p>
        </button>

        <button 
          onClick={() => setActiveMetric('sets')}
          className={clsx(
            "p-4 rounded-2xl shadow-lg transition-all text-left relative overflow-hidden",
            activeMetric === 'sets' ? "bg-indigo-400 text-white ring-2 ring-indigo-200 ring-offset-2" : "bg-white border border-slate-100 text-slate-800 hover:bg-slate-50"
          )}
        >
          <p className={clsx("text-xs mb-1", activeMetric === 'sets' ? "opacity-75" : "text-slate-400")}>{t('stats.totalSets')}</p>
          <p className="text-2xl font-bold">{summary.totalSets}</p>
        </button>

        <button 
          onClick={() => setActiveMetric('volume')}
          className={clsx(
            "p-4 rounded-2xl shadow-lg transition-all text-left relative overflow-hidden col-span-2",
            activeMetric === 'volume' ? "bg-pink-500 text-white ring-2 ring-pink-300 ring-offset-2" : "bg-white border border-slate-100 text-slate-800 hover:bg-slate-50"
          )}
        >
          <p className={clsx("text-xs mb-1", activeMetric === 'volume' ? "opacity-75" : "text-slate-400")}>{t('stats.totalVolume')}</p>
          <p className="text-2xl font-bold">{(summary.totalVolume / 1000).toFixed(1)} <span className="text-sm font-normal">{t('stats.unitTon')}</span></p>
        </button>
      </div>

      {/* Dynamic Activity Chart */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 transition-all">
        <h3 className="font-bold text-slate-700 mb-4 transition-all" style={{ color: getMetricColor() }}>
          {getMetricTitle()} {t('stats.trend')}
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
                formatter={(value: any) => [`${value} ${getMetricUnit()}`, getMetricLabel()]}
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

      {/* Strength Progress Chart */}
      {validExercises.length > 0 && (
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-700">{t('stats.strengthProgress')}</h3>
            <select 
              value={activeExerciseId} 
              onChange={(e) => setSelectedExerciseId(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-md py-1 px-2 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-100 max-w-[150px]"
            >
              {validExercises.map(e => (
                <option key={e.id} value={e.id}>{i18n.language === 'zh' ? e.nameZh : (e.nameEn || e.nameZh)}</option>
              ))}
            </select>
          </div>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={oneRMData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="dateLabel" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8' }} 
                  dy={10}
                  interval="preserveStartEnd"
                />
                <YAxis 
                   hide={false}
                   axisLine={false}
                   tickLine={false}
                   tick={{ fontSize: 10, fill: '#94a3b8' }}
                   width={30}
                   domain={['auto', 'auto']}
                />
                <Tooltip 
                  cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`${value} kg`, t('stats.estimated1RM')]}
                  labelStyle={{ color: '#64748b', fontSize: '12px', marginBottom: '4px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="oneRM" 
                  stroke="#8b5cf6" 
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0, fill: '#8b5cf6' }}
                  animationDuration={1000}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Muscle Distribution (Always visible, filtered by range) */}
      {muscleData.length > 0 && (
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-700 mb-4">{t('stats.muscleDist')}</h3>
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
    </PageTransition>
  );
};

export default Stats;
