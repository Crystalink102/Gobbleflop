import { getDb } from '../connection';
import { recomputeDailySummary } from './daily-summary.repo';

export interface FoodLogEntry {
  id: number;
  food_id: number | null;
  date: string;
  meal_type: string;
  food_name: string;
  servings: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number | null;
  sugar_g: number | null;
  sodium_mg: number | null;
  notes: string | null;
  logged_at: string;
  created_at: string;
}

export type FoodLogInsert = Omit<FoodLogEntry, 'id' | 'logged_at' | 'created_at'>;

export function getFoodLogByDate(date: string): FoodLogEntry[] {
  return getDb()
    .prepare('SELECT * FROM food_log WHERE date = ? ORDER BY meal_type, logged_at')
    .all(date) as FoodLogEntry[];
}

export function addFoodLogEntry(entry: FoodLogInsert): FoodLogEntry {
  const result = getDb().prepare(`
    INSERT INTO food_log (food_id, date, meal_type, food_name, servings, calories, protein_g, carbs_g, fat_g, fiber_g, sugar_g, sodium_mg, notes)
    VALUES (@food_id, @date, @meal_type, @food_name, @servings, @calories, @protein_g, @carbs_g, @fat_g, @fiber_g, @sugar_g, @sodium_mg, @notes)
  `).run(entry);
  recomputeDailySummary(entry.date);
  return getDb().prepare('SELECT * FROM food_log WHERE id = ?').get(result.lastInsertRowid) as FoodLogEntry;
}

export function updateFoodLogEntry(id: number, data: Partial<FoodLogEntry>): FoodLogEntry {
  const entry = getDb().prepare('SELECT * FROM food_log WHERE id = ?').get(id) as FoodLogEntry | undefined;
  if (!entry) throw new Error(`Food log entry ${id} not found`);
  const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at' && k !== 'logged_at');
  if (fields.length === 0) return entry;
  const sets = fields.map(f => `${f} = @${f}`).join(', ');
  getDb().prepare(`UPDATE food_log SET ${sets} WHERE id = @id`).run({ ...data, id });
  // Recompute both old and new date summaries when date changes
  if (data.date && data.date !== entry.date) recomputeDailySummary(entry.date);
  recomputeDailySummary(data.date || entry.date);
  return getDb().prepare('SELECT * FROM food_log WHERE id = ?').get(id) as FoodLogEntry;
}

export function getAllFoodLogs(): FoodLogEntry[] {
  return getDb().prepare('SELECT * FROM food_log ORDER BY date, meal_type, logged_at').all() as FoodLogEntry[];
}

export function deleteFoodLogEntry(id: number): void {
  const entry = getDb().prepare('SELECT date FROM food_log WHERE id = ?').get(id) as { date: string } | undefined;
  getDb().prepare('DELETE FROM food_log WHERE id = ?').run(id);
  if (entry) recomputeDailySummary(entry.date);
}

export function getDailyTotals(date: string) {
  return getDb().prepare(`
    SELECT
      COALESCE(SUM(calories), 0) as total_calories,
      COALESCE(SUM(protein_g), 0) as total_protein,
      COALESCE(SUM(carbs_g), 0) as total_carbs,
      COALESCE(SUM(fat_g), 0) as total_fat
    FROM food_log WHERE date = ?
  `).get(date);
}
