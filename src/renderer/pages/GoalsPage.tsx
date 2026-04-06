import { Target, Calculator, Check } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Card, Button, Input } from '../components/ui';
import { calculateBMR, calculateTDEE, getCalorieSuggestions, calculateAge } from '../utils/bmr';

interface GoalValues {
  daily_calories: string;
  protein_g: string;
  carbs_g: string;
  fat_g: string;
  weight_target: string;
  exercise_weekly_minutes: string;
}

export function GoalsPage() {
  const [goals, setGoals] = useState<GoalValues>({
    daily_calories: '', protein_g: '', carbs_g: '', fat_g: '',
    weight_target: '', exercise_weekly_minutes: '',
  });
  const [bmrData, setBmrData] = useState<{ bmr: number; tdee: number } | null>(null);
  const [unitSystem, setUnitSystem] = useState('imperial');

  useEffect(() => {
    const loadAll = async () => {
      try {
        // Load profile first to get unit system
        const profile = await window.electronAPI.getProfile();
        const unit = profile?.unit_system || 'imperial';
        setUnitSystem(unit);

        // Load goals and convert weight_target for display
        const active = await window.electronAPI.getActiveGoals();
        const vals: Partial<GoalValues> = {};
        (active || []).forEach((g: any) => {
          const key = g.goal_type as keyof GoalValues;
          let value = g.target_value;
          // Convert weight target from stored kg to display units
          if (key === 'weight_target' && unit === 'imperial') {
            value = +(value * 2.20462).toFixed(1);
          }
          vals[key] = value.toString();
        });
        setGoals(prev => ({ ...prev, ...vals }));

        // Calculate BMR
        const weight = await window.electronAPI.getLatestWeight();
        if (profile?.date_of_birth && profile?.height_cm && profile?.gender && weight) {
          const age = calculateAge(profile.date_of_birth);
          const bmr = calculateBMR(weight.weight_kg, profile.height_cm, age, profile.gender);
          const tdee = calculateTDEE(bmr, profile.activity_level || 'moderate');
          setBmrData({ bmr, tdee });
        }
      } catch (err) {
        console.error('Goals load failed:', err);
      }
    };
    loadAll();
  }, []);


  const saveGoal = async (type: string, value: string) => {
    const num = parseFloat(value);
    if (isNaN(num) || num <= 0) return;

    // Convert weight goal from display to kg if needed
    let saveValue = num;
    if (type === 'weight_target' && unitSystem === 'imperial') {
      saveValue = num / 2.20462;
    }

    await window.electronAPI.setGoal(type, saveValue);
    toast.success('Goal saved!');
  };

  const applySuggestion = (calories: number) => {
    setGoals(prev => ({ ...prev, daily_calories: calories.toString() }));
    saveGoal('daily_calories', calories.toString());
  };

  const suggestions = bmrData ? getCalorieSuggestions(bmrData.tdee) : [];
  const weightUnit = unitSystem === 'imperial' ? 'lbs' : 'kg';

  return (
    <div className="p-6 max-w-2xl">
      <div className="mb-6 flex items-center gap-3">
        <Target size={24} className="text-purple-500" />
        <h1 className="text-2xl font-bold">Goals</h1>
      </div>

      {/* BMR Calculator */}
      <Card className="mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Calculator size={18} className="text-purple-500" />
          <h2 className="text-sm font-semibold uppercase text-[var(--muted)]">BMR / TDEE Calculator</h2>
        </div>
        {bmrData ? (
          <div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center p-3 rounded-lg bg-[var(--bg)]">
                <p className="text-xs text-[var(--muted)]">BMR (Base)</p>
                <p className="text-xl font-bold text-purple-400">{bmrData.bmr}</p>
                <p className="text-xs text-[var(--muted)]">cal/day</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-[var(--bg)]">
                <p className="text-xs text-[var(--muted)]">TDEE (Active)</p>
                <p className="text-xl font-bold text-purple-400">{bmrData.tdee}</p>
                <p className="text-xs text-[var(--muted)]">cal/day</p>
              </div>
            </div>
            <p className="text-xs text-[var(--muted)] mb-2">Calorie suggestions based on your TDEE:</p>
            <div className="space-y-1">
              {suggestions.map(s => (
                <button
                  key={s.label}
                  onClick={() => applySuggestion(s.calories)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 hover:bg-purple-500/10 transition-colors"
                >
                  <span className="text-sm">{s.label}</span>
                  <span className="text-sm font-semibold text-purple-400">{s.calories} cal</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-[var(--muted)]">
            Fill out your profile (Settings) and log your weight to see BMR/TDEE calculations
          </p>
        )}
      </Card>

      {/* Calorie Goal */}
      <Card className="mb-4">
        <h2 className="text-sm font-semibold uppercase text-[var(--muted)] mb-3">Daily Calorie Goal</h2>
        <div className="flex items-end gap-3">
          <Input
            label="Calories per day"
            type="number"
            value={goals.daily_calories}
            onChange={e => setGoals(p => ({ ...p, daily_calories: e.target.value }))}
            placeholder="2000"
          />
          <Button onClick={() => saveGoal('daily_calories', goals.daily_calories)} className="flex items-center gap-1">
            <Check size={16} /> Set
          </Button>
        </div>
      </Card>

      {/* Macro Goals */}
      <Card className="mb-4">
        <h2 className="text-sm font-semibold uppercase text-[var(--muted)] mb-3">Macro Targets (daily grams)</h2>
        <div className="grid grid-cols-3 gap-3 mb-3">
          <Input label="Protein (g)" type="number" value={goals.protein_g} onChange={e => setGoals(p => ({ ...p, protein_g: e.target.value }))} placeholder="150" />
          <Input label="Carbs (g)" type="number" value={goals.carbs_g} onChange={e => setGoals(p => ({ ...p, carbs_g: e.target.value }))} placeholder="200" />
          <Input label="Fat (g)" type="number" value={goals.fat_g} onChange={e => setGoals(p => ({ ...p, fat_g: e.target.value }))} placeholder="65" />
        </div>
        <div className="flex gap-2">
          <Button onClick={() => saveGoal('protein_g', goals.protein_g)} variant="secondary" className="text-xs">Save Protein</Button>
          <Button onClick={() => saveGoal('carbs_g', goals.carbs_g)} variant="secondary" className="text-xs">Save Carbs</Button>
          <Button onClick={() => saveGoal('fat_g', goals.fat_g)} variant="secondary" className="text-xs">Save Fat</Button>
        </div>
      </Card>

      {/* Weight Goal */}
      <Card className="mb-4">
        <h2 className="text-sm font-semibold uppercase text-[var(--muted)] mb-3">Weight Goal</h2>
        <div className="flex items-end gap-3">
          <Input
            label={`Target Weight (${weightUnit})`}
            type="number"
            value={goals.weight_target}
            onChange={e => setGoals(p => ({ ...p, weight_target: e.target.value }))}
            placeholder="165"
          />
          <Button onClick={() => saveGoal('weight_target', goals.weight_target)} className="flex items-center gap-1">
            <Check size={16} /> Set
          </Button>
        </div>
      </Card>

      {/* Exercise Goal */}
      <Card>
        <h2 className="text-sm font-semibold uppercase text-[var(--muted)] mb-3">Weekly Exercise Goal</h2>
        <div className="flex items-end gap-3">
          <Input
            label="Minutes per week"
            type="number"
            value={goals.exercise_weekly_minutes}
            onChange={e => setGoals(p => ({ ...p, exercise_weekly_minutes: e.target.value }))}
            placeholder="150"
          />
          <Button onClick={() => saveGoal('exercise_weekly_minutes', goals.exercise_weekly_minutes)} className="flex items-center gap-1">
            <Check size={16} /> Set
          </Button>
        </div>
      </Card>
    </div>
  );
}
