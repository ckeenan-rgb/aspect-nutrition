import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { useStore, useDay, getTrainingTypeForDate, getWeightForDate, getWeeklyScheduleForDate } from '../store/useStore';
import { getDayTotals, getTargetsForDay } from '../utils/macros';
import { getMealTargets } from '../engine/meal-timing';
import { formatFoodAmount } from '../engine/food-database';
import { MacroRing } from './MacroRing';
import { MealLog } from './MealLog';
import type { TrainingType, MacroZone, MealSlot, MealTarget } from '../types';

const TRAINING_LABELS: Record<TrainingType, { label: string; icon: string }> = {
  rest: { label: 'Rest Day', icon: '\u{1F6CB}' },
  lift_only: { label: 'Lift Day', icon: '\u{1F3CB}' },
  conditioning_only: { label: 'Conditioning', icon: '\u{1F3C3}' },
  lift_conditioning: { label: 'Lift + Conditioning', icon: '\u{1F525}' },
};

const ZONE_COLORS: Record<MacroZone, string> = {
  green: 'bg-green-50 ring-green-200',
  yellow: 'bg-yellow-50 ring-yellow-200',
  red: 'bg-red-50 ring-red-200',
};

const ZONE_DOT: Record<MacroZone, string> = {
  green: 'bg-green-500',
  yellow: 'bg-yellow-500',
  red: 'bg-red-500',
};

interface LogDraft {
  slot: MealSlot;
  label: string;
  items: { name: string; brand: string; grams: number; origGrams: number; origP: number; origC: number; origF: number; origCal: number; servingUnit: 'g' | 'ml' | 'qty'; servingSize: number; servingLabel: string; servingG: number }[];
}

function scaleFood(item: LogDraft['items'][number]) {
  const ratio = item.origGrams > 0 ? item.grams / item.origGrams : 0;
  return {
    protein: Math.round(item.origP * ratio),
    carbs: Math.round(item.origC * ratio),
    fat: Math.round(item.origF * ratio * 10) / 10,
    calories: Math.round(item.origCal * ratio),
  };
}

// ─── Meal timing tips ────────────────────────────────────────

function getMealTip(zone: MacroZone, context: string, isRest: boolean): { title: string; tip: string } | null {
  const ctx = context.toLowerCase().trim();

  if (ctx === 'pre-training') {
    return {
      title: 'Pre-Training Fuel',
      tip: 'High-GI carbs for quick energy, lean fast-digesting protein, minimal fat and fiber to avoid sluggishness. Eat 60-90 min before training.',
    };
  }
  if (ctx === 'post-training') {
    return {
      title: 'Post-Training Recovery',
      tip: 'Fast-digesting protein (whey) plus high-GI carbs to replenish glycogen and spike insulin for nutrient shuttling. Keep fat low to speed absorption.',
    };
  }
  if (ctx === 'during training') {
    return {
      title: 'Intra-Training',
      tip: 'Simple carbs (dextrose/sports drink) plus EAAs to sustain performance and kickstart recovery mid-session.',
    };
  }
  if (ctx === 'peri-training') {
    return {
      title: 'Peri-Training Window',
      tip: 'This meal surrounds your training. Prioritize fast carbs and lean protein. Minimize fat and fiber for rapid digestion.',
    };
  }
  if (ctx === 'pre-bed') {
    return {
      title: 'Pre-Bed Meal',
      tip: 'Slow-digesting protein (casein, cottage cheese) supports overnight recovery. Moderate fat for satiety. Keep carbs low-GI or minimal.',
    };
  }

  // Generic zone-based tips
  if (zone === 'green' && !isRest) {
    return {
      title: 'High-Carb Window',
      tip: 'Near your training window — prioritize fast-digesting carbs and lean protein for performance and recovery.',
    };
  }
  if (zone === 'yellow') {
    return {
      title: 'Moderate Carbs',
      tip: 'Balanced meal with moderate-GI carbs (sweet potato, brown rice). Good slot for whole food protein and some healthy fats.',
    };
  }
  if (zone === 'red') {
    if (isRest) {
      return {
        title: 'Rest Day — Low Carb',
        tip: 'No training stimulus today. Keep carbs low-GI and fiber-rich. Focus on protein and healthy fats for satiety.',
      };
    }
    return {
      title: 'Low-Carb Window',
      tip: 'Far from training — focus on protein and fats. Low-GI carbs with fiber if any. Good time for nuts, avocado, or fatty fish.',
    };
  }

  return null;
}

