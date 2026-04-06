import { Settings, Save, Download, Info } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Card, Button, Input } from '../components/ui';
import { ThemeToggle } from '../components/ui/ThemeToggle';

interface ProfileData {
  display_name: string;
  date_of_birth: string;
  gender: string;
  height_cm: string;
  activity_level: string;
  unit_system: string;
}

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Sedentary (desk job, little exercise)' },
  { value: 'light', label: 'Light (exercise 1-3 days/week)' },
  { value: 'moderate', label: 'Moderate (exercise 3-5 days/week)' },
  { value: 'active', label: 'Active (hard exercise 6-7 days/week)' },
  { value: 'very_active', label: 'Very Active (athlete / physical job)' },
];

export function SettingsPage() {
  const [form, setForm] = useState<ProfileData>({
    display_name: '',
    date_of_birth: '',
    gender: '',
    height_cm: '',
    activity_level: 'moderate',
    unit_system: 'imperial',
  });

  useEffect(() => {
    window.electronAPI.getProfile().then((p: any) => {
      if (p) setForm({
        display_name: p.display_name || '',
        date_of_birth: p.date_of_birth || '',
        gender: p.gender || '',
        height_cm: p.height_cm?.toString() || '',
        activity_level: p.activity_level || 'moderate',
        unit_system: p.unit_system || 'imperial',
      });
    });
  }, []);

  const update = (key: keyof ProfileData, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const save = async () => {
    await window.electronAPI.updateProfile({
      display_name: form.display_name || null,
      date_of_birth: form.date_of_birth || null,
      gender: form.gender || null,
      height_cm: form.height_cm ? parseFloat(form.height_cm) : null,
      activity_level: form.activity_level,
      unit_system: form.unit_system,
    });
    toast.success('Profile saved!');
  };

  const exportData = async () => {
    try {
      const [foodLog, weights, exercises, goals, profile] = await Promise.all([
        window.electronAPI.getAllFoodLogs(),
        window.electronAPI.getWeightLog(9999),
        window.electronAPI.getExerciseRange('2000-01-01', '2099-12-31'),
        window.electronAPI.getActiveGoals(),
        window.electronAPI.getProfile(),
      ]);

      const data = { profile, foodLog, weights, exercises, goals, exportedAt: new Date().toISOString() };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gobbleflop-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Data exported!');
    } catch {
      toast.error('Export failed');
    }
  };

  return (
    <div className="p-6 max-w-2xl">
      <div className="mb-6 flex items-center gap-3">
        <Settings size={24} className="text-purple-500" />
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      {/* Appearance */}
      <Card className="mb-4">
        <h2 className="mb-3 text-sm font-semibold uppercase text-[var(--muted)]">Appearance</h2>
        <div className="flex items-center justify-between">
          <span className="text-sm">Theme</span>
          <ThemeToggle />
        </div>
      </Card>

      {/* Profile */}
      <Card className="mb-4">
        <h2 className="mb-4 text-sm font-semibold uppercase text-[var(--muted)]">Profile</h2>
        <div className="flex flex-col gap-3">
          <Input label="Display Name" value={form.display_name} onChange={e => update('display_name', e.target.value)} placeholder="Your name" />
          <Input label="Date of Birth" type="date" value={form.date_of_birth} onChange={e => update('date_of_birth', e.target.value)} />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-[var(--muted)]">Gender</label>
            <select value={form.gender} onChange={e => update('gender', e.target.value)} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-purple-500">
              <option value="">Select...</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <Input label="Height (cm)" type="number" value={form.height_cm} onChange={e => update('height_cm', e.target.value)} placeholder="170" />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-[var(--muted)]">Activity Level</label>
            <select value={form.activity_level} onChange={e => update('activity_level', e.target.value)} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-purple-500">
              {ACTIVITY_LEVELS.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
            </select>
          </div>
        </div>
      </Card>

      {/* Units */}
      <Card className="mb-4">
        <h2 className="mb-3 text-sm font-semibold uppercase text-[var(--muted)]">Units</h2>
        <div className="flex gap-2">
          {(['imperial', 'metric'] as const).map(unit => (
            <button key={unit} onClick={() => update('unit_system', unit)} className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${form.unit_system === unit ? 'bg-purple-600 text-white' : 'bg-[var(--bg)] text-[var(--muted)] border border-[var(--border)] hover:text-[var(--text)]'}`}>
              {unit === 'imperial' ? 'Imperial (lbs, ft)' : 'Metric (kg, cm)'}
            </button>
          ))}
        </div>
      </Card>

      {/* Data */}
      <Card className="mb-4">
        <h2 className="mb-3 text-sm font-semibold uppercase text-[var(--muted)]">Data</h2>
        <Button variant="secondary" onClick={exportData} className="flex items-center gap-2">
          <Download size={16} /> Export All Data (JSON)
        </Button>
      </Card>

      {/* About */}
      <Card className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Info size={16} className="text-purple-500" />
          <h2 className="text-sm font-semibold uppercase text-[var(--muted)]">About</h2>
        </div>
        <p className="text-sm text-[var(--muted)]">Gobbleflop v1.0.0</p>
        <p className="text-xs text-[var(--muted)] mt-1">Desktop calorie tracking app. Built with Electron + React.</p>
      </Card>

      {/* Save */}
      <Button onClick={save} className="flex items-center gap-2">
        <Save size={16} /> Save Profile
      </Button>
    </div>
  );
}
