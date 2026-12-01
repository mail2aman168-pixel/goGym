import { Injectable, computed, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { PlanFilters, PlanSession, WorkoutPlan } from '../models';
import { WORKOUT_PLANS } from '../data/plans.data';
import { WEEKDAYS_LONG } from '../data/taxonomy';

export const DEFAULT_PLAN_FILTERS: PlanFilters = {
  query: '',
  level: 'all',
  goal: 'all',
  maxDuration: null,
  equipment: 'all',
  days: null,
};

export interface ScheduledDay {
  dayIndex: number;
  dayName: string;
  session: PlanSession | null;
}

/** Workout plan catalog (mock). API: /api/plans */
@Injectable({ providedIn: 'root' })
export class WorkoutPlanService {
  readonly all = signal<readonly WorkoutPlan[]>(WORKOUT_PLANS).asReadonly();
  private readonly index = computed(() => new Map(this.all().map((p) => [p.id, p])));

  readonly featured = computed(() => this.all().filter((p) => p.featured));
  readonly popular = computed(() => [...this.all()].sort((a, b) => b.popularity - a.popularity));

  /** API: GET /api/plans */
  getAll(): Observable<readonly WorkoutPlan[]> {
    return of(this.all());
  }

  /** API: GET /api/plans/:id */
  getById(id: string): Observable<WorkoutPlan | undefined> {
    return of(this.find(id));
  }

  find(id: string): WorkoutPlan | undefined {
    return this.index().get(id);
  }

  filter(f: PlanFilters): WorkoutPlan[] {
    const q = f.query.trim().toLowerCase();
    return this.all().filter((p) => {
      if (f.level !== 'all' && p.level !== f.level) return false;
      if (f.goal !== 'all' && !p.goals.includes(f.goal)) return false;
      if (f.maxDuration != null && p.sessionDurationMin > f.maxDuration) return false;
      if (f.equipment !== 'all' && p.equipmentAccess !== f.equipment) return false;
      if (f.days != null && !p.weeklyTemplates.some((t) => t.days === f.days)) return false;
      if (q && !`${p.name} ${p.tagline} ${p.targetMuscles.join(' ')} ${p.goals.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  session(plan: WorkoutPlan, sessionId: string): PlanSession | undefined {
    return plan.sessions.find((s) => s.id === sessionId);
  }

  trainingDayOptions(plan: WorkoutPlan): number[] {
    return plan.weeklyTemplates.map((t) => t.days).sort((a, b) => a - b);
  }

  /** Expands a weekly template into 7 concrete days (Mon → Sun). */
  week(plan: WorkoutPlan, days: number): ScheduledDay[] {
    const template = plan.weeklyTemplates.find((t) => t.days === days) ?? plan.weeklyTemplates[0];
    return WEEKDAYS_LONG.map((dayName, dayIndex) => {
      const sid = template?.schedule[dayIndex] ?? null;
      return { dayIndex, dayName, session: sid ? (this.session(plan, sid) ?? null) : null };
    });
  }

  totalExercises(plan: WorkoutPlan): number {
    return new Set(plan.sessions.flatMap((s) => s.exercises.map((e) => e.exerciseId))).size;
  }
}
