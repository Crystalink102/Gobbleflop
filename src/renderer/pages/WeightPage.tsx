import { Scale, Plus, Trash2 } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { format, subDays, subMonths, subYears, parseISO } from 'date-fns';
import { toast } from 'sonner';
import { Card, Button, Input } from '../components/ui';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { useTheme } from '../context/ThemeContext';

type TimeRange = '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL';

const RANGES: TimeRange[] = ['1W', '1M', '3M', '6M', '1Y', 'ALL'];

function getRangeStart(range: TimeRange): string {
  const now = new Date();
  switch (range) {
    case '1W': return format(subDays(now, 7), 'yyyy-MM-dd');
    case '1M': return format(subMonths(now, 1), 'yyyy-MM-dd');
    case '3M': return format(subMonths(now, 3), 'yyyy-MM-dd');
    case '6M': return format(subMonths(now, 6), 'yyyy-MM-dd');
    case '1Y': return format(subYears(now, 1), 'yyyy-MM-dd');
    case 'ALL': return '2000-01-01';
  }
}

export function WeightPage() {
  const { isDark } = useTheme();
  const [entries, setEntries] = useState<any[]>([]);
  const [range, setRange] = useState<TimeRange>('1M');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [weight, setWeight] = useState('');
  const [notes, setNotes] = useState('');
  const [goalWeight, setGoalWeight] = useState<number | null>(null);
  const [unitSystem, setUnitSystem] = useState('imperial');

  const loadData = useCallback(async () => {
    const start = getRangeStart(range);
    const end = format(new Date(), 'yyyy-MM-dd');
    const data = await window.electronAPI.getWeightRange(start, end);
    setEntries(data);
    const goal = await window.electronAPI.getGoal('weight_target');
    if (goal) setGoalWeight(goal.target_value);
    const profile = await window.electronAPI.getProfile();
    if (profile) setUnitSystem(profile.unit_system || 'imperial');
  }, [range]);

  useEffect(() => { loadData(); }, [loadData]);

  const addEntry = async () => {
    if (!weight) return;
    let weightKg = parseFloat(weight);
    if (isNaN(weightKg) || weightKg <= 0) return;
    if (unitSystem === 'imperial') weightKg = weightKg / 2.20462;
    await window.electronAPI.addWeight(date, Math.round(weightKg * 10) / 10, notes || undefined);
    toast.success('Weight logged!');
    setWeight('');
    setNotes('');
    loadData();
  };

  const deleteEntry = async (id: number) => {
    await window.electronAPI.deleteWeight(id);
    toast.success('Entry deleted');
    loadData();
  };

  const displayWeight = (kg: number) =>
    unitSystem === 'imperial' ? (kg * 2.20462).toFixed(1) : kg.toFixed(1);

  const weightUnit = unitSystem === 'imperial' ? 'lbs' : 'kg';

  // Chart data
  const chartData = entries.map(e => ({
    date: format(parseISO(e.date), 'MMM d'),
    weight: unitSystem === 'imperial' ? +(e.weight_kg * 2.20462).toFixed(1) : e.weight_kg,
  }));

  const goalDisplay = goalWeight
    ? (unitSystem === 'imperial' ? +(goalWeight * 2.20462).toFixed(1) : goalWeight)
    : null;

  // Stats
  const current = entries[entries.length - 1];
  const first = entries[0];
  const change = current && first ? current.weight_kg - first.weight_kg : 0;

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center gap-3">
        <Scale size={24} className="text-purple-500" />
        <h1 className="text-2xl font-bold">Weight</h1>
      </div>

      {/* Entry form */}
      <Card className="mb-4">
        <div className="flex items-end gap-3">
          <Input label="Date" type="date" value={date} onChange={e => setDate(e.target.value)} />
          <Input label={`Weight (${weightUnit})`} type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="0" />
          <Input label="Notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional" className="flex-1" />
          <Button variant="accent" onClick={addEntry} className="flex items-center gap-1">
            <Plus size={16} /> Log
          </Button>
        </div>
      </Card>

      {/* Chart */}
      <Card className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Weight Trend</h2>
          <div className="flex gap-1">
            {RANGES.map(r => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                  range === r ? 'bg-purple-600 text-white' : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {chartData.length < 2 ? (
          <p className="text-sm text-[var(--muted)] text-center py-10">Log at least 2 entries to see the trend</p>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#2a2a2a' : '#e5e5e5'} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: isDark ? '#9ca3af' : '#6b7280' }} />
              <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: isDark ? '#9ca3af' : '#6b7280' }} />
              <Tooltip
                contentStyle={{
                  background: isDark ? '#1a1a1a' : '#fff',
                  border: `1px solid ${isDark ? '#2a2a2a' : '#e5e5e5'}`,
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Line type="monotone" dataKey="weight" stroke="#a855f7" strokeWidth={2} dot={{ fill: '#a855f7', r: 3 }} />
              {goalDisplay && (
                <ReferenceLine y={goalDisplay} stroke="#eab308" strokeDasharray="5 5" label={{ value: `Goal: ${goalDisplay}`, fill: '#eab308', fontSize: 11 }} />
              )}
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* Stats */}
      {current && (
        <Card className="mb-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-xs text-[var(--muted)]">Current</p>
              <p className="text-lg font-bold text-purple-400">{displayWeight(current.weight_kg)} {weightUnit}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--muted)]">Change</p>
              <p className={`text-lg font-bold ${change < 0 ? 'text-green-400' : change > 0 ? 'text-red-400' : 'text-[var(--muted)]'}`}>
                {change > 0 ? '+' : ''}{displayWeight(Math.abs(change))} {weightUnit}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--muted)]">Entries</p>
              <p className="text-lg font-bold">{entries.length}</p>
            </div>
          </div>
        </Card>
      )}

      {/* History */}
      <Card>
        <h2 className="text-sm font-semibold mb-3">History</h2>
        {entries.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">No weight entries yet</p>
        ) : (
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {[...entries].reverse().map(e => (
              <div key={e.id} className="flex items-center justify-between py-2 px-2 rounded hover:bg-purple-500/5 group">
                <div>
                  <span className="text-sm font-medium">{format(parseISO(e.date), 'MMM d, yyyy')}</span>
                  {e.notes && <span className="text-xs text-[var(--muted)] ml-2">— {e.notes}</span>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-purple-400">{displayWeight(e.weight_kg)} {weightUnit}</span>
                  <button onClick={() => deleteEntry(e.id)} className="opacity-0 group-hover:opacity-100 text-red-400 hover:bg-red-500/10 rounded p-1">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
