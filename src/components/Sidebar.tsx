import { format, addDays, subDays, addWeeks, subWeeks, addMonths, subMonths, parseISO } from 'date-fns';
import { useStore } from '../store/useStore';
import { useAuth } from '../lib/auth';
import type { ViewMode } from '../types';

const VIEWS: { mode: ViewMode; label: string; icon: string }[] = [
  { mode: 'day', label: 'Day', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { mode: 'week', label: 'Week', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
  { mode: 'month', label: 'Month', icon: 'M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { mode: 'calculations', label: 'Calculations', icon: 'M9 7h6m0 10v-3m-3 3v-6m-3 6v-1M3 3h18v18H3V3z' },
];

export function Sidebar() {
  const { signOut } = useAuth();
  const clearStore = useStore((s) => s.clearStore);
  const selectedDate = useStore((s) => s.selectedDate);
  const setSelectedDate = useStore((s) => s.setSelectedDate);
  const viewMode = useStore((s) => s.viewMode);
  const setViewMode = useStore((s) => s.setViewMode);
  const setShowWeeklyCheckIn = useStore((s) => s.setShowWeeklyCheckIn);
  const setShowDailyCheckIn = useStore((s) => s.setShowDailyCheckIn);
  const setShowProfile = useStore((s) => s.setShowProfile);
  const setShowFoodPreferences = useStore((s) => s.setShowFoodPreferences);
  const setShowFoodLibrary = useStore((s) => s.setShowFoodLibrary);
  const setShowTrainingCalendar = useStore((s) => s.setShowTrainingCalendar);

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

  return (
    <aside className="flex w-56 flex-col border-r border-zinc-300 bg-white">
      <div className="px-5 py-6">
        <h1 className="text-lg font-bold text-zinc-900 tracking-tight">Nutrition</h1>
        <p className="text-xs text-zinc-400 mt-0.5">Performance Tracker</p>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {VIEWS.map((v) => (
          <button
            key={v.mode}
            onClick={() => setViewMode(v.mode)}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
              viewMode === v.mode
                ? 'bg-blue-50 text-blue-700'
                : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
            }`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d={v.icon} />
            </svg>
            {v.label}
          </button>
        ))}

        <div className="pt-4 pb-2">
          <p className="px-3 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Navigate</p>
        </div>

        <div className="flex items-center gap-1 px-1">
          <button
            onClick={() => navigate(-1)}
            className="flex-1 rounded-md bg-zinc-100 py-1.5 text-center text-sm text-zinc-600 hover:bg-zinc-200 transition"
          >
            &larr;
          </button>
          <button
            onClick={goToday}
            className="flex-[2] rounded-md bg-zinc-100 py-1.5 text-center text-sm text-zinc-600 hover:bg-zinc-200 transition"
          >
            Today
          </button>
          <button
            onClick={() => navigate(1)}
            className="flex-1 rounded-md bg-zinc-100 py-1.5 text-center text-sm text-zinc-600 hover:bg-zinc-200 transition"
          >
            &rarr;
          </button>
        </div>

        <div className="px-3 py-2">
          <p className="text-sm font-medium text-zinc-900">{format(current, 'EEEE')}</p>
          <p className="text-xs text-zinc-500">{format(current, 'MMMM d, yyyy')}</p>
        </div>

        <div className="pt-4 pb-2">
          <p className="px-3 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Actions</p>
        </div>

        <button
          onClick={() => setShowDailyCheckIn(true)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20V10M18 20V4M6 20v-4" />
          </svg>
          Daily Metrics
        </button>

        <button
          onClick={() => setShowWeeklyCheckIn(true)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          Weekly Check-In
        </button>

        <button
          onClick={() => setShowTrainingCalendar(true)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          Training Calendar
        </button>

        <button
          onClick={() => setShowFoodLibrary(true)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
          </svg>
          Food Library
        </button>

        <button
          onClick={() => setShowFoodPreferences(true)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8zM6 1v3M10 1v3M14 1v3" />
          </svg>
          Food Preferences
        </button>

        <button
          onClick={() => setShowProfile(true)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
          </svg>
          Profile Settings
        </button>
      </nav>

      <div className="border-t border-zinc-300 px-3 py-4 space-y-2">
        <button
          onClick={() => { clearStore(); signOut(); }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 transition"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Sign Out
        </button>
        <p className="px-3 text-[10px] text-zinc-400">ASPECT HP</p>
      </div>
    </aside>
  );
}
