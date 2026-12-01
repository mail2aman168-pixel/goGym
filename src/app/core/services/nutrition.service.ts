import { Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import {
  ActivityLevel,
  Cuisine,
  DietGoal,
  DietType,
  FoodItem,
  MealPlan,
  NutritionArticle,
  NutritionGuide,
  Recipe,
  Sex,
} from '../models';
import { HEALTHY_RECIPES, HIGH_PROTEIN_FOODS, MEAL_PLANS, NUTRITION_ARTICLES, NUTRITION_GUIDES } from '../data/nutrition.data';
import { MacroSplit, bmrMifflin, calorieTarget, macrosFromPercent, tdee, waterIntakeLitres } from '../utils/fitness-math';

export interface MealPlanFilters {
  goal: DietGoal | 'all';
  diet: DietType | 'all';
  cuisine: Cuisine | 'all';
  search?: string;
}

export interface NutritionCalcInput {
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: DietGoal;
}

export interface NutritionCalcResult {
  bmr: number;
  tdee: number;
  targetCalories: number;
  macros: MacroSplit;
  waterLitres: number;
  proteinGramsPerKg: number;
  advice: string;
}

/** Nutrition content and calculation service. */
@Injectable({ providedIn: 'root' })
export class NutritionService {
  readonly mealPlans = signal<readonly MealPlan[]>(MEAL_PLANS).asReadonly();
  readonly foods = signal<readonly FoodItem[]>(HIGH_PROTEIN_FOODS).asReadonly();
  readonly guides = signal<readonly NutritionGuide[]>(NUTRITION_GUIDES).asReadonly();
  readonly recipes = signal<readonly Recipe[]>(HEALTHY_RECIPES).asReadonly();
  readonly articles = signal<readonly NutritionArticle[]>(NUTRITION_ARTICLES).asReadonly();

  /** API: GET /api/nutrition/meal-plans */
  getMealPlans(): Observable<readonly MealPlan[]> {
    return of(this.mealPlans());
  }

  findPlan(id: string): MealPlan | undefined {
    return this.mealPlans().find((p) => p.id === id);
  }

  filterPlans(f: MealPlanFilters): MealPlan[] {
    return this.mealPlans().filter((p) => {
      const matchGoal = f.goal === 'all' || p.goal === f.goal;
      const matchDiet = f.diet === 'all' || p.diet === f.diet;
      const matchCuisine = f.cuisine === 'all' || p.cuisine === f.cuisine;
      const matchSearch =
        !f.search ||
        p.name.toLowerCase().includes(f.search.toLowerCase()) ||
        p.description.toLowerCase().includes(f.search.toLowerCase()) ||
        p.meals.some((m) => m.name.toLowerCase().includes(f.search!.toLowerCase()) || m.items.some((i) => i.toLowerCase().includes(f.search!.toLowerCase())));

      return matchGoal && matchDiet && matchCuisine && matchSearch;
    });
  }

  guide(id: NutritionGuide['id']): NutritionGuide | undefined {
    return this.guides().find((g) => g.id === id);
  }

  findRecipe(id: string): Recipe | undefined {
    return this.recipes().find((r) => r.id === id);
  }

  findArticle(slug: string): NutritionArticle | undefined {
    return this.articles().find((a) => a.slug === slug || a.id === slug);
  }

  calculatePersonalizedNutrition(input: NutritionCalcInput): NutritionCalcResult {
    const bmrVal = bmrMifflin(input.sex, input.weightKg, input.heightCm, input.age);
    const tdeeVal = tdee(bmrVal, input.activityLevel);

    // Goal mapping to calorie deficit / surplus
    let targetCals: number;
    let proteinPct: number;
    let carbsPct: number;
    let fatPct: number;
    let advice: string;

    switch (input.goal) {
      case 'weight-loss': {
        const res = calorieTarget(tdeeVal, 'lose', input.sex);
        targetCals = res.target;
        proteinPct = 35;
        carbsPct = 35;
        fatPct = 30;
        advice = 'A moderate 500 kcal deficit targets steady fat loss (~0.5 kg/week) while preserving lean tissue.';
        break;
      }
      case 'muscle-gain': {
        const res = calorieTarget(tdeeVal, 'gain', input.sex);
        targetCals = res.target;
        proteinPct = 30;
        carbsPct = 45;
        fatPct = 25;
        advice = 'A clean 250 kcal surplus fuels muscle protein synthesis and progressive overload without excess fat gain.';
        break;
      }
      case 'maintenance':
      default: {
        const res = calorieTarget(tdeeVal, 'maintain', input.sex);
        targetCals = res.target;
        proteinPct = 30;
        carbsPct = 40;
        fatPct = 30;
        advice = 'Energy balance maintains current body composition while optimizing recovery and daily performance.';
        break;
      }
    }

    const macros = macrosFromPercent(targetCals, proteinPct, carbsPct, fatPct);
    const water = waterIntakeLitres(input.weightKg, 45, 'temperate');
    const proteinPerKg = Math.round((macros.proteinG / input.weightKg) * 10) / 10;

    return {
      bmr: bmrVal,
      tdee: tdeeVal,
      targetCalories: targetCals,
      macros,
      waterLitres: water,
      proteinGramsPerKg: proteinPerKg,
      advice,
    };
  }
}
