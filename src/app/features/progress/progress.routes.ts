import { Routes } from '@angular/router';

export default [{ path: '', title: 'Progress', loadComponent: () => import('./progress.page').then((m) => m.ProgressPage) }] satisfies Routes;
