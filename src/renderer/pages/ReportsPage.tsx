import { BarChart3 } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { format, startOfWeek, endOfWeek, subWeeks, startOfMonth, endOfMonth, subMonths, parseISO } from 'date-fns';
import { Card } from '../components/ui';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, PieChart, Pie, Cell } from 'recharts';
import { useTheme } from '../context/ThemeContext';

type Period = 'this_week' | 'last_week' | 'this_month' | 'last_month';

const PERIODS: { value: Period; label: string }[] = [
  { value: 'this_week', label: 'This Week' },
  { value: 'last_week', label: 'Last Week' },
  { value: 'this_month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' },
];

const PIE_COLORS = ['#a855f7', '#eab308', '#3b82f6'];

function getDateRange(period: Period): [string, string] {
  const now = new Date();
  switch (period) {
    case 'this_week': return [format(startOfWeek(now), 'yyyy-MM-dd'), format(endOfWeek(now), 'yyyy-MM-dd')];
    case 'last_week': return [format(startOfWeek(subWeeks(now, 1)), 'yyyy-MM-dd'), format(endOfWeek(subWeeks(now, 1)), 'yyyy-MM-dd')];
    case 'this_month': return [format(startOfMonth(now), 'yyyy-MM-dd'), format(endOfMonth(now), 'yyyy-MM-dd')];
    case 'last_month': return [format(startOfMonth(subMonths(now, 1)), 'yyyy-MM-dd'), format(endOfMonth(subMonths(now, 1)), 'yyyy-MM-dd')];
  }
}

