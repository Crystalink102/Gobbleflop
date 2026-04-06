import { getDb } from '../connection';

export interface Goal {
  id: number;
  goal_type: string;
  target_value: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export function getActiveGoals(): Goal[] {
  return getDb()
    .prepare('SELECT * FROM goals WHERE is_active = 1')
    .all() as Goal[];
}

export function getGoalByType(goalType: string): Goal | undefined {
  return getDb()
    .prepare('SELECT * FROM goals WHERE goal_type = ? AND is_active = 1')
    .get(goalType) as Goal | undefined;
}

export function setGoal(goalType: string, targetValue: number): Goal {
  const db = getDb();
  // Deactivate any existing active goal of this type
  db.prepare("UPDATE goals SET is_active = 0, updated_at = datetime('now') WHERE goal_type = ? AND is_active = 1")
    .run(goalType);
  // Insert new active goal
  const result = db.prepare('INSERT INTO goals (goal_type, target_value) VALUES (?, ?)').run(goalType, targetValue);
  return db.prepare('SELECT * FROM goals WHERE id = ?').get(result.lastInsertRowid) as Goal;
}

export function deleteGoal(goalType: string): void {
  getDb().prepare("UPDATE goals SET is_active = 0, updated_at = datetime('now') WHERE goal_type = ? AND is_active = 1")
    .run(goalType);
}
