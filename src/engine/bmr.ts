import type { Sex } from '../types';

export function calculateBMR(weightKg: number, heightCm: number, age: number, sex: Sex): number {
  if (sex === 'male') {
    return 66 + 13.7 * weightKg + 5 * heightCm - 6.8 * age;
  }
  return 655 + 9.6 * weightKg + 1.8 * heightCm - 4.7 * age;
}

export function getAgeFromDOB(dob: string): number {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}
