import { useState, useMemo } from 'react';
import { useStore, useDay } from '../store/useStore';
import { FOOD_DATABASE, formatServing } from '../engine/food-database';
import type { FoodEntry } from '../engine/food-database';
import type { Meal } from '../types';

// Combine all foods into one searchable list with capitalized category tags
const ALL_FOODS: (FoodEntry & { displayCategory: string })[] = FOOD_DATABASE.map((f) => ({
  ...f,
  displayCategory: f.category.charAt(0).toUpperCase() + f.category.slice(1),
}));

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

export function MealLog() {
  const selectedDate = useStore((s) => s.selectedDate);
  const day = useDay(selectedDate);
  const addMeal = useStore((s) => s.addMeal);
  const removeMeal = useStore((s) => s.removeMeal);

  const [building, setBuilding] = useState(false);
  const [mealName, setMealName] = useState('');
  const [items, setItems] = useState<FoodDraftItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return ALL_FOODS;
    const q = searchQuery.toLowerCase();
    return ALL_FOODS.filter(
      (f) => f.brand.toLowerCase().includes(q) || f.productName.toLowerCase().includes(q) || f.name.toLowerCase().includes(q) || f.tags.some((t) => t.includes(q))
    );
  }, [searchQuery]);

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

  function submitMeal() {
    if (items.length === 0) return;

    let totalCal = 0, totalP = 0, totalC = 0, totalF = 0;
    for (const item of items) {
      const m = scaledMacros(item.food, item.grams);
      totalCal += m.calories;
      totalP += m.protein;
      totalC += m.carbs;
      totalF += m.fat;
    }

    const name = mealName.trim() || items.map((i) => i.food.name).join(' + ');

    const meal: Meal = {
      id: crypto.randomUUID(),
      name,
      calories: totalCal,
      protein: totalP,
      carbs: totalC,
      fat: Math.round(totalF),
    };

    addMeal(selectedDate, meal);
    resetBuilder();
  }

  function resetBuilder() {
    setBuilding(false);
    setItems([]);
    setMealName('');
    setSearchQuery('');
    setShowSearch(false);
  }

  // Running totals for items in draft
  const draftTotals = useMemo(() => {
    let cal = 0, p = 0, c = 0, f = 0;
    for (const item of items) {
      const m = scaledMacros(item.food, item.grams);
      cal += m.calories;
      p += m.protein;
      c += m.carbs;
      f += m.fat;
    }
    return { calories: cal, protein: p, carbs: c, fat: Math.round(f) };
  }, [items]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Logged Meals</h2>
        {!building && (
          <button
            onClick={() => setBuilding(true)}
            className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-200 transition"
          >
            + Add Meal
          </button>
        )}
      </div>

      {/* Meal builder */}
      {building && (
        <div className="mb-4 rounded-xl bg-zinc-50 ring-1 ring-zinc-200 p-4 space-y-3">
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
                    <button
                      onClick={() => removeItem(idx)}
                      className="text-zinc-300 hover:text-red-500 transition p-0.5"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                );
              })}

              {/* Running totals */}
              <div className="flex items-center justify-between px-1 pt-1">
                <span className="text-[10px] font-bold text-zinc-500 uppercase">Total</span>
                <span className="text-xs font-semibold text-zinc-700">
                  {draftTotals.calories}kcal &middot; {draftTotals.protein}p &middot; {draftTotals.carbs}c &middot; {draftTotals.fat}f
                </span>
              </div>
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

              <button
                onClick={() => { setShowSearch(false); setSearchQuery(''); }}
                className="text-xs text-zinc-400 hover:text-zinc-600 transition"
              >
                Cancel search
              </button>
            </div>
          ) : (
            /* Action buttons */
            <div className="flex gap-2">
              <button
                onClick={() => setShowSearch(true)}
                className="flex-1 rounded-lg bg-zinc-200 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-300 transition"
              >
                + Add Food
              </button>
              <button
                onClick={submitMeal}
                disabled={items.length === 0}
                className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-40 transition"
              >
                Submit Meal
              </button>
            </div>
          )}

          {/* Cancel builder */}
          <button
            onClick={resetBuilder}
            className="w-full text-xs text-zinc-400 hover:text-zinc-600 transition py-1"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Logged meals list */}
      {day.meals.length === 0 && !building ? (
        <p className="text-sm text-zinc-400 text-center py-6">No meals logged yet</p>
      ) : (
        <div className="space-y-2">
          {day.meals.map((meal) => (
            <div
              key={meal.id}
              className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3"
            >
              <div>
                <p className="font-medium text-zinc-900">{meal.name}</p>
                <p className="text-xs text-zinc-500">
                  {meal.calories}kcal &middot; {meal.protein}p &middot; {meal.carbs}c &middot; {meal.fat}f
                </p>
              </div>
              <button
                onClick={() => removeMeal(selectedDate, meal.id)}
                className="text-zinc-400 hover:text-red-500 text-sm"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
