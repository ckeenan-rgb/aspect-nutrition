import type { GlycemicIndex, DigestionSpeed, FoodCategory } from '../types';

export interface FoodEntry {
  name: string;
  servingLabel: string;
  servingG: number;
  protein: number;
  carbs: number;
  fat: number;
  calories: number;
  gi: GlycemicIndex;
  fiber: number;
  digestionSpeed: DigestionSpeed;
  category: FoodCategory;
  tags: string[];
  periTraining: boolean;
  preBed: boolean;
}

// ─── Proteins ────────────────────────────────────────────────

const PROTEINS: FoodEntry[] = [
  // Poultry
  { name: 'Chicken Breast', servingLabel: 'cooked', servingG: 100, protein: 31, carbs: 0, fat: 3.6, calories: 165, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['meat', 'poultry'], periTraining: true, preBed: false },
  { name: 'Chicken Thigh (skinless)', servingLabel: 'cooked', servingG: 100, protein: 26, carbs: 0, fat: 10.9, calories: 209, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['meat', 'poultry'], periTraining: false, preBed: false },
  { name: 'Ground Turkey (93/7)', servingLabel: 'cooked', servingG: 100, protein: 27, carbs: 0, fat: 7, calories: 170, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['meat', 'poultry'], periTraining: false, preBed: false },
  { name: 'Ground Turkey (99/1)', servingLabel: 'cooked', servingG: 100, protein: 30, carbs: 0, fat: 1, calories: 130, gi: 'low', fiber: 0, digestionSpeed: 'fast', category: 'protein', tags: ['meat', 'poultry'], periTraining: true, preBed: false },
  { name: 'Turkey Breast (deli)', servingLabel: '', servingG: 100, protein: 22, carbs: 2, fat: 1.5, calories: 104, gi: 'low', fiber: 0, digestionSpeed: 'fast', category: 'protein', tags: ['meat', 'poultry'], periTraining: true, preBed: false },

  // Red meat
  { name: 'Ground Beef (93/7)', servingLabel: 'cooked', servingG: 100, protein: 26, carbs: 0, fat: 7, calories: 164, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['meat', 'red-meat'], periTraining: false, preBed: false },
  { name: 'Ground Beef (90/10)', servingLabel: 'cooked', servingG: 100, protein: 26, carbs: 0, fat: 10, calories: 196, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['meat', 'red-meat'], periTraining: false, preBed: false },
  { name: 'Ground Beef (85/15)', servingLabel: 'cooked', servingG: 100, protein: 25, carbs: 0, fat: 15, calories: 240, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['meat', 'red-meat'], periTraining: false, preBed: false },
  { name: 'Ground Beef (80/20)', servingLabel: 'cooked', servingG: 100, protein: 24, carbs: 0, fat: 20, calories: 280, gi: 'low', fiber: 0, digestionSpeed: 'slow', category: 'protein', tags: ['meat', 'red-meat'], periTraining: false, preBed: false },
  { name: 'Sirloin Steak', servingLabel: 'cooked', servingG: 100, protein: 27, carbs: 0, fat: 8, calories: 183, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['meat', 'red-meat'], periTraining: false, preBed: false },
  { name: 'Flank Steak', servingLabel: 'cooked', servingG: 100, protein: 27, carbs: 0, fat: 6.3, calories: 164, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['meat', 'red-meat'], periTraining: false, preBed: false },
  { name: 'Bison', servingLabel: 'cooked', servingG: 100, protein: 28, carbs: 0, fat: 7, calories: 179, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['meat', 'red-meat'], periTraining: false, preBed: false },

  // Pork
  { name: 'Pork Tenderloin', servingLabel: 'cooked', servingG: 100, protein: 26, carbs: 0, fat: 3.5, calories: 143, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['meat'], periTraining: false, preBed: false },
  { name: 'Pork Chop (boneless)', servingLabel: 'cooked', servingG: 100, protein: 26, carbs: 0, fat: 7, calories: 167, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['meat'], periTraining: false, preBed: false },

  // Fish & seafood
  { name: 'Salmon', servingLabel: 'cooked', servingG: 100, protein: 25, carbs: 0, fat: 8, calories: 208, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['fish', 'omega3'], periTraining: false, preBed: false },
  { name: 'Tilapia', servingLabel: 'cooked', servingG: 100, protein: 26, carbs: 0, fat: 2.7, calories: 128, gi: 'low', fiber: 0, digestionSpeed: 'fast', category: 'protein', tags: ['fish'], periTraining: true, preBed: false },
  { name: 'Cod', servingLabel: 'cooked', servingG: 100, protein: 23, carbs: 0, fat: 1, calories: 105, gi: 'low', fiber: 0, digestionSpeed: 'fast', category: 'protein', tags: ['fish'], periTraining: true, preBed: false },
  { name: 'Shrimp', servingLabel: 'cooked', servingG: 100, protein: 24, carbs: 0.2, fat: 0.3, calories: 99, gi: 'low', fiber: 0, digestionSpeed: 'fast', category: 'protein', tags: ['seafood'], periTraining: true, preBed: false },
  { name: 'Tuna (canned)', servingLabel: 'drained', servingG: 100, protein: 26, carbs: 0, fat: 1, calories: 116, gi: 'low', fiber: 0, digestionSpeed: 'fast', category: 'protein', tags: ['fish'], periTraining: true, preBed: false },
  { name: 'Mahi Mahi', servingLabel: 'cooked', servingG: 100, protein: 24, carbs: 0, fat: 1, calories: 109, gi: 'low', fiber: 0, digestionSpeed: 'fast', category: 'protein', tags: ['fish'], periTraining: true, preBed: false },
  { name: 'Halibut', servingLabel: 'cooked', servingG: 100, protein: 23, carbs: 0, fat: 2.3, calories: 111, gi: 'low', fiber: 0, digestionSpeed: 'fast', category: 'protein', tags: ['fish'], periTraining: true, preBed: false },
  { name: 'Scallops', servingLabel: 'cooked', servingG: 100, protein: 21, carbs: 3, fat: 1, calories: 111, gi: 'low', fiber: 0, digestionSpeed: 'fast', category: 'protein', tags: ['seafood'], periTraining: true, preBed: false },

  // Eggs
  { name: 'Egg Whites', servingLabel: 'liquid', servingG: 100, protein: 11, carbs: 0.7, fat: 0.2, calories: 52, gi: 'low', fiber: 0, digestionSpeed: 'fast', category: 'protein', tags: ['egg'], periTraining: true, preBed: false },
  { name: 'Whole Eggs', servingLabel: '1 large', servingG: 50, protein: 6, carbs: 0.6, fat: 5, calories: 72, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['egg'], periTraining: false, preBed: false },

  // Dairy — yogurts
  { name: 'Fage 0%', servingLabel: '', servingG: 100, protein: 10, carbs: 3.6, fat: 0, calories: 54, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['dairy', 'yogurt'], periTraining: false, preBed: true },
  { name: 'Fage 2%', servingLabel: '', servingG: 100, protein: 9, carbs: 3.4, fat: 2, calories: 69, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['dairy', 'yogurt'], periTraining: false, preBed: true },
  { name: 'Fage 5%', servingLabel: '', servingG: 100, protein: 9, carbs: 3, fat: 5, calories: 97, gi: 'low', fiber: 0, digestionSpeed: 'slow', category: 'protein', tags: ['dairy', 'yogurt'], periTraining: false, preBed: true },
  { name: 'Greek Yogurt (0%)', servingLabel: '', servingG: 100, protein: 10, carbs: 3.6, fat: 0.7, calories: 59, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['dairy', 'yogurt'], periTraining: false, preBed: true },
  { name: 'Greek Yogurt (2%)', servingLabel: '', servingG: 100, protein: 9, carbs: 4, fat: 2, calories: 73, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['dairy', 'yogurt'], periTraining: false, preBed: true },
  { name: 'Greek Yogurt (full fat)', servingLabel: '', servingG: 100, protein: 9, carbs: 3.5, fat: 5, calories: 97, gi: 'low', fiber: 0, digestionSpeed: 'slow', category: 'protein', tags: ['dairy', 'yogurt'], periTraining: false, preBed: true },
  { name: 'Skyr', servingLabel: '', servingG: 100, protein: 11, carbs: 4, fat: 0.5, calories: 63, gi: 'low', fiber: 0, digestionSpeed: 'slow', category: 'protein', tags: ['dairy', 'yogurt'], periTraining: false, preBed: true },
  { name: 'Cottage Cheese (1%)', servingLabel: '', servingG: 100, protein: 12, carbs: 3.4, fat: 1, calories: 72, gi: 'low', fiber: 0, digestionSpeed: 'slow', category: 'protein', tags: ['dairy', 'casein'], periTraining: false, preBed: true },
  { name: 'Cottage Cheese (2%)', servingLabel: '', servingG: 100, protein: 12, carbs: 3.5, fat: 2, calories: 81, gi: 'low', fiber: 0, digestionSpeed: 'slow', category: 'protein', tags: ['dairy', 'casein'], periTraining: false, preBed: true },
  { name: 'Cottage Cheese (4%)', servingLabel: '', servingG: 100, protein: 11, carbs: 3.4, fat: 4.3, calories: 98, gi: 'low', fiber: 0, digestionSpeed: 'slow', category: 'protein', tags: ['dairy', 'casein'], periTraining: false, preBed: true },

  // Supplements
  { name: 'Whey Protein', servingLabel: 'scoop', servingG: 30, protein: 24, carbs: 2, fat: 1, calories: 120, gi: 'low', fiber: 0, digestionSpeed: 'fast', category: 'protein', tags: ['supplement', 'dairy'], periTraining: true, preBed: false },
  { name: 'Whey Isolate', servingLabel: 'scoop', servingG: 30, protein: 27, carbs: 1, fat: 0.5, calories: 110, gi: 'low', fiber: 0, digestionSpeed: 'fast', category: 'protein', tags: ['supplement', 'dairy'], periTraining: true, preBed: false },
  { name: 'Casein Protein', servingLabel: 'scoop', servingG: 33, protein: 24, carbs: 3, fat: 1, calories: 120, gi: 'low', fiber: 0, digestionSpeed: 'slow', category: 'protein', tags: ['supplement', 'dairy', 'casein'], periTraining: false, preBed: true },
  { name: 'Bone Broth Protein', servingLabel: 'scoop', servingG: 22, protein: 20, carbs: 0, fat: 0, calories: 80, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['supplement'], periTraining: false, preBed: false },
  { name: 'Plant Protein Blend', servingLabel: 'scoop', servingG: 35, protein: 21, carbs: 4, fat: 2, calories: 120, gi: 'low', fiber: 2, digestionSpeed: 'medium', category: 'protein', tags: ['supplement', 'vegan'], periTraining: false, preBed: false },
  { name: 'Momentous Whey (Chocolate)', servingLabel: 'scoop', servingG: 35, protein: 24, carbs: 3, fat: 1.5, calories: 130, gi: 'low', fiber: 1, digestionSpeed: 'fast', category: 'protein', tags: ['supplement', 'dairy'], periTraining: true, preBed: false },
  { name: 'Spokenbeef Protein (Chocolate)', servingLabel: 'scoop', servingG: 30, protein: 21, carbs: 2, fat: 1, calories: 100, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'protein', tags: ['supplement', 'beef'], periTraining: true, preBed: false },
];

