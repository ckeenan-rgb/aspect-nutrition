import { useState, useMemo } from 'react';
import { useStore, useDay, getTrainingTypeForDate, getWeightForDate, getWeeklyScheduleForDate } from '../store/useStore';
import { FOOD_DATABASE, formatServing } from '../engine/food-database';
import { getTargetsForDay } from '../utils/macros';
import { getMealTargets } from '../engine/meal-timing';
import { MiniMacroRing } from './MacroRing';
import type { FoodEntry } from '../engine/food-database';
import type { Meal, MealSlot, MealItem, RegularMealSlot } from '../types';

const ALL_FOODS: (FoodEntry & { displayCategory: string })[] = FOOD_DATABASE.map((f) => ({
  ...f,
  displayCategory: f.category.charAt(0).toUpperCase() + f.category.slice(1),
}));

const SLOT_LABELS: Record<string, string> = {
  meal_1: 'Meal 1', meal_2: 'Meal 2', meal_3: 'Meal 3',
  meal_4: 'Meal 4', meal_5: 'Meal 5', meal_6: 'Meal 6',
  intra_training: 'Intra-Training',
};

const SLOT_ORDER: string[] = ['meal_1', 'meal_2', 'meal_3', 'meal_4', 'meal_5', 'meal_6', 'intra_training'];

interface FoodDraftItem {
  food: FoodEntry & { displayCategory: string };
  grams: number;
}

function scaledMacros(food: FoodEntry, grams: number) {
  const ratio = food.servingG > 0 ? grams / food.servingG : 0;
  return {
    calories: Math.round(food.calories * ratio),
    protein: Math.round(food.protein * ratio),
    carbs: Math.round(food.carbs * ratio),
    fat: Math.round(food.fat * ratio * 10) / 10,
  };
}

function getAvailableSlots(mealCount: number): MealSlot[] {
  const slots: MealSlot[] = [];
  for (let i = 1; i <= Math.max(mealCount, 6); i++) {
    slots.push(`meal_${i}` as RegularMealSlot);
  }
  return slots;
}

function getNextSlot(meals: Meal[], mealCount: number): MealSlot {
  const usedSlots = new Set(meals.filter((m) => m.slot).map((m) => m.slot));
  for (let i = 1; i <= Math.max(mealCount, 6); i++) {
    const s = `meal_${i}` as MealSlot;
    if (!usedSlots.has(s)) return s;
  }
  return `meal_${mealCount}` as MealSlot;
}

