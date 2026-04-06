import { getDb } from '../connection';

export interface DailySummary {
  date: string;
  total_calories: number;
  total_protein_g: number;
  total_carbs_g: number;
  total_fat_g: number;
  exercise_calories: number;
  exercise_minutes: number;
  net_calories: number;
  updated_at: string;
}

export function recomputeDailySummary(date: string): void {
  const db = getDb();

  const food = db.prepare(`
    SELECT COALESCE(SUM(calories),0) as cal, COALESCE(SUM(protein_g),0) as pro,
           COALESCE(SUM(carbs_g),0) as carb, COALESCE(SUM(fat_g),0) as fat
    FROM food_log WHERE date = ?
  `).get(date) as any;

  const exercise = db.prepare(`
    SELECT COALESCE(SUM(calories_burned),0) as cal, COALESCE(SUM(duration_minutes),0) as min
    FROM exercise_log WHERE date = ?
  `).get(date) as any;

  db.prepare(`
    INSERT INTO daily_summary (date, total_calories, total_protein_g, total_carbs_g, total_fat_g, exercise_calories, exercise_minutes, net_calories)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(date) DO UPDATE SET
      total_calories = excluded.total_calories, total_protein_g = excluded.total_protein_g,
      total_carbs_g = excluded.total_carbs_g, total_fat_g = excluded.total_fat_g,
      exercise_calories = excluded.exercise_calories, exercise_minutes = excluded.exercise_minutes,
      net_calories = excluded.net_calories, updated_at = datetime('now')
  `).run(date, food.cal, food.pro, food.carb, food.fat, exercise.cal, exercise.min, food.cal - exercise.cal);
}

export function getDailySummary(date: string): DailySummary | undefined {
  return getDb()
    .prepare('SELECT * FROM daily_summary WHERE date = ?')
    .get(date) as DailySummary | undefined;
}

export function getSummaryRange(startDate: string, endDate: string): DailySummary[] {
  return getDb()
    .prepare('SELECT * FROM daily_summary WHERE date BETWEEN ? AND ? ORDER BY date')
    .all(startDate, endDate) as DailySummary[];
}
