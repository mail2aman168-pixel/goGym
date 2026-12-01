import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { Difficulty, Equipment, Exercise, MuscleGroup } from '../../core/models';
import { DIFFICULTIES, EQUIPMENT, MUSCLE_GROUPS } from '../../core/data/taxonomy';
import { ExerciseService, ExerciseSort } from '../../core/services/exercise.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { ExerciseCardComponent } from '../../shared/components/cards.components';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components/ui.components';

const PAGE = 24;

@Component({
  selector: 'gg-exercise-library-page',
  imports: [ReactiveFormsModule, PageHeaderComponent, ExerciseCardComponent, EmptyStateComponent],
  templateUrl: './exercise-library.page.html',
  styleUrl: './exercise-library.page.scss',
})
export class ExerciseLibraryPage {
  // Query params (bound via withComponentInputBinding) — the URL is the source of truth.
  readonly muscle = input<string>();
  readonly q = input<string>();
  readonly equipment = input<string>();
  readonly difficulty = input<string>();
  readonly mechanics = input<string>();
  readonly sort = input<string>();
  readonly fav = input<string>();

  private readonly exercises = inject(ExerciseService);
  private readonly favorites = inject(FavoritesService);
  private readonly router = inject(Router);

  protected readonly muscleGroups = MUSCLE_GROUPS;
  protected readonly equipmentOptions = EQUIPMENT;
  protected readonly difficulties = DIFFICULTIES;
  protected readonly sorts: { id: ExerciseSort; label: string }[] = [
    { id: 'popular', label: 'Most popular' },
    { id: 'name', label: 'Name (A–Z)' },
    { id: 'difficulty-asc', label: 'Easiest first' },
    { id: 'difficulty-desc', label: 'Hardest first' },
  ];

  protected readonly search = new FormControl('', { nonNullable: true });

  protected readonly activeMuscle = computed(() => (MUSCLE_GROUPS.some((m) => m.id === this.muscle()) ? (this.muscle() as MuscleGroup) : 'all'));
  protected readonly activeEquipment = computed(() => (EQUIPMENT.some((e) => e.id === this.equipment()) ? (this.equipment() as Equipment) : 'all'));
  protected readonly activeDifficulty = computed(() => (DIFFICULTIES.some((d) => d.id === this.difficulty()) ? (this.difficulty() as Difficulty) : 'all'));
  protected readonly activeMechanics = computed(() => (this.mechanics() === 'compound' || this.mechanics() === 'isolation' ? this.mechanics() as Exercise['mechanics'] : 'all'));
  protected readonly activeSort = computed<ExerciseSort>(() => (this.sorts.some((s) => s.id === this.sort()) ? (this.sort() as ExerciseSort) : 'popular'));
  protected readonly favOnly = computed(() => this.fav() === '1');

  protected readonly counts = computed(() => {
    const map = new Map<MuscleGroup, number>();
    for (const e of this.exercises.all()) map.set(e.primaryMuscle, (map.get(e.primaryMuscle) ?? 0) + 1);
    return map;
  });
  protected readonly total = computed(() => this.exercises.all().length);

  protected readonly results = computed(() =>
    this.exercises.query({
      text: this.q() ?? '',
      muscle: this.activeMuscle(),
      equipment: this.activeEquipment(),
      difficulty: this.activeDifficulty(),
      mechanics: this.activeMechanics(),
      favoritesOnly: this.favOnly(),
      favoriteIds: this.favorites.exerciseIds(),
      sort: this.activeSort(),
    }),
  );

  protected readonly limit = signal(PAGE);
  protected readonly visible = computed(() => this.results().slice(0, this.limit()));
  protected readonly hasFilters = computed(
    () => !!this.q() || this.activeMuscle() !== 'all' || this.activeEquipment() !== 'all' || this.activeDifficulty() !== 'all' || this.activeMechanics() !== 'all' || this.favOnly(),
  );

  constructor() {
    // Keep the search box in sync with the URL (e.g. back/forward, clear filters).
    effect(() => {
      const q = this.q() ?? '';
      untracked(() => {
        if (this.search.value !== q) this.search.setValue(q, { emitEvent: false });
      });
    });
    // Reset pagination whenever the result set changes.
    effect(() => {
      this.results();
      untracked(() => this.limit.set(PAGE));
    });
    this.search.valueChanges.pipe(debounceTime(250), distinctUntilChanged(), takeUntilDestroyed()).subscribe((v) => this.setParam('q', v.trim()));
  }

  protected setParam(key: string, value: string | null | undefined): void {
    const v = value && value !== 'all' ? value : null;
    this.router.navigate([], { queryParams: { [key]: v }, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected toggleMuscle(id: MuscleGroup): void {
    this.setParam('muscle', this.activeMuscle() === id ? null : id);
  }

  protected toggleDifficulty(id: Difficulty | 'all'): void {
    this.setParam('difficulty', this.activeDifficulty() === id ? null : id);
  }

  protected clearFilters(): void {
    this.router.navigate([], { queryParams: { sort: this.sort() ?? null }, replaceUrl: true });
  }

  protected showMore(): void {
    this.limit.update((l) => l + PAGE);
  }
}