export function ReportsPage() {
  const { isDark } = useTheme();
  const [period, setPeriod] = useState<Period>('this_week');
  const [summaries, setSummaries] = useState<any[]>([]);
  const [calorieGoal, setCalorieGoal] = useState(2000);
  const [weights, setWeights] = useState<any[]>([]);
  const [unitSystem, setUnitSystem] = useState('imperial');

  const loadData = useCallback(async () => {
    try {
      const [start, end] = getDateRange(period);
      const [data, goalData, weightData, profile] = await Promise.all([
        window.electronAPI.getSummaryRange(start, end),
        window.electronAPI.getGoal('daily_calories'),
        window.electronAPI.getWeightRange(start, end),
        window.electronAPI.getProfile(),
      ]);
      setSummaries(data || []);
      if (goalData) setCalorieGoal(goalData.target_value);
      setWeights(weightData || []);
      if (profile) setUnitSystem(profile.unit_system || 'imperial');
    } catch (err) {
      console.error('Reports load failed:', err);
    }
  }, [period]);

  useEffect(() => { loadData(); }, [loadData]);

  // Chart data
  const chartData = summaries.map(s => ({
    date: format(parseISO(s.date), 'MMM d'),
    calories: Math.round(s.total_calories),
  }));

  // Averages
  const days = summaries.length || 1;
  const avgCals = summaries.reduce((s, d) => s + d.total_calories, 0) / days;
  const avgProtein = summaries.reduce((s, d) => s + d.total_protein_g, 0) / days;
  const avgCarbs = summaries.reduce((s, d) => s + d.total_carbs_g, 0) / days;
  const avgFat = summaries.reduce((s, d) => s + d.total_fat_g, 0) / days;
  const daysOnTarget = summaries.filter(d => d.total_calories <= calorieGoal * 1.05 && d.total_calories >= calorieGoal * 0.8).length;
  const daysOver = summaries.filter(d => d.total_calories > calorieGoal * 1.05).length;

  // Macro pie
  const totalMacroGrams = avgProtein + avgCarbs + avgFat;
  const macroPie = totalMacroGrams > 0 ? [
    { name: 'Protein', value: Math.round(avgProtein), pct: Math.round((avgProtein / totalMacroGrams) * 100) },
    { name: 'Carbs', value: Math.round(avgCarbs), pct: Math.round((avgCarbs / totalMacroGrams) * 100) },
    { name: 'Fat', value: Math.round(avgFat), pct: Math.round((avgFat / totalMacroGrams) * 100) },
  ] : [];

  // Exercise
  const totalExMin = summaries.reduce((s, d) => s + d.exercise_minutes, 0);
  const totalExCal = summaries.reduce((s, d) => s + d.exercise_calories, 0);

  // Weight
  const weightChange = weights.length >= 2
    ? weights[weights.length - 1].weight_kg - weights[0].weight_kg
    : null;
  const weightUnit = unitSystem === 'imperial' ? 'lbs' : 'kg';
  const displayWeightChange = (kg: number) =>
    unitSystem === 'imperial' ? (kg * 2.20462).toFixed(1) : kg.toFixed(1);

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center gap-3">
        <BarChart3 size={24} className="text-purple-500" />
        <h1 className="text-2xl font-bold">Reports</h1>
      </div>

      {/* Period selector */}
      <div className="flex gap-1 mb-6">
        {PERIODS.map(p => (
          <button
            key={p.value}
            onClick={() => setPeriod(p.value)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              period === p.value ? 'bg-purple-600 text-white' : 'text-[var(--muted)] hover:text-[var(--text)] bg-[var(--bg-card)]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {summaries.length === 0 ? (
        <Card className="text-center py-10 text-[var(--muted)]">
          No data for this period. Log some food to see reports!
        </Card>
      ) : (
        <>
          {/* Calorie Chart */}
          <Card className="mb-4">
            <h2 className="text-sm font-semibold mb-3">Daily Calories</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#2a2a2a' : '#e5e5e5'} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: isDark ? '#9ca3af' : '#6b7280' }} />
                <YAxis tick={{ fontSize: 11, fill: isDark ? '#9ca3af' : '#6b7280' }} />
                <Tooltip contentStyle={{ background: isDark ? '#1a1a1a' : '#fff', border: `1px solid ${isDark ? '#2a2a2a' : '#e5e5e5'}`, borderRadius: 8, fontSize: 12 }} />
                <ReferenceLine y={calorieGoal} stroke="#eab308" strokeDasharray="5 5" />
                <Bar dataKey="calories" fill="#a855f7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-3 mb-4">
            <Card className="text-center">
              <p className="text-xs text-[var(--muted)]">Avg Calories</p>
              <p className="text-xl font-bold text-purple-400">{Math.round(avgCals)}</p>
            </Card>
            <Card className="text-center">
              <p className="text-xs text-[var(--muted)]">Days On Target</p>
              <p className="text-xl font-bold text-green-400">{daysOnTarget}</p>
            </Card>
            <Card className="text-center">
              <p className="text-xs text-[var(--muted)]">Days Over</p>
              <p className="text-xl font-bold text-red-400">{daysOver}</p>
            </Card>
            <Card className="text-center">
              <p className="text-xs text-[var(--muted)]">Exercise</p>
              <p className="text-xl font-bold">{Math.round(totalExMin)} min</p>
              <p className="text-xs text-[var(--muted)]">{Math.round(totalExCal)} cal burned</p>
            </Card>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Macro Pie */}
            {macroPie.length > 0 && (
              <Card>
                <h2 className="text-sm font-semibold mb-3">Avg Macro Split</h2>
                <div className="flex items-center justify-center">
                  <ResponsiveContainer width={150} height={150}>
                    <PieChart>
                      <Pie data={macroPie} dataKey="value" cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={2}>
                        {macroPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2 ml-4">
                    {macroPie.map((m, i) => (
                      <div key={m.name} className="flex items-center gap-2 text-xs">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                        <span>{m.name}: {m.value}g ({m.pct}%)</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            )}

            {/* Weight Summary */}
            <Card>
              <h2 className="text-sm font-semibold mb-3">Weight Progress</h2>
              {weightChange !== null ? (
                <div className="text-center py-4">
                  <p className={`text-2xl font-bold ${weightChange < 0 ? 'text-green-400' : weightChange > 0 ? 'text-red-400' : 'text-[var(--muted)]'}`}>
                    {weightChange > 0 ? '+' : ''}{displayWeightChange(Math.abs(weightChange))} {weightUnit}
                  </p>
                  <p className="text-xs text-[var(--muted)] mt-1">
                    {weights.length} entries this period
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[var(--muted)] text-center py-4">
                  Not enough weight data for this period
                </p>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
