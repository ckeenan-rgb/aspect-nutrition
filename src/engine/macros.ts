import type { TrainingType, BodyCompGoal, MacroTargets } from '../types';

interface MacroInput {
  weightKg: number;
  dayCalories: number;
  training: TrainingType;
  goal: BodyCompGoal;
}

const CARB_RANGES: Record<TrainingType, { min: number; max: number }> = {
  rest: { min: 3, max: 4 },
  lift_only: { min: 3, max: 5 },
  conditioning_only: { min: 4, max: 6 },
  lift_conditioning: { min: 5, max: 7 },
};

function getProteinTarget(goal: BodyCompGoal): number {
  if (goal === 'lose') return 2.2;
  if (goal === 'gain') return 2.2;
  return 2.0;
}

const FAT_PCT: Record<BodyCompGoal, number> = {
  lose: 0.25,
  maintain: 0.25,
  gain: 0.20,
};

export function calculateDailyMacros(input: MacroInput): MacroTargets {
  const proteinPerKg = getProteinTarget(input.goal);
  const protein = Math.round(proteinPerKg * input.weightKg);
  const proteinCals = protein * 4;

  let fatCals = Math.round(input.dayCalories * FAT_PCT[input.goal]);
  const minFatCals = Math.round(0.3 * input.weightKg) * 9;
  if (fatCals < minFatCals) fatCals = minFatCals;

  let carbs = Math.round((input.dayCalories - proteinCals - fatCals) / 4);

  const carbRange = CARB_RANGES[input.training];
  const maxCarbs = Math.round(carbRange.max * input.weightKg);
  if (carbs > maxCarbs) {
    carbs = maxCarbs;
    fatCals = input.dayCalories - proteinCals - carbs * 4;
  }

  const fat = Math.round(fatCals / 9);
  const calories = protein * 4 + carbs * 4 + fat * 9;

  return { calories, protein, carbs, fat };
}

export function proteinPerMeal(weightKg: number, mealCount: number): number {
  const totalProtein = 2.2 * weightKg;
  return Math.round(totalProtein / mealCount);
}
