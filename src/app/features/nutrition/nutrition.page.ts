import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ActivityLevel,
  Cuisine,
  DietGoal,
  DietType,
  MealPlan,
  NutritionArticle,
  NutritionGuide,
  Recipe,
  Sex,
} from '../../core/models';
import { NutritionCalcInput, NutritionCalcResult, NutritionService } from '../../core/services/nutrition.service';
import { ProfileService } from '../../core/services/profile.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent, ModalComponent, SectionHeaderComponent } from '../../shared/components/ui.components';
import { RevealDirective } from '../../shared/directives/reveal.directive';

type FoodCategoryFilter = 'all' | 'protein' | 'carb' | 'fat' | 'produce' | 'dairy' | 'snack';
type RecipeCategoryFilter = 'all' | 'breakfast' | 'lunch' | 'dinner' | 'snack';

@Component({
  selector: 'gg-nutrition-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SectionHeaderComponent,
    EmptyStateComponent,
    ModalComponent,
    RevealDirective,
  ],
  templateUrl: './nutrition.page.html',
  styleUrl: './nutrition.page.scss',
})
export class NutritionPage {
  private readonly nutritionService = inject(NutritionService);
  private readonly profileService = inject(ProfileService);
  private readonly toast = inject(ToastService);

  // Data signals from service
  readonly allMealPlans = this.nutritionService.mealPlans;
  readonly allFoods = this.nutritionService.foods;
  readonly allGuides = this.nutritionService.guides;
  readonly allRecipes = this.nutritionService.recipes;
  readonly allArticles = this.nutritionService.articles;

  // Meal Plans Filters
  readonly planGoalFilter = signal<DietGoal | 'all'>('all');
  readonly planDietFilter = signal<DietType | 'all'>('all');
  readonly planCuisineFilter = signal<Cuisine | 'all'>('all');
  readonly planSearchQuery = signal<string>('');

  // Food Library Filters
  readonly foodCategoryFilter = signal<FoodCategoryFilter>('all');
  readonly foodDietFilter = signal<DietType | 'all'>('all');
  readonly foodSearchQuery = signal<string>('');

  // Recipes Filter
  readonly recipeCategoryFilter = signal<RecipeCategoryFilter>('all');
  readonly recipeDietFilter = signal<DietType | 'all'>('all');

  // Calculator Form State
  readonly calcAge = signal<number>(26);
  readonly calcSex = signal<Sex>('male');
  readonly calcHeightCm = signal<number>(175);
  readonly calcWeightKg = signal<number>(72);
  readonly calcActivity = signal<ActivityLevel>('moderate');
  readonly calcGoal = signal<DietGoal>('weight-loss');

  // Calculator Result
  readonly calcResult = computed<NutritionCalcResult>(() => {
    const input: NutritionCalcInput = {
      age: Math.max(12, Math.min(100, Number(this.calcAge()) || 25)),
      sex: this.calcSex(),
      heightCm: Math.max(100, Math.min(250, Number(this.calcHeightCm()) || 170)),
      weightKg: Math.max(30, Math.min(250, Number(this.calcWeightKg()) || 70)),
      activityLevel: this.calcActivity(),
      goal: this.calcGoal(),
    };
    return this.nutritionService.calculatePersonalizedNutrition(input);
  });

  // Modals state
  readonly selectedPlan = signal<MealPlan | null>(null);
  readonly isPlanModalOpen = signal(false);

  readonly selectedRecipe = signal<Recipe | null>(null);
  readonly isRecipeModalOpen = signal(false);

  readonly selectedArticle = signal<NutritionArticle | null>(null);
  readonly isArticleModalOpen = signal(false);

  readonly selectedGuide = signal<NutritionGuide | null>(null);
  readonly isGuideModalOpen = signal(false);