// ─── Carbs ───────────────────────────────────────────────────

const CARB_FOODS: FoodEntry[] = [
  // Rice & grains
  { name: 'White Rice', servingLabel: 'cooked', servingG: 100, protein: 2.7, carbs: 28, fat: 0.3, calories: 130, gi: 'high', fiber: 0.4, digestionSpeed: 'fast', category: 'carb', tags: ['grain'], periTraining: true, preBed: false },
  { name: 'Jasmine Rice', servingLabel: 'cooked', servingG: 100, protein: 2.7, carbs: 28, fat: 0.3, calories: 130, gi: 'high', fiber: 0.3, digestionSpeed: 'fast', category: 'carb', tags: ['grain'], periTraining: true, preBed: false },
  { name: 'Basmati Rice', servingLabel: 'cooked', servingG: 100, protein: 2.7, carbs: 28, fat: 0.3, calories: 130, gi: 'medium', fiber: 0.4, digestionSpeed: 'fast', category: 'carb', tags: ['grain'], periTraining: true, preBed: false },
  { name: 'Brown Rice', servingLabel: 'cooked', servingG: 100, protein: 2.6, carbs: 23, fat: 0.9, calories: 111, gi: 'medium', fiber: 1.8, digestionSpeed: 'medium', category: 'carb', tags: ['grain', 'whole-grain'], periTraining: false, preBed: false },
  { name: 'Cream of Rice', servingLabel: 'dry', servingG: 100, protein: 7, carbs: 79, fat: 0.5, calories: 360, gi: 'high', fiber: 0.5, digestionSpeed: 'fast', category: 'carb', tags: ['grain'], periTraining: true, preBed: false },
  { name: 'Oats', servingLabel: 'dry', servingG: 100, protein: 13, carbs: 66, fat: 7, calories: 389, gi: 'low', fiber: 10.6, digestionSpeed: 'slow', category: 'carb', tags: ['grain', 'whole-grain'], periTraining: false, preBed: false },
  { name: 'Quinoa', servingLabel: 'cooked', servingG: 100, protein: 4.4, carbs: 21, fat: 1.9, calories: 120, gi: 'low', fiber: 2.8, digestionSpeed: 'medium', category: 'carb', tags: ['grain', 'whole-grain'], periTraining: false, preBed: false },
  { name: 'Couscous', servingLabel: 'cooked', servingG: 100, protein: 3.8, carbs: 23, fat: 0.2, calories: 112, gi: 'medium', fiber: 1.4, digestionSpeed: 'medium', category: 'carb', tags: ['grain'], periTraining: false, preBed: false },
  { name: 'Farro', servingLabel: 'cooked', servingG: 100, protein: 5, carbs: 26, fat: 1, calories: 130, gi: 'low', fiber: 3.5, digestionSpeed: 'medium', category: 'carb', tags: ['grain', 'whole-grain'], periTraining: false, preBed: false },

  // Bread & tortillas
  { name: 'Whole Wheat Bread', servingLabel: '2 slices', servingG: 56, protein: 5, carbs: 24, fat: 2, calories: 138, gi: 'medium', fiber: 3.6, digestionSpeed: 'medium', category: 'carb', tags: ['grain', 'whole-grain'], periTraining: false, preBed: false },
  { name: 'Ezekiel Bread', servingLabel: '1 slice', servingG: 34, protein: 4, carbs: 15, fat: 0.5, calories: 80, gi: 'low', fiber: 3, digestionSpeed: 'medium', category: 'carb', tags: ['grain', 'whole-grain'], periTraining: false, preBed: false },
  { name: 'Sourdough Bread', servingLabel: '1 slice', servingG: 47, protein: 4, carbs: 22, fat: 1, calories: 120, gi: 'medium', fiber: 1, digestionSpeed: 'medium', category: 'carb', tags: ['grain'], periTraining: false, preBed: false },
  { name: 'White Bread', servingLabel: '2 slices', servingG: 56, protein: 4.7, carbs: 26, fat: 1.6, calories: 140, gi: 'high', fiber: 1.2, digestionSpeed: 'fast', category: 'carb', tags: ['grain'], periTraining: true, preBed: false },
  { name: 'Corn Tortilla', servingLabel: '2 tortillas', servingG: 52, protein: 2.8, carbs: 22, fat: 1.4, calories: 104, gi: 'medium', fiber: 3, digestionSpeed: 'medium', category: 'carb', tags: ['grain'], periTraining: false, preBed: false },
  { name: 'Flour Tortilla', servingLabel: '1 large', servingG: 64, protein: 5.4, carbs: 33, fat: 5, calories: 200, gi: 'high', fiber: 1.8, digestionSpeed: 'fast', category: 'carb', tags: ['grain'], periTraining: true, preBed: false },
  { name: 'English Muffin', servingLabel: '1 muffin', servingG: 57, protein: 4.4, carbs: 26, fat: 1, calories: 134, gi: 'high', fiber: 1.5, digestionSpeed: 'fast', category: 'carb', tags: ['grain'], periTraining: true, preBed: false },
  { name: 'Bagel (plain)', servingLabel: '1 bagel', servingG: 105, protein: 10, carbs: 55, fat: 1.5, calories: 270, gi: 'high', fiber: 2.3, digestionSpeed: 'fast', category: 'carb', tags: ['grain'], periTraining: true, preBed: false },
  { name: 'Rice Cakes', servingLabel: '2 cakes', servingG: 18, protein: 0.8, carbs: 15, fat: 0.3, calories: 70, gi: 'high', fiber: 0.4, digestionSpeed: 'fast', category: 'carb', tags: ['grain', 'snack'], periTraining: true, preBed: false },

  // Pasta
  { name: 'Pasta', servingLabel: 'cooked', servingG: 100, protein: 5, carbs: 25, fat: 1, calories: 131, gi: 'medium', fiber: 1.8, digestionSpeed: 'medium', category: 'carb', tags: ['grain'], periTraining: false, preBed: false },
  { name: 'Whole Wheat Pasta', servingLabel: 'cooked', servingG: 100, protein: 5.3, carbs: 26, fat: 0.5, calories: 124, gi: 'low', fiber: 4.5, digestionSpeed: 'medium', category: 'carb', tags: ['grain', 'whole-grain'], periTraining: false, preBed: false },

  // Potatoes & roots
  { name: 'Russet Potato', servingLabel: 'baked', servingG: 100, protein: 2.5, carbs: 21, fat: 0.1, calories: 93, gi: 'high', fiber: 1.5, digestionSpeed: 'fast', category: 'carb', tags: ['root-vegetable'], periTraining: true, preBed: false },
  { name: 'Red Potatoes', servingLabel: 'cooked', servingG: 100, protein: 2, carbs: 17, fat: 0.1, calories: 77, gi: 'medium', fiber: 1.8, digestionSpeed: 'medium', category: 'carb', tags: ['root-vegetable'], periTraining: false, preBed: false },
  { name: 'Sweet Potato', servingLabel: 'cooked', servingG: 100, protein: 2, carbs: 20, fat: 0.1, calories: 90, gi: 'medium', fiber: 3, digestionSpeed: 'medium', category: 'carb', tags: ['root-vegetable'], periTraining: false, preBed: false },
  { name: 'Yams', servingLabel: 'cooked', servingG: 100, protein: 1.5, carbs: 28, fat: 0.2, calories: 118, gi: 'medium', fiber: 3.9, digestionSpeed: 'medium', category: 'carb', tags: ['root-vegetable'], periTraining: false, preBed: false },

  // Fruits
  { name: 'Banana', servingLabel: '1 medium', servingG: 120, protein: 1.3, carbs: 27, fat: 0.4, calories: 105, gi: 'medium', fiber: 3.1, digestionSpeed: 'fast', category: 'carb', tags: ['fruit'], periTraining: true, preBed: false },
  { name: 'Blueberries', servingLabel: '', servingG: 100, protein: 0.7, carbs: 14, fat: 0.3, calories: 57, gi: 'low', fiber: 2.4, digestionSpeed: 'medium', category: 'carb', tags: ['fruit', 'berry'], periTraining: false, preBed: true },
  { name: 'Wild Blueberries (frozen)', servingLabel: '', servingG: 100, protein: 0.6, carbs: 13, fat: 0.4, calories: 51, gi: 'low', fiber: 3.6, digestionSpeed: 'medium', category: 'carb', tags: ['fruit', 'berry', 'frozen'], periTraining: false, preBed: true },
  { name: 'Strawberries', servingLabel: '', servingG: 100, protein: 0.7, carbs: 8, fat: 0.3, calories: 32, gi: 'low', fiber: 2, digestionSpeed: 'medium', category: 'carb', tags: ['fruit', 'berry'], periTraining: false, preBed: true },
  { name: 'Raspberries', servingLabel: '', servingG: 100, protein: 1.2, carbs: 12, fat: 0.7, calories: 52, gi: 'low', fiber: 6.5, digestionSpeed: 'medium', category: 'carb', tags: ['fruit', 'berry'], periTraining: false, preBed: true },
  { name: 'Blackberries', servingLabel: '', servingG: 100, protein: 1.4, carbs: 10, fat: 0.5, calories: 43, gi: 'low', fiber: 5.3, digestionSpeed: 'medium', category: 'carb', tags: ['fruit', 'berry'], periTraining: false, preBed: true },
  { name: 'Mango', servingLabel: 'sliced', servingG: 100, protein: 0.8, carbs: 15, fat: 0.4, calories: 60, gi: 'medium', fiber: 1.6, digestionSpeed: 'fast', category: 'carb', tags: ['fruit'], periTraining: true, preBed: false },
  { name: 'Pineapple', servingLabel: 'chunks', servingG: 100, protein: 0.5, carbs: 13, fat: 0.1, calories: 50, gi: 'medium', fiber: 1.4, digestionSpeed: 'fast', category: 'carb', tags: ['fruit'], periTraining: true, preBed: false },
  { name: 'Apple', servingLabel: '1 medium', servingG: 182, protein: 0.5, carbs: 25, fat: 0.3, calories: 95, gi: 'low', fiber: 4.4, digestionSpeed: 'medium', category: 'carb', tags: ['fruit'], periTraining: false, preBed: false },
  { name: 'Orange', servingLabel: '1 medium', servingG: 131, protein: 1.2, carbs: 15, fat: 0.2, calories: 62, gi: 'low', fiber: 3.1, digestionSpeed: 'medium', category: 'carb', tags: ['fruit'], periTraining: false, preBed: false },
  { name: 'Grapes', servingLabel: '', servingG: 100, protein: 0.7, carbs: 18, fat: 0.2, calories: 69, gi: 'medium', fiber: 0.9, digestionSpeed: 'fast', category: 'carb', tags: ['fruit'], periTraining: true, preBed: false },
  { name: 'Watermelon', servingLabel: 'diced', servingG: 100, protein: 0.6, carbs: 8, fat: 0.2, calories: 30, gi: 'high', fiber: 0.4, digestionSpeed: 'fast', category: 'carb', tags: ['fruit'], periTraining: true, preBed: false },
  { name: 'Cantaloupe', servingLabel: 'diced', servingG: 100, protein: 0.8, carbs: 8, fat: 0.2, calories: 34, gi: 'medium', fiber: 0.9, digestionSpeed: 'fast', category: 'carb', tags: ['fruit'], periTraining: true, preBed: false },
  { name: 'Kiwi', servingLabel: '1 fruit', servingG: 69, protein: 0.8, carbs: 10, fat: 0.4, calories: 42, gi: 'low', fiber: 2.1, digestionSpeed: 'medium', category: 'carb', tags: ['fruit'], periTraining: false, preBed: false },
  { name: 'Peach', servingLabel: '1 medium', servingG: 150, protein: 1.4, carbs: 14, fat: 0.4, calories: 58, gi: 'low', fiber: 2.3, digestionSpeed: 'medium', category: 'carb', tags: ['fruit'], periTraining: false, preBed: false },
  { name: 'Pear', servingLabel: '1 medium', servingG: 178, protein: 0.6, carbs: 27, fat: 0.2, calories: 101, gi: 'low', fiber: 5.5, digestionSpeed: 'medium', category: 'carb', tags: ['fruit'], periTraining: false, preBed: false },
  { name: 'Cherries', servingLabel: '', servingG: 100, protein: 1, carbs: 16, fat: 0.3, calories: 63, gi: 'low', fiber: 2.1, digestionSpeed: 'medium', category: 'carb', tags: ['fruit'], periTraining: false, preBed: false },
  { name: 'Dates', servingLabel: '3 dates', servingG: 72, protein: 1.3, carbs: 54, fat: 0.3, calories: 200, gi: 'high', fiber: 4.8, digestionSpeed: 'fast', category: 'carb', tags: ['fruit', 'dried-fruit'], periTraining: true, preBed: false },
  { name: 'Raisins', servingLabel: '1/4 cup', servingG: 40, protein: 1.2, carbs: 32, fat: 0.2, calories: 120, gi: 'high', fiber: 1.5, digestionSpeed: 'fast', category: 'carb', tags: ['fruit', 'dried-fruit'], periTraining: true, preBed: false },
  { name: 'Dried Cranberries', servingLabel: '1/4 cup', servingG: 40, protein: 0, carbs: 33, fat: 0.6, calories: 130, gi: 'high', fiber: 2.4, digestionSpeed: 'fast', category: 'carb', tags: ['fruit', 'dried-fruit'], periTraining: true, preBed: false },
  { name: 'Applesauce (unsweetened)', servingLabel: '', servingG: 100, protein: 0.2, carbs: 11, fat: 0.1, calories: 42, gi: 'medium', fiber: 1.1, digestionSpeed: 'fast', category: 'carb', tags: ['fruit'], periTraining: true, preBed: false },
  { name: 'Frozen Acai', servingLabel: '1 packet', servingG: 100, protein: 2, carbs: 6, fat: 5, calories: 70, gi: 'low', fiber: 3, digestionSpeed: 'medium', category: 'carb', tags: ['fruit', 'berry'], periTraining: false, preBed: true },


  // Other
  { name: 'Honey', servingLabel: '1 tbsp', servingG: 21, protein: 0.1, carbs: 17, fat: 0, calories: 64, gi: 'high', fiber: 0, digestionSpeed: 'fast', category: 'carb', tags: ['sweetener'], periTraining: true, preBed: false },
  { name: 'Maple Syrup', servingLabel: '1 tbsp', servingG: 20, protein: 0, carbs: 13, fat: 0, calories: 52, gi: 'high', fiber: 0, digestionSpeed: 'fast', category: 'carb', tags: ['sweetener'], periTraining: true, preBed: false },
  { name: 'Granola', servingLabel: '', servingG: 55, protein: 4, carbs: 32, fat: 12, calories: 260, gi: 'medium', fiber: 3.5, digestionSpeed: 'medium', category: 'carb', tags: ['grain', 'snack'], periTraining: false, preBed: false },
];

