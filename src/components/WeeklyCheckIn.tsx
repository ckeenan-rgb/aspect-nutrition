import { useState } from 'react';
import { format, addDays, startOfWeek } from 'date-fns';
import { useStore } from '../store/useStore';
import type { TrainingType, DayOfWeek, WeeklySchedule } from '../types';

const DAYS: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu',
  friday: 'Fri', saturday: 'Sat', sunday: 'Sun',
};

const TRAINING_OPTIONS: { value: TrainingType; label: string }[] = [
  { value: 'rest', label: 'Off' },
  { value: 'lift_only', label: 'Lift' },
  { value: 'conditioning_only', label: 'Cond' },
  { value: 'lift_conditioning', label: 'Lift+Cond' },
];

const defaultSchedule: WeeklySchedule = {
  monday: 'rest', tuesday: 'rest', wednesday: 'rest', thursday: 'rest',
  friday: 'rest', saturday: 'rest', sunday: 'rest',
};

export function WeeklyCheckIn() {
  const saveWeeklyCheckIn = useStore((s) => s.saveWeeklyCheckIn);
  const setShowWeeklyCheckIn = useStore((s) => s.setShowWeeklyCheckIn);

  const nextMonday = startOfWeek(addDays(new Date(), 7), { weekStartsOn: 1 });
  const nextMondayStr = format(nextMonday, 'yyyy-MM-dd');

  const [step, setStep] = useState<'reflect' | 'schedule'>('reflect');
  const [form, setForm] = useState({
    overallStress: 5,
    trainingReflection: '',
    nutritionBottlenecks: '',
    missedMeals: '',
    libido: 5,
  });
  const [schedule, setSchedule] = useState<WeeklySchedule>(defaultSchedule);

  function handleSubmit() {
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

  if (step === 'reflect') {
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

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setShowWeeklyCheckIn(false)}
              className="rounded-xl bg-zinc-100 px-5 py-3 text-sm font-medium text-zinc-500 hover:text-zinc-900"
            >
              &larr; Back
            </button>
            <button
              onClick={() => setStep('schedule')}
              className="flex-1 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-500"
            >
              Next: Plan Next Week
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white px-4 py-8">
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-zinc-900">Plan Next Week</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Week of {format(nextMonday, 'MMM d')} — set your training for each day
          </p>
        </div>

        <div className="space-y-3">
          {DAYS.map((day, i) => {
            const date = addDays(nextMonday, i);
            return (
              <div key={day} className="rounded-xl bg-zinc-50 p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-zinc-900">
                    {DAY_LABELS[day]} <span className="text-zinc-500">{format(date, 'MMM d')}</span>
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {TRAINING_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setSchedule({ ...schedule, [day]: opt.value })}
                      className={`rounded-lg py-1.5 text-xs font-medium transition ${
                        schedule[day] === opt.value
                          ? 'bg-blue-600 text-white'
                          : 'bg-zinc-200 text-zinc-500 hover:text-zinc-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={() => setStep('reflect')}
            className="flex-1 rounded-xl bg-zinc-100 py-3 text-sm font-medium text-zinc-500 hover:text-zinc-900"
          >
            Back
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Submit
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
