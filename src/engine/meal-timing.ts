import type {
  TrainingType,
  TrainingTime,
  RegularMealSlot,
  MacroZone,
  MacroTargets,
  MealTarget,
  FoodItem,
  IntraTrainingSlot,
  FoodPreference,
} from '../types';
import { selectFoods, deriveMealContext } from './food-selection';
import type { FoodSelectionResult } from './food-selection';

const ALL_SLOTS: RegularMealSlot[] = ['meal_1', 'meal_2', 'meal_3', 'meal_4', 'meal_5', 'meal_6'];

const ZONE_CARB_SHARE: Record<MacroZone, number> = {
  green: 0.25,
  yellow: 0.15,
  red: 0.05,
};

function getPeriTrainingIndices(count: number, time: TrainingTime): { pre: number; post: number } {
  if (time === 'morning') return { pre: 0, post: Math.min(1, count - 1) };
  if (time === 'evening') return { pre: Math.max(count - 2, 0), post: count - 1 };
  const mid = Math.floor(count / 2);
  return { pre: mid - 1, post: mid };
}

function getContextLabels(count: number, trainingTime: TrainingTime, isRest: boolean): string[] {
  const labels = Array(count).fill('');
  labels[count - 1] = 'Pre-Bed';

  if (isRest) return labels;

  const { pre, post } = getPeriTrainingIndices(count, trainingTime);
  if (pre === post) {
    labels[pre] = 'Peri-Training';
  } else {
    labels[pre] = 'Pre-Training';
    labels[post] = 'Post-Training';
  }
  if (labels[count - 1] === '') labels[count - 1] = 'Pre-Bed';

  return labels;
}

function getInitialZones(count: number, trainingTime: TrainingTime, isRest: boolean): MacroZone[] {
  if (isRest) {
    const zones: MacroZone[] = Array(count).fill('red');
    zones[0] = 'yellow';
    if (count >= 5) zones[Math.floor(count / 2)] = 'yellow';
    return zones;
  }

  const { pre, post } = getPeriTrainingIndices(count, trainingTime);

  const distances = Array.from({ length: count }, (_, i) => ({
    index: i,
    dist: Math.min(Math.abs(i - pre), Math.abs(i - post)),
    isPeri: i === pre || i === post,
  }));

  const nonPeri = distances.filter((d) => !d.isPeri).sort((a, b) => a.dist - b.dist);

  const zones: MacroZone[] = Array(count).fill('red');
  zones[pre] = 'green';
  zones[post] = 'green';

  const numYellow = Math.max(count - 3, 0);
  for (let i = 0; i < Math.min(numYellow, nonPeri.length); i++) {
    zones[nonPeri[i].index] = 'yellow';
  }

  return zones;
}

function assignDynamicZones(meals: { slot: RegularMealSlot; carbs: number }[]): Record<RegularMealSlot, MacroZone> {
  const sorted = [...meals].sort((a, b) => b.carbs - a.carbs);
  const result: Record<string, MacroZone> = {};
  const count = sorted.length;

  const greenCount = count <= 3 ? 1 : 2;
  const redCount = count <= 3 ? 1 : count <= 4 ? 1 : Math.max(Math.floor(count / 3), 1);

  sorted.forEach((m, i) => {
    if (i < greenCount) result[m.slot] = 'green';
    else if (i >= count - redCount) result[m.slot] = 'red';
    else result[m.slot] = 'yellow';
  });

  return result as Record<RegularMealSlot, MacroZone>;
}

function distribute(total: number, shares: number[]): number[] {
  const exact = shares.map((s) => total * s);
  const floored = exact.map((v) => Math.floor(v));
  let remainder = total - floored.reduce((a, b) => a + b, 0);
  const fracs = exact.map((v, i) => ({ i, frac: v - Math.floor(v) }));
  fracs.sort((a, b) => b.frac - a.frac);
  for (let j = 0; j < remainder; j++) {
    floored[fracs[j].i] += 1;
  }
  return floored;
}

export function getIntraTrainingSlot(trainingType: TrainingType): IntraTrainingSlot | null {
  if (trainingType === 'rest') return null;
  return { carbsG: 40, eaaG: 12, calories: 40 * 4 + 12 * 4 };
}

