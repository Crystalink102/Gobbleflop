import { Scale } from 'lucide-react';
import { Card } from '../components/ui';

export function WeightPage() {
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <Scale size={24} className="text-purple-500" />
        <h1 className="text-2xl font-bold">Weight</h1>
      </div>
      <Card className="flex items-center justify-center py-20 text-[var(--muted)]">
        Weight tracking with charts and history coming soon
      </Card>
    </div>
  );
}
