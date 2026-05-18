import { format, addDays, subDays, addWeeks, subWeeks, addMonths, subMonths, parseISO } from 'date-fns';
import { useStore } from '../store/useStore';
import type { ViewMode } from '../types';

export function DateNav() {
  const selectedDate = useStore((s) => s.selectedDate);
  const setSelectedDate = useStore((s) => s.setSelectedDate);
  const viewMode = useStore((s) => s.viewMode);
  const setViewMode = useStore((s) => s.setViewMode);

  const current = parseISO(selectedDate);

  function navigate(direction: -1 | 1) {
    let next: Date;
    if (viewMode === 'day') next = direction === 1 ? addDays(current, 1) : subDays(current, 1);
    else if (viewMode === 'week') next = direction === 1 ? addWeeks(current, 1) : subWeeks(current, 1);
    else next = direction === 1 ? addMonths(current, 1) : subMonths(current, 1);
    setSelectedDate(format(next, 'yyyy-MM-dd'));
  }

  function goToday() {
    setSelectedDate(format(new Date(), 'yyyy-MM-dd'));
  }

  const modes: ViewMode[] = ['day', 'week', 'month'];

  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex gap-1">
        {modes.map((m) => (
          <button
            key={m}
            onClick={() => setViewMode(m)}
            className={`rounded-lg px-3 py-1.5 text-sm capitalize transition ${
              viewMode === m
                ? 'bg-blue-600 text-white'
                : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => navigate(-1)}
          className="rounded-lg bg-zinc-100 px-2.5 py-1.5 text-zinc-500 hover:text-zinc-900"
        >
          &larr;
        </button>
        <button
          onClick={goToday}
          className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm text-zinc-500 hover:text-zinc-900"
        >
          Today
        </button>
        <button
          onClick={() => navigate(1)}
          className="rounded-lg bg-zinc-100 px-2.5 py-1.5 text-zinc-500 hover:text-zinc-900"
        >
          &rarr;
        </button>
      </div>
    </div>
  );
}
