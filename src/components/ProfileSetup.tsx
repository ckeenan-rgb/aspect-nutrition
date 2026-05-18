import { useState } from 'react';
import { useStore } from '../store/useStore';
import { lbsToKg } from '../utils/macros';
import type { Sex, BodyCompGoal, TrainingTime, UserProfile } from '../types';

export function ProfileSetup() {
  const profile = useStore((s) => s.profile);
  const setProfile = useStore((s) => s.setProfile);

  const [form, setForm] = useState({
    name: profile?.name ?? '',
    sex: (profile?.sex ?? 'male') as Sex,
    dob: profile?.dateOfBirth ?? '1995-01-01',
    heightFt: profile ? String(Math.floor(profile.heightCm / 30.48)) : '5',
    heightIn: profile ? String(Math.round((profile.heightCm % 30.48) / 2.54)) : '10',
    weightLbs: profile ? String(Math.round(profile.weightKg * 2.20462)) : '',
    bodyFatPct: profile?.bodyFatPct ? String(profile.bodyFatPct) : '',
    goal: (profile?.goal ?? 'maintain') as BodyCompGoal,
    targetWeightLbs: profile?.targetWeightKg ? String(Math.round(profile.targetWeightKg * 2.20462)) : '',
    trainingTime: (profile?.trainingTime ?? 'morning') as TrainingTime,
    mealCount: profile?.mealCount ?? 4,
    showMealSuggestions: profile?.showMealSuggestions ?? true,
  });

  function handleSave() {
    const heightCm = Math.round(Number(form.heightFt) * 30.48 + Number(form.heightIn) * 2.54);
    const weightKg = lbsToKg(Number(form.weightLbs));
    const bodyFatPct = form.bodyFatPct ? Number(form.bodyFatPct) : null;
    const targetWeightKg = form.targetWeightLbs ? lbsToKg(Number(form.targetWeightLbs)) : null;

    const p: UserProfile = {
      name: form.name,
      sex: form.sex,
      dateOfBirth: form.dob,
      heightCm,
      weightKg,
      bodyFatPct,
      goal: form.goal,
      targetWeightKg,
      trainingTime: form.trainingTime,
      mealCount: form.mealCount,
      showMealSuggestions: form.showMealSuggestions,
    };
    setProfile(p);
  }

  const isEditing = !!profile;

  return (
    <div className="min-h-screen bg-white px-4 py-10">
      <div className="w-full max-w-md mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-zinc-900">{isEditing ? 'Edit Profile' : 'Set Up Your Profile'}</h1>
          <p className="text-sm text-zinc-500 mt-1">Used to calculate your daily macro targets</p>
        </div>

        <div className="space-y-4">
          <Field label="Name">
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
              className="input-field-light"
            />
          </Field>

          <Field label="Sex">
            <div className="flex gap-2">
              {(['male', 'female'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setForm({ ...form, sex: s })}
                  className={`flex-1 rounded-lg py-2 text-sm font-medium capitalize transition ${
                    form.sex === s ? 'bg-blue-600 text-white' : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Date of Birth">
            <input
              type="date"
              value={form.dob}
              onChange={(e) => setForm({ ...form, dob: e.target.value })}
              className="input-field-light"
            />
          </Field>

          <Field label="Height">
            <div className="flex gap-2 items-center">
              <input
                type="number"
                value={form.heightFt}
                onChange={(e) => setForm({ ...form, heightFt: e.target.value })}
                className="input-field-light w-20"
                min="3"
                max="8"
              />
              <span className="text-zinc-500 text-sm">ft</span>
              <input
                type="number"
                value={form.heightIn}
                onChange={(e) => setForm({ ...form, heightIn: e.target.value })}
                className="input-field-light w-20"
                min="0"
                max="11"
              />
              <span className="text-zinc-500 text-sm">in</span>
            </div>
          </Field>

          <Field label="Current Weight">
            <div className="flex gap-2 items-center">
              <input
                type="number"
                value={form.weightLbs}
                onChange={(e) => setForm({ ...form, weightLbs: e.target.value })}
                placeholder="185"
                className="input-field-light flex-1"
              />
              <span className="text-zinc-500 text-sm">lbs</span>
            </div>
          </Field>

          <Field label="Body Fat % (optional)">
            <div className="flex gap-2 items-center">
              <input
                type="number"
                value={form.bodyFatPct}
                onChange={(e) => setForm({ ...form, bodyFatPct: e.target.value })}
                placeholder="15"
                className="input-field-light flex-1"
              />
              <span className="text-zinc-500 text-sm">%</span>
            </div>
          </Field>

          <Field label="Goal">
            <div className="flex gap-2">
              {([
                { value: 'lose', label: 'Lose' },
                { value: 'maintain', label: 'Maintain' },
                { value: 'gain', label: 'Gain' },
              ] as const).map((g) => (
                <button
                  key={g.value}
                  onClick={() => setForm({ ...form, goal: g.value })}
                  className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                    form.goal === g.value ? 'bg-blue-600 text-white' : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </Field>

          <Field label="When do you train?">
            <div className="flex gap-2">
              {([
                { value: 'morning', label: 'Morning' },
                { value: 'midday', label: 'Midday' },
                { value: 'evening', label: 'Evening' },
              ] as const).map((t) => (
                <button
                  key={t.value}
                  onClick={() => setForm({ ...form, trainingTime: t.value })}
                  className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                    form.trainingTime === t.value ? 'bg-blue-600 text-white' : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </Field>

          <Field label="How many meals per day?">
            <div className="flex gap-2">
              {[3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  onClick={() => setForm({ ...form, mealCount: n })}
                  className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                    form.mealCount === n ? 'bg-blue-600 text-white' : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Meal display mode">
            <div className="flex gap-2">
              {([
                { value: true, label: 'Food Suggestions' },
                { value: false, label: 'Macros Only' },
              ] as const).map((opt) => (
                <button
                  key={String(opt.value)}
                  onClick={() => setForm({ ...form, showMealSuggestions: opt.value })}
                  className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                    form.showMealSuggestions === opt.value ? 'bg-blue-600 text-white' : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              {form.showMealSuggestions
                ? 'Show specific foods and gram amounts for each meal'
                : 'Show only macro targets per meal — pick your own foods'}
            </p>
          </Field>

          {form.goal !== 'maintain' && (
            <Field label="Target Weight">
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  value={form.targetWeightLbs}
                  onChange={(e) => setForm({ ...form, targetWeightLbs: e.target.value })}
                  placeholder="195"
                  className="input-field-light flex-1"
                />
                <span className="text-zinc-500 text-sm">lbs</span>
              </div>
            </Field>
          )}
        </div>

        <button
          onClick={handleSave}
          disabled={!form.name || !form.weightLbs}
          className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isEditing ? 'Save Changes' : 'Get Started'}
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-700 mb-1.5">{label}</label>
      {children}
    </div>
  );
}
