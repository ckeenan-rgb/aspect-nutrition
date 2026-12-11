import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { useMemo } from 'react';
import { format, startOfWeek } from 'date-fns';
import type {
  DayData,
  Meal,
  MealSlot,
  UserProfile,
  TrainingType,
  ViewMode,
  DailyCheckIn,
  WeeklyCheckIn,
  WeeklySchedule,
  DayOfWeek,
  FoodPreference,
  AuditEntry,
} from '../types';
import type { FoodEntry } from '../engine/food-database';
import * as sync from '../lib/sync';

interface CustomFoodEntry extends FoodEntry {
  customId: string;
}

interface PersistedState {
  days: Record<string, DayData>;
  profile: UserProfile | null;
  dailyCheckIns: Record<string, DailyCheckIn>;
  weeklyCheckIns: Record<string, WeeklyCheckIn>;
  foodPreferences: Record<string, FoodPreference>;
  trainingSchedule: Record<string, TrainingType>;
  auditLog: AuditEntry[];
  customFoods: CustomFoodEntry[];
}

interface AppState extends PersistedState {
  hydrated: boolean;
  userId: string | null;
  selectedDate: string;
  viewMode: ViewMode;
  showWeeklyCheckIn: boolean;
  showDailyCheckIn: boolean;
  showProfile: boolean;
  showFoodPreferences: boolean;
  showFoodLibrary: boolean;
  showTrainingCalendar: boolean;

  setSelectedDate: (date: string) => void;
  setViewMode: (mode: ViewMode) => void;
  setShowWeeklyCheckIn: (show: boolean) => void;
  setShowDailyCheckIn: (show: boolean) => void;
  setShowProfile: (show: boolean) => void;
  setShowFoodPreferences: (show: boolean) => void;
  setShowFoodLibrary: (show: boolean) => void;
  setShowTrainingCalendar: (show: boolean) => void;
  addMeal: (date: string, meal: Meal) => void;
  updateMeal: (date: string, meal: Meal) => void;
  removeMeal: (date: string, mealId: string) => void;
  updateMealSlot: (date: string, mealId: string, slot: MealSlot) => void;
  setProfile: (profile: UserProfile) => void;
  saveDailyCheckIn: (checkIn: DailyCheckIn) => void;
  saveWeeklyCheckIn: (checkIn: WeeklyCheckIn) => void;
  setFoodPreference: (foodName: string, pref: FoodPreference) => void;
  setTrainingForDate: (date: string, training: TrainingType) => void;
  setTrainingBulk: (entries: Record<string, TrainingType>) => void;
  addCustomFood: (food: FoodEntry) => void;
  removeCustomFood: (customId: string) => void;
  addAuditEntry: (action: string, detail: string) => void;
  hydrateFromSupabase: (userId: string) => Promise<void>;
  clearStore: () => void;
}

function createDay(date: string): DayData {
  return { date, meals: [] };
}

const today = format(new Date(), 'yyyy-MM-dd');

