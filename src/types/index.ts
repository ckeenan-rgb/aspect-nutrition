export type Sex = 'male' | 'female';

export type TrainingType = 'rest' | 'lift_only' | 'conditioning_only' | 'lift_conditioning';

export type BodyCompGoal = 'maintain' | 'gain' | 'lose';

export type TrainingTime = 'morning' | 'midday' | 'evening';

export type RegularMealSlot = 'meal_1' | 'meal_2' | 'meal_3' | 'meal_4' | 'meal_5' | 'meal_6';
export type MealSlot = RegularMealSlot | 'intra_training';

export interface IntraTrainingSlot {
  carbsG: number;
  eaaG: number;
  calories: number;
}

export type MacroZone = 'green' | 'yellow' | 'red';

export type GlycemicIndex = 'high' | 'medium' | 'low';
export type DigestionSpeed = 'fast' | 'medium' | 'slow';
export type FoodCategory = 'protein' | 'carb' | 'fat' | 'vegetable';
export type FoodPreference = 'preferred' | 'neutral' | 'excluded';
export type MealContext = 'pre-training' | 'post-training' | 'peri-training' | 'pre-bed' | 'normal';
export type ServingUnit = 'g' | 'ml' | 'qty';
export type FoodContext = 'Home' | 'Away' | 'Restaurant' | 'Meal Prep';

export type ViewMode = 'day' | 'week' | 'month' | 'calculations';

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export interface UserProfile {
  name: string;
  sex: Sex;
  dateOfBirth: string;
  heightCm: number;
  weightKg: number;
  bodyFatPct: number | null;
  goal: BodyCompGoal;
  targetWeightKg: number | null;
  trainingTime: TrainingTime;
  mealCount: number;
  showMealSuggestions: boolean;
}

export interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface FoodItem {
  name: string;
  brand: string;
  grams: number;
  servingUnit: ServingUnit;
  servingSize: number;
  servingLabel: string;
  servingG: number;
  protein: number;
  carbs: number;
  fat: number;
  calories: number;
}

export interface MealTarget {
  slot: MealSlot;
  label: string;
  context: string;
  zone: MacroZone;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  foods: FoodItem[];
}

export interface DayData {
  date: string;
  meals: Meal[];
}

export interface MealItem {
  foodName: string;
  brand: string;
  grams: number;
  servingG: number;
  protein: number;
  carbs: number;
  fat: number;
  calories: number;
}

export interface Meal {
  id: string;
  name: string;
  slot?: MealSlot;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  items?: MealItem[];
}

export interface MetricEntry {
  value: number;
  time: string; // HH:mm
}

export interface DailyCheckIn {
  date: string;
  sleep: number;
  motivationTrain: number;
  motivationDiet: number;
  soreness: number;
  bodyweight: number;
  // Extended metrics (optional)
  metrics?: {
    weight?: MetricEntry;
    sleepHours?: MetricEntry;
    sleepQuality?: MetricEntry;
    fatigue?: MetricEntry;
    soreness?: MetricEntry;
    stress?: MetricEntry;
    yesterdaysTraining?: MetricEntry;
    overallFeeling?: MetricEntry;
    sickness?: MetricEntry;
    injury?: MetricEntry;
  };
  note?: string;
}

export type WeeklySchedule = Record<DayOfWeek, TrainingType>;

export interface WeeklyCheckIn {
  weekOf: string; // Monday date of the week these answers apply to (the NEXT week)
  completedAt: string;
  overallStress: number;
  trainingReflection: string;
  nutritionBottlenecks: string;
  missedMeals: string;
  libido: number;
  schedule: WeeklySchedule;
}

export interface WeightEntry {
  date: string;
  weight: number;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  action: string;
  detail: string;
}
