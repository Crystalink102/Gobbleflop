import { Utensils } from 'lucide-react';
import { Card } from '../components/ui';

export function FoodLogPage() {
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <Utensils size={24} className="text-purple-500" />
        <h1 className="text-2xl font-bold">Food Log</h1>
      </div>
      <Card className="flex items-center justify-center py-20 text-[var(--muted)]">
        Daily food diary with meal sections coming soon
      </Card>
    </div>
  );
}
