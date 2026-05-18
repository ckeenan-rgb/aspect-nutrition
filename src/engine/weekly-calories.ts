import type { BodyCompGoal, DayOfWeek, WeeklySchedule } from '../types';

const DAYS: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export function getWeeklyCalorieDistribution(
  tee: number,
  goal: BodyCompGoal,
  schedule: WeeklySchedule,
): Record<DayOfWeek, number> {
  const result = {} as Record<DayOfWeek, number>;

  if (goal === 'maintain') {
    for (const day of DAYS) result[day] = tee;
    return result;
  }

  const trainingDays = DAYS.filter((d) => schedule[d] !== 'rest');
  const restDays = DAYS.filter((d) => schedule[d] === 'rest');
  const T = trainingDays.length;
  const R = restDays.length;

  if (goal === 'gain') {
    const weeklyTarget = 7 * tee * 1.10;
    const trainingCals = Math.round(tee * 1.15);

    let restCals: number;
    if (R === 0) {
      for (const day of DAYS) result[day] = Math.round(weeklyTarget / 7);
      return result;
    }

    restCals = Math.round((weeklyTarget - T * trainingCals) / R);
    if (restCals < tee) restCals = tee;

    for (const day of trainingDays) result[day] = trainingCals;
    for (const day of restDays) result[day] = restCals;
    return result;
  }

  // goal === 'lose'
  const weeklyTarget = 7 * tee * 0.75;
  const restCals = Math.round(tee * 0.70);

  if (T === 0) {
    for (const day of DAYS) result[day] = restCals;
    return result;
  }

  let trainingCals = Math.round((weeklyTarget - R * restCals) / T);
  if (trainingCals < tee * 0.65) trainingCals = Math.round(tee * 0.65);

  for (const day of trainingDays) result[day] = trainingCals;
  for (const day of restDays) result[day] = restCals;
  return result;
}
