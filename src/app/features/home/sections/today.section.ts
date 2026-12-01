import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PlanSession, WorkoutPlan } from '../../../core/models';
import { ExerciseService } from '../../../core/services/exercise.service';
import { ProfileService } from '../../../core/services/profile.service';
import { ToastService } from '../../../core/services/toast.service';
import { TrackerService } from '../../../core/services/tracker.service';
import { WorkoutPlanService } from '../../../core/services/workout-plan.service';
import { weekdayIndex } from '../../../core/utils/date.utils';
import { ExerciseDemoComponent } from '../../../shared/components/exercise-demo/exercise-demo.component';
import { LabelPipe } from '../../../shared/pipes/pipes';
import { RevealDirective } from '../../../shared/directives/reveal.directive';

interface TodayPick {
  kind: 'active' | 'routine' | 'plan' | 'suggested' | 'rest';
  title: string;
  subtitle: string;
  durationMin: number;
  exerciseIds: string[];
  plan?: WorkoutPlan;
  session?: PlanSession;
  routineId?: string;
}

/** "Today's workout" — resolves from: live session → scheduled routine → followed plan → goal-based suggestion. */
@Component({
  selector: 'gg-home-today',
  imports: [RouterLink, ExerciseDemoComponent, LabelPipe, RevealDirective],
  styles: `
    .today { border-radius: var(--gg-radius-xl); background: var(--gg-surface); border: 1px solid var(--gg-border); box-shadow: var(--gg-shadow); overflow: hidden; }
    .today-side { background: linear-gradient(160deg, var(--gg-accent-hover), var(--gg-accent)); color: var(--gg-accent-ink); padding: clamp(1.5rem, 4vw, 2.5rem); position: relative; overflow: hidden; height: 100%; }
    .today-side::after { content: attr(data-day); position: absolute; right: -0.5rem; bottom: -2.5rem; font: 900 9rem/1 'Archivo', sans-serif; font-stretch: 125%; opacity: 0.1; text-transform: uppercase; }
    .today-side .btn-dark { --bs-btn-bg: var(--gg-accent-ink); --bs-btn-border-color: var(--gg-accent-ink); }
    .thumb { width: 72px; flex-shrink: 0; border-radius: 0.75rem; overflow: hidden; }
    .ex-row { display: flex; align-items: center; gap: 0.9rem; padding: 0.6rem; border-radius: 1rem; text-decoration: none; color: var(--gg-text); }
    .ex-row:hover { background: var(--gg-surface-2); text-decoration: none; color: var(--gg-text); }
  `,
  template: `
    @let t = pick();
    <section class="section-sm" id="today">
      <div class="container">
        <div class="today" ggReveal>
          <div class="row g-0">
            <div class="col-lg-5">
              <div class="today-side d-flex flex-column" [attr.data-day]="dayName">
                <span class="text-label opacity-75 text-reset">Today's workout · {{ dayName }}</span>
                <h2 class="display-6 fw-black mt-2 mb-2">{{ t.title }}</h2>
                <p class="fw-medium mb-4 opacity-75">{{ t.subtitle }}</p>
                <div class="d-flex flex-wrap gap-2 mb-4 small fw-bold">
                  @if (t.durationMin) {
                    <span><i class="bi bi-clock me-1" aria-hidden="true"></i>~{{ t.durationMin }} min</span>
                    <span aria-hidden="true">·</span>
                  }
                  <span><i class="bi bi-list-ol me-1" aria-hidden="true"></i>{{ t.exerciseIds.length }} exercises</span>
                </div>
                <div class="mt-auto d-flex flex-wrap gap-2 position-relative z-1">
                  @if (t.kind === 'rest') {
                    <a routerLink="/exercises" [queryParams]="{ q: 'stretch' }" class="btn btn-dark text-white btn-lg">Do a mobility session</a>
                  } @else {
                    <button type="button" class="btn btn-dark text-white btn-lg" (click)="start()">
                      <i class="bi bi-play-fill me-1" aria-hidden="true"></i>{{ t.kind === 'active' ? 'Resume workout' : 'Start workout' }}
                    </button>
                  }
                  @if (t.plan) {
                    <a [routerLink]="['/plans', t.plan.id]" class="btn btn-outline-dark btn-lg">View plan</a>
                  }
                </div>
              </div>
            </div>
            <div class="col-lg-7 p-3 p-md-4">
              <div class="d-flex justify-content-between align-items-center mb-2 px-2">
                <h3 class="h6 fw-bold mb-0">{{ t.kind === 'rest' ? 'Suggested recovery moves' : 'In this session' }}</h3>
                <a routerLink="/dashboard" class="small fw-semibold">Open dashboard</a>
              </div>
              @for (id of t.exerciseIds.slice(0, 5); track id + $index) {
                @let e = exercises.find(id);
                @if (e) {
                  <a class="ex-row" [routerLink]="['/exercises', e.id]">
                    <gg-exercise-demo class="thumb" [motion]="e.demo.motion" [prop]="e.demo.prop" [scenery]="e.demo.scenery" [highlight]="e.primaryMuscles ?? e.primaryMuscle" [secondary]="e.secondaryMuscles" [label]="e.name" compact />
                    <span class="min-w-0 flex-grow-1">
                      <span class="d-block fw-semibold text-truncate">{{ e.name }}</span>
                      <span class="small text-3">{{ e.primaryMuscle | label: 'muscle' }} · {{ setsFor(id) }}</span>
                    </span>
                    <i class="bi bi-chevron-right text-3" aria-hidden="true"></i>
                  </a>
                }
              } @empty {
                <p class="text-2 px-2">Exercises load here once your plan is selected.</p>
              }
              @if (t.exerciseIds.length > 5) {
                <p class="small text-3 px-2 mb-0 mt-1">+ {{ t.exerciseIds.length - 5 }} more</p>
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class TodaySection {
  protected readonly exercises = inject(ExerciseService);
  private readonly tracker = inject(TrackerService);
  private readonly plans = inject(WorkoutPlanService);
  private readonly profile = inject(ProfileService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly dayName = new Date().toLocaleDateString(undefined, { weekday: 'long' });

  protected readonly pick = computed<TodayPick>(() => {
    const active = this.tracker.active();
    if (active) {
      return { kind: 'active', title: active.session.name, subtitle: 'You have a workout in progress — pick up where you left off.', durationMin: 0, exerciseIds: active.session.exercises.map((e) => e.exerciseId) };
    }
    const routine = this.tracker.todayRoutine();
    if (routine) {
      return { kind: 'routine', title: routine.name, subtitle: 'Scheduled in your weekly plan.', durationMin: Math.round(routine.exercises.reduce((t, e) => t + e.sets * (45 + e.restSec), 0) / 60), exerciseIds: routine.exercises.map((e) => e.exerciseId), routineId: routine.id };
    }
    const followed = this.profile.profile().activePlan;
    const plan = (followed && this.plans.find(followed.planId)) || this.suggestedPlan();
    if (!plan) return { kind: 'rest', title: 'Recovery day', subtitle: 'Light mobility keeps you moving.', durationMin: 15, exerciseIds: [] };
    const days = followed?.planId === plan.id ? followed.days : this.plans.trainingDayOptions(plan)[0];
    const today = this.plans.week(plan, days)[weekdayIndex()];
    if (!today.session) {
      return { kind: 'rest', title: 'Rest & recover', subtitle: `${plan.name} schedules recovery today. Walk, stretch and refuel.`, durationMin: 15, exerciseIds: ['worlds-greatest-stretch', 'cat-cow', 'hip-flexor-stretch', 'hamstring-stretch', 'brisk-walk'], plan };
    }
    return {
      kind: followed?.planId === plan.id ? 'plan' : 'suggested',
      title: today.session.name,
      subtitle: followed?.planId === plan.id ? `From your plan: ${plan.name}. ${today.session.focus}` : `Recommended for your goal: ${plan.name}. ${today.session.focus}`,
      durationMin: today.session.durationMin,
      exerciseIds: today.session.exercises.map((e) => e.exerciseId),
      plan,
      session: today.session,
    };
  });

  private suggestedPlan(): WorkoutPlan | undefined {
    const p = this.profile.profile();
    const all = this.plans.popular();
    return all.find((x) => x.level === p.level && x.goals.includes(p.goal)) ?? all.find((x) => x.level === p.level) ?? all[0];
  }

  protected setsFor(exerciseId: string): string {
    const s = this.pick().session?.exercises.find((e) => e.exerciseId === exerciseId);
    if (s) return `${s.sets} × ${s.reps}`;
    const r = this.tracker.todayRoutine()?.exercises.find((e) => e.exerciseId === exerciseId);
    return r ? `${r.sets} × ${r.reps}` : 'Recovery';
  }

  protected start(): void {
    const t = this.pick();
    if (t.kind !== 'active') {
      let routineId = t.routineId;
      if (!routineId && t.plan && t.session) routineId = this.tracker.importPlanSession(t.plan, t.session).id;
      if (!this.tracker.startSession(routineId)) this.toast.info('A workout is already in progress.');
    }
    this.router.navigateByUrl('/workout');
  }
}
