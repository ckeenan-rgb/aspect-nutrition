import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { FOOD_DATABASE, formatServing } from '../engine/food-database';
import type { FoodCategory, FoodPreference } from '../types';

const CATEGORIES: { key: FoodCategory; label: string; color: string }[] = [
  { key: 'protein', label: 'Protein', color: 'text-red-600 bg-red-50 ring-red-200' },
  { key: 'carb', label: 'Carbs', color: 'text-amber-600 bg-amber-50 ring-amber-200' },
  { key: 'fat', label: 'Fats', color: 'text-violet-600 bg-violet-50 ring-violet-200' },
  { key: 'vegetable', label: 'Vegetables', color: 'text-emerald-600 bg-emerald-50 ring-emerald-200' },
];

const GI_BADGE: Record<string, string> = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-green-100 text-green-700',
};

const SPEED_BADGE: Record<string, string> = {
  fast: 'bg-sky-100 text-sky-700',
  medium: 'bg-zinc-100 text-zinc-600',
  slow: 'bg-indigo-100 text-indigo-700',
};

export function FoodPreferences() {
  const setShowFoodPreferences = useStore((s) => s.setShowFoodPreferences);
  const foodPreferences = useStore((s) => s.foodPreferences);
  const setFoodPreference = useStore((s) => s.setFoodPreference);

  const [activeCategory, setActiveCategory] = useState<FoodCategory>('protein');
  const [searchQuery, setSearchQuery] = useState('');

  const foods = useMemo(() => {
    const filtered = FOOD_DATABASE.filter((f) => f.category === activeCategory);
    if (!searchQuery.trim()) return filtered;
    const q = searchQuery.toLowerCase();
    return filtered.filter(
      (f) => f.brand.toLowerCase().includes(q) || f.productName.toLowerCase().includes(q) || f.tags.some((t) => t.includes(q))
    );
  }, [activeCategory, searchQuery]);

  function cyclePref(name: string, current: FoodPreference) {
    if (current === 'neutral') setFoodPreference(name, 'preferred');
    else if (current === 'preferred') setFoodPreference(name, 'excluded');
    else setFoodPreference(name, 'neutral');
  }

  const prefCounts = useMemo(() => {
    let preferred = 0, excluded = 0;
    for (const v of Object.values(foodPreferences)) {
      if (v === 'preferred') preferred++;
      else if (v === 'excluded') excluded++;
    }
    return { preferred, excluded };
  }, [foodPreferences]);

  return (
    <div className="min-h-screen bg-zinc-100">
      <div className="mx-auto max-w-4xl px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">Food Preferences</h1>
            <p className="text-sm text-zinc-500 mt-1">
              Manage which foods the engine prioritizes or avoids.
              {prefCounts.preferred > 0 && <span className="ml-2 text-green-600">{prefCounts.preferred} preferred</span>}
              {prefCounts.excluded > 0 && <span className="ml-2 text-red-600">{prefCounts.excluded} excluded</span>}
            </p>
          </div>
          <button
            onClick={() => setShowFoodPreferences(false)}
            className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-600 shadow-sm ring-1 ring-zinc-200 hover:bg-zinc-50 transition"
          >
            Back
          </button>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 mb-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => { setActiveCategory(cat.key); setSearchQuery(''); }}
              className={`rounded-lg px-4 py-2 text-sm font-medium ring-1 transition ${
                activeCategory === cat.key
                  ? cat.color
                  : 'bg-white text-zinc-500 ring-zinc-200 hover:bg-zinc-50'
              }`}
            >
              {cat.label}
              <span className="ml-1.5 text-xs opacity-60">
                ({FOOD_DATABASE.filter((f) => f.category === cat.key).length})
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            placeholder="Search foods or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white pl-9 pr-3 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
          />
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 mb-4 px-1">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Click to cycle:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-zinc-200" />
            <span className="text-xs text-zinc-500">Neutral</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-xs text-zinc-500">Preferred</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-xs text-zinc-500">Excluded</span>
          </div>
        </div>

        {/* Food list */}
        <div className="rounded-xl bg-white shadow-sm ring-1 ring-zinc-300 overflow-hidden divide-y divide-zinc-100">
          {foods.length === 0 ? (
            <p className="px-4 py-8 text-sm text-zinc-400 text-center">No foods found</p>
          ) : (
            foods.map((food) => {
              const pref: FoodPreference = foodPreferences[food.name] ?? 'neutral';
              return (
                <div
                  key={food.name}
                  onClick={() => cyclePref(food.name, pref)}
                  className={`flex items-center gap-4 px-4 py-3 cursor-pointer transition ${
                    pref === 'excluded' ? 'bg-red-50/40 opacity-60' :
                    pref === 'preferred' ? 'bg-green-50/40' : 'hover:bg-zinc-50'
                  }`}
                >
                  {/* Preference indicator */}
                  <div className={`w-4 h-4 rounded-full shrink-0 ring-1 flex items-center justify-center ${
                    pref === 'preferred' ? 'bg-green-500 ring-green-600' :
                    pref === 'excluded' ? 'bg-red-500 ring-red-600' :
                    'bg-zinc-100 ring-zinc-300'
                  }`}>
                    {pref === 'preferred' && (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                    )}
                    {pref === 'excluded' && (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    )}
                  </div>

                  {/* Food info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-zinc-900">
                        <span className="text-zinc-400">{food.brand}</span> — <span className="font-medium">{food.productName}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-zinc-500">
                        {formatServing(food)} &middot; {food.calories}kcal &middot; {food.protein}p &middot; {food.carbs}c &middot; {food.fat}f
                      </span>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {food.category === 'carb' && (
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${GI_BADGE[food.gi]}`}>
                        {food.gi.toUpperCase()} GI
                      </span>
                    )}
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${SPEED_BADGE[food.digestionSpeed]}`}>
                      {food.digestionSpeed}
                    </span>
                    {food.periTraining && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-green-100 text-green-700">
                        PERI
                      </span>
                    )}
                    {food.preBed && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">
                        BED
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
