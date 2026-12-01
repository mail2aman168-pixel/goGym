import { inject } from '@angular/core';
import { ResolveFn, Routes } from '@angular/router';
import { ExerciseService } from '../../core/services/exercise.service';

const exerciseTitle: ResolveFn<string> = (route) => inject(ExerciseService).find(route.paramMap.get('id') ?? '')?.name ?? 'Exercise not found';

export default [
  { path: '', title: 'Exercise library', loadComponent: () => import('./exercise-library.page').then((m) => m.ExerciseLibraryPage) },
  { path: ':id', title: exerciseTitle, loadComponent: () => import('./exercise-detail.page').then((m) => m.ExerciseDetailPage) },
] satisfies Routes;
