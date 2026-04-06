import { getDb } from '../connection';

export interface WeightEntry {
  id: number;
  date: string;
  weight_kg: number;
  notes: string | null;
  created_at: string;
}

export function getWeightLog(limit = 365): WeightEntry[] {
  return getDb()
    .prepare('SELECT * FROM weight_log ORDER BY date DESC LIMIT ?')
    .all(limit) as WeightEntry[];
}

export function getWeightByDateRange(startDate: string, endDate: string): WeightEntry[] {
  return getDb()
    .prepare('SELECT * FROM weight_log WHERE date BETWEEN ? AND ? ORDER BY date')
    .all(startDate, endDate) as WeightEntry[];
}

export function getLatestWeight(): WeightEntry | undefined {
  return getDb()
    .prepare('SELECT * FROM weight_log ORDER BY date DESC LIMIT 1')
    .get() as WeightEntry | undefined;
}

export function addWeight(date: string, weight_kg: number, notes?: string): WeightEntry {
  // Upsert - one entry per day
  getDb().prepare(`
    INSERT INTO weight_log (date, weight_kg, notes)
    VALUES (?, ?, ?)
    ON CONFLICT(date) DO UPDATE SET weight_kg = excluded.weight_kg, notes = excluded.notes
  `).run(date, weight_kg, notes || null);
  return getDb().prepare('SELECT * FROM weight_log WHERE date = ?').get(date) as WeightEntry;
}

export function deleteWeight(id: number): void {
  getDb().prepare('DELETE FROM weight_log WHERE id = ?').run(id);
}
