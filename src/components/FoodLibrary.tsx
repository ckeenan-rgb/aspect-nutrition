import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { FOOD_DATABASE, formatServing, getAllBrands } from '../engine/food-database';
import type { FoodEntry } from '../engine/food-database';
import type { FoodCategory, FoodContext, ServingUnit } from '../types';

const CATEGORIES: { key: FoodCategory | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'protein', label: 'Protein' },
  { key: 'carb', label: 'Carbs' },
  { key: 'fat', label: 'Fats' },
  { key: 'vegetable', label: 'Vegetables' },
];

const CONTEXT_OPTIONS: FoodContext[] = ['Home', 'Away', 'Restaurant', 'Meal Prep'];

const CATEGORY_BADGE: Record<FoodCategory, string> = {
  protein: 'bg-red-100 text-red-600',
  carb: 'bg-amber-100 text-amber-600',
  fat: 'bg-violet-100 text-violet-600',
  vegetable: 'bg-emerald-100 text-emerald-600',
};

type SortKey = 'name' | 'brand' | 'calories' | 'protein' | 'carbs' | 'fat';

interface FoodFormData {
  brand: string;
  productName: string;
  servingUnit: ServingUnit;
  servingSize: number;
  servingLabel: string;
  servingG: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  category: FoodCategory;
  contextTags: FoodContext[];
  periTraining: boolean;
  preBed: boolean;
}

const EMPTY_FORM: FoodFormData = {
  brand: '', productName: '', servingUnit: 'g', servingSize: 100, servingLabel: '', servingG: 100,
  calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, category: 'protein',
  contextTags: ['Home'], periTraining: false, preBed: false,
};

