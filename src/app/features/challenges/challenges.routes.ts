import { Routes } from '@angular/router';

export default [
  { path: '', title: 'Challenges', loadComponent: () => import('./challenges.page').then((m) => m.ChallengesPage) },
  { path: ':id', title: 'Challenge', loadComponent: () => import('./challenge-detail.page').then((m) => m.ChallengeDetailPage) },
] satisfies Routes;
