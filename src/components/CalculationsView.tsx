import { useStore, getWeightForDate, getWeeklyScheduleForDate } from '../store/useStore';
import { calculateBMR, getAgeFromDOB } from '../engine/bmr';
import { getWeeklyActivityFactor } from '../engine/activity-factors';
import { calculateBaseTEE } from '../engine/tdee';
import { getWeeklyCalorieDistribution } from '../engine/weekly-calories';
import { calculateDailyMacros } from '../engine/macros';
import { lbsToKg } from '../utils/macros';
import type { DayOfWeek, TrainingType, WeeklySchedule } from '../types';

const DAYS: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu',
  friday: 'Fri', saturday: 'Sat', sunday: 'Sun',
};

const TRAINING_LABELS: Record<TrainingType, string> = {
  rest: 'Rest', lift_only: 'Lift', conditioning_only: 'Cardio', lift_conditioning: 'Lift + Cardio',
};

export function CalculationsView() {
  const profile = useStore((s) => s.profile);
  const selectedDate = useStore((s) => s.selectedDate);
  const weeklyCheckIns = useStore((s) => s.weeklyCheckIns);
  const dailyCheckIns = useStore((s) => s.dailyCheckIns);

  const trainingSchedule = useStore((s) => s.trainingSchedule);

  if (!profile) return null;

  const bodyweight = getWeightForDate(selectedDate, dailyCheckIns);
  const weeklySchedule = getWeeklyScheduleForDate(selectedDate, weeklyCheckIns, trainingSchedule);
  const weightKg = bodyweight ? lbsToKg(bodyweight) : profile.weightKg;
  const age = getAgeFromDOB(profile.dateOfBirth);
  const bmr = calculateBMR(weightKg, profile.heightCm, age, profile.sex);
  const activityFactor = getWeeklyActivityFactor(weeklySchedule);
  const tee = calculateBaseTEE({ weightKg, heightCm: profile.heightCm, dob: profile.dateOfBirth, sex: profile.sex, schedule: weeklySchedule });
  const weeklyCalories = getWeeklyCalorieDistribution(tee, profile.goal, weeklySchedule);

  const trainingDayCount = Object.values(weeklySchedule).filter((t) => t !== 'rest').length;

  const goalLabel = profile.goal === 'lose' ? 'Fat Loss' : profile.goal === 'gain' ? 'Muscle Gain' : 'Maintenance';
  const goalMultiplier = profile.goal === 'lose' ? '75% of weekly TEE' : profile.goal === 'gain' ? '110% of weekly TEE' : '100% of weekly TEE';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Calculation Breakdown</h1>
        <p className="text-sm text-zinc-500 mt-1">How your daily calorie and macro targets are derived</p>
      </div>

      {/* Step 1: BMR */}
      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-300">
        <div className="flex items-center gap-3 mb-4">
          <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-sm font-bold">1</span>
          <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">Basal Metabolic Rate (BMR)</h2>
        </div>
        <p className="text-xs text-zinc-500 mb-4">Harris-Benedict equation — the energy you burn at complete rest.</p>

        <div className="rounded-lg bg-zinc-50 ring-1 ring-zinc-200 p-4 mb-4 font-mono text-sm text-zinc-700">
          {profile.sex === 'male' ? (
            <span>66 + (13.7 × {weightKg.toFixed(1)} kg) + (5 × {profile.heightCm} cm) − (6.8 × {age} yrs)</span>
          ) : (
            <span>655 + (9.6 × {weightKg.toFixed(1)} kg) + (1.8 × {profile.heightCm} cm) − (4.7 × {age} yrs)</span>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="rounded-lg bg-blue-50 ring-1 ring-blue-200 px-4 py-2">
            <p className="text-xs text-blue-600 font-medium">BMR</p>
            <p className="text-lg font-bold text-blue-900">{Math.round(bmr)} kcal</p>
          </div>
          <div className="text-xs text-zinc-400 space-y-0.5">
            <p>Weight: {weightKg.toFixed(1)} kg {bodyweight ? `(${bodyweight} lbs — from check-in)` : '(from profile)'}</p>
            <p>Height: {profile.heightCm} cm</p>
            <p>Age: {age} yrs ({profile.sex})</p>
          </div>
        </div>
      </div>

      {/* Step 2: Activity Factor */}
      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-300">
        <div className="flex items-center gap-3 mb-4">
          <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-sm font-bold">2</span>
          <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">Weekly Activity Factor</h2>
        </div>
        <p className="text-xs text-zinc-500 mb-4">Based on total training days this week — stays constant across all days.</p>

        <div className="grid grid-cols-4 gap-3 mb-4">
          {[
            { range: '0 days', factor: 1.2, active: trainingDayCount === 0 },
            { range: '1–3 days', factor: 1.375, active: trainingDayCount >= 1 && trainingDayCount <= 3 },
            { range: '4–5 days', factor: 1.55, active: trainingDayCount >= 4 && trainingDayCount <= 5 },
            { range: '6–7 days', factor: 1.725, active: trainingDayCount >= 6 },
          ].map((tier) => (
            <div
              key={tier.range}
              className={`rounded-lg px-3 py-2 text-center ring-1 ${
                tier.active
                  ? 'bg-green-50 ring-green-300 text-green-900'
                  : 'bg-zinc-50 ring-zinc-200 text-zinc-400'
              }`}
            >
              <p className="text-xs font-medium">{tier.range}</p>
              <p className={`text-lg font-bold ${tier.active ? 'text-green-700' : 'text-zinc-300'}`}>{tier.factor}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 text-sm text-zinc-600">
          <span>Your schedule: <strong>{trainingDayCount} training day{trainingDayCount !== 1 ? 's' : ''}</strong></span>
          <span className="text-zinc-300">→</span>
          <span className="font-mono font-bold text-green-700">{activityFactor}</span>
        </div>
      </div>

      {/* Step 3: TEE */}
      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-300">
        <div className="flex items-center gap-3 mb-4">
          <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-sm font-bold">3</span>
          <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">Total Energy Expenditure (TEE)</h2>
        </div>
        <p className="text-xs text-zinc-500 mb-4">Your maintenance calories — the same every day of the week.</p>

        <div className="rounded-lg bg-zinc-50 ring-1 ring-zinc-200 p-4 mb-4 font-mono text-sm text-zinc-700">
          BMR × Activity Factor = {Math.round(bmr)} × {activityFactor} = <strong>{tee} kcal</strong>
        </div>

        <div className="rounded-lg bg-blue-50 ring-1 ring-blue-200 px-4 py-2 inline-block">
          <p className="text-xs text-blue-600 font-medium">Base TEE (maintenance)</p>
          <p className="text-lg font-bold text-blue-900">{tee} kcal / day</p>
        </div>
      </div>

      {/* Step 4: Weekly Distribution */}
      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-300">
        <div className="flex items-center gap-3 mb-4">
          <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-sm font-bold">4</span>
          <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">Weekly Calorie Distribution</h2>
        </div>
        <p className="text-xs text-zinc-500 mb-4">
          Goal: <strong>{goalLabel}</strong> — target {goalMultiplier} distributed across the week.
        </p>

        {profile.goal === 'lose' && (
          <div className="rounded-lg bg-amber-50 ring-1 ring-amber-200 p-3 mb-4 text-xs text-amber-800">
            <p><strong>Rest days:</strong> −30% (= TEE × 0.70)</p>
            <p><strong>Training days:</strong> solve for remainder to hit ~25% average weekly deficit</p>
            <p><strong>Floor:</strong> no day exceeds −35% deficit</p>
          </div>
        )}
        {profile.goal === 'gain' && (
          <div className="rounded-lg bg-emerald-50 ring-1 ring-emerald-200 p-3 mb-4 text-xs text-emerald-800">
            <p><strong>Training days:</strong> +15% (= TEE × 1.15)</p>
            <p><strong>Rest days:</strong> solve for remainder to hit ~10% average weekly surplus</p>
            <p><strong>Floor:</strong> rest days never below TEE (maintenance)</p>
          </div>
        )}
        {profile.goal === 'maintain' && (
          <div className="rounded-lg bg-zinc-100 ring-1 ring-zinc-200 p-3 mb-4 text-xs text-zinc-600">
            <p>All days set to TEE — no surplus or deficit.</p>
          </div>
        )}

        <div className="overflow-hidden rounded-lg ring-1 ring-zinc-200">
          <table className="w-full text-sm">
            <thead className="bg-zinc-100">
              <tr>
                <th className="text-left px-4 py-2 text-xs font-bold text-zinc-500 uppercase">Day</th>
                <th className="text-left px-4 py-2 text-xs font-bold text-zinc-500 uppercase">Training</th>
                <th className="text-right px-4 py-2 text-xs font-bold text-zinc-500 uppercase">Calories</th>
                <th className="text-right px-4 py-2 text-xs font-bold text-zinc-500 uppercase">vs TEE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {DAYS.map((day) => {
                const cals = weeklyCalories[day];
                const diff = cals - tee;
                const pct = ((diff / tee) * 100).toFixed(0);
                const training = weeklySchedule[day];
                return (
                  <tr key={day} className={training !== 'rest' ? 'bg-green-50/40' : ''}>
                    <td className="px-4 py-2 font-medium text-zinc-900">{DAY_LABELS[day]}</td>
                    <td className="px-4 py-2 text-zinc-500">{TRAINING_LABELS[training]}</td>
                    <td className="px-4 py-2 text-right font-mono font-semibold text-zinc-900">{cals}</td>
                    <td className={`px-4 py-2 text-right font-mono text-xs font-medium ${
                      diff > 0 ? 'text-green-600' : diff < 0 ? 'text-red-600' : 'text-zinc-400'
                    }`}>
                      {diff > 0 ? '+' : ''}{diff} ({diff >= 0 ? '+' : ''}{pct}%)
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-zinc-50 border-t border-zinc-200">
              <tr>
                <td className="px-4 py-2 text-xs font-bold text-zinc-500 uppercase" colSpan={2}>Weekly Total</td>
                <td className="px-4 py-2 text-right font-mono font-bold text-zinc-900">
                  {DAYS.reduce((s, d) => s + weeklyCalories[d], 0).toLocaleString()}
                </td>
                <td className="px-4 py-2 text-right text-xs text-zinc-400">
                  avg {Math.round(DAYS.reduce((s, d) => s + weeklyCalories[d], 0) / 7)}/day
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Step 5: Macro Breakdown per day type */}
      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-300">
        <div className="flex items-center gap-3 mb-4">
          <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-sm font-bold">5</span>
          <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">Macro Targets per Day Type</h2>
        </div>
        <p className="text-xs text-zinc-500 mb-4">
          Order: Protein first (goal-based g/kg) → Fat (% of cals, floor 0.3g/kg) → Carbs fill remainder (capped by training type).
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Show unique day types */}
          {getUniqueDayTypes(weeklySchedule, weeklyCalories).map(({ trainingType, calories, days }) => {
            const macros = calculateDailyMacros({ weightKg, dayCalories: calories, training: trainingType, goal: profile.goal });
            const proteinPerKg = profile.goal === 'maintain' ? 2.0 : 2.2;
            const fatPct = profile.goal === 'gain' ? 20 : 25;
            return (
              <div key={`${trainingType}-${calories}`} className="rounded-lg ring-1 ring-zinc-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-zinc-900">{TRAINING_LABELS[trainingType]} Days</h3>
                  <span className="text-xs text-zinc-400">{days.map(d => DAY_LABELS[d]).join(', ')}</span>
                </div>
                <div className="text-xs text-zinc-600 space-y-1.5 mb-3">
                  <p>Budget: <span className="font-mono font-semibold">{calories} kcal</span></p>
                  <p>① Protein: {proteinPerKg}g/kg × {weightKg.toFixed(1)} = <span className="font-mono font-semibold text-red-600">{macros.protein}g</span> ({macros.protein * 4} kcal)</p>
                  <p>② Fat: {fatPct}% of {calories} = <span className="font-mono font-semibold text-violet-600">{macros.fat}g</span> ({macros.fat * 9} kcal)</p>
                  <p>③ Carbs: ({calories} − {macros.protein * 4} − {macros.fat * 9}) ÷ 4 = <span className="font-mono font-semibold text-amber-600">{macros.carbs}g</span></p>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <div className="rounded bg-blue-50 p-2 text-center">
                    <p className="text-[10px] text-blue-600 font-medium">Calories</p>
                    <p className="text-sm font-bold text-blue-900">{macros.calories}</p>
                  </div>
                  <div className="rounded bg-red-50 p-2 text-center">
                    <p className="text-[10px] text-red-600 font-medium">Protein</p>
                    <p className="text-sm font-bold text-red-900">{macros.protein}g</p>
                  </div>
                  <div className="rounded bg-amber-50 p-2 text-center">
                    <p className="text-[10px] text-amber-600 font-medium">Carbs</p>
                    <p className="text-sm font-bold text-amber-900">{macros.carbs}g</p>
                  </div>
                  <div className="rounded bg-violet-50 p-2 text-center">
                    <p className="text-[10px] text-violet-600 font-medium">Fat</p>
                    <p className="text-sm font-bold text-violet-900">{macros.fat}g</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function getUniqueDayTypes(schedule: WeeklySchedule, calories: Record<DayOfWeek, number>) {
  const map = new Map<string, { trainingType: TrainingType; calories: number; days: DayOfWeek[] }>();
  for (const day of DAYS) {
    const key = `${schedule[day]}-${calories[day]}`;
    if (!map.has(key)) {
      map.set(key, { trainingType: schedule[day], calories: calories[day], days: [] });
    }
    map.get(key)!.days.push(day);
  }
  return Array.from(map.values());
}
