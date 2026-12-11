import type { GlycemicIndex, DigestionSpeed, FoodCategory, FoodContext, ServingUnit } from '../types';

export interface FoodEntry {
  brand: string;
  productName: string;
  name: string;
  servingUnit: ServingUnit;
  servingSize: number;
  servingLabel: string;
  servingG: number;
  protein: number;
  carbs: number;
  fat: number;
  calories: number;
  fiber: number;
  gi: GlycemicIndex;
  digestionSpeed: DigestionSpeed;
  category: FoodCategory;
  tags: string[];
  contextTags: FoodContext[];
  periTraining: boolean;
  preBed: boolean;
  barcodeOrSku?: string;
  isCustom?: boolean;
}

function f(
  brand: string, productName: string,
  unit: ServingUnit, size: number, label: string, g: number,
  p: number, c: number, fat: number, cal: number,
  cat: FoodCategory,
  o?: { gi?: GlycemicIndex; fiber?: number; speed?: DigestionSpeed; tags?: string[]; ctx?: FoodContext[]; peri?: boolean; bed?: boolean },
): FoodEntry {
  return {
    brand, productName, name: `${brand} — ${productName}`,
    servingUnit: unit, servingSize: size, servingLabel: label, servingG: g,
    protein: p, carbs: c, fat, calories: cal, fiber: o?.fiber ?? 0,
    gi: o?.gi ?? 'low', digestionSpeed: o?.speed ?? 'medium', category: cat,
    tags: o?.tags ?? [], contextTags: o?.ctx ?? ['Home'],
    periTraining: o?.peri ?? false, preBed: o?.bed ?? false,
  };
}

// ─── Proteins ────────────────────────────────────────────────

