import { useState } from 'react';
import { format } from 'date-fns';
import { useStore } from '../store/useStore';
import type { MetricEntry } from '../types';

interface MetricConfig {
  key: string;
  label: string;
  unit: string;
  type: 'number' | 'scale' | 'select';
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  options?: { value: number; label: string }[];
}

const SLEEP_QUALITY_OPTIONS = [
  { value: 1, label: 'Horrible' },
  { value: 2, label: 'Poor' },
  { value: 3, label: 'Bad' },
  { value: 4, label: 'Average' },
  { value: 5, label: 'Good' },
  { value: 6, label: 'Better' },
  { value: 7, label: 'Best' },
];

const FATIGUE_OPTIONS = [
  { value: 1, label: 'None' },
  { value: 2, label: 'Very Low' },
  { value: 3, label: 'Low' },
  { value: 4, label: 'Average' },
  { value: 5, label: 'High' },
  { value: 6, label: 'Very High' },
  { value: 7, label: 'Extreme' },
];

const METRICS: MetricConfig[] = [
  { key: 'weight', label: 'Weight', unit: 'lbs', type: 'number', step: 0.1, placeholder: 'e.g. 185' },
  { key: 'sleepHours', label: 'Sleep Hours', unit: 'hrs', type: 'number', step: 0.5, min: 0, max: 24, placeholder: 'e.g. 7.5' },
  { key: 'sleepQuality', label: 'Sleep Quality', unit: '', type: 'select', options: SLEEP_QUALITY_OPTIONS },
  { key: 'fatigue', label: 'Fatigue', unit: '', type: 'select', options: FATIGUE_OPTIONS },
  { key: 'soreness', label: 'Soreness', unit: '/10', type: 'scale', min: 1, max: 10 },
  { key: 'stress', label: 'Stress', unit: '/10', type: 'scale', min: 1, max: 10 },
  { key: 'yesterdaysTraining', label: "Yesterday's Training", unit: '/10', type: 'scale', min: 1, max: 10 },
  { key: 'overallFeeling', label: 'Overall Feeling', unit: '/10', type: 'scale', min: 1, max: 10 },
  { key: 'sickness', label: 'Sickness', unit: '/10', type: 'scale', min: 1, max: 10 },
  { key: 'injury', label: 'Injury', unit: '/10', type: 'scale', min: 1, max: 10 },
];

const TIME_OPTIONS = [
  '05:00', '05:30', '06:00', '06:30', '07:00', '07:30',
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30', '18:00', '18:30', '19:00', '19:30',
  '20:00', '20:30', '21:00', '21:30', '22:00',
];

