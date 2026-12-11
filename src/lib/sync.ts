import { supabase } from './supabase';
import type {
  UserProfile,
  DayData,
  DailyCheckIn,
  WeeklyCheckIn,
  FoodPreference,
  TrainingType,
  AuditEntry,
} from '../types';

export async function loadProfile(userId: string): Promise<UserProfile | null> {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single();
  if (!data) return null;
  return {
    name: data.name,
    sex: data.sex,
    dateOfBirth: data.date_of_birth,
    heightCm: data.height_cm,
    weightKg: data.weight_kg,
    bodyFatPct: data.body_fat_pct,
    goal: data.goal,
    targetWeightKg: data.target_weight_kg,
    trainingTime: data.training_time,
    mealCount: data.meal_count,
    showMealSuggestions: data.show_meal_suggestions,
  };
}

export async function saveProfile(userId: string, profile: UserProfile) {
  await supabase.from('profiles').upsert({
    user_id: userId,
    name: profile.name,
    sex: profile.sex,
    date_of_birth: profile.dateOfBirth,
    height_cm: profile.heightCm,
    weight_kg: profile.weightKg,
    body_fat_pct: profile.bodyFatPct,
    goal: profile.goal,
    target_weight_kg: profile.targetWeightKg,
    training_time: profile.trainingTime,
    meal_count: profile.mealCount,
    show_meal_suggestions: profile.showMealSuggestions,
  }, { onConflict: 'user_id' });
}

export async function loadMeals(userId: string): Promise<Record<string, DayData>> {
  const { data } = await supabase
    .from('meals')
    .select('*')
    .eq('user_id', userId);
  if (!data) return {};
  const days: Record<string, DayData> = {};
  for (const row of data) {
    const date = row.date;
    if (!days[date]) days[date] = { date, meals: [] };
    days[date].meals.push({
      id: row.id,
      name: row.name,
      calories: row.calories,
      protein: row.protein,
      carbs: row.carbs,
      fat: row.fat,
    });
  }
  return days;
}

export async function saveMeal(userId: string, date: string, meal: DayData['meals'][0]) {
  await supabase.from('meals').upsert({
    id: meal.id,
    user_id: userId,
    date,
    name: meal.name,
    calories: meal.calories,
    protein: meal.protein,
    carbs: meal.carbs,
    fat: meal.fat,
  }, { onConflict: 'id' });
}

export async function deleteMeal(mealId: string) {
  await supabase.from('meals').delete().eq('id', mealId);
}

export async function loadDailyCheckIns(userId: string): Promise<Record<string, DailyCheckIn>> {
  const { data } = await supabase
    .from('daily_check_ins')
    .select('*')
    .eq('user_id', userId);
  if (!data) return {};
  const result: Record<string, DailyCheckIn> = {};
  for (const row of data) {
    result[row.date] = {
      date: row.date,
      sleep: row.sleep,
      motivationTrain: row.motivation_train,
      motivationDiet: row.motivation_diet,
      soreness: row.soreness,
      bodyweight: row.bodyweight,
      metrics: row.metrics ?? undefined,
      note: row.note ?? undefined,
    };
  }
  return result;
}

export async function saveDailyCheckIn(userId: string, checkIn: DailyCheckIn) {
  await supabase.from('daily_check_ins').upsert({
    user_id: userId,
    date: checkIn.date,
    sleep: checkIn.sleep,
    motivation_train: checkIn.motivationTrain,
    motivation_diet: checkIn.motivationDiet,
    soreness: checkIn.soreness,
    bodyweight: checkIn.bodyweight,
    metrics: checkIn.metrics ?? null,
    note: checkIn.note ?? null,
  }, { onConflict: 'user_id,date' });
}

export async function loadWeeklyCheckIns(userId: string): Promise<Record<string, WeeklyCheckIn>> {
  const { data } = await supabase
    .from('weekly_check_ins')
    .select('*')
    .eq('user_id', userId);
  if (!data) return {};
  const result: Record<string, WeeklyCheckIn> = {};
  for (const row of data) {
    result[row.week_of] = {
      weekOf: row.week_of,
      completedAt: row.completed_at,
      overallStress: row.overall_stress,
      trainingReflection: row.training_reflection,
      nutritionBottlenecks: row.nutrition_bottlenecks,
      missedMeals: row.missed_meals,
      libido: row.libido,
      schedule: row.schedule,
    };
  }
  return result;
}

export async function saveWeeklyCheckIn(userId: string, checkIn: WeeklyCheckIn) {
  await supabase.from('weekly_check_ins').upsert({
    user_id: userId,
    week_of: checkIn.weekOf,
    completed_at: checkIn.completedAt,
    overall_stress: checkIn.overallStress,
    training_reflection: checkIn.trainingReflection,
    nutrition_bottlenecks: checkIn.nutritionBottlenecks,
    missed_meals: checkIn.missedMeals,
    libido: checkIn.libido,
    schedule: checkIn.schedule,
  }, { onConflict: 'user_id,week_of' });
}

export async function loadFoodPreferences(userId: string): Promise<Record<string, FoodPreference>> {
  const { data } = await supabase
    .from('food_preferences')
    .select('*')
    .eq('user_id', userId);
  if (!data) return {};
  const result: Record<string, FoodPreference> = {};
  for (const row of data) {
    result[row.food_name] = row.preference;
  }
  return result;
}

export async function saveFoodPreference(userId: string, foodName: string, pref: FoodPreference) {
  if (pref === 'neutral') {
    await supabase.from('food_preferences').delete().eq('user_id', userId).eq('food_name', foodName);
  } else {
    await supabase.from('food_preferences').upsert({
      user_id: userId,
      food_name: foodName,
      preference: pref,
    }, { onConflict: 'user_id,food_name' });
  }
}

export async function loadTrainingSchedule(userId: string): Promise<Record<string, TrainingType>> {
  const { data } = await supabase
    .from('training_schedule')
    .select('*')
    .eq('user_id', userId);
  if (!data) return {};
  const result: Record<string, TrainingType> = {};
  for (const row of data) {
    result[row.date] = row.training_type;
  }
  return result;
}

export async function saveTrainingDay(userId: string, date: string, trainingType: TrainingType) {
  await supabase.from('training_schedule').upsert({
    user_id: userId,
    date,
    training_type: trainingType,
  }, { onConflict: 'user_id,date' });
}

export async function saveTrainingBulk(userId: string, entries: Record<string, TrainingType>) {
  const rows = Object.entries(entries).map(([date, training_type]) => ({
    user_id: userId,
    date,
    training_type,
  }));
  if (rows.length > 0) {
    await supabase.from('training_schedule').upsert(rows, { onConflict: 'user_id,date' });
  }
}

export async function loadAuditLog(userId: string): Promise<AuditEntry[]> {
  const { data } = await supabase
    .from('audit_log')
    .select('*')
    .eq('user_id', userId)
    .order('timestamp', { ascending: false })
    .limit(200);
  if (!data) return [];
  return data.map((row) => ({
    id: row.id,
    timestamp: row.timestamp,
    action: row.action,
    detail: row.detail,
  }));
}

export async function saveAuditEntry(userId: string, entry: AuditEntry) {
  await supabase.from('audit_log').insert({
    id: entry.id,
    user_id: userId,
    timestamp: entry.timestamp,
    action: entry.action,
    detail: entry.detail,
  });
}
