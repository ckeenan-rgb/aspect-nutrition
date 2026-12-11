import { useState } from 'react';
import { format, addDays, startOfWeek } from 'date-fns';
import { useStore, getWeeklyScheduleForDate } from '../store/useStore';

export function WeeklyCheckIn() {
  const saveWeeklyCheckIn = useStore((s) => s.saveWeeklyCheckIn);
  const setShowWeeklyCheckIn = useStore((s) => s.setShowWeeklyCheckIn);
  const weeklyCheckIns = useStore((s) => s.weeklyCheckIns);
  const trainingSchedule = useStore((s) => s.trainingSchedule);

  const nextMonday = startOfWeek(addDays(new Date(), 7), { weekStartsOn: 1 });
  const nextMondayStr = format(nextMonday, 'yyyy-MM-dd');

  const [form, setForm] = useState({
    overallStress: 5,
    trainingReflection: '',
    nutritionBottlenecks: '',
    missedMeals: '',
    libido: 5,
  });

  function handleSubmit() {
    const schedule = getWeeklyScheduleForDate(nextMondayStr, weeklyCheckIns, trainingSchedule);
    saveWeeklyCheckIn({
      weekOf: nextMondayStr,
      completedAt: new Date().toISOString(),
      overallStress: form.overallStress,
      trainingReflection: form.trainingReflection,
      nutritionBottlenecks: form.nutritionBottlenecks,
      missedMeals: form.missedMeals,
      libido: form.libido,
      schedule,
    });
    setShowWeeklyCheckIn(false);
  }

  return (
    <div className="min-h-screen bg-white px-4 py-8">
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-zinc-900">Weekly Check-In</h1>
          <p className="text-sm text-zinc-500 mt-1">Reflect on this past week</p>
        </div>

        <div className="space-y-5">
          <ScaleQuestion
            label="How was your overall stress this week?"
            value={form.overallStress}
            onChange={(v) => setForm({ ...form, overallStress: v })}
            low="Very low"
            high="Very high"
          />

          <TextQuestion
            label="Reflecting on training — how did it go?"
            value={form.trainingReflection}
            onChange={(v) => setForm({ ...form, trainingReflection: v })}
            placeholder="Energy levels, performance, anything notable..."
          />

          <TextQuestion
            label="Any bottlenecks with nutrition?"
            value={form.nutritionBottlenecks}
            onChange={(v) => setForm({ ...form, nutritionBottlenecks: v })}
            placeholder="Meal prep issues, cravings, timing problems..."
          />

          <TextQuestion
            label="Did you find yourself missing or changing meals?"
            value={form.missedMeals}
            onChange={(v) => setForm({ ...form, missedMeals: v })}
            placeholder="Which meals, how often, what changed..."
          />

          <ScaleQuestion
            label="How is your libido?"
            value={form.libido}
            onChange={(v) => setForm({ ...form, libido: v })}
            low="Very low"
            high="Very high"
          />
        </div>

        <div className="rounded-xl bg-blue-50 ring-1 ring-blue-200 p-4">
          <p className="text-xs text-blue-700 font-medium">
            Use the <strong>Training Calendar</strong> in the sidebar to plan your training schedule for the month.
          </p>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={() => setShowWeeklyCheckIn(false)}
            className="rounded-xl bg-zinc-100 px-5 py-3 text-sm font-medium text-zinc-500 hover:text-zinc-900"
          >
            &larr; Back
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Submit Check-In
          </button>
        </div>
      </div>
    </div>
  );
}

function ScaleQuestion({
  label, value, onChange, low, high,
}: {
  label: string; value: number; onChange: (v: number) => void; low: string; high: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-700 mb-2">{label}</label>
      <div className="flex gap-1">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            onClick={() => onChange(n)}
            className={`flex-1 rounded-lg py-2 text-xs font-medium transition ${
              n === value
                ? 'bg-blue-600 text-white'
                : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-[10px] text-zinc-400">{low}</span>
        <span className="text-[10px] text-zinc-400">{high}</span>
      </div>
    </div>
  );
}

function TextQuestion({
  label, value, onChange, placeholder,
}: {
  label: string; value: string; onChange: (v: string) => void; placeholder: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-700 mb-2">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="input-field-light resize-none"
      />
    </div>
  );
}