const PROTEINS: FoodEntry[] = [
  // Poultry
  f('Generic', 'Chicken Breast', 'g', 100, '', 100, 31, 0, 3.6, 165, 'protein', { speed: 'medium', tags: ['meat', 'poultry'], peri: true }),
  f('Generic', 'Chicken Thigh (Skinless)', 'g', 100, '', 100, 26, 0, 10.9, 209, 'protein', { tags: ['meat', 'poultry'] }),
  f('Generic', 'Ground Turkey 93/7', 'g', 100, '', 100, 27, 0, 7, 170, 'protein', { tags: ['meat', 'poultry'] }),
  f('Generic', 'Ground Turkey 99/1', 'g', 100, '', 100, 30, 0, 1, 130, 'protein', { speed: 'fast', tags: ['meat', 'poultry'], peri: true }),
  f('Boar\'s Head', 'Ovengold Turkey Breast', 'g', 56, '', 56, 13, 1, 0.5, 60, 'protein', { speed: 'fast', tags: ['meat', 'poultry', 'deli'], peri: true }),

  // Red Meat
  f('Generic', 'Ground Beef 93/7', 'g', 100, '', 100, 26, 0, 7, 164, 'protein', { tags: ['meat', 'red-meat'] }),
  f('Generic', 'Ground Beef 85/15', 'g', 100, '', 100, 25, 0, 15, 240, 'protein', { tags: ['meat', 'red-meat'] }),
  f('Generic', 'Sirloin Steak', 'g', 100, '', 100, 27, 0, 8, 183, 'protein', { tags: ['meat', 'red-meat'] }),
  f('Generic', 'Flank Steak', 'g', 100, '', 100, 27, 0, 6.3, 164, 'protein', { tags: ['meat', 'red-meat'] }),
  f('Generic', 'Bison (Ground)', 'g', 100, '', 100, 28, 0, 7, 179, 'protein', { tags: ['meat', 'red-meat'] }),

  // Pork
  f('Generic', 'Pork Tenderloin', 'g', 100, '', 100, 26, 0, 3.5, 143, 'protein', { tags: ['meat'] }),

  // Fish & Seafood
  f('Generic', 'Salmon Fillet', 'g', 100, '', 100, 25, 0, 8, 208, 'protein', { tags: ['fish', 'omega3'] }),
  f('Generic', 'Tilapia', 'g', 100, '', 100, 26, 0, 2.7, 128, 'protein', { speed: 'fast', tags: ['fish'], peri: true }),
  f('Generic', 'Cod Fillet', 'g', 100, '', 100, 23, 0, 1, 105, 'protein', { speed: 'fast', tags: ['fish'], peri: true }),
  f('Generic', 'Shrimp', 'g', 100, '', 100, 24, 0.2, 0.3, 99, 'protein', { speed: 'fast', tags: ['seafood'], peri: true }),
  f('Generic', 'Mahi Mahi', 'g', 100, '', 100, 24, 0, 1, 109, 'protein', { speed: 'fast', tags: ['fish'], peri: true }),
  f('Wild Planet', 'Wild Albacore Tuna', 'g', 56, '', 56, 16, 0, 3, 90, 'protein', { speed: 'fast', tags: ['fish', 'canned'], ctx: ['Home', 'Meal Prep'], peri: true }),
  f('Bumble Bee', 'Chunk Light Tuna in Water', 'g', 56, '', 56, 13, 0, 0.5, 60, 'protein', { speed: 'fast', tags: ['fish', 'canned'], ctx: ['Home', 'Meal Prep'], peri: true }),

  // Eggs
  f('Vital Farms', 'Pasture-Raised Large Eggs', 'qty', 1, 'large', 50, 6, 0.6, 5, 72, 'protein', { tags: ['egg'] }),
  f('Generic', 'Egg Whites (Liquid)', 'ml', 100, '', 100, 11, 0.7, 0.2, 52, 'protein', { speed: 'fast', tags: ['egg'], peri: true }),

  // Dairy
  f('Fage', 'Total 0% Plain Greek Yogurt', 'g', 200, '', 200, 20, 7, 0, 108, 'protein', { tags: ['dairy', 'yogurt'], bed: true }),
  f('Fage', 'Total 2% Plain Greek Yogurt', 'g', 200, '', 200, 18, 7, 4, 140, 'protein', { tags: ['dairy', 'yogurt'], bed: true }),
  f('Fage', 'Total 5% Plain Greek Yogurt', 'g', 200, '', 200, 18, 6, 10, 190, 'protein', { speed: 'slow', tags: ['dairy', 'yogurt'], bed: true }),
  f('Chobani', 'Zero Sugar Vanilla Greek Yogurt', 'qty', 1, 'cup (5.3oz)', 150, 13, 6, 0, 80, 'protein', { tags: ['dairy', 'yogurt'], ctx: ['Home', 'Away'] }),
  f('Chobani', 'Complete Vanilla', 'qty', 1, 'cup (5.3oz)', 150, 15, 15, 2, 110, 'protein', { tags: ['dairy', 'yogurt'], ctx: ['Home', 'Away'] }),
  f('Oikos', 'Pro Vanilla', 'qty', 1, 'cup (5.3oz)', 150, 20, 8, 2, 130, 'protein', { tags: ['dairy', 'yogurt'], ctx: ['Home', 'Away'], peri: true }),
  f('Siggi\'s', '0% Vanilla Icelandic Skyr', 'qty', 1, 'cup (5.3oz)', 150, 15, 11, 0, 100, 'protein', { speed: 'slow', tags: ['dairy', 'yogurt'], bed: true }),
  f('Good Culture', 'Low-Fat Cottage Cheese', 'g', 150, '', 150, 19, 5, 3.5, 120, 'protein', { speed: 'slow', tags: ['dairy', 'casein'], bed: true }),
  f('Generic', 'Cottage Cheese 2%', 'g', 100, '', 100, 12, 3.5, 2, 81, 'protein', { speed: 'slow', tags: ['dairy', 'casein'], bed: true }),

  // Milk
  f('Fairlife', 'Fat Free Ultra-Filtered Milk', 'ml', 240, '1 cup', 240, 13, 6, 0, 80, 'protein', { speed: 'fast', tags: ['dairy', 'milk'], peri: true }),
  f('Fairlife', '2% Ultra-Filtered Milk', 'ml', 240, '1 cup', 240, 13, 6, 5, 120, 'protein', { tags: ['dairy', 'milk'] }),
  f('Fairlife', 'Whole Ultra-Filtered Milk', 'ml', 240, '1 cup', 240, 13, 6, 8, 150, 'protein', { speed: 'slow', tags: ['dairy', 'milk'], bed: true }),
  f('Fairlife', 'Fat Free Ultra-Filtered Chocolate Milk', 'ml', 240, '1 cup', 240, 13, 13, 0, 110, 'protein', { speed: 'fast', tags: ['dairy', 'milk', 'chocolate'], peri: true }),
  f('Generic', 'Skim Milk', 'ml', 240, '1 cup', 240, 8, 12, 0, 83, 'protein', { speed: 'fast', tags: ['dairy', 'milk'], peri: true }),
  f('Generic', '2% Milk', 'ml', 240, '1 cup', 240, 8, 12, 5, 122, 'protein', { tags: ['dairy', 'milk'] }),
  f('Generic', 'Whole Milk', 'ml', 240, '1 cup', 240, 8, 12, 8, 149, 'protein', { speed: 'slow', tags: ['dairy', 'milk'], bed: true }),

  // Protein Drinks
  f('Fairlife', 'Core Power Elite 42g (Chocolate)', 'ml', 414, 'bottle', 414, 42, 8, 4.5, 230, 'protein', { speed: 'fast', tags: ['supplement', 'dairy', 'shake'], ctx: ['Home', 'Away'], peri: true }),
  f('Fairlife', 'Core Power Elite 42g (Vanilla)', 'ml', 414, 'bottle', 414, 42, 8, 4.5, 230, 'protein', { speed: 'fast', tags: ['supplement', 'dairy', 'shake'], ctx: ['Home', 'Away'], peri: true }),
  f('Fairlife', 'Core Power 26g (Chocolate)', 'ml', 414, 'bottle', 414, 26, 6, 1.5, 140, 'protein', { speed: 'fast', tags: ['supplement', 'dairy', 'shake'], ctx: ['Home', 'Away'], peri: true }),
  f('Fairlife', 'Nutrition Plan (Chocolate)', 'ml', 340, 'bottle', 340, 30, 3, 2.5, 150, 'protein', { speed: 'fast', tags: ['supplement', 'dairy', 'shake'], ctx: ['Home', 'Away'], peri: true }),
  f('Muscle Milk', 'Pro Series 40g (Knockout Chocolate)', 'ml', 414, 'bottle', 414, 40, 8, 6, 240, 'protein', { speed: 'fast', tags: ['supplement', 'dairy', 'shake'], ctx: ['Home', 'Away'], peri: true }),
  f('Premier Protein', 'Shake (Chocolate)', 'ml', 325, 'bottle', 325, 30, 5, 3, 160, 'protein', { speed: 'fast', tags: ['supplement', 'dairy', 'shake'], ctx: ['Home', 'Away'], peri: true }),

  // Protein Powders
  f('Momentous', 'Whey Protein (Chocolate)', 'qty', 1, 'scoop', 35, 24, 3, 1.5, 130, 'protein', { speed: 'fast', tags: ['supplement', 'dairy'], peri: true }),
  f('Optimum Nutrition', 'Gold Standard Whey (Double Rich Chocolate)', 'qty', 1, 'scoop', 31, 24, 3, 1, 120, 'protein', { speed: 'fast', tags: ['supplement', 'dairy'], peri: true }),
  f('Transparent Labs', '100% Grass-Fed Whey (Chocolate)', 'qty', 1, 'scoop', 32, 28, 1, 0.5, 120, 'protein', { speed: 'fast', tags: ['supplement', 'dairy'], peri: true }),
  f('Dymatize', 'ISO100 (Gourmet Chocolate)', 'qty', 1, 'scoop', 32, 25, 2, 0.5, 110, 'protein', { speed: 'fast', tags: ['supplement', 'dairy'], peri: true }),
  f('Generic', 'Casein Protein Powder', 'qty', 1, 'scoop', 33, 24, 3, 1, 120, 'protein', { speed: 'slow', tags: ['supplement', 'dairy', 'casein'], bed: true }),
  f('Spoken Nutrition', 'Beef Protein Isolate (Chocolate)', 'qty', 1, 'scoop', 33, 27, 1, 0.5, 120, 'protein', { speed: 'fast', tags: ['supplement', 'beef-protein'], peri: true }),
  f('Spoken Nutrition', 'Beef Protein Isolate (Vanilla)', 'qty', 1, 'scoop', 33, 27, 1, 0.5, 120, 'protein', { speed: 'fast', tags: ['supplement', 'beef-protein'], peri: true }),
];

