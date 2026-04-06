import { Trash2 } from 'lucide-react';

interface FoodLogItemProps {
  entry: {
    id: number;
    food_name: string;
    servings: number;
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  };
  onDelete: (id: number) => void;
}

export function FoodLogItem({ entry, onDelete }: FoodLogItemProps) {
  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-purple-500/5 transition-colors group">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium truncate">{entry.food_name}</span>
          {entry.servings !== 1 && (
            <span className="text-xs text-[var(--muted)]">x{entry.servings}</span>
          )}
        </div>
        <div className="flex gap-3 text-xs text-[var(--muted)]">
          <span>P: {Math.round(entry.protein_g)}g</span>
          <span>C: {Math.round(entry.carbs_g)}g</span>
          <span>F: {Math.round(entry.fat_g)}g</span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-purple-400">
          {Math.round(entry.calories)} cal
        </span>
        <button
          onClick={() => onDelete(entry.id)}
          className="opacity-0 group-hover:opacity-100 rounded p-1 text-red-400 hover:bg-red-500/10 transition-all"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
