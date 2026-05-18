import type { Sex, TrainingType, WeeklySchedule } from '../types';
import { calculateBMR, getAgeFromDOB } from './bmr';
import { getActivityFactor, getWeeklyActivityFactor } from './activity-factors';

interface TDEEInput {
  weightKg: number;
  heightCm: number;
  dob: string;
  sex: Sex;
  training: TrainingType;
}

export function calculateTDEE(input: TDEEInput): number {
  const age = getAgeFromDOB(input.dob);
  const bmr = calculateBMR(input.weightKg, input.heightCm, age, input.sex);
  const af = getActivityFactor(input.training);
  return Math.round(bmr * af);
}

interface BaseTEEInput {
  weightKg: number;
  heightCm: number;
  dob: string;
  sex: Sex;
  schedule: WeeklySchedule;
}

export function calculateBaseTEE(input: BaseTEEInput): number {
  const age = getAgeFromDOB(input.dob);
  const bmr = calculateBMR(input.weightKg, input.heightCm, age, input.sex);
  const af = getWeeklyActivityFactor(input.schedule);
  return Math.round(bmr * af);
}