export function getMealTargets(
  dailyTargets: MacroTargets,
  trainingType: TrainingType,
  trainingTime: TrainingTime,
  mealCount?: number,
  foodPreferences?: Record<string, FoodPreference>,
): MealTarget[] {
  const count = Math.min(Math.max(mealCount ?? 6, 3), 6);
  const slots = ALL_SLOTS.slice(0, count);
  const isRest = trainingType === 'rest';
  const time = trainingTime ?? 'morning';

  const intra = getIntraTrainingSlot(trainingType);
  const mealProtein = dailyTargets.protein - (intra ? intra.eaaG : 0);
  const mealCarbs = dailyTargets.carbs - (intra ? intra.carbsG : 0);
  const mealFat = dailyTargets.fat;

  const initialZones = getInitialZones(count, time, isRest);
  const contextLabels = getContextLabels(count, time, isRest);

  const totalShares = initialZones.reduce((sum, zone) => sum + ZONE_CARB_SHARE[zone], 0);
  const normFactor = 1 / totalShares;

  const carbShares = initialZones.map((zone) => ZONE_CARB_SHARE[zone] * normFactor);
  const proteinArr = distribute(Math.max(mealProtein, 0), Array(count).fill(1 / count));
  const carbArr = distribute(Math.max(mealCarbs, 0), carbShares);
  const fatArr = distribute(mealFat, Array(count).fill(1 / count));

  const rawMeals = slots.map((slot, i) => ({
    slot,
    protein: proteinArr[i],
    carbs: carbArr[i],
    fat: fatArr[i],
    calories: proteinArr[i] * 4 + carbArr[i] * 4 + fatArr[i] * 9,
  }));

  const dynamicZones = assignDynamicZones(rawMeals);

  const usedFoodsToday: string[] = [];
  const meals: MealTarget[] = rawMeals.map((m, i) => {
    const mealContext = deriveMealContext(contextLabels[i]);
    const selection = selectFoods({
      zone: dynamicZones[m.slot],
      mealContext,
      usedFoodsToday: [...usedFoodsToday],
      foodPreferences: foodPreferences ?? {},
      mealIndex: i,
      isRest,
    });
    const foods = buildFoodItemsFromSelection(selection, m.protein, m.carbs, m.fat);
    usedFoodsToday.push(selection.protein.name, selection.carb.name, selection.fat.name);

    return {
      slot: m.slot,
      label: `Meal ${i + 1}`,
      context: contextLabels[i],
      zone: dynamicZones[m.slot],
      calories: m.calories,
      protein: m.protein,
      carbs: m.carbs,
      fat: m.fat,
      foods,
    };
  });

  if (intra) {
    const { pre } = getPeriTrainingIndices(count, time);
    const insertIdx = pre + 1;
    meals.splice(insertIdx, 0, {
      slot: 'intra_training',
      label: 'Intra-Training',
      context: 'During Training',
      zone: 'green',
      calories: intra.calories,
      protein: intra.eaaG,
      carbs: intra.carbsG,
      fat: 0,
      foods: [
        { name: 'Dextrose / Sports Drink', grams: Math.round(intra.carbsG * 4), protein: 0, carbs: intra.carbsG, fat: 0, calories: intra.carbsG * 4 },
        { name: 'EAA Powder', grams: intra.eaaG, protein: intra.eaaG, carbs: 0, fat: 0, calories: intra.eaaG * 4 },
      ],
    });
  }

  return meals;
}

// ─── Food suggestion engine ───────────────────────────────────

// Re-export for backward compatibility (MealLog, etc.)
export type { FoodEntry } from './food-database';
export { getFoodsByCategory } from './food-database';
import { getFoodsByCategory } from './food-database';
import type { FoodEntry } from './food-database';
export const PROTEINS: FoodEntry[] = getFoodsByCategory('protein');
export const CARBS: FoodEntry[] = getFoodsByCategory('carb');
export const FATS: FoodEntry[] = getFoodsByCategory('fat');

function buildFoodItemsFromSelection(
  selection: FoodSelectionResult,
  targetP: number,
  targetC: number,
  targetF: number,
): FoodItem[] {
  const foods: FoodItem[] = [];
  const proteinSource = selection.protein;
  const carbSource = selection.carb;
  const fatSource = selection.fat;

  const pScale = targetP > 0 ? Math.max(targetP - (carbSource.protein * (targetC / carbSource.carbs || 0)) * 0.3, targetP * 0.7) / proteinSource.protein : 0;
  const pGrams = Math.round(proteinSource.servingG * pScale);

  if (pGrams > 0) {
    foods.push({
      name: proteinSource.name,
      grams: pGrams,
      protein: Math.round(proteinSource.protein * pScale),
      carbs: Math.round(proteinSource.carbs * pScale),
      fat: Math.round(proteinSource.fat * pScale * 10) / 10,
      calories: Math.round(proteinSource.calories * pScale),
    });
  }

  const remainingC = targetC - foods.reduce((s, f) => s + f.carbs, 0);
  if (remainingC > 5 && carbSource.carbs > 0) {
    const cScale = remainingC / carbSource.carbs;
    const cGrams = Math.round(carbSource.servingG * cScale);
    if (cGrams > 0) {
      foods.push({
        name: carbSource.name,
        grams: cGrams,
        protein: Math.round(carbSource.protein * cScale),
        carbs: Math.round(carbSource.carbs * cScale),
        fat: Math.round(carbSource.fat * cScale * 10) / 10,
        calories: Math.round(carbSource.calories * cScale),
      });
    }
  }

  const remainingF = targetF - foods.reduce((s, f) => s + f.fat, 0);
  if (remainingF > 2 && fatSource.fat > 0) {
    const fScale = remainingF / fatSource.fat;
    const fGrams = Math.round(fatSource.servingG * fScale);
    if (fGrams > 0) {
      foods.push({
        name: fatSource.name,
        grams: fGrams,
        protein: Math.round(fatSource.protein * fScale),
        carbs: Math.round(fatSource.carbs * fScale),
        fat: Math.round(fatSource.fat * fScale * 10) / 10,
        calories: Math.round(fatSource.calories * fScale),
      });
    }
  }

  return foods;
}
