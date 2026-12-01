import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Routine } from '../../../core/models';
import { WEEKDAYS_LONG } from '../../../core/data/taxonomy';
import { ExerciseService } from '../../../core/services/exercise.service';
import { ProfileService } from '../../../core/services/profile.service';
import { ToastService } from '../../../core/services/toast.service';
import { TrackerService } from '../../../core/services/tracker.service';
import { WorkoutPlanService } from '../../../core/services/workout-plan.service';
import { EmptyStateComponent, ModalComponent, PageHeaderComponent } from '../../../shared/components/ui.components';
import { LabelPipe } from '../../../shared/pipes/pipes';
import { estimateRoutineMinutes, routineMuscles } from '../routine-utils';
import { TrackerNavComponent } from '../tracker-nav.component';

@Component({
  selector: 'gg-routines-page',
  imports: [RouterLink, PageHeaderComponent, EmptyStateComponent, ModalComponent, LabelPipe, TrackerNavComponent],
  templateUrl: './routines.page.html',
  styles: `
    .day { border-radius: var(--gg-radius-lg); border: 1px solid var(--gg-border); background: var(--gg-surface); padding: 0.85rem; height: 100%; }
    .day.today { border-color: var(--gg-accent); box-shadow: 0 0 0 1px var(--gg-accent) inset; }
    .day.rest { background: var(--gg-surface-2); }
    .day select { font-size: 0.8125rem; padding-block: 0.35rem; }
  `,
})
export class RoutinesPage {
  protected readonly tracker = inject(TrackerService);
  protected readonly profile = inject(ProfileService);
  private readonly catalog = inject(ExerciseService);
  private readonly plans = inject(WorkoutPlanService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly days = WEEKDAYS_LONG;
  protected readonly pendingDelete = signal<Routine | null>(null);
  protected readonly confirmOpen = signal(false);

  protected readonly cards = computed(() =>
    this.tracker.routines().map((r) => ({
      routine: r,
      minutes: estimateRoutineMinutes(r.exercises, this.catalog),
      sets: r.exercises.reduce((t, e) => t + e.sets, 0),
      muscles: routineMuscles(r.exercises, this.catalog).slice(0, 4),
    })),
  );

  protected readonly activePlan = computed(() => {
    const ap = this.profile.profile().activePlan;
    const plan = ap ? this.plans.find(ap.planId) : undefined;
    return ap && plan ? { plan, days: ap.days } : null;
  });

  protected readonly scheduledCount = computed(() => this.tracker.schedule().filter(Boolean).length);

  protected start(routineId?: string): void {
    if (!this.tracker.startSession(routineId)) {
      this.toast.show('A workout is already in progress', 'warning', { label: 'Resume', run: () => this.router.navigate(['/workout']) });
      return;
    }
    this.router.navigate(['/workout']);
  }

  protected duplicate(r: Routine): void {
    const copy = this.tracker.duplicateRoutine(r.id);
    if (copy) this.toast.success(`Created “${copy.name}”`, { label: 'Edit', run: () => this.router.navigate(['/tracker/routine', copy.id]) });
  }

  protected askDelete(r: Routine): void {
    this.pendingDelete.set(r);
    this.confirmOpen.set(true);
  }

  protected confirmDelete(): void {
    const r = this.pendingDelete();
    if (r) {
      this.tracker.deleteRoutine(r.id);
      this.toast.info(`Deleted “${r.name}”`);
    }
    this.confirmOpen.set(false);
  }

  protected setDay(i: number, value: string): void {
    this.tracker.setScheduleDay(i, value || null);
  }

  protected clearWeek(): void {
    this.tracker.clearSchedule();
    this.toast.info('Weekly schedule cleared');
  }

  protected routineName(id: string | null): string {
    return this.tracker.routineById(id)?.name ?? 'Rest day';
  }
}
