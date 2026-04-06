import { Settings } from 'lucide-react';
import { Card } from '../components/ui';
import { ThemeToggle } from '../components/ui/ThemeToggle';

export function SettingsPage() {
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <Settings size={24} className="text-purple-500" />
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      <Card className="mb-4">
        <h2 className="mb-3 text-sm font-semibold uppercase text-[var(--muted)]">Appearance</h2>
        <div className="flex items-center justify-between">
          <span className="text-sm">Theme</span>
          <ThemeToggle />
        </div>
      </Card>

      <Card className="text-[var(--muted)]">
        Profile, units, and data management coming soon
      </Card>
    </div>
  );
}
