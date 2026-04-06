import { Dumbbell, Plus, Trash2 } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { format, parseISO } from 'date-fns';
import { toast } from 'sonner';
import { useDate } from '../context/DateContext';
import { DateNavigator } from '../components/ui/DateNavigator';
import { Card, Button, Input } from '../components/ui';
import { EXERCISE_TYPES, estimateCalories } from '../constants/exercises';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTheme } from '../context/ThemeContext';

export function ExercisePage() {
  const { dateString, isCurrentDay, selectedDate } = useDate();
  const { isDark } = useTheme();
  const [entries, setEntries] = useState<any[]>([]);
  const [weekData, setWeekData] = useState<any[]>([]);
  const [userWeight, setUserWeight] = useState(70);

  // Form state
  const [form, setForm] = useState({
    exercise_type: 'running',
    exercise_name: '',
    duration_minutes: '',
    calories_burned: '',
    distance_km: '',
    notes: '',
  });

  const loadData = useCallback(async () => {
    const data = await window.electronAPI.getExerciseByDate(dateString);
    setEntries(data);

    // Load week data for chart
    const end = dateString;
    const baseDate = parseISO(dateString);
    const start = format(new Date(baseDate.getTime() - 6 * 86400000), 'yyyy-MM-dd');
    const weekEntries = await window.electronAPI.getExerciseRange(start, end);

    // Group by date for chart
    const byDate: Record<string, number> = {};
    for (let i = 0; i < 7; i++) {
      const d = format(new Date(baseDate.getTime() - (6 - i) * 86400000), 'yyyy-MM-dd');
      byDate[d] = 0;
    }
    (weekEntries || []).forEach((e: any) => {
      if (byDate[e.date] !== undefined) byDate[e.date] += e.duration_minutes || 0;
    });
    setWeekData(Object.entries(byDate).map(([d, min]) => ({
      date: format(parseISO(d), 'EEE'),
      minutes: min,
    })));

    // Get user weight for calorie estimation
    const latest = await window.electronAPI.getLatestWeight();
    if (latest) setUserWeight(latest.weight_kg);
  }, [dateString]);

  useEffect(() => { loadData(); }, [loadData]);

  // Auto-estimate calories when type or duration changes
  useEffect(() => {
    const dur = parseFloat(form.duration_minutes);
    if (dur > 0) {
      const est = estimateCalories(form.exercise_type, dur, userWeight);
      setForm(prev => ({ ...prev, calories_burned: est.toString() }));
    }
  }, [form.exercise_type, form.duration_minutes, userWeight]);

  const addExercise = async () => {
    if (!form.exercise_name.trim() && !form.exercise_type) return;
    const type = EXERCISE_TYPES.find(e => e.value === form.exercise_type);

    await window.electronAPI.addExercise({
      date: dateString,
      exercise_type: form.exercise_type,
      exercise_name: form.exercise_name || type?.label || 'Exercise',
      duration_minutes: parseFloat(form.duration_minutes) || null,
      calories_burned: parseFloat(form.calories_burned) || null,
      distance_km: parseFloat(form.distance_km) || null,
      notes: form.notes || null,
    });

    toast.success('Exercise logged!');
    setForm({ exercise_type: 'running', exercise_name: '', duration_minutes: '', calories_burned: '', distance_km: '', notes: '' });
    loadData();
  };

  const deleteEntry = async (id: number) => {
    await window.electronAPI.deleteExercise(id);
    toast.success('Exercise deleted');
    loadData();
  };

  const totalMinutes = entries.reduce((s, e) => s + (e.duration_minutes || 0), 0);
  const totalCalories = entries.reduce((s, e) => s + (e.calories_burned || 0), 0);

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center gap-3">
        <Dumbbell size={24} className="text-purple-500" />
        <h1 className="text-2xl font-bold">Exercise</h1>
      </div>
      <div className="mb-4"><DateNavigator /></div>

      {/* Log form */}
      <Card className="mb-4">
        <h2 className="text-sm font-semibold mb-3">Log Exercise</h2>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-[var(--muted)]">Type</label>
            <select
              value={form.exercise_type}
              onChange={e => setForm(p => ({ ...p, exercise_type: e.target.value }))}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-purple-500"
            >
              {EXERCISE_TYPES.map(t => (
                <option key={t.value} value={t.value}>{t.icon} {t.label}</option>
              ))}
            </select>
          </div>
          <Input label="Name" value={form.exercise_name} onChange={e => setForm(p => ({ ...p, exercise_name: e.target.value }))} placeholder="Morning Run" />
          <Input label="Duration (min)" type="number" value={form.duration_minutes} onChange={e => setForm(p => ({ ...p, duration_minutes: e.target.value }))} placeholder="30" />
          <Input label="Calories Burned" type="number" value={form.calories_burned} onChange={e => setForm(p => ({ ...p, calories_burned: e.target.value }))} placeholder="Auto-estimated" />
          <Input label="Distance (km)" type="number" value={form.distance_km} onChange={e => setForm(p => ({ ...p, distance_km: e.target.value }))} placeholder="Optional" />
          <Input label="Notes" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="Optional" />
        </div>
        <Button variant="accent" onClick={addExercise} className="flex items-center gap-1">
          <Plus size={16} /> Log Exercise
        </Button>
      </Card>

      {/* Weekly chart */}
      <Card className="mb-4">
        <h2 className="text-sm font-semibold mb-3">This Week (minutes)</h2>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={weekData}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#2a2a2a' : '#e5e5e5'} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: isDark ? '#9ca3af' : '#6b7280' }} />
            <YAxis tick={{ fontSize: 11, fill: isDark ? '#9ca3af' : '#6b7280' }} />
            <Tooltip contentStyle={{ background: isDark ? '#1a1a1a' : '#fff', border: `1px solid ${isDark ? '#2a2a2a' : '#e5e5e5'}`, borderRadius: 8, fontSize: 12 }} />
            <Bar dataKey="minutes" fill="#a855f7" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Today's summary + entries */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">{isCurrentDay ? "Today's Exercise" : format(selectedDate, 'MMM d') + ' Exercise'}</h2>
          <div className="flex gap-3 text-xs text-[var(--muted)]">
            <span>{Math.round(totalMinutes)} min</span>
            <span className="text-purple-400 font-medium">{Math.round(totalCalories)} cal burned</span>
          </div>
        </div>
        {entries.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">No exercises logged {isCurrentDay ? 'today' : 'this day'}</p>
        ) : (
          <div className="space-y-1">
            {entries.map(e => {
              const type = EXERCISE_TYPES.find(t => t.value === e.exercise_type);
              return (
                <div key={e.id} className="flex items-center justify-between py-2 px-2 rounded hover:bg-purple-500/5 group">
                  <div className="flex items-center gap-2">
                    <span>{type?.icon || '💪'}</span>
                    <div>
                      <p className="text-sm font-medium">{e.exercise_name}</p>
                      <p className="text-xs text-[var(--muted)]">
                        {e.duration_minutes && `${e.duration_minutes} min`}
                        {e.distance_km && ` · ${e.distance_km} km`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {e.calories_burned && <span className="text-sm font-semibold text-purple-400">{Math.round(e.calories_burned)} cal</span>}
                    <button onClick={() => deleteEntry(e.id)} className="opacity-0 group-hover:opacity-100 text-red-400 hover:bg-red-500/10 rounded p-1">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
