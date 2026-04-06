import { LayoutDashboard } from 'lucide-react';
import { Card } from '../components/ui';

export function DashboardPage() {
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <LayoutDashboard size={24} className="text-purple-500" />
        <h1 className="text-2xl font-bold">Dashboard</h1>
      </div>
      <Card className="flex items-center justify-center py-20 text-[var(--muted)]">
        Calorie summary, macro charts, and daily overview coming soon
      </Card>
    </div>
  );
}