// ─── Fats ────────────────────────────────────────────────────

const FAT_FOODS: FoodEntry[] = [
  // Nut butters
  { name: 'Peanut Butter', servingLabel: '2 tbsp', servingG: 32, protein: 7, carbs: 6, fat: 16, calories: 190, gi: 'low', fiber: 2, digestionSpeed: 'slow', category: 'fat', tags: ['nut-butter'], periTraining: false, preBed: true },
  { name: 'Almond Butter', servingLabel: '2 tbsp', servingG: 32, protein: 6.7, carbs: 6, fat: 18, calories: 196, gi: 'low', fiber: 3.3, digestionSpeed: 'slow', category: 'fat', tags: ['nut-butter'], periTraining: false, preBed: true },
  { name: 'Cashew Butter', servingLabel: '2 tbsp', servingG: 32, protein: 5.6, carbs: 8.8, fat: 15.8, calories: 188, gi: 'low', fiber: 0.6, digestionSpeed: 'slow', category: 'fat', tags: ['nut-butter'], periTraining: false, preBed: true },
  { name: 'Sunflower Seed Butter', servingLabel: '2 tbsp', servingG: 32, protein: 5.6, carbs: 7, fat: 16, calories: 190, gi: 'low', fiber: 2.5, digestionSpeed: 'slow', category: 'fat', tags: ['seed-butter'], periTraining: false, preBed: true },
  { name: 'Tahini', servingLabel: '2 tbsp', servingG: 30, protein: 5.1, carbs: 6.3, fat: 16, calories: 178, gi: 'low', fiber: 1.4, digestionSpeed: 'medium', category: 'fat', tags: ['seed-butter'], periTraining: false, preBed: false },

  // Nuts
  { name: 'Almonds', servingLabel: '1 oz', servingG: 28, protein: 6, carbs: 6, fat: 14, calories: 164, gi: 'low', fiber: 3.5, digestionSpeed: 'slow', category: 'fat', tags: ['nut'], periTraining: false, preBed: true },
  { name: 'Walnuts', servingLabel: '1 oz', servingG: 28, protein: 4.3, carbs: 3.9, fat: 18.5, calories: 185, gi: 'low', fiber: 1.9, digestionSpeed: 'slow', category: 'fat', tags: ['nut', 'omega3'], periTraining: false, preBed: true },
  { name: 'Cashews', servingLabel: '1 oz', servingG: 28, protein: 5, carbs: 9, fat: 12, calories: 157, gi: 'low', fiber: 0.9, digestionSpeed: 'medium', category: 'fat', tags: ['nut'], periTraining: false, preBed: false },
  { name: 'Macadamia Nuts', servingLabel: '1 oz', servingG: 28, protein: 2.2, carbs: 3.9, fat: 21.5, calories: 204, gi: 'low', fiber: 2.4, digestionSpeed: 'slow', category: 'fat', tags: ['nut'], periTraining: false, preBed: true },
  { name: 'Pecans', servingLabel: '1 oz', servingG: 28, protein: 2.6, carbs: 3.9, fat: 20.4, calories: 196, gi: 'low', fiber: 2.7, digestionSpeed: 'slow', category: 'fat', tags: ['nut'], periTraining: false, preBed: true },
  { name: 'Pistachios', servingLabel: '1 oz', servingG: 28, protein: 5.7, carbs: 7.9, fat: 13, calories: 159, gi: 'low', fiber: 2.9, digestionSpeed: 'medium', category: 'fat', tags: ['nut'], periTraining: false, preBed: false },
  { name: 'Brazil Nuts', servingLabel: '1 oz', servingG: 28, protein: 4, carbs: 3.5, fat: 19, calories: 186, gi: 'low', fiber: 2.1, digestionSpeed: 'slow', category: 'fat', tags: ['nut'], periTraining: false, preBed: true },
  { name: 'Mixed Nuts (unsalted)', servingLabel: '1 oz', servingG: 28, protein: 5, carbs: 6, fat: 15, calories: 172, gi: 'low', fiber: 2, digestionSpeed: 'slow', category: 'fat', tags: ['nut'], periTraining: false, preBed: true },
  { name: 'Trail Mix', servingLabel: '1 oz', servingG: 28, protein: 3.5, carbs: 13, fat: 8, calories: 137, gi: 'medium', fiber: 1.5, digestionSpeed: 'medium', category: 'fat', tags: ['nut', 'snack'], periTraining: false, preBed: false },

  // Seeds
  { name: 'Chia Seeds', servingLabel: '2 tbsp', servingG: 28, protein: 4.7, carbs: 12, fat: 8.7, calories: 137, gi: 'low', fiber: 9.8, digestionSpeed: 'slow', category: 'fat', tags: ['seed', 'omega3'], periTraining: false, preBed: true },
  { name: 'Flaxseed (ground)', servingLabel: '2 tbsp', servingG: 14, protein: 2.6, carbs: 4, fat: 6, calories: 75, gi: 'low', fiber: 3.8, digestionSpeed: 'slow', category: 'fat', tags: ['seed', 'omega3'], periTraining: false, preBed: true },
  { name: 'Hemp Seeds', servingLabel: '3 tbsp', servingG: 30, protein: 10, carbs: 2.6, fat: 14.6, calories: 166, gi: 'low', fiber: 1.2, digestionSpeed: 'medium', category: 'fat', tags: ['seed', 'omega3'], periTraining: false, preBed: false },
  { name: 'Pumpkin Seeds', servingLabel: '1 oz', servingG: 28, protein: 8.5, carbs: 1.7, fat: 13, calories: 153, gi: 'low', fiber: 1.1, digestionSpeed: 'medium', category: 'fat', tags: ['seed'], periTraining: false, preBed: false },
  { name: 'Sunflower Seeds', servingLabel: '1 oz', servingG: 28, protein: 5.5, carbs: 6.5, fat: 14, calories: 165, gi: 'low', fiber: 3.1, digestionSpeed: 'medium', category: 'fat', tags: ['seed'], periTraining: false, preBed: false },

  // Oils
  { name: 'Olive Oil', servingLabel: '1 tbsp', servingG: 14, protein: 0, carbs: 0, fat: 14, calories: 120, gi: 'low', fiber: 0, digestionSpeed: 'slow', category: 'fat', tags: ['oil'], periTraining: false, preBed: false },
  { name: 'Coconut Oil', servingLabel: '1 tbsp', servingG: 14, protein: 0, carbs: 0, fat: 14, calories: 121, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'fat', tags: ['oil', 'mct'], periTraining: false, preBed: false },
  { name: 'MCT Oil', servingLabel: '1 tbsp', servingG: 15, protein: 0, carbs: 0, fat: 14, calories: 130, gi: 'low', fiber: 0, digestionSpeed: 'fast', category: 'fat', tags: ['oil', 'mct', 'supplement'], periTraining: true, preBed: false },
  { name: 'Avocado Oil', servingLabel: '1 tbsp', servingG: 14, protein: 0, carbs: 0, fat: 14, calories: 124, gi: 'low', fiber: 0, digestionSpeed: 'slow', category: 'fat', tags: ['oil'], periTraining: false, preBed: false },
  { name: 'Ghee', servingLabel: '1 tbsp', servingG: 14, protein: 0, carbs: 0, fat: 14, calories: 123, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'fat', tags: ['oil', 'dairy'], periTraining: false, preBed: false },
  { name: 'Butter', servingLabel: '1 tbsp', servingG: 14, protein: 0.1, carbs: 0, fat: 11.5, calories: 102, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'fat', tags: ['dairy'], periTraining: false, preBed: false },

  // Other
  { name: 'Avocado', servingLabel: '1/2 fruit', servingG: 68, protein: 1.3, carbs: 6, fat: 10, calories: 114, gi: 'low', fiber: 4.6, digestionSpeed: 'slow', category: 'fat', tags: ['fruit'], periTraining: false, preBed: false },
  { name: 'Whole Eggs', servingLabel: '1 large', servingG: 50, protein: 6, carbs: 0.6, fat: 5, calories: 72, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'fat', tags: ['egg'], periTraining: false, preBed: false },
  { name: 'Dark Chocolate (85%)', servingLabel: '1 oz', servingG: 28, protein: 2.2, carbs: 7, fat: 12, calories: 136, gi: 'low', fiber: 3.1, digestionSpeed: 'slow', category: 'fat', tags: ['treat'], periTraining: false, preBed: true },
  { name: 'Cream Cheese', servingLabel: '2 tbsp', servingG: 28, protein: 1.5, carbs: 1.1, fat: 9.8, calories: 99, gi: 'low', fiber: 0, digestionSpeed: 'medium', category: 'fat', tags: ['dairy'], periTraining: false, preBed: false },
  { name: 'Guacamole', servingLabel: '2 tbsp', servingG: 30, protein: 0.6, carbs: 2.3, fat: 4.5, calories: 50, gi: 'low', fiber: 1.8, digestionSpeed: 'slow', category: 'fat', tags: ['fruit'], periTraining: false, preBed: false },
  { name: 'Coconut Flakes (unsweetened)', servingLabel: '2 tbsp', servingG: 10, protein: 0.7, carbs: 1, fat: 6.5, calories: 65, gi: 'low', fiber: 1.6, digestionSpeed: 'medium', category: 'fat', tags: ['snack'], periTraining: false, preBed: false },
];