export const useStore = create<AppState>()(
  subscribeWithSelector((set, get) => ({
    days: {},
    profile: null,
    dailyCheckIns: {},
    weeklyCheckIns: {},
    foodPreferences: {},
    trainingSchedule: {},
    auditLog: [],
    customFoods: [],
    hydrated: false,
    userId: null,
    selectedDate: today,
    viewMode: 'day' as ViewMode,
    showWeeklyCheckIn: false,
    showDailyCheckIn: false,
    showProfile: false,
    showFoodPreferences: false,
    showFoodLibrary: false,
    showTrainingCalendar: false,

    setSelectedDate: (date) => set({ selectedDate: date }),
    setViewMode: (mode) => set({ viewMode: mode }),
    setShowWeeklyCheckIn: (show) => set({ showWeeklyCheckIn: show }),
    setShowDailyCheckIn: (show) => set({ showDailyCheckIn: show }),
    setShowProfile: (show) => set({ showProfile: show }),
    setShowFoodPreferences: (show) => set({ showFoodPreferences: show }),
    setShowFoodLibrary: (show) => set({ showFoodLibrary: show }),
    setShowTrainingCalendar: (show) => set({ showTrainingCalendar: show }),

    addMeal: (date, meal) =>
      set((state) => {
        const day = state.days[date] || createDay(date);
        const uid = state.userId;
        if (uid) {
          sync.saveMeal(uid, date, meal);
          if (meal.items) sync.saveMealItems(meal.id, meal.items);
        }
        return {
          days: {
            ...state.days,
            [date]: { ...day, meals: [...day.meals, meal] },
          },
        };
      }),

    updateMeal: (date, meal) =>
      set((state) => {
        const day = state.days[date] || createDay(date);
        const uid = state.userId;
        if (uid) {
          sync.saveMeal(uid, date, meal);
          if (meal.items) sync.saveMealItems(meal.id, meal.items);
        }
        return {
          days: {
            ...state.days,
            [date]: { ...day, meals: day.meals.map((m) => m.id === meal.id ? meal : m) },
          },
        };
      }),

    removeMeal: (date, mealId) =>
      set((state) => {
        const day = state.days[date] || createDay(date);
        sync.deleteMeal(mealId);
        return {
          days: {
            ...state.days,
            [date]: { ...day, meals: day.meals.filter((m) => m.id !== mealId) },
          },
        };
      }),

    updateMealSlot: (date, mealId, slot) =>
      set((state) => {
        const day = state.days[date] || createDay(date);
        sync.updateMealSlot(mealId, slot);
        const prev = day.meals.find((m) => m.id === mealId);
        const LABELS: Record<string, string> = { meal_1: 'Meal 1', meal_2: 'Meal 2', meal_3: 'Meal 3', meal_4: 'Meal 4', meal_5: 'Meal 5', meal_6: 'Meal 6', intra_training: 'Intra-Training' };
        if (prev) {
          const from = prev.slot ? LABELS[prev.slot] ?? prev.slot : 'Untagged';
          get().addAuditEntry('meal_retagged', `${prev.name}: ${from} → ${LABELS[slot] ?? slot}`);
        }
        return {
          days: {
            ...state.days,
            [date]: { ...day, meals: day.meals.map((m) => m.id === mealId ? { ...m, slot } : m) },
          },
        };
      }),

    setProfile: (profile) => {
      const prev = get().profile;
      set({ profile });
      const uid = get().userId;
      if (uid) sync.saveProfile(uid, profile);
      if (prev && (prev.goal !== profile.goal || prev.mealCount !== profile.mealCount)) {
        get().addAuditEntry('profile_updated', `Goal: ${prev.goal} → ${profile.goal}, Meals: ${prev.mealCount} → ${profile.mealCount}`);
      }
    },

    saveDailyCheckIn: (checkIn) => {
      set((state) => ({
        dailyCheckIns: { ...state.dailyCheckIns, [checkIn.date]: checkIn },
      }));
      const uid = get().userId;
      if (uid) sync.saveDailyCheckIn(uid, checkIn);
    },

    saveWeeklyCheckIn: (checkIn) => {
      set((state) => ({
        weeklyCheckIns: { ...state.weeklyCheckIns, [checkIn.weekOf]: checkIn },
      }));
      const uid = get().userId;
      if (uid) sync.saveWeeklyCheckIn(uid, checkIn);
    },

    setFoodPreference: (foodName, pref) => {
      set((state) => {
        const next = { ...state.foodPreferences };
        if (pref === 'neutral') {
          delete next[foodName];
        } else {
          next[foodName] = pref;
        }
        return { foodPreferences: next };
      });
      const uid = get().userId;
      if (uid) sync.saveFoodPreference(uid, foodName, pref);
    },

    setTrainingForDate: (date, training) => {
      const prev = getTrainingTypeForDate(date, get().weeklyCheckIns, get().trainingSchedule);
      set((state) => ({
        trainingSchedule: { ...state.trainingSchedule, [date]: training },
      }));
      const uid = get().userId;
      if (uid) sync.saveTrainingDay(uid, date, training);
      if (prev !== training) {
        const LABELS: Record<TrainingType, string> = { rest: 'Rest', lift_only: 'Lift', conditioning_only: 'Conditioning', lift_conditioning: 'Lift + Conditioning' };
        get().addAuditEntry('schedule_changed', `${date}: ${LABELS[prev]} → ${LABELS[training]}`);
      }
    },

    setTrainingBulk: (entries) => {
      set((state) => ({
        trainingSchedule: { ...state.trainingSchedule, ...entries },
      }));
      const uid = get().userId;
      if (uid) sync.saveTrainingBulk(uid, entries);
      const count = Object.keys(entries).length;
      get().addAuditEntry('schedule_bulk_update', `Updated ${count} days`);
    },

    addCustomFood: (food) => {
      const entry: CustomFoodEntry = { ...food, customId: crypto.randomUUID(), isCustom: true };
      set((state) => ({ customFoods: [...state.customFoods, entry] }));
      const uid = get().userId;
      if (uid) sync.saveCustomFood(uid, entry);
    },

    removeCustomFood: (customId) => {
      set((state) => ({ customFoods: state.customFoods.filter((f) => f.customId !== customId) }));
      sync.deleteCustomFood(customId);
    },

    addAuditEntry: (action, detail) => {
      const entry: AuditEntry = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        action,
        detail,
      };
      set((state) => ({
        auditLog: [entry, ...state.auditLog].slice(0, 200),
      }));
      const uid = get().userId;
      if (uid) sync.saveAuditEntry(uid, entry);
    },

    hydrateFromSupabase: async (userId: string) => {
      const [profile, days, dailyCheckIns, weeklyCheckIns, foodPreferences, trainingSchedule, auditLog, customFoods] = await Promise.all([
        sync.loadProfile(userId),
        sync.loadMeals(userId),
        sync.loadDailyCheckIns(userId),
        sync.loadWeeklyCheckIns(userId),
        sync.loadFoodPreferences(userId),
        sync.loadTrainingSchedule(userId),
        sync.loadAuditLog(userId),
        sync.loadCustomFoods(userId),
      ]);

      const needsDailyCheckIn = !!profile && !dailyCheckIns[today];

      set({
        userId,
        profile,
        days,
        dailyCheckIns,
        weeklyCheckIns,
        foodPreferences,
        trainingSchedule,
        auditLog,
        customFoods,
        hydrated: true,
        showDailyCheckIn: needsDailyCheckIn,
      });
    },

    clearStore: () => set({
      days: {},
      profile: null,
      dailyCheckIns: {},
      weeklyCheckIns: {},
      foodPreferences: {},
      trainingSchedule: {},
      auditLog: [],
      customFoods: [],
      hydrated: false,
      userId: null,
      showDailyCheckIn: false,
    }),
  }))
);