// ─── Carbs ───────────────────────────────────────────────────

const CARB_FOODS: FoodEntry[] = [
  // Rice & Grains
  f('Generic', 'White Rice (Cooked)', 'g', 100, '', 100, 2.7, 28, 0.3, 130, 'carb', { gi: 'high', speed: 'fast', tags: ['grain'], peri: true }),
  f('Generic', 'Jasmine Rice (Cooked)', 'g', 100, '', 100, 2.7, 28, 0.3, 130, 'carb', { gi: 'high', speed: 'fast', tags: ['grain'], peri: true }),
  f('Generic', 'Brown Rice (Cooked)', 'g', 100, '', 100, 2.6, 23, 0.9, 111, 'carb', { gi: 'medium', fiber: 1.8, tags: ['grain', 'whole-grain'] }),
  f('Lundberg', 'Organic Long Grain Brown Rice', 'g', 100, '', 100, 2.6, 23, 0.9, 111, 'carb', { gi: 'medium', fiber: 1.8, tags: ['grain', 'whole-grain'] }),
  f('Bob\'s Red Mill', 'Creamy Rice Hot Cereal', 'g', 42, '', 42, 3, 34, 0, 150, 'carb', { gi: 'high', speed: 'fast', tags: ['grain'], peri: true }),
  f('Bob\'s Red Mill', 'Old Fashioned Rolled Oats', 'g', 40, '', 40, 5, 27, 3, 150, 'carb', { fiber: 4, speed: 'slow', tags: ['grain', 'whole-grain', 'oatmeal'] }),
  f('Bob\'s Red Mill', 'Steel Cut Oats', 'g', 40, '', 40, 5, 27, 3, 150, 'carb', { fiber: 4, speed: 'slow', tags: ['grain', 'whole-grain', 'oatmeal'] }),
  f('Bob\'s Red Mill', 'Quick Cooking Oats', 'g', 40, '', 40, 5, 27, 2.5, 150, 'carb', { gi: 'medium', fiber: 4, tags: ['grain', 'whole-grain', 'oatmeal'] }),
  f('Quaker', 'Instant Oatmeal Original', 'qty', 1, 'packet', 28, 3, 19, 2, 100, 'carb', { gi: 'medium', fiber: 3, tags: ['grain', 'oatmeal', 'instant'], ctx: ['Home', 'Away'] }),
  f('Quaker', 'Instant Oatmeal Maple & Brown Sugar', 'qty', 1, 'packet', 43, 4, 32, 2, 160, 'carb', { gi: 'high', fiber: 3, speed: 'fast', tags: ['grain', 'oatmeal', 'instant'], ctx: ['Home', 'Away'], peri: true }),
  f('Quaker', 'Instant Oatmeal Apples & Cinnamon', 'qty', 1, 'packet', 35, 3, 26, 1.5, 130, 'carb', { gi: 'high', fiber: 3, speed: 'fast', tags: ['grain', 'oatmeal', 'instant'], ctx: ['Home', 'Away'], peri: true }),
  f('Quaker', 'Instant Oatmeal Honey & Almond', 'qty', 1, 'packet', 37, 4, 26, 3, 140, 'carb', { gi: 'medium', fiber: 3, tags: ['grain', 'oatmeal', 'instant'], ctx: ['Home', 'Away'] }),
  f('Quaker', 'Instant Oatmeal Protein Banana Nut', 'qty', 1, 'packet', 44, 10, 28, 3, 170, 'carb', { gi: 'medium', fiber: 3, tags: ['grain', 'oatmeal', 'instant'], ctx: ['Home', 'Away'] }),
  f('Quaker', 'Old Fashioned Oats', 'g', 40, '', 40, 5, 27, 3, 150, 'carb', { fiber: 4, speed: 'slow', tags: ['grain', 'whole-grain', 'oatmeal'] }),
  f('Kodiak Cakes', 'Instant Oatmeal Maple & Brown Sugar', 'qty', 1, 'packet', 50, 12, 30, 3, 190, 'carb', { gi: 'medium', fiber: 4, tags: ['grain', 'oatmeal', 'instant'], ctx: ['Home', 'Away'] }),
  f('Kodiak Cakes', 'Instant Oatmeal Chocolate Chip', 'qty', 1, 'packet', 50, 12, 32, 3, 200, 'carb', { gi: 'medium', fiber: 4, tags: ['grain', 'oatmeal', 'instant'], ctx: ['Home', 'Away'] }),
  f('Kodiak Cakes', 'Power Cakes Flapjack Mix', 'g', 53, '', 53, 14, 30, 2.5, 190, 'carb', { gi: 'medium', fiber: 3, tags: ['grain', 'whole-grain'], ctx: ['Home', 'Meal Prep'] }),
  f('Generic', 'Quinoa (Cooked)', 'g', 100, '', 100, 4.4, 21, 1.9, 120, 'carb', { fiber: 2.8, tags: ['grain', 'whole-grain'] }),

  // Bread & Tortillas
  f('Dave\'s Killer Bread', '21 Whole Grains and Seeds', 'qty', 2, 'slices', 90, 10, 44, 3.5, 240, 'carb', { gi: 'medium', fiber: 10, tags: ['grain', 'whole-grain'] }),
  f('Ezekiel 4:9', 'Sprouted Whole Grain Bread', 'qty', 1, 'slice', 34, 4, 15, 0.5, 80, 'carb', { fiber: 3, tags: ['grain', 'whole-grain'] }),
  f('Thomas\'', 'Plain Bagel', 'qty', 1, 'bagel', 95, 10, 53, 1.5, 270, 'carb', { gi: 'high', speed: 'fast', tags: ['grain'], peri: true }),
  f('Mission', 'Large Flour Tortilla', 'qty', 1, 'tortilla', 64, 5.4, 33, 5, 200, 'carb', { gi: 'high', speed: 'fast', tags: ['grain'], peri: true }),
  f('Lundberg', 'Organic Rice Cakes (Lightly Salted)', 'qty', 2, 'cakes', 18, 1, 15, 0.3, 70, 'carb', { gi: 'high', speed: 'fast', tags: ['grain', 'snack'], peri: true }),
  f('Thomas\'', 'Light Multi-Grain English Muffin', 'qty', 1, 'muffin', 57, 4.4, 26, 1, 134, 'carb', { gi: 'high', speed: 'fast', tags: ['grain'], peri: true }),

  // Pasta
  f('Barilla', 'Protein+ Penne', 'g', 56, '', 56, 10, 38, 2, 210, 'carb', { gi: 'medium', fiber: 3, tags: ['grain', 'whole-grain'] }),
  f('Generic', 'Pasta (Cooked)', 'g', 100, '', 100, 5, 25, 1, 131, 'carb', { gi: 'medium', fiber: 1.8, tags: ['grain'] }),

  // Potatoes
  f('Generic', 'Russet Potato (Baked)', 'g', 150, '', 150, 3.8, 32, 0.2, 140, 'carb', { gi: 'high', speed: 'fast', tags: ['root-vegetable'], peri: true }),
  f('Generic', 'Sweet Potato (Baked)', 'g', 150, '', 150, 3, 30, 0.2, 135, 'carb', { gi: 'medium', fiber: 4.5, tags: ['root-vegetable'] }),

  // Fruits
  f('Generic', 'Banana', 'qty', 1, 'medium', 120, 1.3, 27, 0.4, 105, 'carb', { gi: 'medium', fiber: 3.1, speed: 'fast', tags: ['fruit'], peri: true }),
  f('Generic', 'Blueberries', 'g', 100, '', 100, 0.7, 14, 0.3, 57, 'carb', { fiber: 2.4, tags: ['fruit', 'berry'], bed: true }),
  f('Driscoll\'s', 'Strawberries', 'g', 100, '', 100, 0.7, 8, 0.3, 32, 'carb', { fiber: 2, tags: ['fruit', 'berry'], bed: true }),
  f('Generic', 'Wild Blueberries (Frozen)', 'g', 100, '', 100, 0.6, 13, 0.4, 51, 'carb', { fiber: 3.6, tags: ['fruit', 'berry', 'frozen'], bed: true }),
  f('Generic', 'Raspberries', 'g', 100, '', 100, 1.2, 12, 0.7, 52, 'carb', { fiber: 6.5, tags: ['fruit', 'berry'], bed: true }),
  f('Generic', 'Apple', 'qty', 1, 'medium', 182, 0.5, 25, 0.3, 95, 'carb', { fiber: 4.4, tags: ['fruit'] }),
  f('Generic', 'Orange', 'qty', 1, 'medium', 131, 1.2, 15, 0.2, 62, 'carb', { fiber: 3.1, tags: ['fruit'] }),
  f('Generic', 'Grapes', 'g', 100, '', 100, 0.7, 18, 0.2, 69, 'carb', { gi: 'medium', speed: 'fast', tags: ['fruit'], peri: true }),
  f('Generic', 'Mango (Sliced)', 'g', 100, '', 100, 0.8, 15, 0.4, 60, 'carb', { gi: 'medium', speed: 'fast', tags: ['fruit'], peri: true }),
  f('Generic', 'Watermelon (Diced)', 'g', 100, '', 100, 0.6, 8, 0.2, 30, 'carb', { gi: 'high', speed: 'fast', tags: ['fruit'], peri: true }),
  f('Generic', 'Dates (Medjool)', 'qty', 3, 'dates', 72, 1.3, 54, 0.3, 200, 'carb', { gi: 'high', speed: 'fast', tags: ['fruit', 'dried-fruit'], peri: true }),

  // Other
  f('Generic', 'Honey', 'ml', 21, '', 21, 0.1, 17, 0, 64, 'carb', { gi: 'high', speed: 'fast', tags: ['sweetener'], peri: true }),
  f('Generic', 'Maple Syrup', 'ml', 20, '', 20, 0, 13, 0, 52, 'carb', { gi: 'high', speed: 'fast', tags: ['sweetener'], peri: true }),
  f('Nature\'s Path', 'Organic Pumpkin Seed + Flax Granola', 'g', 55, '', 55, 5, 32, 12, 260, 'carb', { gi: 'medium', fiber: 3.5, tags: ['grain', 'snack'] }),
];

