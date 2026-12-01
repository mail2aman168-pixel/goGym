import { Routes } from '@angular/router';
import { activeWorkoutGuard } from './core/guards/active-workout.guard';

/**
 * Every feature is lazy-loaded. Feature folders own their child routes (`*.routes.ts`, default export).
 * `data.immersive` hides the site chrome (header/footer/tab bar) for distraction-free screens.
 */
export const routes: Routes = [
  { path: '', title: 'Train with purpose', loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage) },
  { path: 'plans', loadChildren: () => import('./features/plans/plans.routes') },
  { path: 'exercises', loadChildren: () => import('./features/exercises/exercises.routes') },
  { path: 'dashboard', loadChildren: () => import('./features/dashboard/dashboard.routes') },
  { path: 'tracker', loadChildren: () => import('./features/tracker/tracker.routes') },
  {
    path: 'workout',
    title: 'Workout mode',
    canActivate: [activeWorkoutGuard],
    data: { immersive: true },
    loadComponent: () => import('./features/tracker/workout-mode/workout-mode.page').then((m) => m.WorkoutModePage),
  },
  { path: 'nutrition', loadChildren: () => import('./features/nutrition/nutrition.routes') },
  { path: 'calculators', loadChildren: () => import('./features/calculators/calculators.routes') },
  { path: 'challenges', loadChildren: () => import('./features/challenges/challenges.routes') },
  { path: 'progress', loadChildren: () => import('./features/progress/progress.routes') },
  { path: 'articles', loadChildren: () => import('./features/learn/articles.routes') },
  { path: 'learn', loadChildren: () => import('./features/learn/learn.routes') },
  { path: 'profile', loadChildren: () => import('./features/profile/profile.routes') },
  { path: '**', title: 'Page not found', loadComponent: () => import('./features/not-found.page').then((m) => m.NotFoundPage) },
];
