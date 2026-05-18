import type { MacroZone, FoodPreference, MealContext, FoodCategory } from '../types';
import { FOOD_DATABASE } from './food-database';
import type { FoodEntry } from './food-database';

export interface FoodSelectionContext {
  zone: MacroZone;
  mealContext: MealContext;
  usedFoodsToday: string[];
  foodPreferences: Record<string, FoodPreference>;
  mealIndex: number;
  isRest: boolean;
}

export interface FoodSelectionResult {
  protein: FoodEntry;
  carb: FoodEntry;
  fat: FoodEntry;
}

function scoreFood(food: FoodEntry, ctx: FoodSelectionContext): number {
  // Excluded foods are never picked
  if (ctx.foodPreferences[food.name] === 'excluded') return -Infinity;

  let score = 100;

  // ── Zone / timing scoring ──

  if (food.category === 'carb') {
    if (ctx.zone === 'green') {
      if (food.gi === 'high') score += 50;
      else if (food.gi === 'medium') score += 25;
      else score -= 20;
      if (food.fiber > 2) score -= 30;
      if (food.periTraining) score += 40;
    } else if (ctx.zone === 'yellow') {
      if (food.gi === 'medium') score += 20;
      else if (food.gi === 'low') score += 10;
    } else {
      // red
      if (food.gi === 'low') score += 40;
      else if (food.gi === 'medium') score += 20;
      else score -= 20;
      score += food.fiber * 5;
    }
  }

  if (food.category === 'protein') {
    if (ctx.zone === 'green') {
      if (food.digestionSpeed === 'fast') score += 40;
      else if (food.digestionSpeed === 'medium') score += 20;
      else score -= 20;
      if (food.periTraining) score += 30;
    } else if (ctx.zone === 'yellow') {
      if (food.digestionSpeed === 'medium') score += 10;
    } else {
      // red
      if (food.digestionSpeed === 'slow') score += 20;
      else if (food.digestionSpeed === 'medium') score += 10;
    }
  }

  if (food.category === 'fat') {
    if (ctx.zone === 'green') {
      // Penalize fat near training (slows digestion)
      score -= 10;
      if (food.digestionSpeed === 'fast') score += 15; // MCT oil exception
    } else if (ctx.zone === 'red') {
      score += 10;
    }
  }

  // ── Meal context overrides ──

  if (ctx.mealContext === 'pre-bed') {
    if (food.preBed) score += 60;
    if (food.category === 'protein' && food.digestionSpeed === 'slow') score += 40;
    if (food.category === 'carb' && food.digestionSpeed === 'fast') score -= 30;
    if (food.category === 'fat' && food.preBed) score += 20;
  }

  if (ctx.mealContext === 'pre-training' || ctx.mealContext === 'post-training' || ctx.mealContext === 'peri-training') {
    if (food.periTraining) score += 30;
    if (food.category === 'carb' && food.gi === 'high') score += 20;
    if (food.category === 'protein' && food.digestionSpeed === 'fast') score += 20;
  }

  // ── User preferences ──

  if (ctx.foodPreferences[food.name] === 'preferred') score += 80;

  // ── Variety penalty ──

  if (ctx.usedFoodsToday.includes(food.name)) score -= 200;

  return score;
}

function selectBestFood(
  category: FoodCategory,
  ctx: FoodSelectionContext,
): FoodEntry {
  const candidates = FOOD_DATABASE.filter((f) => f.category === category);

  const scored = candidates
    .map((food) => ({ food, score: scoreFood(food, ctx) }))
    .filter((s) => s.score > -Infinity)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      // Deterministic tiebreaker
      return a.food.name.localeCompare(b.food.name);
    });

  if (scored.length === 0) {
    // Absolute fallback — return first non-excluded food
    return candidates[0];
  }

  // Use mealIndex to pick among top-tier foods (within 10 points of best)
  const topScore = scored[0].score;
  const topTier = scored.filter((s) => s.score >= topScore - 10);
  return topTier[ctx.mealIndex % topTier.length].food;
}

export function selectFoods(ctx: FoodSelectionContext): FoodSelectionResult {
  const protein = selectBestFood('protein', ctx);
  const carb = selectBestFood('carb', ctx);
  const fat = selectBestFood('fat', ctx);
  return { protein, carb, fat };
}

export function deriveMealContext(contextLabel: string): MealContext {
  const label = contextLabel.toLowerCase().trim();
  if (label === 'pre-training') return 'pre-training';
  if (label === 'post-training') return 'post-training';
  if (label === 'peri-training') return 'peri-training';
  if (label === 'pre-bed') return 'pre-bed';
  return 'normal';
}