export function MealLog() {
  const selectedDate = useStore((s) => s.selectedDate);
  const profile = useStore((s) => s.profile);
  const weeklyCheckIns = useStore((s) => s.weeklyCheckIns);
  const dailyCheckIns = useStore((s) => s.dailyCheckIns);
  const trainingSchedule = useStore((s) => s.trainingSchedule);
  const foodPreferences = useStore((s) => s.foodPreferences);
  const day = useDay(selectedDate);
  const addMeal = useStore((s) => s.addMeal);
  const updateMeal = useStore((s) => s.updateMeal);
  const removeMeal = useStore((s) => s.removeMeal);
  const updateMealSlot = useStore((s) => s.updateMealSlot);
  const addAuditEntry = useStore((s) => s.addAuditEntry);

  const [building, setBuilding] = useState(false);
  const [editingMealId, setEditingMealId] = useState<string | null>(null);
  const [mealName, setMealName] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<MealSlot | null>(null);
  const [items, setItems] = useState<FoodDraftItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [collapsedSlots, setCollapsedSlots] = useState<Set<string>>(new Set());
  const [retagMealId, setRetagMealId] = useState<string | null>(null);
  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [inlineItems, setInlineItems] = useState<{ foodName: string; brand: string; grams: number; servingG: number; protein: number; carbs: number; fat: number; calories: number }[]>([]);
  const [inlineSearch, setInlineSearch] = useState(false);
  const [inlineSearchQuery, setInlineSearchQuery] = useState('');

  const mealCount = profile?.mealCount ?? 4;

  const perMealTargets = useMemo(() => {
    if (!profile) return new Map<string, { calories: number; protein: number; carbs: number; fat: number }>();
    const trainingType = getTrainingTypeForDate(selectedDate, weeklyCheckIns, trainingSchedule);
    const bodyweight = getWeightForDate(selectedDate, dailyCheckIns);
    const weeklySchedule = getWeeklyScheduleForDate(selectedDate, weeklyCheckIns, trainingSchedule);
    const targets = getTargetsForDay(profile, trainingType, bodyweight, weeklySchedule, selectedDate);
    const mt = getMealTargets(targets, trainingType, profile.trainingTime, mealCount, foodPreferences);
    const map = new Map<string, { calories: number; protein: number; carbs: number; fat: number }>();
    for (const t of mt) {
      map.set(t.slot, { calories: t.calories, protein: t.protein, carbs: t.carbs, fat: t.fat });
    }
    return map;
  }, [profile, selectedDate, weeklyCheckIns, trainingSchedule, dailyCheckIns, foodPreferences, mealCount]);

  const { grouped, untagged, usedSlots } = useMemo(() => {
    const g = new Map<string, Meal[]>();
    const u: Meal[] = [];
    const used = new Set<string>();
    for (const meal of day.meals) {
      if (meal.slot) {
        used.add(meal.slot);
        const arr = g.get(meal.slot) || [];
        arr.push(meal);
        g.set(meal.slot, arr);
      } else {
        u.push(meal);
      }
    }
    return { grouped: g, untagged: u, usedSlots: used };
  }, [day.meals]);

  const availableSlots = useMemo(() => getAvailableSlots(mealCount), [mealCount]);

  const allDisplaySlots = useMemo(() => {
    const set = new Set<string>();
    for (const s of availableSlots) set.add(s);
    for (const s of usedSlots) set.add(s);
    return SLOT_ORDER.filter((s) => set.has(s));
  }, [availableSlots, usedSlots]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return ALL_FOODS;
    const q = searchQuery.toLowerCase();
    return ALL_FOODS.filter(
      (f) => f.brand.toLowerCase().includes(q) || f.productName.toLowerCase().includes(q) || f.name.toLowerCase().includes(q) || f.tags.some((t) => t.includes(q))
    );
  }, [searchQuery]);

  function startBuilding() {
    setBuilding(true);
    setEditingMealId(null);
    setSelectedSlot(getNextSlot(day.meals, mealCount));
  }

  function selectFood(food: FoodEntry & { displayCategory: string }) {
    setItems((prev) => [...prev, { food, grams: food.servingG }]);
    setSearchQuery('');
    setShowSearch(false);
  }

  function updateGrams(idx: number, grams: number) {
    setItems((prev) => prev.map((item, i) => (i === idx ? { ...item, grams } : item)));
  }

  function removeItem(idx: number) {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }

  function startInlineEdit(meal: Meal) {
    if (inlineEditId === meal.id) {
      setInlineEditId(null);
      return;
    }
    setInlineEditId(meal.id);
    setInlineItems(meal.items ? meal.items.map((it) => {
      const ratio = it.servingG > 0 ? it.grams / it.servingG : 1;
      const perServing = ratio > 0 ? {
        protein: it.protein / ratio,
        carbs: it.carbs / ratio,
        fat: it.fat / ratio,
        calories: it.calories / ratio,
      } : { protein: it.protein, carbs: it.carbs, fat: it.fat, calories: it.calories };
      return { ...it, protein: perServing.protein, carbs: perServing.carbs, fat: perServing.fat, calories: perServing.calories };
    }) : []);
    setInlineSearch(false);
    setInlineSearchQuery('');
  }

  function inlineUpdateGrams(idx: number, grams: number) {
    setInlineItems((prev) => prev.map((item, i) => i === idx ? { ...item, grams } : item));
  }

  function inlineRemoveItem(idx: number) {
    setInlineItems((prev) => prev.filter((_, i) => i !== idx));
  }

  function inlineAddFood(food: FoodEntry & { displayCategory: string }) {
    setInlineItems((prev) => [...prev, {
      foodName: food.productName ?? food.name,
      brand: food.brand,
      grams: food.servingG,
      servingG: food.servingG,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      calories: food.calories,
    }]);
    setInlineSearch(false);
    setInlineSearchQuery('');
  }

  function inlineSave(meal: Meal) {
    if (inlineItems.length === 0) return;
    let totalCal = 0, totalP = 0, totalC = 0, totalF = 0;
    const savedItems: MealItem[] = inlineItems.map((item) => {
      const ratio = item.servingG > 0 ? item.grams / item.servingG : 0;
      const p = Math.round(item.protein * ratio);
      const c = Math.round(item.carbs * ratio);
      const f = Math.round(item.fat * ratio * 10) / 10;
      const cal = Math.round(item.calories * ratio);
      totalP += p; totalC += c; totalF += f; totalCal += cal;
      return { foodName: item.foodName, brand: item.brand, grams: item.grams, servingG: item.servingG, protein: p, carbs: c, fat: f, calories: cal };
    });
    const updated: Meal = { ...meal, calories: totalCal, protein: totalP, carbs: totalC, fat: Math.round(totalF), items: savedItems };
    updateMeal(selectedDate, updated);
    addAuditEntry('meal_edited', `${SLOT_LABELS[meal.slot ?? ''] ?? meal.slot ?? 'Untagged'}: ${meal.name} (${totalCal}kcal)`);
    setInlineEditId(null);
  }

  function inlineAutoFit(meal: Meal) {
    if (inlineItems.length === 0 || !meal.slot) return;
    const target = perMealTargets.get(meal.slot);
    if (!target) return;
    const otherLogged = (grouped.get(meal.slot) ?? [])
      .filter((m) => m.id !== meal.id)
      .reduce((acc, m) => ({ protein: acc.protein + m.protein, carbs: acc.carbs + m.carbs, fat: acc.fat + m.fat }), { protein: 0, carbs: 0, fat: 0 });
    const n = inlineItems.length;
    const densities = inlineItems.map((item) => {
      const g = item.servingG || 1;
      return [item.protein / g, item.carbs / g, item.fat / g];
    });
    const b = [
      Math.max(0, target.protein - otherLogged.protein),
      Math.max(0, target.carbs - otherLogged.carbs),
      Math.max(0, target.fat - otherLogged.fat),
    ];
    if (n === 1) {
      const d = densities[0];
      const ratios = d.map((v, i) => (v > 0 ? b[i] / v : 0));
      const best = ratios.reduce((a, r) => (r > 0 && (a === 0 || r < a) ? r : a), 0);
      setInlineItems((prev) => prev.map((item, i) => i === 0 ? { ...item, grams: Math.max(1, Math.round(best)) } : item));
      return;
    }
    const ATA: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
    const ATb: number[] = Array(n).fill(0);
    for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { for (let k = 0; k < 3; k++) ATA[i][j] += densities[i][k] * densities[j][k]; } for (let k = 0; k < 3; k++) ATb[i] += densities[i][k] * b[k]; }
    const aug = ATA.map((row, i) => [...row, ATb[i]]);
    for (let col = 0; col < n; col++) { let mx = col; for (let r = col + 1; r < n; r++) { if (Math.abs(aug[r][col]) > Math.abs(aug[mx][col])) mx = r; } [aug[col], aug[mx]] = [aug[mx], aug[col]]; const p = aug[col][col]; if (Math.abs(p) < 1e-10) continue; for (let j = col; j <= n; j++) aug[col][j] /= p; for (let r = 0; r < n; r++) { if (r === col) continue; const f = aug[r][col]; for (let j = col; j <= n; j++) aug[r][j] -= f * aug[col][j]; } }
    const solution = aug.map((r) => Math.max(1, Math.round(r[n])));
    setInlineItems((prev) => prev.map((item, i) => ({ ...item, grams: solution[i] ?? item.grams })));
  }

  const inlineSearchResults = useMemo(() => {
    if (!inlineSearchQuery.trim()) return ALL_FOODS.slice(0, 20);
    const q = inlineSearchQuery.toLowerCase();
    return ALL_FOODS.filter(
      (f) => f.brand.toLowerCase().includes(q) || f.productName.toLowerCase().includes(q) || f.name.toLowerCase().includes(q) || f.tags.some((t) => t.includes(q))
    ).slice(0, 20);
  }, [inlineSearchQuery]);

  function autoFitPortions() {
    if (items.length === 0 || !selectedSlot) return;
    const target = perMealTargets.get(selectedSlot);
    if (!target) return;

    const alreadyLogged = (grouped.get(selectedSlot) ?? [])
      .filter((m) => m.id !== editingMealId)
      .reduce((acc, m) => ({ protein: acc.protein + m.protein, carbs: acc.carbs + m.carbs, fat: acc.fat + m.fat }), { protein: 0, carbs: 0, fat: 0 });

    const n = items.length;
    const densities = items.map((item) => {
      const g = item.food.servingG || 1;
      return [item.food.protein / g, item.food.carbs / g, item.food.fat / g];
    });
    const b = [
      Math.max(0, target.protein - alreadyLogged.protein),
      Math.max(0, target.carbs - alreadyLogged.carbs),
      Math.max(0, target.fat - alreadyLogged.fat),
    ];

    if (n === 1) {
      // Single food: scale to whichever macro is highest relative to density
      const d = densities[0];
      const ratios = d.map((v, i) => (v > 0 ? b[i] / v : 0));
      const best = ratios.reduce((a, r) => (r > 0 && (a === 0 || r < a) ? r : a), 0);
      setItems((prev) => prev.map((item, i) => i === 0 ? { ...item, grams: Math.max(1, Math.round(best)) } : item));
      return;
    }

    // Least-squares solve: minimize ||Ax - b||^2 subject to x >= 0
    // A = 3×n density matrix, x = grams, b = targets
    // Normal equations: (A^T A) x = A^T b
    const AT = densities; // n×3
    const ATA: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
    const ATb: number[] = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        for (let k = 0; k < 3; k++) ATA[i][j] += AT[i][k] * AT[j][k];
      }
      for (let k = 0; k < 3; k++) ATb[i] += AT[i][k] * b[k];
    }

    // Solve via Gaussian elimination
    const aug = ATA.map((row, i) => [...row, ATb[i]]);
    for (let col = 0; col < n; col++) {
      let maxRow = col;
      for (let row = col + 1; row < n; row++) {
        if (Math.abs(aug[row][col]) > Math.abs(aug[maxRow][col])) maxRow = row;
      }
      [aug[col], aug[maxRow]] = [aug[maxRow], aug[col]];
      const pivot = aug[col][col];
      if (Math.abs(pivot) < 1e-10) continue;
      for (let j = col; j <= n; j++) aug[col][j] /= pivot;
      for (let row = 0; row < n; row++) {
        if (row === col) continue;
        const factor = aug[row][col];
        for (let j = col; j <= n; j++) aug[row][j] -= factor * aug[col][j];
      }
    }

    const solution = aug.map((row) => Math.max(1, Math.round(row[n])));
    setItems((prev) => prev.map((item, i) => ({ ...item, grams: solution[i] ?? item.grams })));
  }

  function submitMeal() {
    if (items.length === 0 || !selectedSlot) return;

    let totalCal = 0, totalP = 0, totalC = 0, totalF = 0;
    for (const item of items) {
      const m = scaledMacros(item.food, item.grams);
      totalCal += m.calories;
      totalP += m.protein;
      totalC += m.carbs;
      totalF += m.fat;
    }

    const name = mealName.trim() || items.map((i) => i.food.productName).join(' + ');
    const mealItems: MealItem[] = items.map((item) => {
      const m = scaledMacros(item.food, item.grams);
      return {
        foodName: item.food.productName ?? item.food.name,
        brand: item.food.brand,
        grams: item.grams,
        servingG: item.food.servingG,
        protein: m.protein,
        carbs: m.carbs,
        fat: Math.round(m.fat * 10) / 10,
        calories: m.calories,
      };
    });

    const meal: Meal = {
      id: editingMealId ?? crypto.randomUUID(),
      name,
      slot: selectedSlot,
      calories: totalCal,
      protein: totalP,
      carbs: totalC,
      fat: Math.round(totalF),
      items: mealItems,
    };

    if (editingMealId) {
      updateMeal(selectedDate, meal);
      addAuditEntry('meal_edited', `${SLOT_LABELS[selectedSlot] ?? selectedSlot}: ${name} (${totalCal}kcal)`);
    } else {
      addMeal(selectedDate, meal);
      addAuditEntry('meal_logged', `${SLOT_LABELS[selectedSlot] ?? selectedSlot}: ${name} (${totalCal}kcal)`);
    }
    resetBuilder();
  }

  function resetBuilder() {
    setBuilding(false);
    setEditingMealId(null);
    setItems([]);
    setMealName('');
    setSelectedSlot(null);
    setSearchQuery('');
    setShowSearch(false);
  }

  function handleRetag(mealId: string, newSlot: MealSlot) {
    updateMealSlot(selectedDate, mealId, newSlot);
    setRetagMealId(null);
  }

  function toggleCollapse(slot: string) {
    setCollapsedSlots((prev) => {
      const next = new Set(prev);
      if (next.has(slot)) next.delete(slot);
      else next.add(slot);
      return next;
    });
  }

  function slotTotals(meals: Meal[]) {
    return meals.reduce(
      (acc, m) => ({ calories: acc.calories + m.calories, protein: acc.protein + m.protein, carbs: acc.carbs + m.carbs, fat: acc.fat + m.fat }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }

  const draftTotals = useMemo(() => {
    let cal = 0, p = 0, c = 0, f = 0;
    for (const item of items) {
      const m = scaledMacros(item.food, item.grams);
      cal += m.calories; p += m.protein; c += m.carbs; f += m.fat;
    }
    return { calories: cal, protein: p, carbs: c, fat: Math.round(f) };
  }, [items]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Logged Meals</h2>
        {!building && (
          <button
            onClick={startBuilding}
            className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-200 transition"
          >
            + Add Meal
          </button>
        )}
      </div>

      {/* Meal builder */}
      {building && (
        <div className="mb-4 rounded-xl bg-zinc-50 ring-1 ring-zinc-200 p-4 space-y-3">
          {/* Meal slot selector */}
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Assign to Meal</label>
            <div className="flex gap-1.5 flex-wrap">
              {availableSlots.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSlot(s)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ring-1 transition ${
                    selectedSlot === s
                      ? 'bg-blue-50 text-blue-700 ring-blue-300'
                      : 'bg-white text-zinc-500 ring-zinc-200 hover:text-zinc-800'
                  }`}
                >
                  {SLOT_LABELS[s] ?? s}
                </button>
              ))}
            </div>
          </div>

          {/* Meal name */}
          <input
            placeholder="Meal name (optional)"
            value={mealName}
            onChange={(e) => setMealName(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
          />

          {/* Added food items */}
          {items.length > 0 && (
            <div className="space-y-2">
              {items.map((item, idx) => {
                const m = scaledMacros(item.food, item.grams);
                return (
                  <div key={idx} className="flex items-center gap-2 rounded-lg bg-white ring-1 ring-zinc-200 px-3 py-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          item.food.displayCategory === 'Protein' ? 'bg-red-50 text-red-600' :
                          item.food.displayCategory === 'Carb' ? 'bg-amber-50 text-amber-600' :
                          item.food.displayCategory === 'Vegetable' ? 'bg-emerald-50 text-emerald-600' :
                          'bg-violet-50 text-violet-600'
                        }`}>
                          {item.food.displayCategory[0]}
                        </span>
                        <p className="text-sm font-medium text-zinc-900 truncate">
                          <span className="text-zinc-400 font-normal">{item.food.brand}</span> — {item.food.productName}
                        </p>
                      </div>
                      <p className="text-[10px] text-zinc-400 mt-0.5">
                        {m.calories}kcal &middot; {m.protein}p &middot; {m.carbs}c &middot; {m.fat}f
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="number"
                        value={item.grams}
                        onChange={(e) => updateGrams(idx, Math.max(0, Number(e.target.value) || 0))}
                        className="w-16 rounded-md border border-zinc-300 bg-zinc-50 px-2 py-1 text-sm text-zinc-900 text-right outline-none focus:border-blue-400"
                      />
                      <span className="text-[10px] text-zinc-500">g</span>
                    </div>
                    <button onClick={() => removeItem(idx)} className="text-zinc-300 hover:text-red-500 transition p-0.5">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                );
              })}
              <div className="flex items-center justify-between px-1 pt-1">
                <span className="text-[10px] font-bold text-zinc-500 uppercase">Total</span>
                <span className="text-xs font-semibold text-zinc-700">
                  {draftTotals.calories}kcal &middot; {draftTotals.protein}p &middot; {draftTotals.carbs}c &middot; {draftTotals.fat}f
                </span>
              </div>
              {selectedSlot && perMealTargets.get(selectedSlot) && (() => {
                const t = perMealTargets.get(selectedSlot)!;
                const logged = (grouped.get(selectedSlot) ?? [])
                  .filter((m) => m.id !== editingMealId)
                  .reduce((acc, m) => ({ calories: acc.calories + m.calories, protein: acc.protein + m.protein, carbs: acc.carbs + m.carbs, fat: acc.fat + m.fat }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
                const remaining = {
                  calories: Math.max(0, t.calories - logged.calories),
                  protein: Math.max(0, t.protein - logged.protein),
                  carbs: Math.max(0, t.carbs - logged.carbs),
                  fat: Math.max(0, t.fat - logged.fat),
                };
                return (
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">{logged.calories > 0 ? 'Remaining' : 'Target'}</span>
                    <span className="text-[10px] text-zinc-400">
                      {remaining.calories}kcal &middot; {remaining.protein}p &middot; {remaining.carbs}c &middot; {remaining.fat}f
                    </span>
                  </div>
                );
              })()}
              {selectedSlot && perMealTargets.has(selectedSlot) && (
                <button
                  onClick={autoFitPortions}
                  className="w-full rounded-lg bg-emerald-50 ring-1 ring-emerald-200 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 transition"
                >
                  Auto-fit Portions to Target
                </button>
              )}
            </div>
          )}

          {/* Food search */}
          {showSearch ? (
            <div className="space-y-2">
              <div className="relative">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                </svg>
                <input
                  autoFocus
                  placeholder="Search foods..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white pl-9 pr-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                />
              </div>
              <div className="max-h-48 overflow-y-auto rounded-lg border border-zinc-200 bg-white divide-y divide-zinc-100">
                {searchResults.length === 0 ? (
                  <p className="px-3 py-4 text-sm text-zinc-400 text-center">No foods found</p>
                ) : (
                  searchResults.map((food) => (
                    <button
                      key={food.name}
                      onClick={() => selectFood(food)}
                      className="flex items-center justify-between w-full px-3 py-2 text-left hover:bg-zinc-50 transition"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`text-[8px] font-bold px-1 py-0.5 rounded shrink-0 ${
                          food.displayCategory === 'Protein' ? 'bg-red-50 text-red-600' :
                          food.displayCategory === 'Carb' ? 'bg-amber-50 text-amber-600' :
                          food.displayCategory === 'Vegetable' ? 'bg-emerald-50 text-emerald-600' :
                          'bg-violet-50 text-violet-600'
                        }`}>
                          {food.displayCategory[0]}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-zinc-900 truncate">
                            <span className="text-zinc-400 font-normal">{food.brand}</span> — {food.productName}
                          </p>
                          <p className="text-[10px] text-zinc-400">
                            {formatServing(food)} &middot; {food.calories}kcal &middot; {food.protein}p &middot; {food.carbs}c &middot; {food.fat}f
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-blue-600 font-medium shrink-0 ml-2">Add</span>
                    </button>
                  ))
                )}
              </div>
              <button onClick={() => { setShowSearch(false); setSearchQuery(''); }} className="text-xs text-zinc-400 hover:text-zinc-600 transition">
                Cancel search
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => setShowSearch(true)} className="flex-1 rounded-lg bg-zinc-200 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-300 transition">
                + Add Food
              </button>
              <button onClick={submitMeal} disabled={items.length === 0 || !selectedSlot}
                className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-40 transition">
                {editingMealId ? 'Save Changes' : 'Submit Meal'}
              </button>
            </div>
          )}

          <button onClick={resetBuilder} className="w-full text-xs text-zinc-400 hover:text-zinc-600 transition py-1">
            Cancel
          </button>
        </div>
      )}

      {/* Grouped meal cards */}
      {day.meals.length === 0 && !building ? (
        <p className="text-sm text-zinc-400 text-center py-6">No meals logged yet</p>
      ) : (
        <div className="space-y-3">
          {allDisplaySlots.map((slot) => {
            const meals = grouped.get(slot) || [];
            if (meals.length === 0) return null;
            const totals = slotTotals(meals);
            const target = perMealTargets.get(slot);
            const collapsed = collapsedSlots.has(slot);

            return (
              <div key={slot} className="rounded-xl ring-1 ring-zinc-200 overflow-hidden">
                {/* Card header */}
                <button
                  onClick={() => toggleCollapse(slot)}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-zinc-50 hover:bg-zinc-100 transition"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"
                    className={`text-zinc-400 transition-transform ${collapsed ? '' : 'rotate-90'}`}>
                    <path d="M4 2l4 4-4 4z" />
                  </svg>
                  <span className="text-sm font-semibold text-zinc-900">{SLOT_LABELS[slot] ?? slot}</span>
                  <span className="text-[10px] text-zinc-400 font-medium">{meals.length} item{meals.length > 1 ? 's' : ''}</span>

                  <div className="ml-auto flex items-center gap-2">
                    {target && (
                      <div className="flex gap-1.5">
                        <MiniMacroRing current={totals.calories} target={target.calories} label="Cal" color="#3b82f6" />
                        <MiniMacroRing current={totals.protein} target={target.protein} label="P" color="#ef4444" />
                        <MiniMacroRing current={totals.carbs} target={target.carbs} label="C" color="#f59e0b" />
                        <MiniMacroRing current={totals.fat} target={target.fat} label="F" color="#8b5cf6" />
                      </div>
                    )}
                    {!target && (
                      <span className="text-xs text-zinc-500">
                        {totals.calories}kcal &middot; {totals.protein}p &middot; {totals.carbs}c &middot; {totals.fat}f
                      </span>
                    )}
                  </div>
                </button>

                {/* Card body */}
                {!collapsed && (
                  <div className="divide-y divide-zinc-100">
                    {meals.map((meal) => {
                      const isEditing = inlineEditId === meal.id;
                      return (
                        <div key={meal.id} className="px-4 py-2.5">
                          {/* Meal header row */}
                          <div className="flex items-center justify-between">
                            <button onClick={() => startInlineEdit(meal)} className="min-w-0 text-left group">
                              <p className="text-sm font-medium text-zinc-900 truncate group-hover:text-blue-600 transition">{meal.name}</p>
                              <p className="text-[10px] text-zinc-400">
                                {meal.calories}kcal &middot; {meal.protein}p &middot; {meal.carbs}c &middot; {meal.fat}f
                              </p>
                            </button>
                            <div className="flex items-center gap-1 shrink-0">
                              {retagMealId === meal.id ? (
                                <div className="flex gap-1 items-center">
                                  {availableSlots.filter((s) => s !== slot).map((s) => (
                                    <button key={s} onClick={() => handleRetag(meal.id, s)}
                                      className="rounded px-2 py-1 text-[10px] font-medium bg-blue-50 text-blue-700 ring-1 ring-blue-200 hover:bg-blue-100 transition">
                                      {SLOT_LABELS[s]?.replace('Meal ', 'M') ?? s}
                                    </button>
                                  ))}
                                  <button onClick={() => setRetagMealId(null)}
                                    className="text-[10px] text-zinc-400 hover:text-zinc-600 ml-1">Cancel</button>
                                </div>
                              ) : (
                                <>
                                  <button onClick={() => startInlineEdit(meal)} title={isEditing ? 'Close editor' : 'Edit meal'}
                                    className={`transition p-1 ${isEditing ? 'text-blue-500' : 'text-zinc-300 hover:text-blue-500'}`}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                    </svg>
                                  </button>
                                  <button onClick={() => setRetagMealId(meal.id)} title="Move to another meal"
                                    className="text-zinc-300 hover:text-blue-500 transition p-1">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <path d="M5 12h14M12 5l7 7-7 7" />
                                    </svg>
                                  </button>
                                </>
                              )}
                              <button onClick={() => removeMeal(selectedDate, meal.id)}
                                className="text-zinc-300 hover:text-red-500 transition p-1">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                              </button>
                            </div>
                          </div>

                          {/* Food items breakdown (read-only when not editing) */}
                          {!isEditing && meal.items && meal.items.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {meal.items.map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between text-[11px]">
                                  <span className="text-zinc-500 truncate">
                                    <span className="text-zinc-400">{item.brand}</span> — {item.foodName}
                                  </span>
                                  <span className="text-zinc-400 shrink-0 ml-2">
                                    {Math.round(item.grams)}g &middot; {Math.round(item.calories)}kcal
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Inline editor */}
                          {isEditing && (
                            <div className="mt-3 space-y-2 rounded-lg bg-zinc-50 ring-1 ring-zinc-200 p-3">
                              {inlineItems.length === 0 ? (
                                <p className="text-xs text-zinc-400 text-center py-2">No food items — add foods below</p>
                              ) : (
                                inlineItems.map((item, idx) => {
                                  const ratio = item.servingG > 0 ? item.grams / item.servingG : 0;
                                  const cal = Math.round(item.calories * ratio);
                                  const p = Math.round(item.protein * ratio);
                                  const c = Math.round(item.carbs * ratio);
                                  const f = Math.round(item.fat * ratio * 10) / 10;
                                  return (
                                    <div key={idx} className="flex items-center gap-2">
                                      <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-zinc-900 truncate">
                                          <span className="text-zinc-400 font-normal">{item.brand}</span> — {item.foodName}
                                        </p>
                                        <p className="text-[10px] text-zinc-400">{cal}kcal &middot; {p}p &middot; {c}c &middot; {f}f</p>
                                      </div>
                                      <input type="number" value={item.grams}
                                        onChange={(e) => inlineUpdateGrams(idx, Math.max(0, Number(e.target.value) || 0))}
                                        className="w-16 rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-900 text-right outline-none focus:border-blue-400" />
                                      <span className="text-[10px] text-zinc-500">g</span>
                                      <button onClick={() => inlineRemoveItem(idx)} className="text-zinc-300 hover:text-red-500 transition p-0.5">
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                                        </svg>
                                      </button>
                                    </div>
                                  );
                                })
                              )}

                              {/* Inline food search */}
                              {inlineSearch ? (
                                <div className="space-y-1.5">
                                  <input autoFocus placeholder="Search foods..." value={inlineSearchQuery}
                                    onChange={(e) => setInlineSearchQuery(e.target.value)}
                                    className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900 placeholder-zinc-400 outline-none focus:border-blue-400" />
                                  <div className="max-h-36 overflow-y-auto rounded-md border border-zinc-200 bg-white divide-y divide-zinc-100">
                                    {inlineSearchResults.map((food) => (
                                      <button key={food.name} onClick={() => inlineAddFood(food)}
                                        className="flex items-center justify-between w-full px-3 py-1.5 text-left hover:bg-zinc-50 transition">
                                        <div className="min-w-0">
                                          <p className="text-xs font-medium text-zinc-900 truncate">
                                            <span className="text-zinc-400 font-normal">{food.brand}</span> — {food.productName}
                                          </p>
                                          <p className="text-[9px] text-zinc-400">{food.calories}kcal &middot; {food.protein}p &middot; {food.carbs}c &middot; {food.fat}f</p>
                                        </div>
                                        <span className="text-[10px] text-blue-600 font-medium shrink-0 ml-2">Add</span>
                                      </button>
                                    ))}
                                  </div>
                                  <button onClick={() => { setInlineSearch(false); setInlineSearchQuery(''); }}
                                    className="text-[10px] text-zinc-400 hover:text-zinc-600 transition">Cancel</button>
                                </div>
                              ) : (
                                <div className="flex gap-2">
                                  <button onClick={() => setInlineSearch(true)}
                                    className="flex-1 rounded-md bg-zinc-200 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-300 transition">
                                    + Add Food
                                  </button>
                                  {meal.slot && perMealTargets.has(meal.slot) && inlineItems.length > 0 && (
                                    <button onClick={() => inlineAutoFit(meal)}
                                      className="rounded-md bg-emerald-50 ring-1 ring-emerald-200 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 transition">
                                      Auto-fit
                                    </button>
                                  )}
                                </div>
                              )}

                              <div className="flex gap-2 pt-1">
                                <button onClick={() => inlineSave(meal)} disabled={inlineItems.length === 0}
                                  className="flex-1 rounded-md bg-blue-600 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40 transition">
                                  Save Changes
                                </button>
                                <button onClick={() => setInlineEditId(null)}
                                  className="rounded-md bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-200 transition">
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {/* Per-meal target summary */}
                    {target && (
                      <div className="px-4 py-2 bg-zinc-50/60 flex items-center justify-between">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase">Logged / Target</span>
                        <span className="text-[10px] text-zinc-500">
                          {totals.calories}/{target.calories}kcal &middot; {totals.protein}/{target.protein}p &middot; {totals.carbs}/{target.carbs}c &middot; {totals.fat}/{target.fat}f
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Untagged / Legacy meals */}
          {untagged.length > 0 && (
            <div className="rounded-xl ring-1 ring-amber-200 overflow-hidden">
              <div className="px-4 py-3 bg-amber-50 flex items-center gap-2">
                <span className="text-sm font-semibold text-amber-800">Untagged</span>
                <span className="text-[10px] text-amber-600 font-medium">{untagged.length} item{untagged.length > 1 ? 's' : ''} — assign a meal #</span>
              </div>
              <div className="divide-y divide-zinc-100">
                {untagged.map((meal) => (
                  <div key={meal.id} className="flex items-center justify-between px-4 py-2.5">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-900 truncate">{meal.name}</p>
                      <p className="text-[10px] text-zinc-400">
                        {meal.calories}kcal &middot; {meal.protein}p &middot; {meal.carbs}c &middot; {meal.fat}f
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {availableSlots.slice(0, mealCount).map((s) => (
                        <button key={s} onClick={() => handleRetag(meal.id, s)}
                          className="rounded px-2 py-1 text-[10px] font-medium bg-blue-50 text-blue-700 ring-1 ring-blue-200 hover:bg-blue-100 transition">
                          {SLOT_LABELS[s]?.replace('Meal ', 'M') ?? s}
                        </button>
                      ))}
                      <button onClick={() => removeMeal(selectedDate, meal.id)}
                        className="text-zinc-300 hover:text-red-500 transition p-1 ml-1">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
