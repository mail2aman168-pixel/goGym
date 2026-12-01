import { Routes } from '@angular/router';

export default [
  {
    path: '',
    title: 'Fuel your goals · Nutrition',
    loadComponent: () => import('./nutrition.page').then((m) => m.NutritionPage),
  },
] satisfies Routes;