export function DayView() {
  const selectedDate = useStore((s) => s.selectedDate);
  const profile = useStore((s) => s.profile);
  const weeklyCheckIns = useStore((s) => s.weeklyCheckIns);
  const dailyCheckIns = useStore((s) => s.dailyCheckIns);
  const day = useDay(selectedDate);
  const addMeal = useStore((s) => s.addMeal);
  const setShowDailyCheckIn = useStore((s) => s.setShowDailyCheckIn);
  const foodPreferences = useStore((s) => s.foodPreferences);

  const [logDraft, setLogDraft] = useState<LogDraft | null>(null);

  const trainingSchedule = useStore((s) => s.trainingSchedule);
  const setTrainingForDate = useStore((s) => s.setTrainingForDate);

  if (!profile) return null;

  const trainingType = getTrainingTypeForDate(selectedDate, weeklyCheckIns, trainingSchedule);
  const bodyweight = getWeightForDate(selectedDate, dailyCheckIns);
  const dailyCheckIn = dailyCheckIns[selectedDate];
  const weeklySchedule = getWeeklyScheduleForDate(selectedDate, weeklyCheckIns, trainingSchedule);

  const totals = getDayTotals(day);
  const targets = getTargetsForDay(profile, trainingType, bodyweight, weeklySchedule, selectedDate);

  const training = TRAINING_LABELS[trainingType];
  const isToday = selectedDate === format(new Date(), 'yyyy-MM-dd');
  const isRest = trainingType === 'rest';
  const showFoods = profile.showMealSuggestions !== false; // default true for legacy profiles
  const mealTargets = getMealTargets(targets, trainingType, profile.trainingTime, profile.mealCount, foodPreferences);

  function startLog(mt: MealTarget) {
    setLogDraft({
      slot: mt.slot,
      label: mt.label,
      items: mt.foods.map((fi) => ({
        name: fi.name, brand: fi.brand, grams: fi.grams, origGrams: fi.grams,
        origP: fi.protein, origC: fi.carbs, origF: fi.fat, origCal: fi.calories,
        servingUnit: fi.servingUnit, servingSize: fi.servingSize,
        servingLabel: fi.servingLabel, servingG: fi.servingG,
      })),
    });
  }

  function updateGrams(idx: number, grams: number) {
    if (!logDraft) return;
    const items = [...logDraft.items];
    items[idx] = { ...items[idx], grams };
    setLogDraft({ ...logDraft, items });
  }

  function confirmLog() {
    if (!logDraft) return;
    let totalP = 0, totalC = 0, totalF = 0, totalCal = 0;
    for (const item of logDraft.items) {
      const scaled = scaleFood(item);
      totalP += scaled.protein;
      totalC += scaled.carbs;
      totalF += scaled.fat;
      totalCal += scaled.calories;
    }
    addMeal(selectedDate, {
      id: crypto.randomUUID(),
      name: logDraft.label,
      slot: logDraft.slot,
      calories: totalCal, protein: totalP, carbs: totalC, fat: Math.round(totalF),
      items: logDraft.items.map((item) => {
        const scaled = scaleFood(item);
        return {
          foodName: item.name,
          brand: item.brand,
          grams: item.grams,
          servingG: item.origGrams,
          protein: scaled.protein,
          carbs: scaled.carbs,
          fat: Math.round(scaled.fat * 10) / 10,
          calories: scaled.calories,
        };
      }),
    });
    setLogDraft(null);
  }

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">
            {format(parseISO(selectedDate), 'EEEE, MMMM d')}
          </h1>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-lg">{training.icon}</span>
            <span className="text-sm font-medium text-zinc-600">{training.label}</span>
            {bodyweight && <span className="text-sm text-zinc-400">{bodyweight} lbs</span>}
            {dailyCheckIn && (
              <div className="flex gap-2 text-xs text-zinc-400">
                <span>Sleep {dailyCheckIn.sleep}/10</span>
                <span>Soreness {dailyCheckIn.soreness}/10</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {isToday && !dailyCheckIn && (
            <button
              onClick={() => setShowDailyCheckIn(true)}
              className="flex items-center gap-2 rounded-lg bg-blue-50 ring-1 ring-blue-200 px-4 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-100 transition"
            >
              <span>{'☀️'}</span>
              Morning Check-In
            </button>
          )}
        </div>
      </div>

      {/* Active Target Badge + Day Type Toggle */}
      <div className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-300">
        <div>
          <span className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold ${
            isRest ? 'bg-zinc-100 text-zinc-700' : 'bg-green-50 text-green-700 ring-1 ring-green-200'
          }`}>
            {training.icon} {isRest ? 'Rest Day Plan' : 'Training Day Plan'} &bull; {targets.calories.toLocaleString()} kcal
          </span>
          <p className="text-xs text-zinc-400 mt-1">P: {targets.protein}g &middot; C: {targets.carbs}g &middot; F: {targets.fat}g</p>
        </div>
        <div className="flex gap-1">
          {([
            { value: 'rest' as TrainingType, label: 'Off' },
            { value: 'lift_only' as TrainingType, label: 'Lift' },
            { value: 'conditioning_only' as TrainingType, label: 'Cond' },
            { value: 'lift_conditioning' as TrainingType, label: 'L+C' },
          ]).map((opt) => (
            <button
              key={opt.value}
              onClick={() => setTrainingForDate(selectedDate, opt.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                trainingType === opt.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Macro rings */}
      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-300">
        <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">Daily Targets</h2>
        <div className="grid grid-cols-4 gap-6 max-w-lg">
          <MacroRing label="Calories" current={totals.calories} target={targets.calories} unit="kcal" color="#3b82f6" />
          <MacroRing label="Protein" current={totals.protein} target={targets.protein} unit="g" color="#ef4444" />
          <MacroRing label="Carbs" current={totals.carbs} target={targets.carbs} unit="g" color="#f59e0b" />
          <MacroRing label="Fat" current={totals.fat} target={targets.fat} unit="g" color="#8b5cf6" />
        </div>
      </div>

      {/* Feeding Opportunities + Tips — side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Feeding Opportunities */}
        <div className="lg:col-span-3 rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-300">
          <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">Feeding Opportunities</h2>
          <div className="space-y-2">
            {mealTargets.map((mt) => {
              const isLogging = logDraft?.slot === mt.slot;

              return (
                <div
                  key={mt.slot}
                  className={`rounded-lg ring-1 px-4 py-3 transition ${ZONE_COLORS[mt.zone]}`}
                >
                  {/* Meal header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${ZONE_DOT[mt.zone]}`} />
                      <span className="text-sm font-medium text-zinc-900">{mt.label}</span>
                      {mt.context && (
                        <span className="text-[10px] text-zinc-500 uppercase tracking-wide font-medium">{mt.context}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex gap-3 text-xs text-zinc-500">
                        <span>P: {mt.protein}g</span>
                        <span>C: {mt.carbs}g</span>
                        <span>F: {mt.fat}g</span>
                      </div>
                      <span className="text-xs font-medium text-zinc-700">{mt.calories} kcal</span>
                    </div>
                  </div>

                  {/* Foods — visible only if showMealSuggestions */}
                  {showFoods && !isLogging && mt.foods.length > 0 && (
                    <div className="mt-3 space-y-1.5 border-t border-zinc-200/60 pt-3">
                      {mt.foods.map((food) => (
                        <div key={food.name} className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-zinc-900">
                              <span className="text-zinc-400">{food.brand}</span>
                              {food.brand !== 'Generic' ? ' — ' : ' — '}
                              <span className="font-medium">{food.name.replace(`${food.brand} — `, '')}</span>
                            </p>
                            <p className="text-[10px] text-zinc-400">
                              {food.protein}p &middot; {food.carbs}c &middot; {food.fat}f
                            </p>
                          </div>
                          <span className="text-sm font-medium text-zinc-700">{formatFoodAmount(food as any, food.grams)}</span>
                        </div>
                      ))}
                      <button
                        onClick={() => startLog(mt)}
                        className="w-full mt-3 rounded-lg bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-500 transition"
                      >
                        Log Meal
                      </button>
                    </div>
                  )}

                  {/* Logging mode */}
                  {isLogging && logDraft && (
                    <div className="mt-3 space-y-3 border-t border-zinc-200/60 pt-3">
                      {logDraft.items.map((item, idx) => {
                        const scaled = scaleFood(item);
                        const unitLabel = item.servingUnit === 'ml' ? 'ml' : 'g';
                        return (
                          <div key={item.name} className="flex items-center gap-3">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-zinc-900 truncate">
                                <span className="text-zinc-400">{item.brand}</span> — {item.name.replace(`${item.brand} — `, '')}
                              </p>
                              <p className="text-[10px] text-zinc-400">
                                {scaled.protein}p &middot; {scaled.carbs}c &middot; {scaled.fat}f &middot; {scaled.calories}kcal
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <input
                                type="number"
                                value={item.grams}
                                onChange={(e) => updateGrams(idx, Math.max(0, Number(e.target.value) || 0))}
                                className="w-16 rounded-md bg-white px-2 py-1 text-sm text-zinc-900 text-right outline-none ring-1 ring-zinc-300 focus:ring-blue-500"
                              />
                              <span className="text-xs text-zinc-500">{unitLabel}</span>
                            </div>
                          </div>
                        );
                      })}
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => setLogDraft(null)}
                          className="flex-1 rounded-lg bg-zinc-100 py-2 text-sm font-medium text-zinc-500 hover:text-zinc-900 transition"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => confirmLog()}
                          className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-500 transition"
                        >
                          Confirm
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Tips & Recommendations */}
        <div className="lg:col-span-2 rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-300">
          <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">
            Timing Notes
          </h2>
          <div className="space-y-3">
            {mealTargets.map((mt) => {
              const tip = getMealTip(mt.zone, mt.context, isRest);
              if (!tip) return null;
              return (
                <div key={mt.slot} className="rounded-lg bg-zinc-50 ring-1 ring-zinc-200 p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${ZONE_DOT[mt.zone]}`} />
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">{mt.label}</span>
                  </div>
                  <p className="text-xs font-semibold text-zinc-800">{tip.title}</p>
                  <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">{tip.tip}</p>
                </div>
              );
            })}

            {/* General day tip */}
            <div className="rounded-lg bg-blue-50 ring-1 ring-blue-200 p-3 mt-2">
              <p className="text-xs font-semibold text-blue-800">
                {isRest ? 'Rest Day Strategy' : 'Training Day Strategy'}
              </p>
              <p className="text-[11px] text-blue-600 mt-0.5 leading-relaxed">
                {isRest
                  ? 'No training stimulus today. Keep overall carbs lower and focus on protein for recovery. Distribute fats more evenly — this is a good day for fattier protein sources like salmon or whole eggs.'
                  : 'Concentrate carbs around your training window (green zone meals) for performance and recovery. Keep meals furthest from training leaner and higher in protein/fat.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Meal Log — compact, full width at bottom */}
      <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-zinc-300">
        <MealLog />
      </div>
    </div>
  );
}
