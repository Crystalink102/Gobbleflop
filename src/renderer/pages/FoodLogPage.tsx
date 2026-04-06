import { Utensils } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { useDate } from '../context/DateContext';
import { DateNavigator } from '../components/ui/DateNavigator';
import { MealSection } from '../components/food/MealSection';
import { AddFoodModal } from '../components/food/AddFoodModal';
import { MEALS, getDefaultMealType } from '../constants/meals';
import { toast } from 'sonner';
import type { MealType } from '../../shared/types';

export function FoodLogPage() {
  const { dateString } = useDate();
  const [entries, setEntries] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeMeal, setActiveMeal] = useState<MealType>(getDefaultMealType());

  const loadEntries = useCallback(async () => {
    const data = await window.electronAPI.getFoodLog(dateString);
    setEntries(data);
  }, [dateString]);

  useEffect(() => { loadEntries(); }, [loadEntries]);

  const handleDelete = async (id: number) => {
    await window.electronAPI.deleteFoodLogEntry(id);
    toast.success('Entry deleted');
    loadEntries();
  };

  const openAddModal = (meal: MealType) => {
    setActiveMeal(meal);
    setModalOpen(true);
  };

  // Group entries by meal type
  const grouped = MEALS.map(m => ({
    ...m,
    entries: entries.filter(e => e.meal_type === m.type),
  }));

  // Daily totals
  const totals = entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein: acc.protein + e.protein_g,
      carbs: acc.carbs + e.carbs_g,
      fat: acc.fat + e.fat_g,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 pb-0">
        <div className="mb-4 flex items-center gap-3">
          <Utensils size={24} className="text-purple-500" />
          <h1 className="text-2xl font-bold">Food Log</h1>
        </div>
        <DateNavigator />
      </div>

      {/* Meal sections */}
      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {grouped.map(meal => (
          <MealSection
            key={meal.type}
            label={meal.label}
            icon={meal.icon}
            entries={meal.entries}
            onAdd={() => openAddModal(meal.type)}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {/* Daily totals bar */}
      <div className="border-t border-[var(--border)] bg-[var(--bg-card)] px-6 py-3 flex items-center justify-between">
        <span className="text-sm font-semibold">Daily Total</span>
        <div className="flex gap-4 text-sm">
          <span className="font-bold text-purple-400">{Math.round(totals.calories)} cal</span>
          <span className="text-[var(--muted)]">P: {Math.round(totals.protein)}g</span>
          <span className="text-[var(--muted)]">C: {Math.round(totals.carbs)}g</span>
          <span className="text-[var(--muted)]">F: {Math.round(totals.fat)}g</span>
        </div>
      </div>

      {/* Add food modal */}
      <AddFoodModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        mealType={activeMeal}
        date={dateString}
        onFoodLogged={loadEntries}
      />
    </div>
  );
}