// ─── Vegetables ─────────────────────────────────────────────

const VEGETABLES: FoodEntry[] = [
  { name: 'Spinach (cooked)', servingLabel: '', servingG: 100, protein: 2.9, carbs: 3.6, fat: 0.4, calories: 23, gi: 'low', fiber: 2.4, digestionSpeed: 'fast', category: 'vegetable', tags: ['greens'], periTraining: false, preBed: false },
  { name: 'Spinach (raw)', servingLabel: '', servingG: 100, protein: 2.9, carbs: 3.6, fat: 0.4, calories: 23, gi: 'low', fiber: 2.2, digestionSpeed: 'fast', category: 'vegetable', tags: ['greens'], periTraining: false, preBed: false },
  { name: 'Broccoli', servingLabel: 'cooked', servingG: 100, protein: 2.8, carbs: 7, fat: 0.4, calories: 35, gi: 'low', fiber: 3.3, digestionSpeed: 'medium', category: 'vegetable', tags: ['cruciferous'], periTraining: false, preBed: false },
  { name: 'Cauliflower', servingLabel: 'cooked', servingG: 100, protein: 1.9, carbs: 5, fat: 0.3, calories: 23, gi: 'low', fiber: 2, digestionSpeed: 'medium', category: 'vegetable', tags: ['cruciferous'], periTraining: false, preBed: false },
  { name: 'Carrots', servingLabel: 'raw', servingG: 100, protein: 0.9, carbs: 10, fat: 0.2, calories: 41, gi: 'low', fiber: 2.8, digestionSpeed: 'medium', category: 'vegetable', tags: ['root-vegetable'], periTraining: false, preBed: false },
  { name: 'Bell Pepper (red)', servingLabel: 'raw', servingG: 100, protein: 1, carbs: 6, fat: 0.3, calories: 31, gi: 'low', fiber: 2.1, digestionSpeed: 'fast', category: 'vegetable', tags: ['pepper'], periTraining: false, preBed: false },
  { name: 'Bell Pepper (green)', servingLabel: 'raw', servingG: 100, protein: 0.9, carbs: 4.6, fat: 0.2, calories: 20, gi: 'low', fiber: 1.7, digestionSpeed: 'fast', category: 'vegetable', tags: ['pepper'], periTraining: false, preBed: false },
  { name: 'Asparagus', servingLabel: 'cooked', servingG: 100, protein: 2.4, carbs: 4, fat: 0.2, calories: 22, gi: 'low', fiber: 2, digestionSpeed: 'fast', category: 'vegetable', tags: ['greens'], periTraining: false, preBed: false },
  { name: 'Green Beans', servingLabel: 'cooked', servingG: 100, protein: 1.8, carbs: 7, fat: 0.1, calories: 31, gi: 'low', fiber: 3.4, digestionSpeed: 'medium', category: 'vegetable', tags: [], periTraining: false, preBed: false },
  { name: 'Zucchini', servingLabel: 'cooked', servingG: 100, protein: 1.1, carbs: 3, fat: 0.4, calories: 17, gi: 'low', fiber: 1, digestionSpeed: 'fast', category: 'vegetable', tags: ['squash'], periTraining: false, preBed: false },
  { name: 'Brussels Sprouts', servingLabel: 'cooked', servingG: 100, protein: 3.4, carbs: 9, fat: 0.5, calories: 43, gi: 'low', fiber: 3.8, digestionSpeed: 'medium', category: 'vegetable', tags: ['cruciferous'], periTraining: false, preBed: false },
  { name: 'Kale (cooked)', servingLabel: '', servingG: 100, protein: 2.9, carbs: 4.4, fat: 0.6, calories: 28, gi: 'low', fiber: 2, digestionSpeed: 'fast', category: 'vegetable', tags: ['greens', 'cruciferous'], periTraining: false, preBed: false },
  { name: 'Cucumber', servingLabel: 'raw', servingG: 100, protein: 0.7, carbs: 3.6, fat: 0.1, calories: 15, gi: 'low', fiber: 0.5, digestionSpeed: 'fast', category: 'vegetable', tags: [], periTraining: false, preBed: false },
  { name: 'Tomato', servingLabel: 'raw', servingG: 100, protein: 0.9, carbs: 3.9, fat: 0.2, calories: 18, gi: 'low', fiber: 1.2, digestionSpeed: 'fast', category: 'vegetable', tags: [], periTraining: false, preBed: false },
  { name: 'Mushrooms', servingLabel: 'cooked', servingG: 100, protein: 3.1, carbs: 5.3, fat: 0.5, calories: 28, gi: 'low', fiber: 2.2, digestionSpeed: 'fast', category: 'vegetable', tags: ['fungi'], periTraining: false, preBed: false },
  { name: 'Onion', servingLabel: 'cooked', servingG: 100, protein: 1.4, carbs: 10, fat: 0.2, calories: 44, gi: 'low', fiber: 1.4, digestionSpeed: 'medium', category: 'vegetable', tags: [], periTraining: false, preBed: false },
  { name: 'Celery', servingLabel: 'raw', servingG: 100, protein: 0.7, carbs: 3, fat: 0.2, calories: 14, gi: 'low', fiber: 1.6, digestionSpeed: 'fast', category: 'vegetable', tags: [], periTraining: false, preBed: false },
  { name: 'Cabbage', servingLabel: 'cooked', servingG: 100, protein: 1.3, carbs: 5.5, fat: 0.1, calories: 23, gi: 'low', fiber: 2.5, digestionSpeed: 'medium', category: 'vegetable', tags: ['cruciferous'], periTraining: false, preBed: false },
  { name: 'Snap Peas', servingLabel: '', servingG: 100, protein: 2.8, carbs: 7.5, fat: 0.2, calories: 42, gi: 'low', fiber: 2.6, digestionSpeed: 'medium', category: 'vegetable', tags: [], periTraining: false, preBed: false },
  { name: 'Romaine Lettuce', servingLabel: 'raw', servingG: 100, protein: 1.2, carbs: 3.3, fat: 0.3, calories: 17, gi: 'low', fiber: 2.1, digestionSpeed: 'fast', category: 'vegetable', tags: ['greens'], periTraining: false, preBed: false },
  { name: 'Artichoke', servingLabel: 'cooked', servingG: 100, protein: 2.9, carbs: 11, fat: 0.2, calories: 47, gi: 'low', fiber: 5.4, digestionSpeed: 'medium', category: 'vegetable', tags: [], periTraining: false, preBed: false },
  { name: 'Eggplant', servingLabel: 'cooked', servingG: 100, protein: 0.8, carbs: 6, fat: 0.2, calories: 25, gi: 'low', fiber: 2.5, digestionSpeed: 'medium', category: 'vegetable', tags: [], periTraining: false, preBed: false },
];

// ─── Combined database ──────────────────────────────────────

export const FOOD_DATABASE: FoodEntry[] = [...PROTEINS, ...CARB_FOODS, ...FAT_FOODS, ...VEGETABLES];

export function getFoodsByCategory(category: FoodCategory): FoodEntry[] {
  return FOOD_DATABASE.filter((f) => f.category === category);
}

export function getFoodByName(name: string): FoodEntry | undefined {
  return FOOD_DATABASE.find((f) => f.name === name);
}
