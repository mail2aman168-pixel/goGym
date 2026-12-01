import { inject } from '@angular/core';
import { ResolveFn, Routes } from '@angular/router';
import { WorkoutPlanService } from '../../core/services/workout-plan.service';

const planTitle: ResolveFn<string> = (route) => inject(WorkoutPlanService).find(route.paramMap.get('id') ?? '')?.name ?? 'Workout plan';

export default [
  { path: '', title: 'Workout plans', loadComponent: () => import('./plans-list.page').then((m) => m.PlansListPage) },
  { path: ':id', title: planTitle, loadComponent: () => import('./plan-detail.page').then((m) => m.PlanDetailPage) },
] satisfies Routes;
