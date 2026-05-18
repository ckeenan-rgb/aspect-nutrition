import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { FOOD_DATABASE } from '../engine/food-database';
import type { FoodCategory } from '../types';

const CATEGORIES: { key: FoodCategory | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'protein', label: 'Protein' },
  { key: 'carb', label: 'Carbs' },
  { key: 'fat', label: 'Fats' },
  { key: 'vegetable', label: 'Vegetables' },
];

const CATEGORY_COLOR: Record<FoodCategory, string> = {
  protein: 'bg-red-50 text-red-700 ring-red-200',
  carb: 'bg-amber-50 text-amber-700 ring-amber-200',
  fat: 'bg-violet-50 text-violet-700 ring-violet-200',
  vegetable: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};

const CATEGORY_BADGE: Record<FoodCategory, string> = {
  protein: 'bg-red-100 text-red-600',
  carb: 'bg-amber-100 text-amber-600',
  fat: 'bg-violet-100 text-violet-600',
  vegetable: 'bg-emerald-100 text-emerald-600',
};

type SortKey = 'name' | 'calories' | 'protein' | 'carbs' | 'fat';

export function FoodLibrary() {
  const setShowFoodLibrary = useStore((s) => s.setShowFoodLibrary);
  const [activeCategory, setActiveCategory] = useState<FoodCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('name');
  const [sortAsc, setSortAsc] = useState(true);

  const foods = useMemo(() => {
    let list = activeCategory === 'all'
      ? FOOD_DATABASE
      : FOOD_DATABASE.filter((f) => f.category === activeCategory);

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (f) => f.name.toLowerCase().includes(q) || f.tags.some((t) => t.includes(q))
      );
    }

    list = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortBy === 'calories') cmp = a.calories - b.calories;
      else if (sortBy === 'protein') cmp = a.protein - b.protein;
      else if (sortBy === 'carbs') cmp = a.carbs - b.carbs;
      else if (sortBy === 'fat') cmp = a.fat - b.fat;
      return sortAsc ? cmp : -cmp;
    });

    return list;
  }, [activeCategory, searchQuery, sortBy, sortAsc]);

  function toggleSort(key: SortKey) {
    if (sortBy === key) setSortAsc(!sortAsc);
    else { setSortBy(key); setSortAsc(key === 'name'); }
  }

  const counts = useMemo(() => ({
    all: FOOD_DATABASE.length,
    protein: FOOD_DATABASE.filter((f) => f.category === 'protein').length,
    carb: FOOD_DATABASE.filter((f) => f.category === 'carb').length,
    fat: FOOD_DATABASE.filter((f) => f.category === 'fat').length,
    vegetable: FOOD_DATABASE.filter((f) => f.category === 'vegetable').length,
  }), []);

  return (
    <div className="min-h-screen bg-zinc-100">
      <div className="mx-auto max-w-5xl px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">Food Library</h1>
            <p className="text-sm text-zinc-500 mt-1">
              {FOOD_DATABASE.length} foods across {counts.protein} proteins, {counts.carb} carbs, {counts.fat} fats, {counts.vegetable} vegetables
            </p>
          </div>
          <button
            onClick={() => setShowFoodLibrary(false)}
            className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-600 shadow-sm ring-1 ring-zinc-200 hover:bg-zinc-50 transition"
          >
            Back
          </button>
        </div>

        {/* Category tabs + search */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ring-1 transition ${
                  activeCategory === cat.key
                    ? 'bg-blue-50 text-blue-700 ring-blue-200'
                    : 'bg-white text-zinc-500 ring-zinc-200 hover:bg-zinc-50'
                }`}
              >
                {cat.label}
                <span className="ml-1 text-[10px] opacity-60">
                  {counts[cat.key]}
                </span>
              </button>
            ))}
          </div>

          <div className="relative flex-1 max-w-xs ml-auto">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              placeholder="Search foods or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white pl-9 pr-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
            />
          </div>
        </div>

        {/* Table */}
        <div className="rounded-xl bg-white shadow-sm ring-1 ring-zinc-300 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr>
                <th className="text-left px-4 py-3">
                  <button onClick={() => toggleSort('name')} className="flex items-center gap-1 text-xs font-bold text-zinc-500 uppercase tracking-wider hover:text-zinc-900 transition">
                    Food {sortBy === 'name' && <SortArrow asc={sortAsc} />}
                  </button>
                </th>
                <th className="text-center px-3 py-3 w-16">
                  <span className="text-xs font-bold text-zinc-400 uppercase">Serving</span>
                </th>
                <th className="text-right px-3 py-3 w-16">
                  <button onClick={() => toggleSort('calories')} className="flex items-center gap-1 ml-auto text-xs font-bold text-zinc-500 uppercase tracking-wider hover:text-zinc-900 transition">
                    Kcal {sortBy === 'calories' && <SortArrow asc={sortAsc} />}
                  </button>
                </th>
                <th className="text-right px-3 py-3 w-14">
                  <button onClick={() => toggleSort('protein')} className="flex items-center gap-1 ml-auto text-xs font-bold text-red-500 uppercase tracking-wider hover:text-red-700 transition">
                    P {sortBy === 'protein' && <SortArrow asc={sortAsc} />}
                  </button>
                </th>
                <th className="text-right px-3 py-3 w-14">
                  <button onClick={() => toggleSort('carbs')} className="flex items-center gap-1 ml-auto text-xs font-bold text-amber-500 uppercase tracking-wider hover:text-amber-700 transition">
                    C {sortBy === 'carbs' && <SortArrow asc={sortAsc} />}
                  </button>
                </th>
                <th className="text-right px-3 py-3 w-14">
                  <button onClick={() => toggleSort('fat')} className="flex items-center gap-1 ml-auto text-xs font-bold text-violet-500 uppercase tracking-wider hover:text-violet-700 transition">
                    F {sortBy === 'fat' && <SortArrow asc={sortAsc} />}
                  </button>
                </th>
                <th className="text-right px-4 py-3 w-28">
                  <span className="text-xs font-bold text-zinc-400 uppercase">Tags</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {foods.map((food) => (
                <tr key={food.name} className="hover:bg-zinc-50/60 transition">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${CATEGORY_BADGE[food.category]}`}>
                        {food.category === 'protein' ? 'P' : food.category === 'carb' ? 'C' : food.category === 'fat' ? 'F' : 'V'}
                      </span>
                      <span className="font-medium text-zinc-900">{food.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-center text-xs text-zinc-500">
                    {food.servingG}g
                    {food.servingLabel && <span className="block text-[10px] text-zinc-400">{food.servingLabel}</span>}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-zinc-800">{food.calories}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-red-600">{food.protein}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-amber-600">{food.carbs}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-violet-600">{food.fat}</td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="flex items-center justify-end gap-1 flex-wrap">
                      {food.periTraining && (
                        <span className="text-[8px] font-bold px-1 py-0.5 rounded bg-green-100 text-green-700">PERI</span>
                      )}
                      {food.preBed && (
                        <span className="text-[8px] font-bold px-1 py-0.5 rounded bg-indigo-100 text-indigo-700">BED</span>
                      )}
                      {food.category === 'carb' && (
                        <span className={`text-[8px] font-bold px-1 py-0.5 rounded ${
                          food.gi === 'high' ? 'bg-red-100 text-red-600' :
                          food.gi === 'medium' ? 'bg-amber-100 text-amber-600' :
                          'bg-green-100 text-green-600'
                        }`}>
                          {food.gi.toUpperCase()} GI
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {foods.length === 0 && (
            <p className="text-center py-8 text-sm text-zinc-400">No foods match your search</p>
          )}
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          {(['protein', 'carb', 'fat', 'vegetable'] as FoodCategory[]).map((cat) => {
            const catFoods = FOOD_DATABASE.filter((f) => f.category === cat);
            const periCount = catFoods.filter((f) => f.periTraining).length;
            const bedCount = catFoods.filter((f) => f.preBed).length;
            return (
              <div key={cat} className={`rounded-lg ring-1 p-4 ${CATEGORY_COLOR[cat]}`}>
                <p className="text-xs font-bold uppercase tracking-wider opacity-70">
                  {cat === 'protein' ? 'Proteins' : cat === 'carb' ? 'Carbs' : cat === 'fat' ? 'Fats' : 'Vegetables'}
                </p>
                <p className="text-2xl font-bold mt-1">{catFoods.length}</p>
                <div className="flex gap-3 mt-2 text-[10px] font-medium opacity-80">
                  <span>{periCount} peri-training</span>
                  <span>{bedCount} pre-bed</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SortArrow({ asc }: { asc: boolean }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" className="opacity-60">
      <path d={asc ? 'M5 2L9 7H1L5 2z' : 'M5 8L1 3h8L5 8z'} />
    </svg>
  );
}
