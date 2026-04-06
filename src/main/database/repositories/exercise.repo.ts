import { getDb } from '../connection';
import { recomputeDailySummary } from './daily-summary.repo';

export interface ExerciseEntry {
  id: number;
  date: string;
  exercise_type: string;
  exercise_name: string;
  duration_minutes: number | null;
  calories_burned: number | null;
  distance_km: number | null;
  notes: string | null;
  created_at: string;
}

export type ExerciseInsert = Omit<ExerciseEntry, 'id' | 'created_at'>;

export function getExerciseByDate(date: string): ExerciseEntry[] {
  return getDb()
    .prepare('SELECT * FROM exercise_log WHERE date = ? ORDER BY created_at')
    .all(date) as ExerciseEntry[];
}

export function getExerciseByDateRange(startDate: string, endDate: string): ExerciseEntry[] {
  return getDb()
    .prepare('SELECT * FROM exercise_log WHERE date BETWEEN ? AND ? ORDER BY date, created_at')
    .all(startDate, endDate) as ExerciseEntry[];
}

export function addExercise(entry: ExerciseInsert): ExerciseEntry {
  const result = getDb().prepare(`
    INSERT INTO exercise_log (date, exercise_type, exercise_name, duration_minutes, calories_burned, distance_km, notes)
    VALUES (@date, @exercise_type, @exercise_name, @duration_minutes, @calories_burned, @distance_km, @notes)
  `).run(entry);
  recomputeDailySummary(entry.date);
  return getDb().prepare('SELECT * FROM exercise_log WHERE id = ?').get(result.lastInsertRowid) as ExerciseEntry;
}

export function deleteExercise(id: number): void {
  const entry = getDb().prepare('SELECT date FROM exercise_log WHERE id = ?').get(id) as { date: string } | undefined;
  getDb().prepare('DELETE FROM exercise_log WHERE id = ?').run(id);
  if (entry) recomputeDailySummary(entry.date);
}