function formatTime12(t: string) {
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'pm' : 'am';
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${m.toString().padStart(2, '0')}${ampm}`;
}

function nowTime() {
  const d = new Date();
  const h = d.getHours().toString().padStart(2, '0');
  const m = (Math.round(d.getMinutes() / 30) * 30 % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

type MetricsForm = Record<string, MetricEntry>;

export function DailyCheckIn() {
  const saveDailyCheckIn = useStore((s) => s.saveDailyCheckIn);
  const setShowDailyCheckIn = useStore((s) => s.setShowDailyCheckIn);
  const existingCheckIn = useStore((s) => s.dailyCheckIns[format(new Date(), 'yyyy-MM-dd')]);
  const today = format(new Date(), 'yyyy-MM-dd');

  // Track which metrics the user has added
  const [activeMetrics, setActiveMetrics] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    if (existingCheckIn?.metrics) {
      Object.keys(existingCheckIn.metrics).forEach((k) => initial.add(k));
    }
    return initial;
  });

  const [metricsForm, setMetricsForm] = useState<MetricsForm>(() => {
    const initial: MetricsForm = {};
    if (existingCheckIn?.metrics) {
      for (const [k, v] of Object.entries(existingCheckIn.metrics)) {
        if (v) initial[k] = { ...v };
      }
    }
    return initial;
  });

  const [note, setNote] = useState(existingCheckIn?.note ?? '');

  function addMetric(key: string) {
    setActiveMetrics((prev) => new Set(prev).add(key));
    if (!metricsForm[key]) {
      const cfg = METRICS.find((m) => m.key === key);
      const defaultValue = cfg?.type === 'scale' ? 5 : cfg?.type === 'select' ? 0 : 0;
      setMetricsForm((prev) => ({
        ...prev,
        [key]: { value: defaultValue, time: nowTime() },
      }));
    }
  }

  function removeMetric(key: string) {
    setActiveMetrics((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
    setMetricsForm((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function updateMetricValue(key: string, value: number) {
    setMetricsForm((prev) => ({
      ...prev,
      [key]: { ...prev[key], value },
    }));
  }

  function updateMetricTime(key: string, time: string) {
    setMetricsForm((prev) => ({
      ...prev,
      [key]: { ...prev[key], time },
    }));
  }

  function handleSave(andClose: boolean) {
    // Build metrics object
    const metrics: Record<string, MetricEntry> = {};
    for (const key of activeMetrics) {
      if (metricsForm[key]) metrics[key] = metricsForm[key];
    }

    // Extract weight and sleep for backward compat
    const bw = metrics.weight?.value || existingCheckIn?.bodyweight || 0;
    const sleep = metrics.sleepQuality?.value || existingCheckIn?.sleep || 5;
    const soreness = metrics.soreness?.value || existingCheckIn?.soreness || 5;

    saveDailyCheckIn({
      date: today,
      sleep,
      motivationTrain: existingCheckIn?.motivationTrain || 5,
      motivationDiet: existingCheckIn?.motivationDiet || 5,
      soreness,
      bodyweight: bw,
      metrics,
      note: note || undefined,
    });

    if (andClose) setShowDailyCheckIn(false);
  }

  const activeMetricConfigs = METRICS.filter((m) => activeMetrics.has(m.key));

  return (
    <div className="flex min-h-screen bg-zinc-100">
      {/* Left sidebar — metric picker */}
      <aside className="w-64 border-r border-zinc-300 bg-white flex flex-col">
        <div className="px-5 py-5 border-b border-zinc-200">
          <div className="flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-zinc-600">
              <path d="M12 20V10M18 20V4M6 20v-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h1 className="text-lg font-bold text-zinc-900">Metrics</h1>
          </div>
          <p className="text-xs text-zinc-500 mt-1">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
        </div>

        <div className="flex-1 overflow-y-auto py-3">
          <p className="px-5 text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">My Metrics</p>
          <div className="space-y-0.5">
            {METRICS.map((m) => {
              const isActive = activeMetrics.has(m.key);
              return (
                <button
                  key={m.key}
                  onClick={() => isActive ? removeMetric(m.key) : addMetric(m.key)}
                  className={`flex w-full items-center justify-between px-5 py-2.5 text-sm transition
                    ${isActive
                      ? 'text-blue-700 font-semibold bg-blue-50'
                      : 'text-zinc-700 font-medium hover:bg-zinc-50'
                    }
                  `}
                >
                  {m.label}
                  <span className={`text-lg leading-none ${isActive ? 'text-blue-400' : 'text-zinc-400'}`}>
                    {isActive ? '−' : '+'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-zinc-200 px-5 py-4">
          <button
            onClick={() => METRICS.forEach((m) => addMetric(m.key))}
            className="w-full rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-500 transition"
          >
            Add All Metrics
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col">
        {/* Top bar with actions */}
        <header className="flex items-center justify-between border-b border-zinc-300 bg-white px-6 py-3">
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-zinc-400">
              <path d="M12 20V10M18 20V4M6 20v-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="font-semibold text-zinc-800">Metrics</span>
            <span className="text-zinc-400">&middot;</span>
            <span>{format(new Date(), 'EEEE, MMMM d yyyy')}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSave(false)}
              className="rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-200 ring-1 ring-zinc-200 transition"
            >
              Save
            </button>
            <button
              onClick={() => handleSave(true)}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 transition"
            >
              Save &amp; Close
            </button>
            <button
              onClick={() => setShowDailyCheckIn(false)}
              className="rounded-lg p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition"
              title="Close"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </header>

        {/* Metric cards grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeMetricConfigs.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <p className="text-sm text-zinc-400">Click metrics on the left to add them</p>
                <p className="text-xs text-zinc-300 mt-1">Your entries will appear here as cards</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
              {activeMetricConfigs.map((cfg) => (
                <MetricCard
                  key={cfg.key}
                  config={cfg}
                  entry={metricsForm[cfg.key]}
                  onValueChange={(v) => updateMetricValue(cfg.key, v)}
                  onTimeChange={(t) => updateMetricTime(cfg.key, t)}
                  onRemove={() => removeMetric(cfg.key)}
                />
              ))}
            </div>
          )}

          {/* Note card */}
          <div className="rounded-xl bg-white ring-1 ring-zinc-300 shadow-sm p-5 max-w-2xl">
            <h3 className="text-sm font-bold text-zinc-800 mb-3">Note</h3>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note"
              rows={3}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-800 placeholder-zinc-400 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 resize-none"
            />
            <p className="text-right text-[10px] text-zinc-400 mt-1">{note.length}/8000</p>
          </div>
        </div>
      </main>
    </div>
  );
}

function MetricCard({
  config,
  entry,
  onValueChange,
  onTimeChange,
  onRemove,
}: {
  config: MetricConfig;
  entry: MetricEntry;
  onValueChange: (v: number) => void;
  onTimeChange: (t: string) => void;
  onRemove: () => void;
}) {
  const [showTimePicker, setShowTimePicker] = useState(false);

  return (
    <div className="rounded-xl bg-white ring-1 ring-zinc-300 shadow-sm p-5 relative group">
      {/* Remove button */}
      <button
        onClick={onRemove}
        className="absolute top-3 right-3 p-1 rounded text-zinc-300 hover:text-red-500 hover:bg-red-50 transition opacity-0 group-hover:opacity-100"
        title="Remove"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Header */}
      <h3 className="text-sm font-bold text-zinc-800 mb-3">{config.label}</h3>

      {/* Input */}
      {config.type === 'number' ? (
        <div className="mb-3">
          <div className="flex items-baseline gap-2">
            <input
              type="number"
              step={config.step ?? 1}
              min={config.min}
              max={config.max}
              value={entry.value || ''}
              onChange={(e) => onValueChange(parseFloat(e.target.value) || 0)}
              placeholder={config.placeholder}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-lg font-semibold text-zinc-900 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
            />
            <span className="text-sm font-medium text-zinc-500 shrink-0">{config.unit}</span>
          </div>
        </div>
      ) : config.type === 'select' && config.options ? (
        <div className="mb-3">
          <select
            value={entry.value}
            onChange={(e) => onValueChange(Number(e.target.value))}
            className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm font-semibold text-zinc-900 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 appearance-none cursor-pointer"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12' fill='none' stroke='%2371717a' stroke-width='2'%3E%3Cpath d='M3 4.5L6 7.5L9 4.5'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }}
          >
            <option value={0} disabled>Select {config.label}</option>
            {config.options.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          {entry.value > 0 && (
            <p className="mt-1.5 text-xs font-medium text-zinc-500">
              {config.options.find((o) => o.value === entry.value)?.label}
            </p>
          )}
        </div>
      ) : (
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-2xl font-bold text-zinc-900">{entry.value}</span>
            <span className="text-xs font-medium text-zinc-400">{config.unit}</span>
          </div>
          <div className="flex gap-0.5">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => onValueChange(n)}
                className={`flex-1 rounded py-1.5 text-xs font-semibold transition ${
                  n === entry.value
                    ? 'bg-blue-600 text-white'
                    : n <= entry.value
                    ? 'bg-blue-100 text-blue-600'
                    : 'bg-zinc-100 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-600'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Time picker */}
      <div className="relative">
        <button
          onClick={() => setShowTimePicker(!showTimePicker)}
          className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-700 transition"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          {formatTime12(entry.time)}
          <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 4.5L6 7.5L9 4.5" />
          </svg>
        </button>

        {showTimePicker && (
          <div className="absolute bottom-full left-0 mb-1 w-48 max-h-48 overflow-y-auto rounded-lg bg-white shadow-lg ring-1 ring-zinc-300 z-10">
            {TIME_OPTIONS.map((t) => (
              <button
                key={t}
                onClick={() => {
                  onTimeChange(t);
                  setShowTimePicker(false);
                }}
                className={`block w-full px-3 py-1.5 text-left text-xs transition ${
                  t === entry.time
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                {formatTime12(t)}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
