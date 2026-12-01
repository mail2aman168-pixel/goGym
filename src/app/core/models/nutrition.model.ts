export type DietGoal = 'weight-loss' | 'muscle-gain' | 'maintenance';
export type DietType = 'vegetarian' | 'non-vegetarian' | 'vegan' | 'eggetarian';
export type Cuisine = 'indian' | 'international';
export type MealSlot = 'breakfast' | 'mid-morning' | 'lunch' | 'pre-workout' | 'post-workout' | 'snack' | 'dinner';

export interface Macros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Meal extends Macros {
  slot: MealSlot;
  /** Suggested time, e.g. "07:30". */
  time: string;
  name: string;
  items: string[];
}

export interface MealPlan {
  id: string;
  name: string;
  description: string;
  goal: DietGoal;
  diet: DietType;
  cuisine: Cuisine;
  totals: Macros;
  meals: Meal[];
  tips: string[];
  image?: string;
  badge?: string;
}

export interface FoodItem {
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  diet: DietType;
  category: 'protein' | 'carb' | 'fat' | 'produce' | 'dairy' | 'snack';
  icon?: string;
  keyNutrient?: string;
}

export interface NutritionGuide {
  id: 'pre-workout' | 'post-workout' | 'hydration' | 'meal-prep';
  title: string;
  icon: string;
  summary: string;
  points: string[];
  examples: string[];
  timing?: string;
  macroRatio?: string;
}

export interface Recipe {
  id: string;
  name: string;
  tagline: string;
  image: string;
  prepTimeMin: number;
  cookTimeMin: number;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Quick';
  diet: DietType;
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'shake';
  macros: Macros;
  ingredients: string[];
  instructions: string[];
  tags: string[];
}

export interface NutritionArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: 'beginner' | 'muscle-gain' | 'fat-loss' | 'meal-prep';
  categoryLabel: string;
  readTimeMin: number;
  image: string;
  tags: string[];
  keyTakeaway: string;
  contentParagraphs: string[];
}
