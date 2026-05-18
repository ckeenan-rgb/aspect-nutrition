export interface HydrationTargets {
  pre4hrMl: number;
  pre2hrMl: number;
  duringPer20minMl: number;
  postMl: number;
}

export function calculateHydrationTargets(weightKg: number): HydrationTargets {
  return {
    pre4hrMl: Math.round(6 * weightKg),
    pre2hrMl: Math.round(4 * weightKg),
    duringPer20minMl: 240,
    postMl: Math.round(weightKg * 20),
  };
}

export function dailyBaselineWater(weightKg: number): number {
  return Math.round(35 * weightKg);
}
