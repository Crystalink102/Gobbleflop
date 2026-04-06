import { useState } from 'react';
import { Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { FoodLogItem } from './FoodLogItem';

interface MealSectionProps {
  label: string;
  icon: string;
  entries: any[];
  onAdd: () => void;
  onDelete: (id: number) => void;
}

export function MealSection({ label, icon, entries, onAdd, onDelete }: MealSectionProps) {
  const [expanded, setExpanded] = useState(true);
  const totalCals = entries.reduce((sum, e) => sum + e.calories, 0);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between px-4 py-3 hover:bg-purple-500/5 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">{icon}</span>
          <span className="text-sm font-semibold">{label}</span>
          <span className="text-xs text-[var(--muted)]">({entries.length})</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-purple-400">{Math.round(totalCals)} cal</span>
          {expanded ? <ChevronUp size={16} className="text-[var(--muted)]" /> : <ChevronDown size={16} className="text-[var(--muted)]" />}
        </div>
      </button>

      {/* Entries */}
      {expanded && (
        <div className="border-t border-[var(--border)]">
          {entries.length === 0 ? (
            <p className="px-4 py-3 text-xs text-[var(--muted)]">No entries yet</p>
          ) : (
            <div className="divide-y divide-[var(--border)]/50">
              {entries.map(entry => (
                <FoodLogItem key={entry.id} entry={entry} onDelete={onDelete} />
              ))}
            </div>
          )}

          {/* Add button */}
          <button
            onClick={onAdd}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-xs font-medium text-purple-400 hover:bg-purple-500/10 transition-colors border-t border-[var(--border)]/50"
          >
            <Plus size={14} />
            Add Food
          </button>
        </div>
      )}
    </div>
  );
}
