import { Routes } from '@angular/router';
import { unsavedChangesGuard } from '../../core/guards/active-workout.guard';

export default [
  { path: '', title: 'My routines', loadComponent: () => import('./routines/routines.page').then((m) => m.RoutinesPage) },
  {
    path: 'new',
    title: 'New routine',
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () => import('./routine-editor/routine-editor.page').then((m) => m.RoutineEditorPage),
  },
  {
    path: 'routine/:id',
    title: 'Edit routine',
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () => import('./routine-editor/routine-editor.page').then((m) => m.RoutineEditorPage),
  },
  { path: 'history', title: 'Workout history', loadComponent: () => import('./history/history.page').then((m) => m.HistoryPage) },
  { path: 'timers', title: 'Timers', loadComponent: () => import('./timers/timers.page').then((m) => m.TimersPage) },
] satisfies Routes;
