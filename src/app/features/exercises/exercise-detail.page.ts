import { Component, computed, inject, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Difficulty, Routine } from '../../core/models';
import { DIFFICULTIES } from '../../core/data/taxonomy';
import { ExerciseService } from '../../core/services/exercise.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { ProfileService } from '../../core/services/profile.service';
import { ToastService } from '../../core/services/toast.service';
import { TrackerService, parseRepTarget } from '../../core/services/tracker.service';
import { caloriesFromMet } from '../../core/utils/fitness-math';
import { ExerciseCardComponent } from '../../shared/components/cards.components';
import { ExerciseDemoComponent } from '../../shared/components/exercise-demo/exercise-demo.component';
import { DifficultyBadgeComponent, EmptyStateComponent, ModalComponent } from '../../shared/components/ui.components';
import { IconPipe, LabelPipe } from '../../shared/pipes/pipes';
import { MuscleAnatomyComponent } from '../../shared/components/muscle-anatomy/muscle-anatomy.component';
import { MuscleGroup } from '../../core/models';

@Component({
  selector: 'gg-exercise-detail-page',
  imports: [RouterLink, ReactiveFormsModule, ExerciseDemoComponent, ExerciseCardComponent, DifficultyBadgeComponent, EmptyStateComponent, ModalComponent, LabelPipe, IconPipe, MuscleAnatomyComponent],
  templateUrl: './exercise-detail.page.html',
  styleUrl: './exercise-detail.page.scss',
})
export class ExerciseDetailPage {
  readonly id = input.required<string>();

  private readonly exercises = inject(ExerciseService);
  private readonly favorites = inject(FavoritesService);
  private readonly profile = inject(ProfileService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  protected readonly tracker = inject(TrackerService);

  protected readonly exercise = computed(() => this.exercises.find(this.id()));
  protected readonly primaryMuscles = computed<MuscleGroup[]>(() => {
    const e = this.exercise();
    if (!e) return [];
    return e.primaryMuscles ?? [e.primaryMuscle];
  });
  protected readonly related = computed(() => {
    const e = this.exercise();
    return e ? this.exercises.related(e, 4) : [];
  });

  protected readonly stageView = signal<'demo' | 'anatomy'>('demo');
  protected readonly difficulties = DIFFICULTIES;
  protected readonly speeds = [0.5, 1, 1.5];
  protected readonly speed = signal(1);
  protected readonly level = signal<Difficulty | null>(null);
  protected readonly activeLevel = computed<Difficulty>(() => this.level() ?? this.profile.profile().level ?? this.exercise()?.difficulty ?? 'beginner');
  protected readonly recommendation = computed(() => this.exercise()?.recommendations[this.activeLevel()]);

  protected readonly fav = computed(() => this.favorites.exerciseIds().includes(this.id()));
  protected readonly kcalPer10 = computed(() => {
    const e = this.exercise();
    return e ? caloriesFromMet(e.met, this.profile.weightForEstimates(), 10) : 0;
  });
  protected readonly usingFallbackWeight = computed(() => this.profile.profile().weightKg == null);

  // "Add to routine" dialog
  protected readonly addOpen = signal(false);
  protected readonly newRoutineName = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] });

  protected toggleFav(): void {
    const e = this.exercise();
    if (!e) return;
    const now = this.favorites.toggleExercise(e.id);
    this.toast.show(now ? `${e.name} added to favorites` : 'Removed from favorites', now ? 'success' : 'info');
  }

  private defaultSlot() {
    const e = this.exercise()!;
    const rec = e.recommendations[this.activeLevel()];
    const sets = parseInt(rec.sets, 10) || 3;
    return this.tracker.newRoutineExercise(e.id, sets, parseRepTarget(rec.reps), e.timed ? 45 : 90);
  }

  protected inRoutine(r: Routine): boolean {
    return r.exercises.some((x) => x.exerciseId === this.id());
  }

  protected addToRoutine(r: Routine): void {
    this.tracker.saveRoutine({ ...r, exercises: [...r.exercises, this.defaultSlot()] });
    this.addOpen.set(false);
    this.toast.success(`Added to “${r.name}”`, { label: 'Edit', run: () => this.router.navigate(['/tracker', r.id]) });
  }

  protected createRoutine(): void {
    if (this.newRoutineName.invalid) {
      this.newRoutineName.markAsTouched();
      return;
    }
    const r = this.tracker.createRoutine(this.newRoutineName.value, [this.defaultSlot()]);
    this.newRoutineName.reset();
    this.addOpen.set(false);
    this.toast.success(`Created “${r.name}”`, { label: 'Edit', run: () => this.router.navigate(['/tracker', r.id]) });
  }

  protected startQuickWorkout(): void {
    const e = this.exercise();
    if (!e) return;
    const rec = e.recommendations[this.activeLevel()];
    const sets = parseInt(rec.sets, 10) || 3;
    const reps = parseRepTarget(rec.reps);
    if (this.tracker.active()) {
      this.tracker.addExerciseToActive(e.id, sets, reps, e.timed ? 45 : 90);
      this.toast.info(`${e.name} added to your active workout`);
    } else {
      this.tracker.startSession();
      this.tracker.addExerciseToActive(e.id, sets, reps, e.timed ? 45 : 90);
    }
    this.router.navigate(['/workout']);
  }
}
