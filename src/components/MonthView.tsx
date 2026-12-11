import { useMemo } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, parseISO, isSameMonth, isToday } from 'date-fns';
import { useStore, getTrainingTypeForDate, getWeightForDate, getWeeklyScheduleForDate } from '../store/useStore';
import { getDayTotals, getTargetsForDay } from '../utils/macros';
import type { TrainingType } from '../types';

const TRAINING_DOTS: Record<TrainingType, { color: string; label: string }> = {
  rest: { color: 'bg-zinc-300', label: 'R' },
  lift_only: { color: 'bg-green-500', label: 'L' },
  conditioning_only: { color: 'bg-blue-500', label: 'C' },
  lift_conditioning: { color: 'bg-orange-500', label: 'L+C' },
};

interface DayCell {
  date: Date;
  dateStr: string;
  inMonth: boolean;
  training: TrainingType;
  totals: { calories: number; protein: number; carbs: number; fat: number };
  targets: { calories: number; protein: number; carbs: number; fat: number };
  hasData: boolean;
  weight: number | null;
}

interface WeekSummary {
  totalCals: number;
  targetCals: number;
  avgProtein: number;
  avgCarbs: number;
  avgFat: number;
  daysLogged: number;
}

const DOW_HEADERS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export function MonthView() {
  const selectedDate = useStore((s) => s.selectedDate);
  const allDays = useStore((s) => s.days);
  const profile = useStore((s) => s.profile);
  const dailyCheckIns = useStore((s) => s.dailyCheckIns);
  const weeklyCheckIns = useStore((s) => s.weeklyCheckIns);
  const setSelectedDate = useStore((s) => s.setSelectedDate);
  const setViewMode = useStore((s) => s.setViewMode);

  const trainingSchedule = useStore((s) => s.trainingSchedule);

  const { weeks } = useMemo(() => {
    if (!profile) return { weeks: [] };

    const anchor = parseISO(selectedDate);
    const monthStart = startOfMonth(anchor);
    const monthEnd = endOfMonth(anchor);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const allCells: DayCell[] = [];
    let cursor = calStart;
    while (cursor <= calEnd) {
      const dateStr = format(cursor, 'yyyy-MM-dd');
      const inMonth = isSameMonth(cursor, anchor);
      const training = getTrainingTypeForDate(dateStr, weeklyCheckIns, trainingSchedule);
      const bodyweight = getWeightForDate(dateStr, dailyCheckIns);
      const weeklySchedule = getWeeklyScheduleForDate(dateStr, weeklyCheckIns, trainingSchedule);
      const targets = getTargetsForDay(profile, training, bodyweight, weeklySchedule, dateStr);
      const dayData = allDays[dateStr];
      const totals = dayData ? getDayTotals(dayData) : { calories: 0, protein: 0, carbs: 0, fat: 0 };
      const hasData = (dayData?.meals?.length ?? 0) > 0;

      allCells.push({ date: cursor, dateStr, inMonth, training, totals, targets, hasData, weight: bodyweight });
      cursor = addDays(cursor, 1);
    }

    // Group into weeks of 7
    const weekRows: { days: DayCell[]; summary: WeekSummary }[] = [];
    for (let i = 0; i < allCells.length; i += 7) {
      const weekDays = allCells.slice(i, i + 7);
      const inMonthDays = weekDays.filter((d) => d.inMonth);

      let totalCals = 0;
      let targetCals = 0;
      let totalP = 0;
      let totalC = 0;
      let totalF = 0;
      let daysLogged = 0;

      for (const d of inMonthDays) {
        totalCals += d.totals.calories;
        targetCals += d.targets.calories;
        totalP += d.totals.protein;
        totalC += d.totals.carbs;
        totalF += d.totals.fat;
        if (d.hasData) daysLogged++;
      }

      const count = inMonthDays.length || 1;
      weekRows.push({
        days: weekDays,
        summary: {
          totalCals,
          targetCals,
          avgProtein: Math.round(totalP / count),
          avgCarbs: Math.round(totalC / count),
          avgFat: Math.round(totalF / count),
          daysLogged,
        },
      });
    }

    return { weeks: weekRows };
  }, [selectedDate, allDays, profile, dailyCheckIns, weeklyCheckIns, trainingSchedule]);

  if (!profile) return null;

  const current = parseISO(selectedDate);

  function handleDayClick(dateStr: string) {
    setSelectedDate(dateStr);
    setViewMode('day');
  }

  function calPct(actual: number, target: number): number {
    if (target <= 0 || actual <= 0) return 0;
    return Math.min(Math.round((actual / target) * 100), 100);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900">
        {format(current, 'MMMM yyyy')}
      </h1>

      <div className="rounded-xl bg-white shadow-sm ring-1 ring-zinc-300 overflow-hidden">
        {/* Header row: DOW + SUMMARY */}
        <div className="grid grid-cols-[repeat(7,1fr)_180px] border-b-2 border-zinc-200 bg-zinc-50">
          {DOW_HEADERS.map((d) => (
            <div key={d} className="px-2 py-2.5 text-[10px] font-bold text-zinc-500 uppercase tracking-wider text-center border-r border-zinc-200 last:border-r-0">
              {d}
            </div>
          ))}
          <div className="px-3 py-2.5 text-[10px] font-bold text-zinc-500 uppercase tracking-wider text-center bg-zinc-100 border-l border-zinc-300">
            SUMMARY
          </div>
        </div>

        {/* Week rows */}
        {weeks.map((week, wi) => (
          <div
            key={wi}
            className="grid grid-cols-[repeat(7,1fr)_180px] border-b border-zinc-200 last:border-b-0"
          >
            {/* Day cells */}
            {week.days.map((day) => {
              const today = isToday(day.date);
              const pct = calPct(day.totals.calories, day.targets.calories);
              const dot = TRAINING_DOTS[day.training];

              return (
                <div
                  key={day.dateStr}
                  onClick={() => day.inMonth && handleDayClick(day.dateStr)}
                  className={`min-h-[110px] border-r border-zinc-200 last:border-r-0 p-2 transition cursor-pointer
                    ${!day.inMonth ? 'bg-zinc-100/80 opacity-50' : 'hover:bg-blue-50/40'}
                    ${today ? 'bg-blue-50 ring-2 ring-inset ring-blue-400' : ''}
                  `}
                >
                  {/* Date number + training dot */}
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-xs font-semibold ${today ? 'text-blue-700' : day.inMonth ? 'text-zinc-800' : 'text-zinc-400'}`}>
                      {today ? `Today ${format(day.date, 'd')}` : format(day.date, 'd')}
                    </span>
                    {day.inMonth && day.training !== 'rest' && (
                      <span className={`flex items-center gap-1 text-[9px] font-semibold text-zinc-600`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${dot.color}`} />
                        {dot.label}
                      </span>
                    )}
                  </div>

                  {/* Macro breakdown - only show for in-month days */}
                  {day.inMonth && (
                    <div className="space-y-1">
                      {/* Calorie bar */}
                      <div>
                        <div className="flex items-baseline justify-between">
                          <span className="text-[10px] font-semibold text-zinc-800">
                            {day.hasData ? day.totals.calories : '-'}
                          </span>
                          <span className="text-[9px] text-zinc-500 font-medium">
                            / {day.targets.calories}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-zinc-200 mt-0.5">
                          <div
                            className={`h-full rounded-full transition-all ${pct >= 80 ? 'bg-green-500' : pct > 0 ? 'bg-amber-400' : 'bg-zinc-300'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {/* Macro pills */}
                      {day.hasData && (
                        <div className="flex gap-1 flex-wrap">
                          <MacroPill label="P" actual={day.totals.protein} target={day.targets.protein} />
                          <MacroPill label="C" actual={day.totals.carbs} target={day.targets.carbs} />
                          <MacroPill label="F" actual={day.totals.fat} target={day.targets.fat} />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Weekly summary sidebar */}
            <div className="bg-zinc-50 border-l border-zinc-300 p-3 flex flex-col justify-center">
              <div className="space-y-2">
                {/* Calories */}
                <div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wide">Calories</span>
                    <span className="text-[10px] font-semibold text-zinc-500">{calPct(week.summary.totalCals, week.summary.targetCals)}%</span>
                  </div>
                  <p className="text-sm font-bold text-zinc-900">
                    {week.summary.totalCals.toLocaleString()}
                    <span className="text-zinc-500 font-medium text-xs"> / {week.summary.targetCals.toLocaleString()}</span>
                  </p>
                </div>

                {/* Avg macros */}
                <div className="grid grid-cols-3 gap-1">
                  <SummaryMacro label="P" value={week.summary.avgProtein} unit="g" color="text-red-600" />
                  <SummaryMacro label="C" value={week.summary.avgCarbs} unit="g" color="text-amber-600" />
                  <SummaryMacro label="F" value={week.summary.avgFat} unit="g" color="text-violet-600" />
                </div>

                {/* Days logged */}
                <p className="text-[10px] font-medium text-zinc-500">
                  {week.summary.daysLogged}/7 days logged
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MacroPill({ label, actual, target }: { label: string; actual: number; target: number }) {
  const pct = target > 0 ? actual / target : 0;
  const color = pct >= 0.9 && pct <= 1.1 ? 'text-green-700 bg-green-50' : pct > 0 ? 'text-amber-700 bg-amber-50' : 'text-zinc-400 bg-zinc-100';

  return (
    <span className={`inline-flex items-baseline gap-0.5 rounded px-1 py-0.5 text-[9px] font-medium ${color}`}>
      {label}: {actual}
      <span className="text-[8px] opacity-60">/{target}</span>
    </span>
  );
}

function SummaryMacro({ label, value, unit, color }: { label: string; value: number; unit: string; color: string }) {
  return (
    <div className="text-center">
      <p className={`text-[10px] font-semibold ${color}`}>{label}</p>
      <p className="text-xs font-medium text-zinc-700">{value}<span className="text-zinc-400">{unit}</span></p>
    </div>
  );
}