// ─── Fats ────────────────────────────────────────────────────

const FAT_FOODS: FoodEntry[] = [
  // Nut Butters
  f('Kirkland Signature', 'Organic Peanut Butter', 'g', 32, '', 32, 7, 6, 16, 190, 'fat', { fiber: 2, speed: 'slow', tags: ['nut-butter'], bed: true }),
  f('Justin\'s', 'Classic Almond Butter', 'g', 32, '', 32, 6.7, 6, 18, 196, 'fat', { fiber: 3.3, speed: 'slow', tags: ['nut-butter'], bed: true }),
  f('RX', 'Vanilla Almond Butter', 'qty', 1, 'packet', 32, 6, 8, 15, 180, 'fat', { speed: 'slow', tags: ['nut-butter'], ctx: ['Home', 'Away'], bed: true }),

  // Nuts
  f('Blue Diamond', 'Whole Natural Almonds', 'g', 28, '', 28, 6, 6, 14, 164, 'fat', { fiber: 3.5, speed: 'slow', tags: ['nut'], bed: true }),
  f('Kirkland Signature', 'Mixed Nuts (Unsalted)', 'g', 28, '', 28, 5, 6, 15, 172, 'fat', { fiber: 2, speed: 'slow', tags: ['nut'], ctx: ['Home', 'Away'], bed: true }),
  f('Generic', 'Walnuts', 'g', 28, '', 28, 4.3, 3.9, 18.5, 185, 'fat', { fiber: 1.9, speed: 'slow', tags: ['nut', 'omega3'], bed: true }),
  f('Wonderful', 'Roasted Pistachios (No Salt)', 'g', 28, '', 28, 5.7, 7.9, 13, 159, 'fat', { fiber: 2.9, tags: ['nut'] }),

  // Seeds
  f('Nutiva', 'Organic Chia Seeds', 'g', 28, '', 28, 4.7, 12, 8.7, 137, 'fat', { fiber: 9.8, speed: 'slow', tags: ['seed', 'omega3'], bed: true }),
  f('Bob\'s Red Mill', 'Ground Flaxseed', 'g', 14, '', 14, 2.6, 4, 6, 75, 'fat', { fiber: 3.8, speed: 'slow', tags: ['seed', 'omega3'], bed: true }),
  f('Manitoba Harvest', 'Hemp Hearts', 'g', 30, '', 30, 10, 2.6, 14.6, 166, 'fat', { fiber: 1.2, tags: ['seed', 'omega3'] }),
  f('Generic', 'Pumpkin Seeds', 'g', 28, '', 28, 8.5, 1.7, 13, 153, 'fat', { tags: ['seed'] }),

  // Oils
  f('California Olive Ranch', 'Extra Virgin Olive Oil', 'ml', 14, '', 14, 0, 0, 14, 120, 'fat', { speed: 'slow', tags: ['oil'] }),
  f('Chosen Foods', '100% Pure Avocado Oil', 'ml', 14, '', 14, 0, 0, 14, 124, 'fat', { speed: 'slow', tags: ['oil'] }),
  f('Nutiva', 'Organic MCT Oil', 'ml', 15, '', 15, 0, 0, 14, 130, 'fat', { speed: 'fast', tags: ['oil', 'mct', 'supplement'], peri: true }),
  f('Fourth & Heart', 'Original Ghee', 'g', 14, '', 14, 0, 0, 14, 123, 'fat', { tags: ['oil', 'dairy'] }),
  f('Kerrygold', 'Pure Irish Butter', 'g', 14, '', 14, 0.1, 0, 11.5, 102, 'fat', { tags: ['dairy'] }),

  // Other
  f('Generic', 'Avocado (Hass)', 'qty', 0.5, 'fruit', 68, 1.3, 6, 10, 114, 'fat', { fiber: 4.6, speed: 'slow', tags: ['fruit'] }),
  f('Lindt', 'Excellence 85% Dark Chocolate', 'g', 40, '', 40, 3.6, 10, 18, 220, 'fat', { fiber: 5, speed: 'slow', tags: ['treat'], bed: true }),
  f('Generic', 'Cream Cheese', 'g', 28, '', 28, 1.5, 1.1, 9.8, 99, 'fat', { tags: ['dairy'] }),
];

