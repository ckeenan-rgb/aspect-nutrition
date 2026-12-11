import { format, startOfWeek, addDays, parseISO, isToday as checkIsToday } from 'date-fns';
import { useStore, getTrainingTypeForDate, getWeightForDate, getWeeklyScheduleForDate } from '../store/useStore';
import { getDayTotals, getTargetsForDay } from '../utils/macros';
import { getMealTargets } from '../engine/meal-timing';
import { calculateBaseTEE } from '../engine/tdee';
import { lbsToKg } from '../utils/macros';
import type { DayData, TrainingType, Meal } from '../types';

const TRAINING_LABELS: Record<TrainingType, { label: string; color: string }> = {
  rest: { label: 'Rest', color: 'text-zinc-400' },
  lift_only: { label: 'Lift', color: 'text-green-600' },
  conditioning_only: { label: 'Cond', color: 'text-blue-600' },
  lift_conditioning: { label: 'Lift+Cond', color: 'text-orange-600' },
};

export function WeekView() {
  const selectedDate = useStore((s) => s.selectedDate);
  const allDays = useStore((s) => s.days);
  const profile = useStore((s) => s.profile);
  const weeklyCheckIns = useStore((s) => s.weeklyCheckIns);
  const dailyCheckIns = useStore((s) => s.dailyCheckIns);
  const setSelectedDate = useStore((s) => s.setSelectedDate);
  const setViewMode = useStore((s) => s.setViewMode);

  const foodPreferences = useStore((s) => s.foodPreferences);
  const trainingSchedule = useStore((s) => s.trainingSchedule);

  if (!profile) return null;

  const weekStart = startOfWeek(parseISO(selectedDate), { weekStartsOn: 1 });
  const weeklySchedule = getWeeklyScheduleForDate(format(weekStart, 'yyyy-MM-dd'), weeklyCheckIns, trainingSchedule);

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(weekStart, i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const day: DayData = allDays[dateStr] ?? { date: dateStr, meals: [] };
    const trainingType = getTrainingTypeForDate(dateStr, weeklyCheckIns, trainingSchedule);
    const bodyweight = getWeightForDate(dateStr, dailyCheckIns);
    const totals = getDayTotals(day);
    const targets = getTargetsForDay(profile, trainingType, bodyweight, weeklySchedule, dateStr);
    const mealTargets = getMealTargets(targets, trainingType, profile.trainingTime, profile.mealCount, foodPreferences);
    return { date, dateStr, day, trainingType, bodyweight, totals, targets, mealTargets };
  });

  function handleDayClick(dateStr: string) {
    setSelectedDate(dateStr);
    setViewMode('day');
  }

  // Find max number of meal slots across the week for consistent layout
  const maxMealSlots = Math.max(...days.map((d) => Math.max(d.mealTargets.length, d.day.meals.length)), 1);

  // Weekly BMR comparison
  const firstDayBodyweight = getWeightForDate(format(weekStart, 'yyyy-MM-dd'), dailyCheckIns);
  const weightKg = firstDayBodyweight ? lbsToKg(firstDayBodyweight) : profile.weightKg;
  const weeklyTEE = calculateBaseTEE({
    weightKg,
    heightCm: profile.heightCm,
    dob: profile.dateOfBirth,
    sex: profile.sex,
    schedule: weeklySchedule,
  }) * 7;
  const weeklyConsumed = days.reduce((sum, d) => sum + d.totals.calories, 0);
  const weeklyDiffPct = weeklyTEE > 0 ? ((weeklyConsumed - weeklyTEE) / weeklyTEE) * 100 : 0;

  // Color coding based on goal
  function getWeeklyColor(pct: number): string {
    if (profile!.goal === 'lose') {
      if (pct <= -15) return 'text-green-600 bg-green-50 ring-green-200';
      if (pct <= 0) return 'text-amber-600 bg-amber-50 ring-amber-200';
      return 'text-red-600 bg-red-50 ring-red-200';
    }
    if (profile!.goal === 'gain') {
      if (pct >= 5) return 'text-green-600 bg-green-50 ring-green-200';
      if (pct >= 0) return 'text-amber-600 bg-amber-50 ring-amber-200';
      return 'text-red-600 bg-red-50 ring-red-200';
    }
    // maintain
    if (Math.abs(pct) <= 5) return 'text-green-600 bg-green-50 ring-green-200';
    if (Math.abs(pct) <= 15) return 'text-amber-600 bg-amber-50 ring-amber-200';
    return 'text-red-600 bg-red-50 ring-red-200';
  }

  const weeklyColorClass = getWeeklyColor(weeklyDiffPct);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-900">
          Week of {format(weekStart, 'MMMM d')}
        </h1>

        {/* Weekly BMR comparison */}
        <div className={`rounded-lg ring-1 px-4 py-2.5 ${weeklyColorClass}`}>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider opacity-70">Weekly Consumed / TEE</p>
              <p className="text-sm font-semibold">
                {weeklyConsumed.toLocaleString()} / {weeklyTEE.toLocaleString()} kcal
              </p>
            </div>
            <div className="text-2xl font-bold">
              {weeklyDiffPct >= 0 ? '+' : ''}{weeklyDiffPct.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-white shadow-sm ring-1 ring-zinc-300 overflow-hidden">
        <div className="grid grid-cols-7 divide-x divide-zinc-200">
          {days.map(({ date, dateStr, day, trainingType, totals, targets, mealTargets }) => {
            const isToday = checkIsToday(date);
            const calPct = targets.calories > 0
              ? Math.min(Math.round((totals.calories / targets.calories) * 100), 100)
              : 0;
            const training = TRAINING_LABELS[trainingType];

            return (
              <div
                key={dateStr}
                className={`flex flex-col min-w-0 ${isToday ? 'bg-blue-50/40' : ''}`}
              >
                {/* Day header */}
                <div
                  onClick={() => handleDayClick(dateStr)}
                  className={`px-3 py-3 border-b-2 cursor-pointer transition hover:bg-zinc-50
                    ${isToday ? 'border-blue-400 bg-blue-50' : 'border-zinc-200 bg-zinc-50'}
                  `}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs font-bold uppercase tracking-wide ${isToday ? 'text-blue-700' : 'text-zinc-800'}`}>
                      {format(date, 'EEE')}
                    </span>
                    <span className={`text-[10px] font-semibold ${training.color}`}>
                      {training.label}
                    </span>
                  </div>
                  <p className={`text-[10px] ${isToday ? 'text-blue-500' : 'text-zinc-500'}`}>
                    {format(date, 'MMM d')}
                  </p>

                  {/* Daily totals */}
                  <div className="mt-2 space-y-1">
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm font-bold text-zinc-900">{totals.calories}</span>
                      <span className="text-[10px] text-zinc-500">/ {targets.calories}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-zinc-200">
                      <div
                        className={`h-full rounded-full transition-all ${calPct >= 80 ? 'bg-green-500' : calPct > 0 ? 'bg-amber-400' : 'bg-zinc-300'}`}
                        style={{ width: `${calPct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1.5 text-[9px] font-medium text-zinc-500">
                        <span>{totals.protein}p</span>
                        <span>{totals.carbs}c</span>
                        <span>{totals.fat}f</span>
                      </div>
                      <span className={`text-[10px] font-bold ${calPct >= 80 ? 'text-green-600' : calPct > 0 ? 'text-amber-600' : 'text-zinc-400'}`}>
                        {calPct}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Meal slots */}
                <div className="flex-1 divide-y divide-zinc-200">
                  {mealTargets.map((mt, mi) => {
                    const loggedMeal: Meal | undefined = day.meals[mi];

                    return (
                      <div key={mt.slot} className="px-2.5 py-2">
                        {/* Meal label + macro summary */}
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              loggedMeal ? 'bg-green-500' : 'bg-zinc-300'
                            }`} />
                            <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wide">
                              {mt.label}
                            </span>
                          </div>
                          <span className="text-[9px] font-medium text-zinc-400">
                            {mt.calories}kcal
                          </span>
                        </div>

                        {/* Food items */}
                        {mt.foods.length > 0 && (
                          <div className="space-y-0.5 pl-3">
                            {mt.foods.map((food) => (
                              <div key={food.name} className="flex items-baseline justify-between gap-1">
                                <p className="text-[10px] text-zinc-700 truncate">{food.name}</p>
                                <span className="text-[9px] text-zinc-400 shrink-0">{food.grams}g</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Macro line */}
                        <p className="text-[8px] text-zinc-400 mt-1 pl-3">
                          {mt.protein}p &middot; {mt.carbs}c &middot; {mt.fat}f
                        </p>

                        {/* Logged overlay if meal was logged */}
                        {loggedMeal && (
                          <div className="mt-1.5 pl-3 pt-1 border-t border-green-200">
                            <p className="text-[9px] font-semibold text-green-700">
                              Logged: {loggedMeal.calories}kcal &middot; {loggedMeal.protein}p &middot; {loggedMeal.carbs}c &middot; {loggedMeal.fat}f
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Any extra logged meals beyond target slots */}
                  {day.meals.slice(mealTargets.length).map((meal) => (
                    <div key={meal.id} className="px-2.5 py-2 min-h-[60px]">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-green-500" />
                        <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wide truncate">
                          Extra
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-zinc-800 truncate">{meal.name}</p>
                      <p className="text-[9px] text-zinc-500 mt-0.5">
                        {meal.calories}kcal &middot; {meal.protein}p &middot; {meal.carbs}c &middot; {meal.fat}f
                      </p>
                    </div>
                  ))}

                  {/* Empty padding if fewer meals than max */}
                  {Array.from({ length: Math.max(0, maxMealSlots - Math.max(mealTargets.length, day.meals.length)) }).map((_, i) => (
                    <div key={`pad-${i}`} className="px-2.5 py-2 min-h-[60px]" />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
