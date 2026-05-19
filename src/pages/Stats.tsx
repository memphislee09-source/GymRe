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
type MetricType = 'calories' | 'duration' | 'netDuration' | 'workouts' | 'sets' | 'volume';

type MetricPalette = {
  accent: string;
  tint: string;
  border: string;
  text: string;
  shadow: string;
  grid: string;
};

import { PageTransition } from '../components/PageTransition';
import { calculateRecordNetDurationSeconds, calculateVolumeLoad, getExerciseStatsHistory } from '../utils/stats';
import { useTranslation } from 'react-i18next';

type ChartTooltipProps = {
  label?: string | number;
  payload?: ReadonlyArray<{
    value?: number;
    name?: string;
    unit?: string;
  }>;
  active?: boolean;
  labelText?: string;
  valueFormatter?: (value: number) => string;
};

const ChartTooltip: React.FC<ChartTooltipProps> = ({ active, payload, labelText, valueFormatter }) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const value = payload[0]?.value;
  if (typeof value !== 'number') {
    return null;
  }

  return (
    <div className="rounded-xl border border-white/80 bg-white px-3 py-2 text-sm shadow-[0_8px_24px_rgba(15,23,42,0.12)]">
      {labelText ? <div className="mb-1 text-xs text-slate-500">{labelText}</div> : null}
      <div className="font-semibold text-[var(--app-accent)]">
        {valueFormatter ? valueFormatter(value) : value}
      </div>
    </div>
  );
};

const METRIC_PALETTES: Record<MetricType, MetricPalette> = {
  calories: {
    accent: '#f97316',
    tint: 'rgba(249, 115, 22, 0.12)',
    border: 'rgba(249, 115, 22, 0.26)',
    text: '#94a3b8',
    shadow: 'rgba(249, 115, 22, 0.12)',
    grid: 'rgba(249, 115, 22, 0.12)',
  },
  duration: {
    accent: '#10b981',
    tint: 'rgba(16, 185, 129, 0.12)',
    border: 'rgba(16, 185, 129, 0.26)',
    text: '#94a3b8',
    shadow: 'rgba(16, 185, 129, 0.12)',
    grid: 'rgba(16, 185, 129, 0.12)',
  },
  netDuration: {
    accent: '#14b8a6',
    tint: 'rgba(20, 184, 166, 0.12)',
    border: 'rgba(20, 184, 166, 0.26)',
    text: '#94a3b8',
    shadow: 'rgba(20, 184, 166, 0.12)',
    grid: 'rgba(20, 184, 166, 0.12)',
  },
  workouts: {
    accent: '#0ea5e9',
    tint: 'rgba(14, 165, 233, 0.12)',
    border: 'rgba(14, 165, 233, 0.26)',
    text: '#94a3b8',
    shadow: 'rgba(14, 165, 233, 0.12)',
    grid: 'rgba(14, 165, 233, 0.12)',
  },
  sets: {
    accent: '#8b5cf6',
    tint: 'rgba(139, 92, 246, 0.12)',
    border: 'rgba(139, 92, 246, 0.24)',
    text: '#94a3b8',
    shadow: 'rgba(139, 92, 246, 0.12)',
    grid: 'rgba(139, 92, 246, 0.12)',
  },
  volume: {
    accent: '#ec4899',
    tint: 'rgba(236, 72, 153, 0.12)',
    border: 'rgba(236, 72, 153, 0.26)',
    text: '#94a3b8',
    shadow: 'rgba(236, 72, 153, 0.12)',
    grid: 'rgba(236, 72, 153, 0.12)',
  },
};

const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1'];