// ─── Vegetables ─────────────────────────────────────────────

const VEGETABLES: FoodEntry[] = [
  f('Generic', 'Broccoli (Cooked)', 'g', 100, '', 100, 2.8, 7, 0.4, 35, 'vegetable', { fiber: 3.3, tags: ['cruciferous'] }),
  f('Generic', 'Spinach (Cooked)', 'g', 100, '', 100, 2.9, 3.6, 0.4, 23, 'vegetable', { fiber: 2.4, speed: 'fast', tags: ['greens'] }),
  f('Generic', 'Spinach (Raw)', 'g', 100, '', 100, 2.9, 3.6, 0.4, 23, 'vegetable', { fiber: 2.2, speed: 'fast', tags: ['greens'] }),
  f('Generic', 'Asparagus (Cooked)', 'g', 100, '', 100, 2.4, 4, 0.2, 22, 'vegetable', { fiber: 2, speed: 'fast', tags: ['greens'] }),
  f('Generic', 'Bell Pepper (Red)', 'g', 100, '', 100, 1, 6, 0.3, 31, 'vegetable', { fiber: 2.1, speed: 'fast', tags: ['pepper'] }),
  f('Generic', 'Zucchini (Cooked)', 'g', 100, '', 100, 1.1, 3, 0.4, 17, 'vegetable', { fiber: 1, speed: 'fast', tags: ['squash'] }),
  f('Generic', 'Brussels Sprouts (Cooked)', 'g', 100, '', 100, 3.4, 9, 0.5, 43, 'vegetable', { fiber: 3.8, tags: ['cruciferous'] }),
  f('Generic', 'Green Beans (Cooked)', 'g', 100, '', 100, 1.8, 7, 0.1, 31, 'vegetable', { fiber: 3.4 }),
  f('Generic', 'Cauliflower (Cooked)', 'g', 100, '', 100, 1.9, 5, 0.3, 23, 'vegetable', { fiber: 2, tags: ['cruciferous'] }),
  f('Generic', 'Carrots (Raw)', 'g', 100, '', 100, 0.9, 10, 0.2, 41, 'vegetable', { fiber: 2.8, tags: ['root-vegetable'] }),
  f('Generic', 'Romaine Lettuce', 'g', 100, '', 100, 1.2, 3.3, 0.3, 17, 'vegetable', { fiber: 2.1, speed: 'fast', tags: ['greens'] }),
  f('Generic', 'Cucumber (Raw)', 'g', 100, '', 100, 0.7, 3.6, 0.1, 15, 'vegetable', { fiber: 0.5, speed: 'fast' }),
  f('Generic', 'Tomato (Raw)', 'g', 100, '', 100, 0.9, 3.9, 0.2, 18, 'vegetable', { fiber: 1.2, speed: 'fast' }),
  f('Generic', 'Mushrooms (Cooked)', 'g', 100, '', 100, 3.1, 5.3, 0.5, 28, 'vegetable', { fiber: 2.2, speed: 'fast', tags: ['fungi'] }),
  f('Green Giant', 'Steamers Broccoli & Cheese', 'g', 142, '', 142, 4, 10, 4.5, 90, 'vegetable', { fiber: 2, tags: ['cruciferous', 'frozen'], ctx: ['Home', 'Meal Prep'] }),
  f('Generic', 'Kale (Cooked)', 'g', 100, '', 100, 2.9, 4.4, 0.6, 28, 'vegetable', { fiber: 2, speed: 'fast', tags: ['greens', 'cruciferous'] }),
];

// ─── Away / Restaurant ──────────────────────────────────────

const AWAY_FOODS: FoodEntry[] = [
  f('Chipotle', 'Chicken Burrito Bowl (Rice, Beans, Salsa)', 'qty', 1, 'bowl', 500, 51, 65, 15, 600, 'protein', { gi: 'medium', speed: 'medium', tags: ['restaurant', 'mexican'], ctx: ['Restaurant'] }),
  f('Chipotle', 'Chicken Burrito Bowl (No Rice, Fajita Veggies)', 'qty', 1, 'bowl', 400, 46, 25, 12, 400, 'protein', { speed: 'medium', tags: ['restaurant', 'mexican'], ctx: ['Restaurant'] }),
  f('Chick-fil-A', 'Grilled Nuggets (12-count)', 'qty', 1, 'order', 170, 38, 2, 4, 200, 'protein', { speed: 'fast', tags: ['restaurant', 'chicken'], ctx: ['Restaurant', 'Away'], peri: true }),
  f('Chick-fil-A', 'Grilled Chicken Sandwich', 'qty', 1, 'sandwich', 243, 29, 40, 6, 320, 'protein', { gi: 'medium', tags: ['restaurant', 'chicken'], ctx: ['Restaurant', 'Away'] }),
  f('Chick-fil-A', 'Egg White Grill', 'qty', 1, 'sandwich', 169, 25, 31, 7, 290, 'protein', { gi: 'medium', tags: ['restaurant', 'chicken'], ctx: ['Restaurant', 'Away'] }),
  f('Subway', '6" Turkey Breast (9-Grain Wheat)', 'qty', 1, 'sub', 227, 18, 46, 3.5, 280, 'protein', { gi: 'medium', tags: ['restaurant', 'deli'], ctx: ['Restaurant', 'Away'] }),
];