  constructor() {
    // Populate calculator from saved user profile if available
    const prof = this.profileService.profile();
    if (prof.age) this.calcAge.set(prof.age);
    if (prof.sex) this.calcSex.set(prof.sex);
    if (prof.heightCm) this.calcHeightCm.set(prof.heightCm);
    if (prof.weightKg) this.calcWeightKg.set(prof.weightKg);
    if (prof.activityLevel) this.calcActivity.set(prof.activityLevel);
    if (prof.goal === 'fat-loss') this.calcGoal.set('weight-loss');
    else if (prof.goal === 'muscle-gain' || prof.goal === 'strength') this.calcGoal.set('muscle-gain');
    else if (prof.goal) this.calcGoal.set('maintenance');
  }

  // Filtered Meal Plans
  readonly filteredPlans = computed(() => {
    return this.nutritionService.filterPlans({
      goal: this.planGoalFilter(),
      diet: this.planDietFilter(),
      cuisine: this.planCuisineFilter(),
      search: this.planSearchQuery().trim(),
    });
  });

  // Filtered Foods
  readonly filteredFoods = computed(() => {
    const cat = this.foodCategoryFilter();
    const diet = this.foodDietFilter();
    const query = this.foodSearchQuery().trim().toLowerCase();

    return this.allFoods().filter((item) => {
      const matchCat = cat === 'all' || item.category === cat;
      const matchDiet = diet === 'all' || item.diet === diet;
      const matchQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        (item.keyNutrient && item.keyNutrient.toLowerCase().includes(query)) ||
        item.serving.toLowerCase().includes(query);
      return matchCat && matchDiet && matchQuery;
    });
  });

  // Filtered Recipes
  readonly filteredRecipes = computed(() => {
    const cat = this.recipeCategoryFilter();
    const diet = this.recipeDietFilter();

    return this.allRecipes().filter((recipe) => {
      const matchCat = cat === 'all' || recipe.category === cat;
      const matchDiet = diet === 'all' || recipe.diet === diet;
      return matchCat && matchDiet;
    });
  });

  // Methods
  selectGoalCard(goal: DietGoal): void {
    this.planGoalFilter.set(goal);
    this.calcGoal.set(goal);
    this.scrollToSection('meal-plans');
  }

  scrollToSection(id: string): void {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  clearPlanFilters(): void {
    this.planGoalFilter.set('all');
    this.planDietFilter.set('all');
    this.planCuisineFilter.set('all');
    this.planSearchQuery.set('');
  }

  clearFoodFilters(): void {
    this.foodCategoryFilter.set('all');
    this.foodDietFilter.set('all');
    this.foodSearchQuery.set('');
  }

  openPlanDetails(plan: MealPlan): void {
    this.selectedPlan.set(plan);
    this.isPlanModalOpen.set(true);
  }

  openRecipeDetails(recipe: Recipe): void {
    this.selectedRecipe.set(recipe);
    this.isRecipeModalOpen.set(true);
  }

  openArticleReader(article: NutritionArticle): void {
    this.selectedArticle.set(article);
    this.isArticleModalOpen.set(true);
  }

  openGuideDetails(guide: NutritionGuide): void {
    this.selectedGuide.set(guide);
    this.isGuideModalOpen.set(true);
  }

  saveCalculatorTargetsToProfile(): void {
    const res = this.calcResult();
    this.profileService.update({
      age: this.calcAge(),
      sex: this.calcSex(),
      heightCm: this.calcHeightCm(),
      weightKg: this.calcWeightKg(),
      activityLevel: this.calcActivity(),
    });
    this.toast.show(`Personalized targets saved! Daily target: ${res.targetCalories} kcal`, 'success');
  }

  copyPlanSummary(plan: MealPlan): void {
    const text = `GoGym Meal Plan: ${plan.name} (${plan.totals.calories} kcal | ${plan.totals.protein}g Protein | ${plan.totals.carbs}g Carbs | ${plan.totals.fat}g Fat)\n` +
      plan.meals.map((m) => `• ${m.name} (${m.time}): ${m.calories} kcal - ${m.items.join(', ')}`).join('\n');

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      this.toast.show('Meal plan copied to clipboard!', 'info');
    }
  }
}
