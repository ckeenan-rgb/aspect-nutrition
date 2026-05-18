import type { DayData, DayOfWeek, MacroTargets, UserProfile, TrainingType, WeeklySchedule } from '../types';
import { calculateBaseTEE } from '../engine/tdee';
import { calculateDailyMacros } from '../engine/macros';
import { getWeeklyCalorieDistribution } from '../engine/weekly-calories';

const DAY_INDEX_TO_NAME: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export function getDayTotals(day: DayData) {
  return day.meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fat: acc.fat + meal.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

function getDayOfWeek(date: string): DayOfWeek {
  const d = new Date(date + 'T12:00:00');
  const jsDay = d.getDay();
  return DAY_INDEX_TO_NAME[jsDay === 0 ? 6 : jsDay - 1];
}

export function getTargetsForDay(
  profile: UserProfile,
  trainingType: TrainingType,
  bodyweight: number | null,
  weeklySchedule: WeeklySchedule,
  date: string,
): MacroTargets {
  const weightKg = bodyweight ? lbsToKg(bodyweight) : profile.weightKg;

  const tee = calculateBaseTEE({
    weightKg,
    heightCm: profile.heightCm,
    dob: profile.dateOfBirth,
    sex: profile.sex,
    schedule: weeklySchedule,
  });

  const weeklyCalories = getWeeklyCalorieDistribution(tee, profile.goal, weeklySchedule);
  const dayOfWeek = getDayOfWeek(date);
  const dayCalories = weeklyCalories[dayOfWeek];

  return calculateDailyMacros({
    weightKg,
    dayCalories,
    training: trainingType,
    goal: profile.goal,
  });
}

export function lbsToKg(lbs: number): number {
  return Math.round(lbs * 0.453592 * 10) / 10;
}

export function kgToLbs(kg: number): number {
  return Math.round(kg * 2.20462 * 10) / 10;
}