// ─── Grab-and-Go / Bars ─────────────────────────────────────

const BARS_SNACKS: FoodEntry[] = [
  f('Quest', 'Protein Bar (Chocolate Chip Cookie Dough)', 'qty', 1, 'bar', 60, 21, 21, 8, 190, 'protein', { fiber: 14, tags: ['bar', 'snack'], ctx: ['Home', 'Away'], peri: true }),
  f('Quest', 'Protein Bar (Cookies & Cream)', 'qty', 1, 'bar', 60, 21, 21, 8, 190, 'protein', { fiber: 14, tags: ['bar', 'snack'], ctx: ['Home', 'Away'], peri: true }),
  f('RXBAR', 'Chocolate Sea Salt', 'qty', 1, 'bar', 52, 12, 23, 9, 210, 'protein', { fiber: 5, tags: ['bar', 'snack'], ctx: ['Home', 'Away'] }),
  f('KIND', 'Protein Double Dark Chocolate Nut', 'qty', 1, 'bar', 50, 12, 17, 15, 250, 'fat', { fiber: 5, tags: ['bar', 'snack'], ctx: ['Home', 'Away'] }),
  f('Celsius', 'Essential (Sparkling Orange)', 'ml', 355, 'can', 355, 0, 2, 0, 10, 'carb', { gi: 'low', speed: 'fast', tags: ['supplement', 'energy'], ctx: ['Away'] }),
];

// ─── Peri-Training / Supplements ────────────────────────────

const PERI_TRAINING: FoodEntry[] = [
  f('Generic', 'Dextrose / Sports Drink', 'g', 30, '', 30, 0, 30, 0, 120, 'carb', { gi: 'high', speed: 'fast', tags: ['supplement', 'intra'], ctx: ['Home', 'Away'], peri: true }),
  f('Generic', 'EAA Powder', 'g', 14, '', 14, 10, 0, 0, 40, 'protein', { speed: 'fast', tags: ['supplement', 'intra'], ctx: ['Home', 'Away'], peri: true }),
  f('Gatorade', 'Thirst Quencher (Lemon-Lime)', 'ml', 591, 'bottle', 591, 0, 36, 0, 140, 'carb', { gi: 'high', speed: 'fast', tags: ['supplement', 'intra', 'sports-drink'], ctx: ['Away'], peri: true }),
  f('Gatorade', 'Zero (Glacier Cherry)', 'ml', 591, 'bottle', 591, 0, 1, 0, 5, 'carb', { tags: ['supplement', 'sports-drink'], ctx: ['Away'], peri: true }),
  f('Pedialyte', 'Sport (Lemon Lime)', 'ml', 591, 'bottle', 591, 0, 12, 0, 45, 'carb', { tags: ['supplement', 'electrolyte'], ctx: ['Away'], peri: true }),
  f('LMNT', 'Electrolyte Mix (Citrus Salt)', 'qty', 1, 'stick', 6, 0, 0, 0, 0, 'carb', { tags: ['supplement', 'electrolyte'], ctx: ['Home', 'Away'], peri: true }),
  f('Redcon1', 'Cluster Bomb (Intra Carb)', 'qty', 1, 'scoop', 32, 0, 25, 0, 100, 'carb', { gi: 'high', speed: 'fast', tags: ['supplement', 'intra'], peri: true }),
  f('Highly Branched Cyclic Dextrin', 'HBCD Powder', 'g', 25, '', 25, 0, 25, 0, 100, 'carb', { gi: 'high', speed: 'fast', tags: ['supplement', 'intra'], peri: true }),
];

// ─── Cereal & Breakfast ────────────────────────────────────

const CEREAL_BREAKFAST: FoodEntry[] = [
  f('General Mills', 'Cheerios', 'g', 28, '1 cup', 28, 3, 20, 2, 100, 'carb', { gi: 'medium', fiber: 3, tags: ['cereal'], ctx: ['Home'] }),
  f('General Mills', 'Honey Nut Cheerios', 'g', 28, '1 cup', 28, 2, 22, 1.5, 110, 'carb', { gi: 'high', fiber: 2, speed: 'fast', tags: ['cereal'], ctx: ['Home'], peri: true }),
  f('Kellogg\'s', 'Rice Krispies', 'g', 33, '1.25 cups', 33, 2, 29, 0, 130, 'carb', { gi: 'high', speed: 'fast', tags: ['cereal'], ctx: ['Home'], peri: true }),
  f('Kellogg\'s', 'Frosted Mini-Wheats', 'g', 59, '25 biscuits', 59, 6, 48, 1, 210, 'carb', { gi: 'medium', fiber: 7, tags: ['cereal', 'whole-grain'], ctx: ['Home'] }),
  f('Kellogg\'s', 'Raisin Bran', 'g', 59, '1 cup', 59, 5, 46, 1, 190, 'carb', { gi: 'medium', fiber: 7, tags: ['cereal', 'whole-grain'], ctx: ['Home'] }),
  f('Post', 'Grape-Nuts', 'g', 58, '0.5 cup', 58, 7, 47, 1, 210, 'carb', { fiber: 7, tags: ['cereal', 'whole-grain'], ctx: ['Home'] }),
  f('Magic Spoon', 'Cocoa Cereal', 'g', 37, '1 cup', 37, 13, 15, 6, 140, 'protein', { fiber: 1, tags: ['cereal'], ctx: ['Home'] }),
  f('Catalina Crunch', 'Dark Chocolate Cereal', 'g', 36, '0.5 cup', 36, 11, 16, 6, 120, 'protein', { fiber: 9, tags: ['cereal'], ctx: ['Home'] }),
  f('Generic', 'Cream of Wheat (Instant)', 'g', 28, '1 packet', 28, 3, 23, 0, 100, 'carb', { gi: 'high', speed: 'fast', tags: ['grain', 'instant'], ctx: ['Home', 'Away'], peri: true }),
  f('Generic', 'Grits (Instant)', 'g', 28, '1 packet', 28, 2, 22, 0.5, 100, 'carb', { gi: 'high', speed: 'fast', tags: ['grain', 'instant'], ctx: ['Home', 'Away'], peri: true }),
];

