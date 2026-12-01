import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Exercise, WorkoutPlan } from '../../core/models';
import { FavoritesService } from '../../core/services/favorites.service';
import { ToastService } from '../../core/services/toast.service';
import { WorkoutPlanService } from '../../core/services/workout-plan.service';
import { LabelPipe } from '../pipes/pipes';
import { ExerciseDemoComponent } from './exercise-demo/exercise-demo.component';
import { DifficultyBadgeComponent } from './ui.components';

@Component({
  selector: 'gg-exercise-card',
  imports: [RouterLink, ExerciseDemoComponent, DifficultyBadgeComponent, LabelPipe],
  host: { class: 'd-block h-100' },
  template: `
    @let e = exercise();
    <article class="gg-card gg-card-hover h-100 p-0 overflow-hidden d-flex flex-column">
      <div class="position-relative">
        <gg-exercise-demo [motion]="e.demo.motion" [prop]="e.demo.prop" [scenery]="e.demo.scenery" [highlight]="e.primaryMuscles ?? e.primaryMuscle" [secondary]="e.secondaryMuscles" [media]="e.media" [videoStatus]="e.videoStatus ?? 'verified'" [reviewNote]="e.reviewNote" [label]="e.name + ' demonstration'" compact />
        <button type="button" class="btn btn-ghost btn-icon btn-sm position-absolute top-0 end-0 m-2 gg-above-link" (click)="toggleFav()"
                [attr.aria-pressed]="fav()" [attr.aria-label]="(fav() ? 'Remove ' : 'Add ') + e.name + (fav() ? ' from favorites' : ' to favorites')">
          <i class="bi" [class.bi-heart-fill]="fav()" [class.text-ember]="fav()" [class.bi-heart]="!fav()" aria-hidden="true"></i>
        </button>
      </div>
      <div class="p-3 d-flex flex-column flex-grow-1">
        <div class="d-flex align-items-center gap-1 mb-2 flex-wrap">
          <span class="gg-chip gg-chip-sm gg-chip-accent" title="Primary target">{{ e.primaryMuscle | label: 'muscle' }}</span>
          @for (s of e.secondaryMuscles.slice(0, 1); track s) {
            <span class="gg-chip gg-chip-sm gg-chip-sky" title="Secondary target">{{ s | label: 'muscle' }}</span>
          }
          <gg-difficulty-badge [level]="e.difficulty" />
        </div>
        <h3 class="h6 fw-bold mb-1">
          <a class="gg-card-link" [routerLink]="['/exercises', e.id]">{{ e.name }}</a>
        </h3>
        <p class="small text-2 mb-2 flex-grow-1">{{ e.summary }}</p>
        <div class="small text-3"><i class="bi bi-tools me-1" aria-hidden="true"></i>{{ equipmentText() }}</div>
      </div>
    </article>
  `,
})
export class ExerciseCardComponent {
  readonly exercise = input.required<Exercise>();
  private readonly favorites = inject(FavoritesService);
  private readonly toast = inject(ToastService);
  private readonly label = new LabelPipe();

  protected readonly fav = computed(() => this.favorites.exerciseIds().includes(this.exercise().id));
  protected readonly equipmentText = computed(() => this.exercise().equipment.map((e) => this.label.transform(e, 'equipment')).join(' · '));

  protected toggleFav(): void {
    const now = this.favorites.toggleExercise(this.exercise().id);
    this.toast.show(now ? `${this.exercise().name} added to favorites` : `Removed from favorites`, now ? 'success' : 'info');
  }
}