export function FoodLibrary() {
  const setShowFoodLibrary = useStore((s) => s.setShowFoodLibrary);
  const customFoods = useStore((s) => s.customFoods);
  const addCustomFood = useStore((s) => s.addCustomFood);
  const removeCustomFood = useStore((s) => s.removeCustomFood);
  const addAuditEntry = useStore((s) => s.addAuditEntry);

  const [activeCategory, setActiveCategory] = useState<FoodCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('brand');
  const [sortAsc, setSortAsc] = useState(true);
  const [brandFilter, setBrandFilter] = useState<string>('');
  const [contextFilter, setContextFilter] = useState<FoodContext | ''>('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<FoodFormData>(EMPTY_FORM);
  const [editingCustomId, setEditingCustomId] = useState<string | null>(null);

  const allFoods = useMemo(() => [...FOOD_DATABASE, ...customFoods], [customFoods]);
  const brands = useMemo(() => {
    const set = new Set(allFoods.map((f) => f.brand));
    return Array.from(set).sort();
  }, [allFoods]);

  const foods = useMemo(() => {
    let list = activeCategory === 'all' ? allFoods : allFoods.filter((f) => f.category === activeCategory);

    if (brandFilter) list = list.filter((f) => f.brand === brandFilter);
    if (contextFilter) list = list.filter((f) => f.contextTags.includes(contextFilter));

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (f) => f.brand.toLowerCase().includes(q) || f.productName.toLowerCase().includes(q) || f.tags.some((t) => t.includes(q))
      );
    }

    list = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') cmp = a.productName.localeCompare(b.productName);
      else if (sortBy === 'brand') cmp = a.brand.localeCompare(b.brand) || a.productName.localeCompare(b.productName);
      else if (sortBy === 'calories') cmp = a.calories - b.calories;
      else if (sortBy === 'protein') cmp = a.protein - b.protein;
      else if (sortBy === 'carbs') cmp = a.carbs - b.carbs;
      else if (sortBy === 'fat') cmp = a.fat - b.fat;
      return sortAsc ? cmp : -cmp;
    });

    return list;
  }, [allFoods, activeCategory, searchQuery, sortBy, sortAsc, brandFilter, contextFilter]);

  function toggleSort(key: SortKey) {
    if (sortBy === key) setSortAsc(!sortAsc);
    else { setSortBy(key); setSortAsc(key === 'name' || key === 'brand'); }
  }

  function openForm(prefill?: FoodEntry) {
    if (prefill) {
      setFormData({
        brand: prefill.brand,
        productName: prefill.isCustom ? prefill.productName : prefill.productName + ' (Copy)',
        servingUnit: prefill.servingUnit,
        servingSize: prefill.servingSize,
        servingLabel: prefill.servingLabel,
        servingG: prefill.servingG,
        calories: prefill.calories,
        protein: prefill.protein,
        carbs: prefill.carbs,
        fat: prefill.fat,
        fiber: prefill.fiber,
        category: prefill.category,
        contextTags: [...prefill.contextTags],
        periTraining: prefill.periTraining,
        preBed: prefill.preBed,
      });
      setEditingCustomId(prefill.isCustom ? (prefill as any).customId ?? null : null);
    } else {
      setFormData(EMPTY_FORM);
      setEditingCustomId(null);
    }
    setShowForm(true);
  }

  function submitForm() {
    if (!formData.brand.trim() || !formData.productName.trim()) return;
    const entry: FoodEntry = {
      brand: formData.brand.trim(),
      productName: formData.productName.trim(),
      name: `${formData.brand.trim()} — ${formData.productName.trim()}`,
      servingUnit: formData.servingUnit,
      servingSize: formData.servingSize,
      servingLabel: formData.servingLabel,
      servingG: formData.servingG,
      protein: formData.protein,
      carbs: formData.carbs,
      fat: formData.fat,
      calories: formData.calories,
      fiber: formData.fiber,
      gi: 'low',
      digestionSpeed: 'medium',
      category: formData.category,
      tags: [],
      contextTags: formData.contextTags,
      periTraining: formData.periTraining,
      preBed: formData.preBed,
      isCustom: true,
    };

    if (editingCustomId) {
      removeCustomFood(editingCustomId);
      addAuditEntry('food_updated', `Updated: ${entry.name}`);
    } else {
      addAuditEntry('food_added', `Added: ${entry.name}`);
    }
    addCustomFood(entry);
    setShowForm(false);
    setFormData(EMPTY_FORM);
    setEditingCustomId(null);
  }

  function handleDeleteCustom(food: FoodEntry) {
    if (food.isCustom && (food as any).customId) {
      removeCustomFood((food as any).customId);
      addAuditEntry('food_deleted', `Deleted: ${food.name}`);
    }
  }

  function toggleContext(ctx: FoodContext) {
    setFormData((d) => ({
      ...d,
      contextTags: d.contextTags.includes(ctx) ? d.contextTags.filter((c) => c !== ctx) : [...d.contextTags, ctx],
    }));
  }

  const counts = useMemo(() => ({
    all: allFoods.length,
    protein: allFoods.filter((f) => f.category === 'protein').length,
    carb: allFoods.filter((f) => f.category === 'carb').length,
    fat: allFoods.filter((f) => f.category === 'fat').length,
    vegetable: allFoods.filter((f) => f.category === 'vegetable').length,
  }), [allFoods]);

  return (
    <div className="min-h-screen bg-zinc-100">
      <div className="mx-auto max-w-6xl px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">Food Library</h1>
            <p className="text-sm text-zinc-500 mt-1">
              {allFoods.length} foods &middot; {counts.protein} proteins, {counts.carb} carbs, {counts.fat} fats, {counts.vegetable} vegetables
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => openForm()}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-500 transition"
            >
              + Add Food
            </button>
            <button
              onClick={() => setShowFoodLibrary(false)}
              className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-600 shadow-sm ring-1 ring-zinc-200 hover:bg-zinc-50 transition"
            >
              Back
            </button>
          </div>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="mb-6 rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-300">
            <h2 className="text-lg font-bold text-zinc-900 mb-4">{editingCustomId ? 'Edit Food' : 'Add Custom Food'}</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-500 mb-1">Brand *</label>
                <input
                  value={formData.brand}
                  onChange={(e) => setFormData((d) => ({ ...d, brand: e.target.value }))}
                  placeholder="e.g. Fairlife, Kirkland, Chipotle"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-500 mb-1">Product Name *</label>
                <input
                  value={formData.productName}
                  onChange={(e) => setFormData((d) => ({ ...d, productName: e.target.value }))}
                  placeholder="e.g. Core Power Elite 42g (Chocolate)"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                />
              </div>

              {/* Serving */}
              <div className="col-span-2 grid grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-500 mb-1">Serving Unit</label>
                  <select
                    value={formData.servingUnit}
                    onChange={(e) => setFormData((d) => ({ ...d, servingUnit: e.target.value as ServingUnit }))}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-blue-400"
                  >
                    <option value="g">Grams (g)</option>
                    <option value="ml">Milliliters (ml)</option>
                    <option value="qty">Quantity</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-500 mb-1">Serving Size</label>
                  <input
                    type="number"
                    value={formData.servingSize}
                    onChange={(e) => setFormData((d) => ({ ...d, servingSize: Number(e.target.value) || 0 }))}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-blue-400"
                  />
                </div>
                {formData.servingUnit === 'qty' && (
                  <div>
                    <label className="block text-xs font-medium text-zinc-500 mb-1">Label (e.g. large, slices)</label>
                    <input
                      value={formData.servingLabel}
                      onChange={(e) => setFormData((d) => ({ ...d, servingLabel: e.target.value }))}
                      placeholder="large, slices, bar"
                      className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-blue-400"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-zinc-500 mb-1">Weight (g) for calc</label>
                  <input
                    type="number"
                    value={formData.servingG}
                    onChange={(e) => setFormData((d) => ({ ...d, servingG: Number(e.target.value) || 0 }))}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              {/* Macros */}
              <div className="col-span-2 grid grid-cols-5 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-500 mb-1">Calories</label>
                  <input type="number" value={formData.calories} onChange={(e) => setFormData((d) => ({ ...d, calories: Number(e.target.value) || 0 }))}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-red-500 mb-1">Protein (g)</label>
                  <input type="number" value={formData.protein} onChange={(e) => setFormData((d) => ({ ...d, protein: Number(e.target.value) || 0 }))}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-amber-500 mb-1">Carbs (g)</label>
                  <input type="number" value={formData.carbs} onChange={(e) => setFormData((d) => ({ ...d, carbs: Number(e.target.value) || 0 }))}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-violet-500 mb-1">Fat (g)</label>
                  <input type="number" value={formData.fat} onChange={(e) => setFormData((d) => ({ ...d, fat: Number(e.target.value) || 0 }))}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-blue-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-500 mb-1">Fiber (g)</label>
                  <input type="number" value={formData.fiber} onChange={(e) => setFormData((d) => ({ ...d, fiber: Number(e.target.value) || 0 }))}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-blue-400" />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-medium text-zinc-500 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData((d) => ({ ...d, category: e.target.value as FoodCategory }))}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-blue-400"
                >
                  <option value="protein">Protein</option>
                  <option value="carb">Carbs</option>
                  <option value="fat">Fats</option>
                  <option value="vegetable">Vegetables</option>
                </select>
              </div>

              {/* Context Tags */}
              <div>
                <label className="block text-xs font-medium text-zinc-500 mb-1">Context Tags</label>
                <div className="flex gap-1.5 flex-wrap">
                  {CONTEXT_OPTIONS.map((ctx) => (
                    <button
                      key={ctx}
                      onClick={() => toggleContext(ctx)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium ring-1 transition ${
                        formData.contextTags.includes(ctx)
                          ? 'bg-blue-50 text-blue-700 ring-blue-200'
                          : 'bg-white text-zinc-400 ring-zinc-200 hover:text-zinc-600'
                      }`}
                    >
                      {ctx}
                    </button>
                  ))}
                </div>
              </div>

              {/* Timing tags */}
              <div className="col-span-2 flex gap-4">
                <label className="flex items-center gap-2 text-sm text-zinc-700 cursor-pointer">
                  <input type="checkbox" checked={formData.periTraining}
                    onChange={(e) => setFormData((d) => ({ ...d, periTraining: e.target.checked }))}
                    className="rounded border-zinc-300" />
                  Peri-Training
                </label>
                <label className="flex items-center gap-2 text-sm text-zinc-700 cursor-pointer">
                  <input type="checkbox" checked={formData.preBed}
                    onChange={(e) => setFormData((d) => ({ ...d, preBed: e.target.checked }))}
                    className="rounded border-zinc-300" />
                  Pre-Bed
                </label>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button onClick={submitForm}
                disabled={!formData.brand.trim() || !formData.productName.trim()}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-40 transition">
                {editingCustomId ? 'Update Food' : 'Add Food'}
              </button>
              <button onClick={() => { setShowForm(false); setEditingCustomId(null); }}
                className="rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-200 transition">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Filters row */}
        <div className="flex items-center gap-3 mb-4 flex-wrap">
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
                <span className="ml-1 text-[10px] opacity-60">{counts[cat.key]}</span>
              </button>
            ))}
          </div>

          {/* Brand filter */}
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-700 outline-none focus:border-blue-400"
          >
            <option value="">All Brands</option>
            {brands.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>

          {/* Context filter */}
          <div className="flex gap-1">
            {CONTEXT_OPTIONS.map((ctx) => (
              <button
                key={ctx}
                onClick={() => setContextFilter(contextFilter === ctx ? '' : ctx)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ring-1 transition ${
                  contextFilter === ctx
                    ? ctx === 'Home' ? 'bg-green-50 text-green-700 ring-green-200'
                    : ctx === 'Away' || ctx === 'Restaurant' ? 'bg-orange-50 text-orange-700 ring-orange-200'
                    : 'bg-blue-50 text-blue-700 ring-blue-200'
                    : 'bg-white text-zinc-400 ring-zinc-200 hover:text-zinc-600'
                }`}
              >
                {ctx}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative flex-1 max-w-xs ml-auto">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              placeholder="Search brand, product, tags..."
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
                <th className="text-left px-4 py-3 w-16">
                  <span className="text-xs font-bold text-zinc-400 uppercase">Type</span>
                </th>
                <th className="text-left px-3 py-3">
                  <button onClick={() => toggleSort('brand')} className="flex items-center gap-1 text-xs font-bold text-zinc-500 uppercase tracking-wider hover:text-zinc-900 transition">
                    Brand / Product {sortBy === 'brand' && <SortArrow asc={sortAsc} />}
                  </button>
                </th>
                <th className="text-center px-3 py-3 w-24">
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
                <th className="text-right px-4 py-3 w-20">
                  <span className="text-xs font-bold text-zinc-400 uppercase">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {foods.map((food) => (
                <tr key={food.name + (food.isCustom ? '-custom' : '')} className="hover:bg-zinc-50/60 transition">
                  <td className="px-4 py-2.5">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${CATEGORY_BADGE[food.category]}`}>
                      {food.category === 'protein' ? 'P' : food.category === 'carb' ? 'C' : food.category === 'fat' ? 'F' : 'V'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div>
                      <span className="text-xs text-zinc-400">{food.brand}</span>
                      <span className="text-zinc-300 mx-1">—</span>
                      <span className="font-medium text-zinc-900">{food.productName}</span>
                      {food.isCustom && <span className="ml-1.5 text-[8px] font-bold text-blue-500 bg-blue-50 px-1 py-0.5 rounded">CUSTOM</span>}
                    </div>
                    <div className="flex gap-1 mt-0.5">
                      {food.contextTags.map((ctx) => (
                        <span key={ctx} className={`text-[8px] font-bold px-1 py-0.5 rounded ${
                          ctx === 'Home' ? 'bg-green-50 text-green-600' :
                          ctx === 'Restaurant' ? 'bg-orange-50 text-orange-600' :
                          ctx === 'Away' ? 'bg-amber-50 text-amber-600' :
                          'bg-blue-50 text-blue-600'
                        }`}>{ctx}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-center text-xs text-zinc-500">
                    {formatServing(food)}
                    <span className="block text-[10px] text-zinc-400">({food.servingG}g)</span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-zinc-800">{food.calories}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-red-600">{food.protein}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-amber-600">{food.carbs}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-violet-600">{food.fat}</td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openForm(food)}
                        title="Duplicate & Tweak"
                        className="text-zinc-300 hover:text-blue-500 transition p-1"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                      </button>
                      {food.isCustom && (
                        <button
                          onClick={() => handleDeleteCustom(food)}
                          title="Delete"
                          className="text-zinc-300 hover:text-red-500 transition p-1"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {foods.length === 0 && (
            <p className="text-center py-8 text-sm text-zinc-400">No foods match your filters</p>
          )}
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          {(['protein', 'carb', 'fat', 'vegetable'] as FoodCategory[]).map((cat) => {
            const catFoods = allFoods.filter((f) => f.category === cat);
            const brandCount = new Set(catFoods.map((f) => f.brand)).size;
            return (
              <div key={cat} className={`rounded-lg ring-1 p-4 ${
                cat === 'protein' ? 'bg-red-50 text-red-700 ring-red-200' :
                cat === 'carb' ? 'bg-amber-50 text-amber-700 ring-amber-200' :
                cat === 'fat' ? 'bg-violet-50 text-violet-700 ring-violet-200' :
                'bg-emerald-50 text-emerald-700 ring-emerald-200'
              }`}>
                <p className="text-xs font-bold uppercase tracking-wider opacity-70">
                  {cat === 'protein' ? 'Proteins' : cat === 'carb' ? 'Carbs' : cat === 'fat' ? 'Fats' : 'Vegetables'}
                </p>
                <p className="text-2xl font-bold mt-1">{catFoods.length}</p>
                <p className="text-[10px] font-medium opacity-80 mt-1">{brandCount} brands</p>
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