// ─── More Restaurant / Fast-Casual ─────────────────────────

const MORE_AWAY: FoodEntry[] = [
  f('Chick-fil-A', 'Grilled Cool Wrap', 'qty', 1, 'wrap', 294, 42, 30, 14, 350, 'protein', { tags: ['restaurant', 'chicken'], ctx: ['Restaurant', 'Away'] }),
  f('Chick-fil-A', 'Chicken Biscuit', 'qty', 1, 'biscuit', 179, 21, 44, 18, 440, 'carb', { gi: 'high', tags: ['restaurant', 'chicken'], ctx: ['Restaurant', 'Away'] }),
  f('Chick-fil-A', 'Hash Brown Scramble Bowl', 'qty', 1, 'bowl', 311, 31, 23, 23, 420, 'protein', { tags: ['restaurant', 'chicken'], ctx: ['Restaurant', 'Away'] }),
  f('McDonald\'s', 'Egg McMuffin', 'qty', 1, 'sandwich', 136, 17, 29, 12, 300, 'protein', { gi: 'high', tags: ['restaurant'], ctx: ['Restaurant', 'Away'] }),
  f('McDonald\'s', 'McChicken', 'qty', 1, 'sandwich', 143, 14, 39, 16, 400, 'protein', { gi: 'high', tags: ['restaurant'], ctx: ['Restaurant', 'Away'] }),
  f('McDonald\'s', 'Egg White Delight McMuffin', 'qty', 1, 'sandwich', 128, 16, 29, 7, 250, 'protein', { tags: ['restaurant'], ctx: ['Restaurant', 'Away'] }),
  f('Wendy\'s', 'Grilled Chicken Sandwich', 'qty', 1, 'sandwich', 229, 35, 36, 8, 370, 'protein', { tags: ['restaurant'], ctx: ['Restaurant', 'Away'] }),
  f('Panera', 'Turkey Sandwich on Whole Grain', 'qty', 1, 'sandwich', 369, 30, 51, 9, 430, 'protein', { tags: ['restaurant'], ctx: ['Restaurant', 'Away'] }),
  f('Panera', 'Power Chicken Hummus Bowl', 'qty', 1, 'bowl', 435, 36, 44, 16, 470, 'protein', { tags: ['restaurant'], ctx: ['Restaurant', 'Away'] }),
  f('Wawa', 'Turkey Shorti Hoagie', 'qty', 1, 'hoagie', 227, 24, 40, 6, 310, 'protein', { tags: ['restaurant', 'deli'], ctx: ['Restaurant', 'Away'] }),
  f('Jersey Mike\'s', 'Turkey & Provolone Sub (Mini)', 'qty', 1, 'sub', 185, 24, 35, 10, 350, 'protein', { tags: ['restaurant', 'deli'], ctx: ['Restaurant', 'Away'] }),
  f('Sweetgreen', 'Harvest Bowl', 'qty', 1, 'bowl', 450, 26, 50, 25, 530, 'carb', { tags: ['restaurant', 'salad'], ctx: ['Restaurant', 'Away'] }),
  f('Cava', 'Chicken Bowl (Greens, Hummus, Pita)', 'qty', 1, 'bowl', 450, 42, 48, 18, 540, 'protein', { tags: ['restaurant'], ctx: ['Restaurant', 'Away'] }),
];

// ─── Condiments & Sauces ───────────────────────────────────

const CONDIMENTS: FoodEntry[] = [
  f('Generic', 'Ketchup', 'g', 17, '1 tbsp', 17, 0.2, 4.1, 0, 20, 'carb', { gi: 'medium', tags: ['condiment'] }),
  f('Generic', 'Mustard', 'g', 5, '1 tsp', 5, 0.2, 0.3, 0.2, 3, 'fat', { tags: ['condiment'] }),
  f('Generic', 'Hot Sauce', 'ml', 5, '1 tsp', 5, 0.1, 0.1, 0, 1, 'carb', { tags: ['condiment'] }),
  f('Huy Fong', 'Sriracha', 'g', 5, '1 tsp', 5, 0.1, 1, 0, 5, 'carb', { tags: ['condiment'] }),
  f('Generic', 'Soy Sauce', 'ml', 15, '1 tbsp', 15, 1.3, 0.8, 0, 9, 'protein', { tags: ['condiment'] }),
  f('Generic', 'Salsa', 'g', 30, '2 tbsp', 30, 0.5, 2, 0, 10, 'carb', { tags: ['condiment'] }),
  f('Sabra', 'Classic Hummus', 'g', 28, '2 tbsp', 28, 1, 4, 2.5, 40, 'fat', { fiber: 1, tags: ['condiment', 'dip'] }),
  f('Rao\'s', 'Marinara Sauce', 'g', 60, '0.25 cup', 60, 1, 4, 3, 40, 'fat', { tags: ['condiment', 'sauce'] }),
  f('Generic', 'Ranch Dressing', 'g', 30, '2 tbsp', 30, 0.4, 1.5, 11, 110, 'fat', { tags: ['condiment', 'dressing'] }),
  f('Walden Farms', 'Zero Cal Ranch', 'g', 30, '2 tbsp', 30, 0, 0, 0, 0, 'carb', { tags: ['condiment', 'dressing'] }),
  f('Generic', 'Balsamic Vinaigrette', 'g', 30, '2 tbsp', 30, 0.1, 5, 4, 50, 'fat', { tags: ['condiment', 'dressing'] }),
];

// ─── Legumes & Beans ───────────────────────────────────────