export function useDay(date: string): DayData {
  const stored = useStore((s) => s.days[date]);
  return useMemo(
    () => stored ?? { date, meals: [] as Meal[] },
    [stored, date]
  );
}

const DAY_NAMES: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export function getTrainingTypeForDate(
  date: string,
  weeklyCheckIns: Record<string, WeeklyCheckIn>,
  trainingSchedule?: Record<string, TrainingType>,
): TrainingType {
  if (trainingSchedule?.[date]) {
    return trainingSchedule[date];
  }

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
  trainingSchedule?: Record<string, TrainingType>,
): WeeklySchedule {
  const d = new Date(date + 'T12:00:00');
  const monday = startOfWeek(d, { weekStartsOn: 1 });

  const schedule = { ...DEFAULT_SCHEDULE };
  const mondayStr = format(monday, 'yyyy-MM-dd');
  const checkIn = weeklyCheckIns[mondayStr];
  if (checkIn) {
    Object.assign(schedule, checkIn.schedule);
  }

  if (trainingSchedule) {
    for (let i = 0; i < 7; i++) {
      const dayDate = format(new Date(monday.getTime() + i * 86400000), 'yyyy-MM-dd');
      if (trainingSchedule[dayDate]) {
        schedule[DAY_NAMES[i]] = trainingSchedule[dayDate];
      }
    }
  }

  return schedule;
}
