import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Location } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { debounceTime } from 'rxjs';
import { Difficulty, FitnessGoal, PlanFilters, WorkoutPlan } from '../../core/models';
import { DIFFICULTIES, FITNESS_GOALS } from '../../core/data/taxonomy';
import { DEFAULT_PLAN_FILTERS, WorkoutPlanService } from '../../core/services/workout-plan.service';
import { PlanCardComponent } from '../../shared/components/cards.components';
import { EmptyStateComponent, SectionHeaderComponent } from '../../shared/components/ui.components';
import { RevealDirective } from '../../shared/directives/reveal.directive';

type Access = WorkoutPlan['equipmentAccess'];

const LEVEL_IDS = DIFFICULTIES.map((d) => d.id) as string[];
const GOAL_IDS = FITNESS_GOALS.map((g) => g.id) as string[];
const ACCESS_IDS: Access[] = ['none', 'minimal', 'full-gym'];

const toNum = (v: string | undefined): number | null => {
  const n = Number(v);
  return v && Number.isFinite(n) && n > 0 ? n : null;
};

@Component({
  selector: 'gg-plans-list-page',
  imports: [ReactiveFormsModule, PlanCardComponent, EmptyStateComponent, SectionHeaderComponent, RevealDirective],
  templateUrl: './plans-list.page.html',
  styleUrl: './plans-list.page.scss',
})
export class PlansListPage {
  // Query params (bound via withComponentInputBinding)
  readonly level = input<string>();
  readonly goal = input<string>();
  readonly days = input<string>();
  readonly equipment = input<string>();
  readonly duration = input<string>();
  readonly q = input<string>();

  private readonly plans = inject(WorkoutPlanService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  protected readonly levels = DIFFICULTIES;
  protected readonly goals = FITNESS_GOALS;
  protected readonly durations = [30, 45, 60, 75, 90];
  protected readonly dayOptions = [3, 4, 5, 6];
  protected readonly accessOptions: { id: Access; label: string }[] = [
    { id: 'none', label: 'No equipment' },
    { id: 'minimal', label: 'Minimal gear' },
    { id: 'full-gym', label: 'Full gym' },
  ];

  /** Local filter state; URL is kept in sync with replaceState so the page doesn't jump. */
  protected readonly filters = signal<PlanFilters>(DEFAULT_PLAN_FILTERS);
  protected readonly search = new FormControl('', { nonNullable: true });

  protected readonly results = computed(() => {
    const list = this.plans.filter(this.filters());
    const order: Record<Difficulty, number> = { beginner: 0, intermediate: 1, advanced: 2 };
    return [...list].sort((a, b) => order[a.level] - order[b.level] || b.popularity - a.popularity);
  });

  protected readonly levelCounts = computed(() => {
    const counts: Record<string, number> = {};
    for (const p of this.plans.all()) counts[p.level] = (counts[p.level] ?? 0) + 1;
    return counts;
  });

  protected readonly activeCount = computed(() => {
    const f = this.filters();
    return [f.query.trim(), f.level !== 'all', f.goal !== 'all', f.maxDuration, f.equipment !== 'all', f.days].filter(Boolean).length;
  });

  constructor() {
    // Route → state (initial load and header links such as /plans?level=beginner).
    effect(() => {
      const next: PlanFilters = {
        query: this.q() ?? '',
        level: LEVEL_IDS.includes(this.level() ?? '') ? (this.level() as Difficulty) : 'all',
        goal: GOAL_IDS.includes(this.goal() ?? '') ? (this.goal() as FitnessGoal) : 'all',
        maxDuration: toNum(this.duration()),
        equipment: ACCESS_IDS.includes(this.equipment() as Access) ? (this.equipment() as Access) : 'all',
        days: toNum(this.days()),
      };
      untracked(() => {
        this.filters.set(next);
        if (this.search.value !== next.query) this.search.setValue(next.query, { emitEvent: false });
      });
    });

    this.search.valueChanges.pipe(debounceTime(200), takeUntilDestroyed()).subscribe((query) => this.patch({ query }));
  }

  protected patch(patch: Partial<PlanFilters>): void {
    this.filters.update((f) => ({ ...f, ...patch }));
    const f = this.filters();
    const queryParams: Record<string, string | number> = {};
    if (f.query.trim()) queryParams['q'] = f.query.trim();
    if (f.level !== 'all') queryParams['level'] = f.level;
    if (f.goal !== 'all') queryParams['goal'] = f.goal;
    if (f.days) queryParams['days'] = f.days;
    if (f.equipment !== 'all') queryParams['equipment'] = f.equipment;
    if (f.maxDuration) queryParams['duration'] = f.maxDuration;
    this.location.replaceState(this.router.createUrlTree(['/plans'], { queryParams }).toString());
  }

  protected setLevel(level: Difficulty | 'all'): void {
    this.patch({ level: this.filters().level === level ? 'all' : level });
  }

  protected setGoal(goal: FitnessGoal): void {
    this.patch({ goal: this.filters().goal === goal ? 'all' : goal });
  }

  protected onSelect(key: 'maxDuration' | 'days' | 'equipment', value: string): void {
    if (key === 'equipment') this.patch({ equipment: (value || 'all') as Access | 'all' });
    else this.patch({ [key]: value ? Number(value) : null });
  }

  protected clear(): void {
    this.search.setValue('', { emitEvent: false });
    this.filters.set(DEFAULT_PLAN_FILTERS);
    this.patch({});
  }
}