const LEGUMES: FoodEntry[] = [
  f('Generic', 'Black Beans (Canned)', 'g', 130, '0.5 cup', 130, 7.5, 20, 0.5, 114, 'carb', { fiber: 7.5, tags: ['legume', 'canned'] }),
  f('Generic', 'Chickpeas (Canned)', 'g', 120, '0.5 cup', 120, 6, 19, 2, 120, 'carb', { fiber: 5, tags: ['legume', 'canned'] }),
  f('Generic', 'Lentils (Cooked)', 'g', 100, '', 100, 9, 20, 0.4, 116, 'carb', { fiber: 7.9, tags: ['legume'] }),
  f('Generic', 'Kidney Beans (Canned)', 'g', 130, '0.5 cup', 130, 7.7, 20, 0.4, 112, 'carb', { fiber: 6.5, tags: ['legume', 'canned'] }),
  f('Generic', 'Edamame (Shelled)', 'g', 100, '', 100, 11, 8.9, 5, 121, 'protein', { fiber: 5.2, tags: ['legume'] }),
  f('Generic', 'Refried Beans', 'g', 130, '0.5 cup', 130, 7, 20, 2, 118, 'carb', { fiber: 6, tags: ['legume', 'canned'] }),
];

// ─── More Snacks & Convenience ─────────────────────────────

const MORE_SNACKS: FoodEntry[] = [
  f('Chobani', 'Flip (Almond Coco Loco)', 'qty', 1, 'cup (5.3oz)', 150, 12, 19, 8, 200, 'protein', { tags: ['dairy', 'yogurt', 'snack'], ctx: ['Home', 'Away'] }),
  f('Yasso', 'Greek Yogurt Bar (Chocolate Fudge)', 'qty', 1, 'bar', 65, 5, 15, 2.5, 100, 'carb', { tags: ['dairy', 'frozen', 'treat'], ctx: ['Home'] }),
  f('Built Bar', 'Protein Bar (Mint Brownie)', 'qty', 1, 'bar', 56, 17, 18, 6, 170, 'protein', { fiber: 6, tags: ['bar', 'snack'], ctx: ['Home', 'Away'], peri: true }),
  f('Barebells', 'Protein Bar (Cookies & Cream)', 'qty', 1, 'bar', 55, 20, 18, 8, 210, 'protein', { tags: ['bar', 'snack'], ctx: ['Home', 'Away'], peri: true }),
  f('Nick\'s', 'Protein Snack Bar (Chocolate Peanut)', 'qty', 1, 'bar', 50, 15, 15, 7, 190, 'protein', { tags: ['bar', 'snack'], ctx: ['Home', 'Away'] }),
  f('Epic', 'Venison Sea Salt Pepper Bar', 'qty', 1, 'bar', 37, 10, 4, 3, 80, 'protein', { tags: ['bar', 'meat', 'snack'], ctx: ['Home', 'Away'] }),
  f('Chomps', 'Original Beef Stick', 'qty', 1, 'stick', 27, 10, 0, 4, 80, 'protein', { tags: ['meat', 'snack'], ctx: ['Home', 'Away'] }),
  f('Lenny & Larry\'s', 'The Complete Cookie (Chocolate Chip)', 'qty', 1, 'cookie', 113, 16, 54, 14, 400, 'carb', { fiber: 10, tags: ['snack', 'treat'], ctx: ['Home', 'Away'] }),
  f('Generic', 'String Cheese', 'qty', 1, 'stick', 28, 7, 0.5, 5, 80, 'protein', { tags: ['dairy', 'snack', 'cheese'], ctx: ['Home', 'Away'] }),
  f('Generic', 'Beef Jerky', 'g', 28, '1 oz', 28, 10, 3, 1, 70, 'protein', { tags: ['meat', 'snack'], ctx: ['Home', 'Away'] }),
  f('Generic', 'Rice Cake (Plain)', 'qty', 1, 'cake', 9, 0.4, 7, 0.2, 35, 'carb', { gi: 'high', speed: 'fast', tags: ['grain', 'snack'], peri: true }),
  f('Generic', 'Pretzels', 'g', 28, '1 oz', 28, 2.6, 23, 1, 108, 'carb', { gi: 'high', speed: 'fast', tags: ['snack', 'grain'], peri: true }),
  f('Pop-Tarts', 'Frosted Strawberry', 'qty', 1, 'pastry', 50, 2, 37, 3, 200, 'carb', { gi: 'high', speed: 'fast', tags: ['snack', 'treat'], peri: true }),
  f('Nature Valley', 'Crunchy Oats \'n Honey', 'qty', 1, 'bar pack (2)', 42, 3, 29, 6, 190, 'carb', { fiber: 2, tags: ['bar', 'snack', 'grain'], ctx: ['Home', 'Away'] }),
  f('Generic', 'Graham Crackers', 'g', 28, '2 sheets', 28, 2, 22, 3, 118, 'carb', { gi: 'high', speed: 'fast', tags: ['snack', 'grain'], peri: true }),
  f('Generic', 'Tortilla Chips', 'g', 28, '1 oz', 28, 2, 18, 7, 140, 'carb', { tags: ['snack', 'grain'] }),
];

// ─── Combined database ──────────────────────────────────────

export const FOOD_DATABASE: FoodEntry[] = [
  ...PROTEINS, ...CARB_FOODS, ...FAT_FOODS, ...VEGETABLES,
  ...AWAY_FOODS, ...MORE_AWAY,
  ...BARS_SNACKS, ...MORE_SNACKS,
  ...PERI_TRAINING, ...CEREAL_BREAKFAST, ...CONDIMENTS, ...LEGUMES,
];

export function getFoodsByCategory(category: FoodCategory): FoodEntry[] {
  return FOOD_DATABASE.filter((f) => f.category === category);
}

export function getFoodByName(name: string): FoodEntry | undefined {
  return FOOD_DATABASE.find((f) => f.name === name);
}

export function formatServing(food: FoodEntry): string {
  switch (food.servingUnit) {
    case 'g': return `${food.servingSize}g`;
    case 'ml': return `${food.servingSize}ml`;
    case 'qty': return `${food.servingSize} ${food.servingLabel}`;
  }
}

export function formatFoodAmount(food: FoodEntry, grams: number): string {
  const ratio = grams / food.servingG;
  switch (food.servingUnit) {
    case 'g': return `${grams}g`;
    case 'ml': return `${Math.round(food.servingSize * ratio)}ml`;
    case 'qty': {
      const qty = Math.round(food.servingSize * ratio * 10) / 10;
      return `${qty} ${food.servingLabel}`;
    }
  }
}

export function getAllBrands(): string[] {
  const brands = new Set(FOOD_DATABASE.map((f) => f.brand));
  return Array.from(brands).sort();
}
