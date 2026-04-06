import { LayoutDashboard, Flame } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { format, subDays } from 'date-fns';
import { useDate } from '../context/DateContext';
import { DateNavigator } from '../components/ui/DateNavigator';
import { Card } from '../components/ui';
import { CalorieRing } from '../components/dashboard/CalorieRing';
import { MacroBar } from '../components/dashboard/MacroBar';
import { MEALS } from '../constants/meals';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';

export function DashboardPage() {
  const { dateString } = useDate();
  const navigate = useNavigate();
  const [foodLog, setFoodLog] = useState<any[]>([]);
  const [exercises, setExercises] = useState<any[]>([]);
  const [goals, setGoals] = useState<Record<string, number>>({});
  const [weightTrend, setWeightTrend] = useState<any[]>([]);
  const [latestWeight, setLatestWeight] = useState<number | null>(null);
  const [unitSystem, setUnitSystem] = useState('imperial');

  const loadData = useCallback(async () => {
    try {
      const [food, exercise, activeGoals, weights, latest, profile] = await Promise.all([
        window.electronAPI.getFoodLog(dateString),
        window.electronAPI.getExerciseByDate(dateString),
        window.electronAPI.getActiveGoals(),
        window.electronAPI.getWeightRange(
          format(subDays(new Date(), 30), 'yyyy-MM-dd'),
          format(new Date(), 'yyyy-MM-dd')
        ),
        window.electronAPI.getLatestWeight(),
        window.electronAPI.getProfile(),
      ]);

      setFoodLog(food || []);
      setExercises(exercise || []);
      setLatestWeight(latest?.weight_kg || null);
      if (profile) setUnitSystem(profile.unit_system || 'imperial');

      const goalMap: Record<string, number> = {};
      (activeGoals || []).forEach((g: any) => { goalMap[g.goal_type] = g.target_value; });
      setGoals(goalMap);

      setWeightTrend((weights || []).map((w: any) => ({
        weight: unitSystem === 'imperial' ? +(w.weight_kg * 2.20462).toFixed(1) : w.weight_kg,
      })));
    } catch (err) {
      console.error('Dashboard load failed:', err);
    }
  }, [dateString, unitSystem]);

  useEffect(() => { loadData(); }, [loadData]);

  const totals = foodLog.reduce(
    (acc, e) => ({
      calories: acc.calories + (e.calories || 0),
      protein: acc.protein + (e.protein_g || 0),
      carbs: acc.carbs + (e.carbs_g || 0),
      fat: acc.fat + (e.fat_g || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const exerciseCals = exercises.reduce((s, e) => s + (e.calories_burned || 0), 0);
  const exerciseMins = exercises.reduce((s, e) => s + (e.duration_minutes || 0), 0);
  const calorieGoal = goals.daily_calories || 2000;
  const netCalories = totals.calories - exerciseCals;
  const weightUnit = unitSystem === 'imperial' ? 'lbs' : 'kg';

  const displayWeight = (kg: number) =>
    unitSystem === 'imperial' ? (kg * 2.20462).toFixed(1) : kg.toFixed(1);

  const mealTotals = MEALS.map(m => ({
    ...m,
    calories: foodLog.filter(e => e.meal_type === m.type).reduce((s, e) => s + (e.calories || 0), 0),
    count: foodLog.filter(e => e.meal_type === m.type).length,
  }));

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center gap-3">
        <LayoutDashboard size={24} className="text-purple-500" />
        <h1 className="text-2xl font-bold">Dashboard</h1>
      </div>
      <div className="mb-6"><DateNavigator /></div>

      <div className="grid grid-cols-3 gap-4">
        {/* Calorie Ring */}
        <Card className="flex flex-col items-center py-6 relative">
          <CalorieRing consumed={totals.calories} goal={calorieGoal} />
          {exerciseCals > 0 && (
            <div className="mt-3 flex items-center gap-1 text-xs text-[var(--muted)]">
              <Flame size={12} className="text-orange-400" />
              <span>{Math.round(exerciseCals)} cal burned</span>
              <span className="mx-1">·</span>
              <span>Net: {Math.round(netCalories)}</span>
            </div>
          )}
        </Card>

        {/* Macros */}
        <Card>
          <h3 className="text-sm font-semibold mb-4">Macros</h3>
          <div className="space-y-4">
            <MacroBar label="Protein" current={totals.protein} goal={goals.protein_g || 150} color="#a855f7" />
            <MacroBar label="Carbs" current={totals.carbs} goal={goals.carbs_g || 200} color="#eab308" />
            <MacroBar label="Fat" current={totals.fat} goal={goals.fat_g || 65} color="#3b82f6" />
          </div>
        </Card>

        {/* Weight Trend */}
        <Card>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold">Weight</h3>
            {latestWeight && (
              <span className="text-lg font-bold text-purple-400">
                {displayWeight(latestWeight)} {weightUnit}
              </span>
            )}
          </div>
          {weightTrend.length >= 2 ? (
            <ResponsiveContainer width="100%" height={100}>
              <LineChart data={weightTrend}>
                <Line type="monotone" dataKey="weight" stroke="#a855f7" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-24">
              <p className="text-xs text-[var(--muted)]">Log weight to see trends</p>
            </div>
          )}
          <button onClick={() => navigate('/weight')} className="w-full mt-2 text-xs text-purple-400 hover:text-purple-300 transition-colors">
            View Details →
          </button>
        </Card>
      </div>

      {/* Meal Cards */}
      <div className="grid grid-cols-4 gap-3 mt-4">
        {mealTotals.map(m => (
          <button key={m.type} onClick={() => navigate('/food-log')} className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-3 text-left hover:border-purple-500/30 transition-colors">
            <div className="flex items-center gap-2 mb-1">
              <span>{m.icon}</span>
              <span className="text-xs font-medium">{m.label}</span>
            </div>
            <p className="text-lg font-bold text-purple-400">{Math.round(m.calories)}</p>
            <p className="text-xs text-[var(--muted)]">{m.count} items</p>
          </button>
        ))}
      </div>

      {exercises.length > 0 && (
        <Card className="mt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Today's Exercise</h3>
            <div className="flex gap-3 text-xs">
              <span className="text-[var(--muted)]">{Math.round(exerciseMins)} min</span>
              <span className="text-purple-400 font-medium">{Math.round(exerciseCals)} cal burned</span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
