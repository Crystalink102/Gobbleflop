import { useState, useEffect, useCallback } from 'react';
import { Search, Star, Clock, Globe, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Modal, Button, Input } from '../ui';
import type { MealType } from '../../../shared/types';
import { MEALS } from '../../constants/meals';

interface AddFoodModalProps {
  open: boolean;
  onClose: () => void;
  mealType: MealType;
  date: string;
  onFoodLogged: () => void;
}

type Tab = 'search' | 'manual';

interface FoodResult {
  id?: number;
  name: string;
  brand?: string;
  serving_size: number;
  serving_unit: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g?: number;
  sugar_g?: number;
  sodium_mg?: number;
  source: string;
  external_id?: string;
  is_favorite?: number;
}

export function AddFoodModal({ open, onClose, mealType, date, onFoodLogged }: AddFoodModalProps) {
  const [tab, setTab] = useState<Tab>('search');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FoodResult[]>([]);
  const [favorites, setFavorites] = useState<FoodResult[]>([]);
  const [recentFoods, setRecentFoods] = useState<FoodResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<MealType>(mealType);
  const [servings, setServings] = useState('1');

  // Manual entry form
  const [manual, setManual] = useState({
    name: '', calories: '', protein_g: '', carbs_g: '', fat_g: '',
    serving_size: '1', serving_unit: 'serving',
  });

  // Load favorites and recent on open
  useEffect(() => {
    if (!open) return;
    setSelectedMeal(mealType);
    setTab('search');
    setQuery('');
    setResults([]);
    setServings('1');
    setSearching(false);
    setManual({ name: '', calories: '', protein_g: '', carbs_g: '', fat_g: '', serving_size: '1', serving_unit: 'serving' });
    window.electronAPI.getFavorites().then(setFavorites).catch(() => {});
    window.electronAPI.getRecentFoods().then(setRecentFoods).catch(() => {});
  }, [open, mealType]);

  // Debounced search
  useEffect(() => {
    if (!query.trim() || tab !== 'search') { setResults([]); setSearching(false); return; }
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const local = await window.electronAPI.searchFoods(query);
        const api = await window.electronAPI.searchFoodApi(query);
        const localNames = new Set((local || []).map((f: FoodResult) => f.name.toLowerCase()));
        const merged = [...(local || []), ...(api || []).filter((f: FoodResult) => !localNames.has(f.name.toLowerCase()))];
        setResults(merged);
      } catch (err) {
        console.error('Food search failed:', err);
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [query, tab]);

  const logFood = useCallback(async (food: FoodResult) => {
    const mult = parseFloat(servings) || 1;

    // If food came from API and doesn't have an id, save it locally first
    let foodId = food.id;
    if (!foodId && food.source === 'usda') {
      const saved = await window.electronAPI.createFood({
        ...food, is_favorite: 0,
      });
      foodId = saved.id;
    }

    await window.electronAPI.addFoodLogEntry({
      food_id: foodId || null,
      date,
      meal_type: selectedMeal,
      food_name: food.name,
      servings: mult,
      calories: food.calories * mult,
      protein_g: food.protein_g * mult,
      carbs_g: food.carbs_g * mult,
      fat_g: food.fat_g * mult,
      fiber_g: (food.fiber_g || 0) * mult,
      sugar_g: (food.sugar_g || 0) * mult,
      sodium_mg: (food.sodium_mg || 0) * mult,
      notes: null,
    });

    onFoodLogged();
    onClose();
  }, [date, selectedMeal, servings, onFoodLogged, onClose]);

  const logManual = async () => {
    const mult = parseFloat(manual.serving_size) || 1;
    if (!manual.name.trim()) {
      toast.error('Food name is required');
      return;
    }

    const cals = parseFloat(manual.calories) || 0;
    const pro = parseFloat(manual.protein_g) || 0;
    const carb = parseFloat(manual.carbs_g) || 0;
    const fat = parseFloat(manual.fat_g) || 0;

    // Save as a custom food (per-serving values)
    const food = await window.electronAPI.createFood({
      name: manual.name,
      brand: null,
      serving_size: 1,
      serving_unit: manual.serving_unit,
      calories: cals,
      protein_g: pro,
      carbs_g: carb,
      fat_g: fat,
      fiber_g: 0, sugar_g: 0, sodium_mg: 0,
      is_favorite: 0, source: 'manual', external_id: null,
    });

    // Apply serving multiplier to logged entry
    await window.electronAPI.addFoodLogEntry({
      food_id: food.id,
      date,
      meal_type: selectedMeal,
      food_name: food.name,
      servings: mult,
      calories: cals * mult,
      protein_g: pro * mult,
      carbs_g: carb * mult,
      fat_g: fat * mult,
      fiber_g: 0, sugar_g: 0, sodium_mg: 0,
      notes: null,
    });

    onFoodLogged();
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Add Food">
      {/* Meal selector */}
      <div className="flex gap-1 mb-3">
        {MEALS.map(m => (
          <button
            key={m.type}
            onClick={() => setSelectedMeal(m.type)}
            className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${
              selectedMeal === m.type ? 'bg-purple-600 text-white' : 'bg-[var(--bg-card)] text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            {m.icon} {m.label}
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-3 rounded-lg bg-[var(--bg-card)] p-1">
        <button
          onClick={() => setTab('search')}
          className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            tab === 'search' ? 'bg-purple-600 text-white' : 'text-[var(--muted)]'
          }`}
        >
          <Search size={12} className="inline mr-1" /> Search
        </button>
        <button
          onClick={() => setTab('manual')}
          className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            tab === 'manual' ? 'bg-purple-600 text-white' : 'text-[var(--muted)]'
          }`}
        >
          <Plus size={12} className="inline mr-1" /> Manual
        </button>
      </div>

      {tab === 'search' ? (
        <>
          {/* Search input */}
          <div className="relative mb-3">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search foods..."
              autoFocus
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] pl-9 pr-3 py-2 text-sm text-[var(--text)] outline-none focus:border-purple-500"
            />
          </div>

          {/* Servings */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs text-[var(--muted)]">Servings:</span>
            {['0.5', '1', '1.5', '2'].map(s => (
              <button
                key={s}
                onClick={() => setServings(s)}
                className={`rounded px-2 py-1 text-xs transition-colors ${
                  servings === s ? 'bg-purple-600 text-white' : 'bg-[var(--bg-card)] text-[var(--muted)]'
                }`}
              >
                {s}
              </button>
            ))}
            <input
              value={servings}
              onChange={e => setServings(e.target.value)}
              type="number"
              step="0.1"
              min="0.1"
              className="w-16 rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs text-center text-[var(--text)] outline-none focus:border-purple-500"
            />
          </div>

          {/* Results */}
          <div className="max-h-64 overflow-y-auto space-y-1">
            {/* Favorites */}
            {!query && favorites.length > 0 && (
              <>
                <p className="text-xs font-semibold text-[var(--muted)] flex items-center gap-1 px-1">
                  <Star size={12} /> Favorites
                </p>
                {favorites.map(f => (
                  <FoodResultRow key={`fav-${f.id}`} food={f} onSelect={logFood} />
                ))}
              </>
            )}

            {/* Recent */}
            {!query && recentFoods.length > 0 && (
              <>
                <p className="text-xs font-semibold text-[var(--muted)] flex items-center gap-1 px-1 mt-2">
                  <Clock size={12} /> Recent
                </p>
                {recentFoods.map(f => (
                  <FoodResultRow key={`rec-${f.id}`} food={f} onSelect={logFood} />
                ))}
              </>
            )}

            {/* Search results */}
            {query && (
              searching ? (
                <p className="text-xs text-[var(--muted)] text-center py-4">Searching...</p>
              ) : results.length === 0 ? (
                <p className="text-xs text-[var(--muted)] text-center py-4">No results found</p>
              ) : (
                results.map((f, i) => (
                  <FoodResultRow key={`res-${f.external_id || i}`} food={f} onSelect={logFood} />
                ))
              )
            )}

            {/* Empty state */}
            {!query && favorites.length === 0 && recentFoods.length === 0 && (
              <p className="text-xs text-[var(--muted)] text-center py-4">
                Search for a food or switch to Manual entry
              </p>
            )}
          </div>
        </>
      ) : (
        /* Manual entry */
        <div className="flex flex-col gap-2">
          <Input label="Food Name" value={manual.name} onChange={e => setManual(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Chicken Breast" />
          <div className="grid grid-cols-2 gap-2">
            <Input label="Calories" type="number" value={manual.calories} onChange={e => setManual(p => ({ ...p, calories: e.target.value }))} placeholder="0" />
            <Input label="Protein (g)" type="number" value={manual.protein_g} onChange={e => setManual(p => ({ ...p, protein_g: e.target.value }))} placeholder="0" />
            <Input label="Carbs (g)" type="number" value={manual.carbs_g} onChange={e => setManual(p => ({ ...p, carbs_g: e.target.value }))} placeholder="0" />
            <Input label="Fat (g)" type="number" value={manual.fat_g} onChange={e => setManual(p => ({ ...p, fat_g: e.target.value }))} placeholder="0" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input label="Serving Size" type="number" value={manual.serving_size} onChange={e => setManual(p => ({ ...p, serving_size: e.target.value }))} />
            <Input label="Serving Unit" value={manual.serving_unit} onChange={e => setManual(p => ({ ...p, serving_unit: e.target.value }))} placeholder="serving" />
          </div>
          <Button variant="accent" onClick={logManual} className="mt-2">
            Log Food
          </Button>
        </div>
      )}
    </Modal>
  );
}

// Individual food result row
function FoodResultRow({ food, onSelect }: { food: FoodResult; onSelect: (f: FoodResult) => void }) {
  return (
    <button
      onClick={() => onSelect(food)}
      className="flex w-full items-center justify-between rounded-lg px-3 py-2 hover:bg-purple-500/10 transition-colors text-left"
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{food.name}</p>
        {food.brand && <p className="text-xs text-[var(--muted)]">{food.brand}</p>}
        <p className="text-xs text-[var(--muted)]">
          P: {Math.round(food.protein_g)}g · C: {Math.round(food.carbs_g)}g · F: {Math.round(food.fat_g)}g
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-purple-400">{Math.round(food.calories)} cal</span>
        {food.source === 'usda' && <Globe size={12} className="text-[var(--muted)]" />}
      </div>
    </button>
  );
}
