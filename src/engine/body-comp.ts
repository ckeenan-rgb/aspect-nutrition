import type { WeightEntry } from '../types';

export function calculateFFM(weightKg: number, bodyFatPct: number): number {
  return Math.round(weightKg * (1 - bodyFatPct / 100) * 10) / 10;
}

export function calculateFatMass(weightKg: number, bodyFatPct: number): number {
  return Math.round(weightKg * (bodyFatPct / 100) * 10) / 10;
}

export function weeklyChangeRate(
  weights: WeightEntry[],
): { ratePct: number; rateKg: number; trend: 'gaining' | 'losing' | 'stable' } | null {
  if (weights.length < 2) return null;

  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  const daysDiff = Math.max(
    1,
    (new Date(last.date).getTime() - new Date(first.date).getTime()) / (1000 * 60 * 60 * 24),
  );

  const totalChange = last.weight - first.weight;
  const weeklyChange = (totalChange / daysDiff) * 7;
  const ratePct = Math.round((weeklyChange / first.weight) * 1000) / 10;

  let trend: 'gaining' | 'losing' | 'stable' = 'stable';
  if (ratePct > 0.1) trend = 'gaining';
  else if (ratePct < -0.1) trend = 'losing';

  return { ratePct, rateKg: Math.round(weeklyChange * 10) / 10, trend };
}

export function rollingAverageWeight(weights: WeightEntry[], windowDays: number = 7): number | null {
  if (weights.length === 0) return null;

  const sorted = [...weights].sort((a, b) => b.date.localeCompare(a.date));
  const recent = sorted.slice(0, windowDays);
  const avg = recent.reduce((sum, w) => sum + w.weight, 0) / recent.length;
  return Math.round(avg * 10) / 10;
}

export function isRateSafe(
  ratePct: number,
  goal: 'gain' | 'lose',
): { safe: boolean; message: string } {
  if (goal === 'gain') {
    if (ratePct > 1.0) return { safe: false, message: 'Gaining too fast (>1%/week). Risk of excess fat gain.' };
    if (ratePct < 0.1) return { safe: false, message: 'Not gaining. Consider increasing caloric surplus.' };
    return { safe: true, message: 'Weight gain rate is on target.' };
  }

  if (ratePct < -1.0) return { safe: false, message: 'Losing too fast (>1%/week). Risk of muscle loss.' };
  if (ratePct > -0.1) return { safe: false, message: 'Not losing. Consider adjusting deficit.' };
  return { safe: true, message: 'Weight loss rate is on target.' };
}
