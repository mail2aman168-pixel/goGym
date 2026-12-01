import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { WorkoutSession } from '../../../core/models';
import { ExerciseService } from '../../../core/services/exercise.service';
import { ToastService } from '../../../core/services/toast.service';
import { TrackerService } from '../../../core/services/tracker.service';
import { addDays } from '../../../core/utils/date.utils';
import { EmptyStateComponent, ModalComponent, PageHeaderComponent, StatCardComponent } from '../../../shared/components/ui.components';
import { DurationPipe } from '../../../shared/pipes/pipes';
import { exerciseName } from '../routine-utils';
import { TrackerNavComponent } from '../tracker-nav.component';

type RangeId = '7' | '30' | '90' | 'all';

@Component({
  selector: 'gg-history-page',
  imports: [RouterLink, DatePipe, DecimalPipe, PageHeaderComponent, StatCardComponent, EmptyStateComponent, ModalComponent, DurationPipe, TrackerNavComponent],
  templateUrl: './history.page.html',
  styles: `
    .session { display: flex; align-items: center; gap: 1rem; width: 100%; text-align: left; padding: 0.9rem 1rem; border-radius: var(--gg-radius-lg); border: 1px solid var(--gg-border); background: var(--gg-surface); color: var(--gg-text); transition: border-color 0.2s, transform 0.2s var(--gg-ease); }
    .session:hover { border-color: color-mix(in srgb, var(--gg-accent) 50%, transparent); transform: translateY(-1px); }
    .date-tile { width: 3.25rem; flex-shrink: 0; text-align: center; border-radius: 0.8rem; background: var(--gg-surface-2); padding: 0.35rem 0; line-height: 1.1; }
    .date-tile strong { display: block; font-size: 1.25rem; font-family: 'Archivo', sans-serif; font-weight: 800; }
  `,
})
export class HistoryPage {
  protected readonly tracker = inject(TrackerService);
  private readonly catalog = inject(ExerciseService);
  private readonly toast = inject(ToastService);

  protected readonly ranges: { id: RangeId; label: string }[] = [
    { id: '7', label: '7 days' },
    { id: '30', label: '30 days' },
    { id: '90', label: '90 days' },
    { id: 'all', label: 'All time' },
  ];
  protected readonly range = signal<RangeId>('all');
  protected readonly text = signal('');
  protected readonly selected = signal<WorkoutSession | null>(null);
  protected readonly detailOpen = signal(false);
  protected readonly confirmDelete = signal(false);

  protected readonly filtered = computed(() => {
    const r = this.range();
    const since = r === 'all' ? null : addDays(new Date(), -Number(r));
    const q = this.text().trim().toLowerCase();
    return this.tracker.history().filter((s) => {
      if (since && new Date(s.startedAt) < since) return false;
      if (q && !`${s.name} ${s.exercises.map((e) => exerciseName(e.exerciseId, this.catalog)).join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
  });

  protected readonly groups = computed(() => {
    const map = new Map<string, WorkoutSession[]>();
    for (const s of this.filtered()) {
      const key = new Date(s.startedAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
      map.set(key, [...(map.get(key) ?? []), s]);
    }
    return [...map.entries()].map(([month, sessions]) => ({ month, sessions }));
  });

  protected readonly summary = computed(() => {
    const list = this.filtered();
    return {
      count: list.length,
      duration: list.reduce((t, s) => t + s.durationSec, 0),
      volume: list.reduce((t, s) => t + s.volumeKg, 0),
      calories: list.reduce((t, s) => t + s.caloriesEst, 0),
    };
  });

  protected setCount(s: WorkoutSession): number {
    return s.exercises.reduce((t, e) => t + e.sets.length, 0);
  }

  protected name(id: string): string {
    return exerciseName(id, this.catalog);
  }

  protected open(s: WorkoutSession): void {
    this.selected.set(s);
    this.confirmDelete.set(false);
    this.detailOpen.set(true);
  }

  protected delete(): void {
    const s = this.selected();
    if (!s) return;
    this.tracker.deleteSession(s.id);
    this.detailOpen.set(false);
    this.toast.info('Workout deleted from history');
  }

  protected clearSample(): void {
    this.tracker.clearSampleData();
    this.toast.info('Sample workouts removed');
  }
}
