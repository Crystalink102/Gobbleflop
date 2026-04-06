import { Target } from 'lucide-react';
import { Card } from '../components/ui';

export function GoalsPage() {
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <Target size={24} className="text-purple-500" />
        <h1 className="text-2xl font-bold">Goals</h1>
      </div>
      <Card className="flex items-center justify-center py-20 text-[var(--muted)]">
        Calorie goals, macro targets, and BMR calculator coming soon
      </Card>
    </div>
  );
}