@Component({
  selector: 'gg-plan-card',
  imports: [RouterLink, DifficultyBadgeComponent, LabelPipe],
  host: { class: 'd-block h-100' },
  styles: `
    .plan-top { position: relative; padding: 1.25rem; min-height: 9.5rem; border-radius: var(--gg-radius-lg) var(--gg-radius-lg) 0 0; overflow: hidden; }
    .plan-top::after { content: ''; position: absolute; right: -2.5rem; top: -2.5rem; width: 10rem; height: 10rem; border-radius: 50%; border: 18px solid currentColor; opacity: 0.12; }
    .lime { background: linear-gradient(135deg, var(--gg-accent-soft), transparent); color: var(--gg-accent-text); }
    .ember { background: linear-gradient(135deg, var(--gg-ember-soft), transparent); color: var(--gg-ember); }
    .sky { background: linear-gradient(135deg, var(--gg-sky-soft), transparent); color: var(--gg-sky); }
    .violet { background: linear-gradient(135deg, var(--gg-violet-soft), transparent); color: var(--gg-violet); }
    .intensity i { font-size: 0.7rem; }
  `,
  template: `
    @let p = plan();
    <article class="gg-card gg-card-hover h-100 p-0 d-flex flex-column">
      <div class="plan-top" [class]="p.accent">
        <div class="d-flex justify-content-between align-items-start gap-2 position-relative">
          <gg-difficulty-badge [level]="p.level" />
          <button type="button" class="btn btn-ghost btn-icon btn-sm gg-above-link" (click)="toggleSave()" [attr.aria-pressed]="saved()"
                  [attr.aria-label]="(saved() ? 'Unsave ' : 'Save ') + p.name">
            <i class="bi" [class.bi-bookmark-fill]="saved()" [class.bi-bookmark]="!saved()" aria-hidden="true"></i>
          </button>
        </div>
        <h3 class="h5 fw-black mt-3 mb-1 text-body position-relative">
          <a class="gg-card-link" [routerLink]="['/plans', p.id]">{{ p.name }}</a>
        </h3>
        <p class="small text-2 mb-0 position-relative">{{ p.tagline }}</p>
      </div>
      <div class="p-3 pt-2 d-flex flex-column flex-grow-1">
        <dl class="row g-2 small mb-3 mt-1">
          <div class="col-6"><dt class="text-3 fw-normal">Days / week</dt><dd class="fw-semibold mb-0">{{ dayOptions() }}</dd></div>
          <div class="col-6"><dt class="text-3 fw-normal">Session</dt><dd class="fw-semibold mb-0">~{{ p.sessionDurationMin }} min</dd></div>
          <div class="col-6"><dt class="text-3 fw-normal">Exercises</dt><dd class="fw-semibold mb-0">{{ exerciseCount() }}</dd></div>
          <div class="col-6">
            <dt class="text-3 fw-normal">Intensity</dt>
            <dd class="mb-0 intensity" [attr.aria-label]="p.intensity + ' out of 5'">
              @for (i of [1, 2, 3, 4, 5]; track i) {
                <i class="bi" [class.bi-circle-fill]="i <= p.intensity" [class.text-accent]="i <= p.intensity" [class.bi-circle]="i > p.intensity" [class.text-3]="i > p.intensity" aria-hidden="true"></i>
              }
            </dd>
          </div>
        </dl>
        <div class="d-flex flex-wrap gap-1 mt-auto">
          @for (g of p.goals.slice(0, 2); track g) {
            <span class="gg-chip gg-chip-sm">{{ g | label: 'goal' }}</span>
          }
          <span class="gg-chip gg-chip-sm"><i class="bi bi-geo-alt" aria-hidden="true"></i>{{ access() }}</span>
        </div>
      </div>
    </article>
  `,
})
export class PlanCardComponent {
  readonly plan = input.required<WorkoutPlan>();
  private readonly favorites = inject(FavoritesService);
  private readonly plans = inject(WorkoutPlanService);
  private readonly toast = inject(ToastService);

  protected readonly saved = computed(() => this.favorites.planIds().includes(this.plan().id));
  protected readonly dayOptions = computed(() => this.plans.trainingDayOptions(this.plan()).join(' / '));
  protected readonly exerciseCount = computed(() => this.plans.totalExercises(this.plan()));
  protected readonly access = computed(() => ({ none: 'No equipment', minimal: 'Minimal gear', 'full-gym': 'Full gym' })[this.plan().equipmentAccess]);

  protected toggleSave(): void {
    const now = this.favorites.togglePlan(this.plan().id);
    this.toast.show(now ? `${this.plan().name} saved` : 'Plan removed from saved', now ? 'success' : 'info');
  }
}
