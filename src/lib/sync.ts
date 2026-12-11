import { supabase } from './supabase';
import type {
  UserProfile,
  DayData,
  DailyCheckIn,
  WeeklyCheckIn,
  FoodPreference,
  TrainingType,
  AuditEntry,
  MealItem,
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
  const { data: mealsData } = await supabase
    .from('meals')
    .select('*')
    .eq('user_id', userId);
  if (!mealsData) return {};

  const mealIds = mealsData.map((r) => r.id);
  const { data: itemsData } = mealIds.length > 0
    ? await supabase.from('meal_items').select('*').in('meal_id', mealIds)
    : { data: [] as any[] };

  const itemsByMeal = new Map<string, MealItem[]>();
  for (const row of itemsData ?? []) {
    const arr = itemsByMeal.get(row.meal_id) || [];
    arr.push({
      foodName: row.food_name,
      brand: row.brand,
      grams: row.grams,
      servingG: row.serving_g,
      protein: row.protein,
      carbs: row.carbs,
      fat: row.fat,
      calories: row.calories,
    });
    itemsByMeal.set(row.meal_id, arr);
  }

  const days: Record<string, DayData> = {};
  for (const row of mealsData) {
    const date = row.date;
    if (!days[date]) days[date] = { date, meals: [] };
    days[date].meals.push({
      id: row.id,
      name: row.name,
      slot: row.slot ?? undefined,
      calories: row.calories,
      protein: row.protein,
      carbs: row.carbs,
      fat: row.fat,
      items: itemsByMeal.get(row.id),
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
    slot: meal.slot ?? null,
    calories: meal.calories,
    protein: meal.protein,
    carbs: meal.carbs,
    fat: meal.fat,
  }, { onConflict: 'id' });
}

export async function saveMealItems(mealId: string, items: MealItem[]) {
  await supabase.from('meal_items').delete().eq('meal_id', mealId);
  if (items.length > 0) {
    await supabase.from('meal_items').insert(
      items.map((item, idx) => ({
        meal_id: mealId,
        position: idx,
        food_name: item.foodName,
        brand: item.brand,
        grams: item.grams,
        serving_g: item.servingG,
        protein: item.protein,
        carbs: item.carbs,
        fat: item.fat,
        calories: item.calories,
      }))
    );
  }
}

export async function updateMealSlot(mealId: string, slot: string) {
  await supabase.from('meals').update({ slot }).eq('id', mealId);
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

export async function loadCustomFoods(userId: string): Promise<any[]> {
  const { data } = await supabase
    .from('food_library')
    .select('*')
    .eq('user_id', userId);
  if (!data) return [];
  return data.map((row) => ({
    customId: row.id,
    brand: row.brand,
    productName: row.product_name,
    name: `${row.brand} — ${row.product_name}`,
    servingUnit: row.serving_unit,
    servingSize: row.serving_size,
    servingLabel: row.serving_label || '',
    servingG: row.serving_g,
    protein: row.protein,
    carbs: row.carbs,
    fat: row.fat,
    calories: row.calories,
    fiber: row.fiber || 0,
    gi: row.gi || 'low',
    digestionSpeed: row.digestion_speed || 'medium',
    category: row.category,
    tags: row.tags || [],
    contextTags: row.context_tags || ['Home'],
    periTraining: row.peri_training || false,
    preBed: row.pre_bed || false,
    isCustom: true,
  }));
}

export async function saveCustomFood(userId: string, food: any) {
  await supabase.from('food_library').upsert({
    id: food.customId,
    user_id: userId,
    brand: food.brand,
    product_name: food.productName,
    serving_unit: food.servingUnit,
    serving_size: food.servingSize,
    serving_label: food.servingLabel,
    serving_g: food.servingG,
    protein: food.protein,
    carbs: food.carbs,
    fat: food.fat,
    calories: food.calories,
    fiber: food.fiber,
    gi: food.gi,
    digestion_speed: food.digestionSpeed,
    category: food.category,
    tags: food.tags,
    context_tags: food.contextTags,
    peri_training: food.periTraining,
    pre_bed: food.preBed,
  }, { onConflict: 'id' });
}

export async function deleteCustomFood(customId: string) {
  await supabase.from('food_library').delete().eq('id', customId);
}
