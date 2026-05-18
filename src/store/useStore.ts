import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { useMemo } from 'react';
import { format, startOfWeek } from 'date-fns';
import type {
  DayData,
  Meal,
  UserProfile,
  TrainingType,
  ViewMode,
  DailyCheckIn,
  WeeklyCheckIn,
  WeeklySchedule,
  DayOfWeek,
  FoodPreference,
} from '../types';

interface PersistedState {
  days: Record<string, DayData>;
  profile: UserProfile | null;
  dailyCheckIns: Record<string, DailyCheckIn>;
  weeklyCheckIns: Record<string, WeeklyCheckIn>; // keyed by weekOf (Monday date)
  foodPreferences: Record<string, FoodPreference>;
}

interface AppState extends PersistedState {
  selectedDate: string;
  viewMode: ViewMode;
  showWeeklyCheckIn: boolean;
  showDailyCheckIn: boolean;
  showProfile: boolean;
  showFoodPreferences: boolean;
  showFoodLibrary: boolean;

  setSelectedDate: (date: string) => void;
  setViewMode: (mode: ViewMode) => void;
  setShowWeeklyCheckIn: (show: boolean) => void;
  setShowDailyCheckIn: (show: boolean) => void;
  setShowProfile: (show: boolean) => void;
  setShowFoodPreferences: (show: boolean) => void;
  setShowFoodLibrary: (show: boolean) => void;
  addMeal: (date: string, meal: Meal) => void;
  removeMeal: (date: string, mealId: string) => void;
  setProfile: (profile: UserProfile) => void;
  saveDailyCheckIn: (checkIn: DailyCheckIn) => void;
  saveWeeklyCheckIn: (checkIn: WeeklyCheckIn) => void;
  setFoodPreference: (foodName: string, pref: FoodPreference) => void;
}

function createDay(date: string): DayData {
  return { date, meals: [] };
}

function loadPersistedState(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem('nutrition-tracker');
    if (raw) return JSON.parse(raw) as Partial<PersistedState>;
  } catch {}
  return {};
}

function saveState(state: PersistedState) {
  localStorage.setItem(
    'nutrition-tracker',
    JSON.stringify({
      days: state.days,
      profile: state.profile,
      dailyCheckIns: state.dailyCheckIns,
      weeklyCheckIns: state.weeklyCheckIns,
      foodPreferences: state.foodPreferences,
    })
  );
}

const persisted = loadPersistedState();
const today = format(new Date(), 'yyyy-MM-dd');
const needsDailyCheckIn = !!persisted.profile && !(persisted.dailyCheckIns ?? {})[today];

export const useStore = create<AppState>()(
  subscribeWithSelector((set) => ({
    days: persisted.days ?? {},
    profile: persisted.profile ?? null,
    dailyCheckIns: persisted.dailyCheckIns ?? {},
    weeklyCheckIns: persisted.weeklyCheckIns ?? {},
    foodPreferences: persisted.foodPreferences ?? {},
    selectedDate: today,
    viewMode: 'day' as ViewMode,
    showWeeklyCheckIn: false,
    showDailyCheckIn: needsDailyCheckIn,
    showProfile: false,
    showFoodPreferences: false,
    showFoodLibrary: false,

    setSelectedDate: (date) => set({ selectedDate: date }),
    setViewMode: (mode) => set({ viewMode: mode }),
    setShowWeeklyCheckIn: (show) => set({ showWeeklyCheckIn: show }),
    setShowDailyCheckIn: (show) => set({ showDailyCheckIn: show }),
    setShowProfile: (show) => set({ showProfile: show }),
    setShowFoodPreferences: (show) => set({ showFoodPreferences: show }),
    setShowFoodLibrary: (show) => set({ showFoodLibrary: show }),

    addMeal: (date, meal) =>
      set((state) => {
        const day = state.days[date] || createDay(date);
        return {
          days: {
            ...state.days,
            [date]: { ...day, meals: [...day.meals, meal] },
          },
        };
      }),

    removeMeal: (date, mealId) =>
      set((state) => {
        const day = state.days[date] || createDay(date);
        return {
          days: {
            ...state.days,
            [date]: { ...day, meals: day.meals.filter((m) => m.id !== mealId) },
          },
        };
      }),

    setProfile: (profile) => set({ profile }),

    saveDailyCheckIn: (checkIn) =>
      set((state) => ({
        dailyCheckIns: { ...state.dailyCheckIns, [checkIn.date]: checkIn },
      })),

    saveWeeklyCheckIn: (checkIn) =>
      set((state) => ({
        weeklyCheckIns: { ...state.weeklyCheckIns, [checkIn.weekOf]: checkIn },
      })),

    setFoodPreference: (foodName, pref) =>
      set((state) => {
        const next = { ...state.foodPreferences };
        if (pref === 'neutral') {
          delete next[foodName];
        } else {
          next[foodName] = pref;
        }
        return { foodPreferences: next };
      }),
  }))
);

useStore.subscribe(
  (s) => ({ days: s.days, profile: s.profile, dailyCheckIns: s.dailyCheckIns, weeklyCheckIns: s.weeklyCheckIns, foodPreferences: s.foodPreferences }),
  (slice) => saveState(slice),
  { equalityFn: Object.is }
);

export function useDay(date: string): DayData {
  const stored = useStore((s) => s.days[date]);
  return useMemo(
    () => stored ?? { date, meals: [] as Meal[] },
    [stored, date]
  );
}

const DAY_NAMES: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export function getTrainingTypeForDate(date: string, weeklyCheckIns: Record<string, WeeklyCheckIn>): TrainingType {
  const d = new Date(date + 'T12:00:00');
  const monday = startOfWeek(d, { weekStartsOn: 1 });
  const mondayStr = format(monday, 'yyyy-MM-dd');
  const checkIn = weeklyCheckIns[mondayStr];
  if (!checkIn) return 'rest';

  const dayIndex = Math.floor((d.getTime() - monday.getTime()) / (1000 * 60 * 60 * 24));
  const dayName = DAY_NAMES[Math.min(dayIndex, 6)];
  return checkIn.schedule[dayName] ?? 'rest';
}

export function getWeightForDate(date: string, dailyCheckIns: Record<string, DailyCheckIn>): number | null {
  const checkIn = dailyCheckIns[date];
  return checkIn?.bodyweight ?? null;
}

const DEFAULT_SCHEDULE: WeeklySchedule = {
  monday: 'rest', tuesday: 'rest', wednesday: 'rest', thursday: 'rest',
  friday: 'rest', saturday: 'rest', sunday: 'rest',
};

export function getWeeklyScheduleForDate(
  date: string,
  weeklyCheckIns: Record<string, WeeklyCheckIn>,
): WeeklySchedule {
  const d = new Date(date + 'T12:00:00');
  const monday = startOfWeek(d, { weekStartsOn: 1 });
  const mondayStr = format(monday, 'yyyy-MM-dd');
  return weeklyCheckIns[mondayStr]?.schedule ?? DEFAULT_SCHEDULE;
}
