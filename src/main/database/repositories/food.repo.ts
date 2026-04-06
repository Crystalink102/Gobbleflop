import { getDb } from '../connection';

export interface Food {
  id: number;
  name: string;
  brand: string | null;
  serving_size: number;
  serving_unit: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number | null;
  sugar_g: number | null;
  sodium_mg: number | null;
  is_favorite: number;
  source: string;
  external_id: string | null;
  created_at: string;
  updated_at: string;
}

export type FoodInsert = Omit<Food, 'id' | 'created_at' | 'updated_at'>;

export function searchFoods(query: string, limit = 20): Food[] {
  return getDb()
    .prepare('SELECT * FROM foods WHERE name LIKE ? ORDER BY is_favorite DESC, name LIMIT ?')
    .all(`%${query}%`, limit) as Food[];
}

export function getFavorites(): Food[] {
  return getDb()
    .prepare('SELECT * FROM foods WHERE is_favorite = 1 ORDER BY name')
    .all() as Food[];
}

export function getRecentFoods(limit = 20): Food[] {
  return getDb()
    .prepare(`
      SELECT DISTINCT f.* FROM foods f
      JOIN food_log fl ON fl.food_id = f.id
      ORDER BY fl.logged_at DESC LIMIT ?
    `)
    .all(limit) as Food[];
}

export function createFood(food: FoodInsert): Food {
  const result = getDb().prepare(`
    INSERT INTO foods (name, brand, serving_size, serving_unit, calories, protein_g, carbs_g, fat_g, fiber_g, sugar_g, sodium_mg, is_favorite, source, external_id)
    VALUES (@name, @brand, @serving_size, @serving_unit, @calories, @protein_g, @carbs_g, @fat_g, @fiber_g, @sugar_g, @sodium_mg, @is_favorite, @source, @external_id)
  `).run(food);
  return getDb().prepare('SELECT * FROM foods WHERE id = ?').get(result.lastInsertRowid) as Food;
}

export function updateFood(id: number, data: Partial<Food>): Food {
  const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
  if (fields.length === 0) return getDb().prepare('SELECT * FROM foods WHERE id = ?').get(id) as Food;
  const sets = fields.map(f => `${f} = @${f}`).join(', ');
  getDb().prepare(`UPDATE foods SET ${sets}, updated_at = datetime('now') WHERE id = @id`).run({ ...data, id });
  return getDb().prepare('SELECT * FROM foods WHERE id = ?').get(id) as Food;
}

export function toggleFavorite(id: number): Food {
  getDb().prepare('UPDATE foods SET is_favorite = NOT is_favorite WHERE id = ?').run(id);
  return getDb().prepare('SELECT * FROM foods WHERE id = ?').get(id) as Food;
}

export function deleteFood(id: number): void {
  getDb().prepare('DELETE FROM foods WHERE id = ?').run(id);
}
