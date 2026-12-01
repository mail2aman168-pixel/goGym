import { Routes } from '@angular/router';

export default [
  { path: '', pathMatch: 'full', title: 'Fitness calculators', loadComponent: () => import('./calculators-hub.page').then((m) => m.CalculatorsHubPage) },
  {
    path: '',
    loadComponent: () => import('./calculators-layout.component').then((m) => m.CalculatorsLayoutComponent),
    children: [
      { path: 'bmi', title: 'BMI calculator', loadComponent: () => import('./pages/bmi.page').then((m) => m.BmiPage) },
      { path: 'bmr', title: 'BMR calculator', loadComponent: () => import('./pages/bmr.page').then((m) => m.BmrPage) },
      { path: 'tdee', title: 'TDEE calculator', loadComponent: () => import('./pages/tdee.page').then((m) => m.TdeePage) },
      { path: 'calories', title: 'Daily calorie calculator', loadComponent: () => import('./pages/calories.page').then((m) => m.CaloriesPage) },
      { path: 'protein', title: 'Protein calculator', loadComponent: () => import('./pages/protein.page').then((m) => m.ProteinPage) },
      { path: 'macros', title: 'Macro calculator', loadComponent: () => import('./pages/macros.page').then((m) => m.MacrosPage) },
      { path: 'body-fat', title: 'Body fat calculator', loadComponent: () => import('./pages/body-fat.page').then((m) => m.BodyFatPage) },
      { path: 'ideal-weight', title: 'Ideal weight calculator', loadComponent: () => import('./pages/ideal-weight.page').then((m) => m.IdealWeightPage) },
      { path: 'water', title: 'Water intake calculator', loadComponent: () => import('./pages/water.page').then((m) => m.WaterPage) },
      { path: 'one-rep-max', title: 'One-rep max calculator', loadComponent: () => import('./pages/one-rep-max.page').then((m) => m.OneRepMaxPage) },
      { path: '**', redirectTo: '/calculators' },
    ],
  },
] satisfies Routes;
