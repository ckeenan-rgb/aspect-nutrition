import type { TrainingType, WeeklySchedule } from '../types';

const ACTIVITY_FACTORS: Record<TrainingType, number> = {
  rest: 1.2,
  lift_only: 1.4,
  conditioning_only: 1.55,
  lift_conditioning: 1.65,
};

export function getActivityFactor(training: TrainingType): number {
  return ACTIVITY_FACTORS[training];
}

export function getWeeklyActivityFactor(schedule: WeeklySchedule): number {
  const trainingDays = Object.values(schedule).filter((t) => t !== 'rest').length;
  if (trainingDays === 0) return 1.2;
  if (trainingDays <= 3) return 1.375;
  if (trainingDays <= 5) return 1.55;
  return 1.725;
}
