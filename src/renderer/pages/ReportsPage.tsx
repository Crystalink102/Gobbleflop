import { BarChart3 } from 'lucide-react';
import { Card } from '../components/ui';

export function ReportsPage() {
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <BarChart3 size={24} className="text-purple-500" />
        <h1 className="text-2xl font-bold">Reports</h1>
      </div>
      <Card className="flex items-center justify-center py-20 text-[var(--muted)]">
        Weekly and monthly nutrition reports coming soon
      </Card>
    </div>
  );
}
