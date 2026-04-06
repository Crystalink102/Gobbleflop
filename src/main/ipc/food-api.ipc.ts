import { ipcMain } from 'electron';
import { IPC } from '../../shared/ipc-channels';

const USDA_BASE = 'https://api.nal.usda.gov/fdc/v1/foods/search';
const API_KEY = 'DEMO_KEY';

interface USDANutrient {
  nutrientNumber: string;
  value: number;
}

interface USDAFood {
  fdcId: number;
  description: string;
  brandName?: string;
  foodNutrients: USDANutrient[];
  servingSize?: number;
  servingSizeUnit?: string;
}

// USDA nutrient numbers (strings in the search API response)
const CALORIES = '1008';
const PROTEIN = '1003';
const CARBS = '1005';
const FAT = '1004';
const FIBER = '1079';
const SUGAR = '2000';
const SODIUM = '1093';

function extractNutrient(nutrients: USDANutrient[], num: string): number {
  return nutrients.find(n => n.nutrientNumber === num)?.value ?? 0;
}

export function registerFoodApiIpc(): void {
  ipcMain.handle(IPC.FOOD_API_SEARCH, async (_, query: string) => {
    try {
      const url = `${USDA_BASE}?query=${encodeURIComponent(query)}&pageSize=15&api_key=${API_KEY}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`USDA API error: ${res.status}`);
      const data = await res.json();

      return (data.foods || []).map((food: USDAFood) => ({
        name: food.description,
        brand: food.brandName || null,
        serving_size: food.servingSize || 100,
        serving_unit: food.servingSizeUnit || 'g',
        calories: extractNutrient(food.foodNutrients, CALORIES),
        protein_g: extractNutrient(food.foodNutrients, PROTEIN),
        carbs_g: extractNutrient(food.foodNutrients, CARBS),
        fat_g: extractNutrient(food.foodNutrients, FAT),
        fiber_g: extractNutrient(food.foodNutrients, FIBER),
        sugar_g: extractNutrient(food.foodNutrients, SUGAR),
        sodium_mg: extractNutrient(food.foodNutrients, SODIUM),
        source: 'usda',
        external_id: String(food.fdcId),
        is_favorite: 0,
      }));
    } catch (err) {
      console.error('USDA API search failed:', err);
      return [];
    }
  });
}
