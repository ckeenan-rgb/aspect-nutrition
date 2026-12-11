import { useState, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameMonth, isToday } from 'date-fns';
import { useStore, getTrainingTypeForDate } from '../store/useStore';
import type { TrainingType } from '../types';

const TRAINING_OPTIONS: { value: TrainingType; label: string; short: string; color: string; bg: string }[] = [
  { value: 'rest', label: 'Rest', short: 'Off', color: 'text-zinc-500', bg: 'bg-zinc-100' },
  { value: 'lift_only', label: 'Lift', short: 'L', color: 'text-green-700', bg: 'bg-green-100' },
  { value: 'conditioning_only', label: 'Conditioning', short: 'C', color: 'text-blue-700', bg: 'bg-blue-100' },
  { value: 'lift_conditioning', label: 'Lift + Cond', short: 'L+C', color: 'text-orange-700', bg: 'bg-orange-100' },
];

const DOW_HEADERS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

function getOptionStyle(t: TrainingType) {
  return TRAINING_OPTIONS.find((o) => o.value === t) ?? TRAINING_OPTIONS[0];
}

export function TrainingCalendar() {
  const setShowTrainingCalendar = useStore((s) => s.setShowTrainingCalendar);
  const weeklyCheckIns = useStore((s) => s.weeklyCheckIns);
  const trainingSchedule = useStore((s) => s.trainingSchedule);
  const setTrainingBulk = useStore((s) => s.setTrainingBulk);

  const [viewMonth, setViewMonth] = useState(new Date());
  const [pendingChanges, setPendingChanges] = useState<Record<string, TrainingType>>({});
  const [brush, setBrush] = useState<TrainingType | null>(null);

  const cells = useMemo(() => {
    const monthStart = startOfMonth(viewMonth);
    const monthEnd = endOfMonth(viewMonth);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const result: { date: Date; dateStr: string; inMonth: boolean; training: TrainingType }[] = [];
    let cursor = calStart;
    while (cursor <= calEnd) {
      const dateStr = format(cursor, 'yyyy-MM-dd');
      const inMonth = isSameMonth(cursor, viewMonth);
      const merged = { ...trainingSchedule, ...pendingChanges };
      const training = getTrainingTypeForDate(dateStr, weeklyCheckIns, merged);
      result.push({ date: cursor, dateStr, inMonth, training });
      cursor = addDays(cursor, 1);
    }
    return result;
  }, [viewMonth, weeklyCheckIns, trainingSchedule, pendingChanges]);

  const weeks = useMemo(() => {
    const result: typeof cells[] = [];
    for (let i = 0; i < cells.length; i += 7) {
      result.push(cells.slice(i, i + 7));
    }
    return result;
  }, [cells]);

  const stats = useMemo(() => {
    const inMonth = cells.filter((c) => c.inMonth);
    const training = inMonth.filter((c) => c.training !== 'rest').length;
    const rest = inMonth.length - training;
    return { total: inMonth.length, training, rest };
  }, [cells]);

  function toggleDay(dateStr: string) {
    const current = pendingChanges[dateStr] ?? getTrainingTypeForDate(dateStr, weeklyCheckIns, trainingSchedule);
    if (brush) {
      setPendingChanges((prev) => ({ ...prev, [dateStr]: brush }));
    } else {
      const order: TrainingType[] = ['rest', 'lift_only', 'conditioning_only', 'lift_conditioning'];
      const nextIdx = (order.indexOf(current) + 1) % order.length;
      setPendingChanges((prev) => ({ ...prev, [dateStr]: order[nextIdx] }));
    }
  }

  function handleSave() {
    if (Object.keys(pendingChanges).length > 0) {
      setTrainingBulk(pendingChanges);
      setPendingChanges({});
    }
  }

  const hasPending = Object.keys(pendingChanges).length > 0;

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">Training Calendar</h1>
            <p className="text-sm text-zinc-500 mt-1">Plan your training for the month</p>
          </div>
          <button
            onClick={() => setShowTrainingCalendar(false)}
            className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-600 shadow-sm ring-1 ring-zinc-200 hover:bg-zinc-50"
          >
            Back
          </button>
        </div>

        {/* Month navigation */}
        <div className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-300">
          <button
            onClick={() => setViewMonth(subMonths(viewMonth, 1))}
            className="rounded-lg bg-zinc-100 px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-200"
          >
            &larr;
          </button>
          <h2 className="text-lg font-bold text-zinc-900">{format(viewMonth, 'MMMM yyyy')}</h2>
          <button
            onClick={() => setViewMonth(addMonths(viewMonth, 1))}
            className="rounded-lg bg-zinc-100 px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-200"
          >
            &rarr;
          </button>
        </div>

        {/* Brush selector */}
        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-300">
          <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">Paint Mode — click days to assign</p>
          <div className="flex gap-2">
            {TRAINING_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setBrush(brush === opt.value ? null : opt.value)}
                className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition ring-1 ${
                  brush === opt.value
                    ? 'bg-blue-600 text-white ring-blue-600'
                    : `${opt.bg} ${opt.color} ring-zinc-200 hover:ring-zinc-300`
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {brush && (
            <p className="text-xs text-blue-600 mt-2">Click any day to set it to <strong>{TRAINING_OPTIONS.find(o => o.value === brush)?.label}</strong>. Click the active button above to deselect.</p>
          )}
        </div>

        {/* Calendar grid */}
        <div className="rounded-xl bg-white shadow-sm ring-1 ring-zinc-300 overflow-hidden">
          {/* DOW headers */}
          <div className="grid grid-cols-7 border-b border-zinc-200 bg-zinc-50">
            {DOW_HEADERS.map((d) => (
              <div key={d} className="px-2 py-2.5 text-[10px] font-bold text-zinc-500 uppercase tracking-wider text-center">
                {d}
              </div>
            ))}
          </div>

          {/* Week rows */}
          {weeks.map((week, wi) => (
            <div key={wi} className="grid grid-cols-7 border-b border-zinc-200 last:border-b-0">
              {week.map((day) => {
                const style = getOptionStyle(day.training);
                const isPending = day.dateStr in pendingChanges;
                const today_ = isToday(day.date);

                return (
                  <button
                    key={day.dateStr}
                    onClick={() => day.inMonth && toggleDay(day.dateStr)}
                    disabled={!day.inMonth}
                    className={`min-h-[80px] p-2 text-left transition border-r border-zinc-200 last:border-r-0
                      ${!day.inMonth ? 'bg-zinc-100/50 opacity-40 cursor-default' : 'hover:bg-zinc-50 cursor-pointer'}
                      ${today_ ? 'ring-2 ring-inset ring-blue-400' : ''}
                      ${isPending ? 'ring-2 ring-inset ring-amber-400' : ''}
                    `}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-xs font-semibold ${today_ ? 'text-blue-700' : day.inMonth ? 'text-zinc-800' : 'text-zinc-400'}`}>
                        {format(day.date, 'd')}
                      </span>
                    </div>
                    {day.inMonth && (
                      <div className={`rounded-md px-2 py-1 text-center ${style.bg}`}>
                        <span className={`text-xs font-bold ${style.color}`}>{style.short}</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-300 text-center">
            <p className="text-xs text-zinc-500 font-medium">Total Days</p>
            <p className="text-2xl font-bold text-zinc-900">{stats.total}</p>
          </div>
          <div className="rounded-xl bg-green-50 p-4 shadow-sm ring-1 ring-green-200 text-center">
            <p className="text-xs text-green-600 font-medium">Training Days</p>
            <p className="text-2xl font-bold text-green-900">{stats.training}</p>
          </div>
          <div className="rounded-xl bg-zinc-50 p-4 shadow-sm ring-1 ring-zinc-200 text-center">
            <p className="text-xs text-zinc-500 font-medium">Rest Days</p>
            <p className="text-2xl font-bold text-zinc-700">{stats.rest}</p>
          </div>
        </div>

        {/* Save button */}
        {hasPending && (
          <div className="sticky bottom-4">
            <button
              onClick={handleSave}
              className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg hover:bg-blue-500 transition"
            >
              Save {Object.keys(pendingChanges).length} Change{Object.keys(pendingChanges).length !== 1 ? 's' : ''}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