const Stats: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isChinese = i18n.language.startsWith('zh');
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
      totalNetDurationMinutes: Math.round(filteredRecords.reduce((sum: number, r: WorkoutRecord) => sum + calculateRecordNetDurationSeconds(r), 0) / 60),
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
      const valNetDuration = Math.round(matchRecords.reduce((sum, r) => sum + calculateRecordNetDurationSeconds(r), 0) / 60);
      const valWorkouts = matchRecords.length;
      const valSets = matchRecords.reduce((sum, r) => sum + r.exercises.reduce((s, e) => s + e.sets.filter(x => x.completed).length, 0), 0);
      const valVolume = matchRecords.reduce((sum, r) => sum + r.exercises.reduce((s, e) => s + calculateVolumeLoad(e.sets), 0), 0);

      return {
        label: point.label,
        calories: valCalories,
        duration: valDuration,
        netDuration: valNetDuration,
        workouts: valWorkouts,
        sets: valSets,
        volume: valVolume,
        value: activeMetric === 'calories' ? valCalories : 
               activeMetric === 'duration' ? valDuration : 
               activeMetric === 'netDuration' ? valNetDuration :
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
    // Only show exercises with at least one valid 1RM datapoint.
    const progressIds = new Set<string>();

    records.forEach((record) => {
      record.exercises.forEach((exercise) => {
        if (progressIds.has(exercise.exerciseId)) return;
        if (exercise.sets.some((set) => set.completed && set.load > 0 && set.reps > 0)) {
          progressIds.add(exercise.exerciseId);
        }
      });
    });

    return exercises.filter((exercise) => progressIds.has(exercise.id));
  }, [records, exercises]);

  const [selectedExerciseId, setSelectedExerciseId] = useState<string>('');
  const activeExerciseId = validExercises.some((exercise) => exercise.id === selectedExerciseId)
    ? selectedExerciseId
    : (validExercises.length > 0 ? validExercises[0].id : '');

  const oneRMData = useMemo(() => {
    if (!activeExerciseId) return [];
    return getExerciseStatsHistory(records, activeExerciseId).map(item => ({
        ...item,
        dateLabel: format(new Date(item.date), 'MM/dd')
    }));
  }, [records, activeExerciseId]);

  const activePalette = METRIC_PALETTES[activeMetric];
  
  // MUSCLE_LABELS map using translations
  const MUSCLE_LABELS: Record<string, string> = {
      chest: t('muscle.chest'), back: t('muscle.back'), legs: t('muscle.legs'), shoulders: t('muscle.shoulders'), 
      arms: t('muscle.arms'), core: t('muscle.core'), cardio: t('muscle.cardio'), other: t('muscle.other')
  };

  const getMetricTitle = () => {
    switch(activeMetric) {
      case 'calories': return `${t('stats.totalCalories')} (${t('stats.unitKcal')})`;
      case 'duration': return `${t('stats.totalDuration')} (${t('stats.unitMin')})`;
      case 'netDuration': return `${t('stats.netDuration')} (${t('stats.unitMin')})`;
      case 'workouts': return `${t('stats.totalWorkouts')} (${t('stats.unitTimes')})`;
      case 'sets': return `${t('stats.totalSets')} (${t('stats.unitSets')})`;
      case 'volume': return `${t('stats.totalVolume')} (${t('stats.unitKg')})`;
    }
  };

  const getMetricColor = () => {
    return activePalette.accent;
  };

  const getMetricUnit = () => {
    switch(activeMetric) {
      case 'calories': return t('stats.unitKcal');
      case 'duration': return t('stats.unitMin');
      case 'netDuration': return t('stats.unitMin');
      case 'workouts': return t('stats.unitTimes');
      case 'sets': return t('stats.unitSets');
      case 'volume': return t('stats.unitKg');
    }
  };

  const getMetricTooltipValue = (value: number) => `${value} ${getMetricUnit()}`;

  return (
    <PageTransition>
      <div className="p-4 pb-28 space-y-6">
        <h1 className="text-2xl font-bold text-[var(--app-text)]">{t('stats.title')}</h1>

      {/* Interactive Summary Cards (Metric Selectors) */}
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-3 min-w-0">
          <button 
            onClick={() => setActiveMetric('workouts')}
            className={clsx(
              "relative w-full aspect-square overflow-hidden rounded-[24px] border p-4 text-left transition-all",
              activeMetric === 'workouts'
                ? "shadow-[0_18px_40px_rgba(14,165,233,0.16)]"
                : "border-[rgba(14,165,233,0.16)] bg-white text-[var(--app-text)] hover:bg-[rgba(14,165,233,0.04)]"
            )}
            style={activeMetric === 'workouts' ? {
              backgroundColor: METRIC_PALETTES.workouts.accent,
              borderColor: METRIC_PALETTES.workouts.accent,
              color: '#fff',
            } : undefined}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[rgba(14,165,233,0.5)] to-transparent" />
            <div className="flex h-full flex-col justify-center gap-1.5">
              <p className={clsx("text-xs font-bold", activeMetric === 'workouts' ? "opacity-75" : "text-slate-400")}>{t('stats.totalWorkouts')}</p>
              <p className="text-2xl font-bold leading-none">{summary.totalWorkouts}</p>
              <p className={clsx("text-sm font-normal leading-none", activeMetric === 'workouts' ? "opacity-75" : "text-slate-400")}>{t('stats.unitTimes')}</p>
            </div>
          </button>
        </div>

        <button 
          onClick={() => setActiveMetric('duration')}
          className={clsx(
            "relative aspect-square overflow-hidden rounded-[24px] border p-4 text-left transition-all",
            activeMetric === 'duration'
              ? "shadow-[0_18px_40px_rgba(16,185,129,0.16)]"
              : "border-[rgba(16,185,129,0.16)] bg-white text-[var(--app-text)] hover:bg-[rgba(16,185,129,0.04)]"
          )}
          style={activeMetric === 'duration' ? {
            backgroundColor: METRIC_PALETTES.duration.accent,
            borderColor: METRIC_PALETTES.duration.accent,
            color: '#fff',
          } : undefined}
        >
          <div className="flex h-full flex-col justify-center gap-1.5">
            <p className={clsx("text-xs font-bold", activeMetric === 'duration' ? "opacity-75" : "text-slate-400")}>{t('stats.totalDuration')}</p>
            <p className="text-2xl font-bold leading-none">{summary.totalDurationMinutes}</p>
            <p className={clsx("text-sm font-normal leading-none", activeMetric === 'duration' ? "opacity-75" : "text-slate-400")}>{t('stats.unitMin')}</p>
          </div>
        </button>

        <button 
          onClick={() => setActiveMetric('netDuration')}
          className={clsx(
            "relative aspect-square overflow-hidden rounded-[24px] border p-4 text-left transition-all",
            activeMetric === 'netDuration'
              ? "shadow-[0_18px_40px_rgba(20,184,166,0.16)]"
              : "border-[rgba(20,184,166,0.16)] bg-white text-[var(--app-text)] hover:bg-[rgba(20,184,166,0.04)]"
          )}
          style={activeMetric === 'netDuration' ? {
            backgroundColor: METRIC_PALETTES.netDuration.accent,
            borderColor: METRIC_PALETTES.netDuration.accent,
            color: '#fff',
          } : undefined}
        >
          <div className="flex h-full flex-col justify-center gap-1.5">
            <p className={clsx("text-xs font-bold", activeMetric === 'netDuration' ? "opacity-75" : "text-slate-400")}>{t('stats.netDuration')}</p>
            <p className="text-2xl font-bold leading-none">{summary.totalNetDurationMinutes}</p>
            <p className={clsx("text-sm font-normal leading-none", activeMetric === 'netDuration' ? "opacity-75" : "text-slate-400")}>{t('stats.unitMin')}</p>
          </div>
        </button>

        <button 
          onClick={() => setActiveMetric('calories')}
          className={clsx(
            "relative aspect-square overflow-hidden rounded-[24px] border p-4 text-left transition-all",
            activeMetric === 'calories'
              ? "shadow-[0_18px_40px_rgba(249,115,22,0.16)]"
              : "border-[rgba(245,158,11,0.16)] bg-white text-[var(--app-text)] hover:bg-[rgba(245,158,11,0.04)]"
          )}
          style={activeMetric === 'calories' ? {
            backgroundColor: METRIC_PALETTES.calories.accent,
            borderColor: METRIC_PALETTES.calories.accent,
            color: '#fff',
          } : undefined}
        >
          <div className="flex h-full flex-col justify-center gap-1.5">
            <p className={clsx("text-xs font-bold", activeMetric === 'calories' ? "opacity-75" : "text-slate-400")}>{t('stats.totalCalories')}</p>
            <p className="text-2xl font-bold leading-none">{summary.totalCalories}</p>
            <p className={clsx("text-sm font-normal leading-none", activeMetric === 'calories' ? "opacity-75" : "text-slate-400")}>{t('stats.unitKcal')}</p>
          </div>
        </button>

        <button 
          onClick={() => setActiveMetric('sets')}
          className={clsx(
            "relative aspect-square overflow-hidden rounded-[24px] border p-4 text-left transition-all",
            activeMetric === 'sets'
              ? "shadow-[0_18px_40px_rgba(139,92,246,0.16)]"
              : "border-[rgba(139,92,246,0.16)] bg-white text-[var(--app-text)] hover:bg-[rgba(139,92,246,0.04)]"
          )}
          style={activeMetric === 'sets' ? {
            backgroundColor: METRIC_PALETTES.sets.accent,
            borderColor: METRIC_PALETTES.sets.accent,
            color: '#fff',
          } : undefined}
        >
          <div className="flex h-full flex-col justify-center gap-1.5">
            <p className={clsx("text-xs font-bold", activeMetric === 'sets' ? "opacity-75" : "text-slate-400")}>{t('stats.totalSets')}</p>
            <p className="text-2xl font-bold leading-none">{summary.totalSets}</p>
            <p className={clsx("text-sm font-normal leading-none", activeMetric === 'sets' ? "opacity-75" : "text-slate-400")}>{t('stats.unitSets')}</p>
          </div>
        </button>

        <button 
          onClick={() => setActiveMetric('volume')}
          className={clsx(
            "relative aspect-square overflow-hidden rounded-[24px] border p-4 text-left transition-all",
            activeMetric === 'volume'
              ? "shadow-[0_18px_40px_rgba(236,72,153,0.16)]"
              : "border-[rgba(236,72,153,0.16)] bg-white text-[var(--app-text)] hover:bg-[rgba(236,72,153,0.04)]"
          )}
          style={activeMetric === 'volume' ? {
            backgroundColor: METRIC_PALETTES.volume.accent,
            borderColor: METRIC_PALETTES.volume.accent,
            color: '#fff',
          } : undefined}
        >
          <div className="flex h-full flex-col justify-center gap-1.5">
            <p className={clsx("text-xs font-bold", activeMetric === 'volume' ? "opacity-75" : "text-slate-400")}>{t('stats.totalVolume')}</p>
            <p className="text-2xl font-bold leading-none">{(summary.totalVolume / 1000).toFixed(1)}</p>
            <p className={clsx("text-sm font-normal leading-none", activeMetric === 'volume' ? "opacity-75" : "text-slate-400")}>{t('stats.unitTon')}</p>
          </div>
        </button>
      </div>

      {/* Dynamic Activity Chart */}
      <div className="stats-chart-surface rounded-[28px] border border-[rgba(17,24,39,0.12)] bg-white p-4 shadow-[0_18px_48px_rgba(17,24,39,0.08)] backdrop-blur-xl transition-all">
        <h3 className="mb-4 font-bold text-[var(--app-text)] transition-all" style={{ color: getMetricColor() }}>
          {getMetricTitle()} {t('stats.trend')}
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} accessibilityLayer={false} tabIndex={-1} style={{ outline: 'none' }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="label" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#94a3b8' }} 
                dy={10}
                interval={range === 'month' ? 4 : range === 'quarter' ? 2 : 0} // Adjust tick interval for crowded charts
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
                cursor={false}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                content={({ active, payload }) => (
                  <ChartTooltip
                    active={active}
                    payload={payload}
                    valueFormatter={getMetricTooltipValue}
                  />
                )}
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

        <div className="mt-4 grid grid-cols-5 gap-1 text-xs font-medium">
          {(['week', 'month', 'quarter', 'year', 'all'] as DateRange[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={clsx(
                "min-w-0 rounded-full px-2 py-1.5 text-center whitespace-nowrap transition-all",
                range === r ? "bg-[rgba(14,165,233,0.14)] text-[var(--app-accent)]" : "text-[rgba(14,116,144,0.72)] hover:bg-[rgba(14,165,233,0.06)] hover:text-[var(--app-accent-strong)]"
              )}
            >
              {t(`stats.${r}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Strength Progress Chart */}
      {validExercises.length > 0 && (
        <div className="stats-chart-surface rounded-[28px] border border-[rgba(17,24,39,0.12)] bg-white p-4 shadow-[0_18px_48px_rgba(17,24,39,0.08)] backdrop-blur-xl">
          <div className="mb-4">
            <h3 className="font-bold text-[var(--app-text)]">{t('stats.strengthProgress')}</h3>
          </div>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={oneRMData} accessibilityLayer={false} tabIndex={-1} style={{ outline: 'none' }}>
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
                  cursor={false}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  content={({ active, payload, label }) => (
                    <ChartTooltip
                      active={active}
                      payload={payload}
                      labelText={typeof label === 'string' ? label : undefined}
                      valueFormatter={(value) => `${value} kg`}
                    />
                  )}
                />
                <Line 
                  type="monotone" 
                  dataKey="oneRM" 
                  stroke="#8b5cf6" 
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                  activeDot={false}
                  animationDuration={1000}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex w-full gap-2 overflow-x-auto pb-1 text-xs font-medium no-scrollbar">
            {validExercises.map((exercise) => {
              const isActive = activeExerciseId === exercise.id;
              return (
                <button
                  key={exercise.id}
                  type="button"
                  onClick={() => setSelectedExerciseId(exercise.id)}
                  aria-pressed={isActive}
                  className={clsx(
                    "shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 transition-all",
                    isActive
                      ? "bg-[rgba(14,165,233,0.14)] text-[var(--app-accent)]"
                      : "text-[rgba(14,116,144,0.72)] hover:bg-[rgba(14,165,233,0.06)] hover:text-[var(--app-accent-strong)]"
                  )}
                >
                  {isChinese ? exercise.nameZh : (exercise.nameEn || exercise.nameZh)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Muscle Distribution (Always visible, filtered by range) */}
      {muscleData.length > 0 && (
        <div className="stats-chart-surface rounded-[28px] border border-[rgba(17,24,39,0.12)] bg-white p-4 shadow-[0_18px_48px_rgba(17,24,39,0.08)] backdrop-blur-xl">
          <h3 className="mb-4 font-bold text-[var(--app-text)]">{t('stats.muscleDist')}</h3>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart accessibilityLayer={false} tabIndex={-1} style={{ outline: 'none' }}>
                <Pie
                  data={muscleData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  rootTabIndex={-1}
                >
                  {muscleData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  cursor={false}
                  content={({ active, payload }) => (
                    <ChartTooltip
                      active={active}
                      payload={payload}
                      valueFormatter={(value) => `${value}`}
                    />
                  )}
                />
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
