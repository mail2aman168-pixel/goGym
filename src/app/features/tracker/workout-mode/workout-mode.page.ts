import { Component, DestroyRef, HostListener, computed, effect, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { PersonalRecord, WorkoutSession } from '../../../core/models';
import { ExerciseService } from '../../../core/services/exercise.service';
import { ToastService } from '../../../core/services/toast.service';
import { TrackerService } from '../../../core/services/tracker.service';
import { ExerciseDemoComponent } from '../../../shared/components/exercise-demo/exercise-demo.component';
import { ModalComponent, ProgressRingComponent } from '../../../shared/components/ui.components';
import { DurationPipe, LabelPipe } from '../../../shared/pipes/pipes';
import { ExercisePickerComponent } from '../exercise-picker.component';
import { exerciseName } from '../routine-utils';
import { Beeper, Countdown, formatMs } from '../timer-engine';

@Component({
  selector: 'gg-workout-mode-page',
  imports: [RouterLink, DecimalPipe, ExerciseDemoComponent, ModalComponent, ProgressRingComponent, ExercisePickerComponent, DurationPipe, LabelPipe],
  templateUrl: './workout-mode.page.html',
  styleUrl: './workout-mode.page.scss',
})
export class WorkoutModePage {
  protected readonly tracker = inject(TrackerService);
  private readonly catalog = inject(ExerciseService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly beeper = new Beeper();
  protected readonly rest = new Countdown(() => this.beeper.beep(880, 180, 3));
  protected readonly fmt = formatMs;

  protected readonly pickerOpen = signal(false);
  protected readonly finishOpen = signal(false);
  protected readonly discardOpen = signal(false);
  protected readonly notes = signal('');
  protected readonly summary = signal<{ session: WorkoutSession; newRecords: PersonalRecord[] } | null>(null);

  protected readonly state = computed(() => this.tracker.active());
  protected readonly exercises = computed(() => this.state()?.session.exercises ?? []);
  protected readonly index = computed(() => this.state()?.currentExerciseIndex ?? 0);
  protected readonly current = computed(() => this.exercises()[this.index()] ?? null);
  protected readonly currentDef = computed(() => {
    const c = this.current();
    return c ? this.catalog.find(c.exerciseId) : undefined;
  });
  protected readonly lastWeight = computed(() => {
    const c = this.current();
    return c ? this.tracker.lastWeightFor(c.exerciseId) : undefined;
  });
  protected readonly running = computed(() => !!this.state()?.runningSince);
  protected readonly currentDone = computed(() => {
    const c = this.current();
    return !!c && c.sets.length > 0 && c.sets.every((s) => s.done);
  });

  constructor() {
    // Leave if the session disappears (e.g. discarded in another tab) — unless we're showing the summary.
    effect(() => {
      if (!this.tracker.active() && !this.summary()) this.router.navigate(['/dashboard']);
    });
    inject(DestroyRef).onDestroy(() => {
      this.rest.destroy();
      this.beeper.destroy();
    });
  }

  @HostListener('document:keydown.escape')
  protected skipRestKey(): void {
    if (this.rest.active()) this.rest.stop();
  }

  protected name(id: string): string {
    return exerciseName(id, this.catalog);
  }

  protected exDone(i: number): boolean {
    const e = this.exercises()[i];
    return !!e && e.sets.length > 0 && e.sets.every((s) => s.done);
  }

  protected go(i: number): void {
    this.tracker.setCurrentExercise(i);
  }

  protected setValue(setIndex: number, field: 'reps' | 'weightKg', raw: string): void {
    const n = Math.max(0, Number(raw) || 0);
    this.tracker.updateSet(this.index(), setIndex, { [field]: field === 'reps' ? Math.round(n) : Math.round(n * 4) / 4 });
  }

  protected toggleDone(setIndex: number): void {
    const c = this.current();
    if (!c) return;
    const nowDone = !c.sets[setIndex].done;
    this.tracker.updateSet(this.index(), setIndex, { done: nowDone });
    if (!nowDone) return;
    const allDone = c.sets.every((s, j) => (j === setIndex ? true : s.done));
    const isLastExercise = this.index() >= this.exercises().length - 1;
    if (allDone && isLastExercise) {
      this.beeper.beep(1046, 160, 2);
      this.toast.success('All sets complete — finish when you are ready');
      return;
    }
    if (c.restSec > 0) {
      this.rest.start(c.restSec);
      this.beeper.beep(660, 90);
    }
    if (allDone) this.toast.success(`${this.name(c.exerciseId)} complete`, { label: 'Next', run: () => this.go(this.index() + 1) });
  }

  protected togglePause(): void {
    if (this.running()) this.tracker.pause();
    else this.tracker.resume();
  }

  protected addExercises(ids: string[]): void {
    const before = this.exercises().length;
    ids.forEach((id) => {
      const ex = this.catalog.find(id);
      this.tracker.addExerciseToActive(id, 3, ex?.timed ? 30 : 10, ex?.mechanics === 'compound' ? 120 : 60);
    });
    this.pickerOpen.set(false);
    if (ids.length) this.go(before);
  }

  protected removeCurrent(): void {
    const c = this.current();
    if (!c) return;
    this.tracker.removeExerciseFromActive(this.index());
    this.toast.info(`Removed ${this.name(c.exerciseId)}`);
  }

  protected openFinish(): void {
    this.rest.stop();
    this.finishOpen.set(true);
  }

  protected finish(): void {
    const res = this.tracker.finishSession(this.notes());
    this.finishOpen.set(false);
    if (!res) return;
    this.summary.set(res);
    this.beeper.beep(1318, 220, 3);
  }

  protected discard(): void {
    this.discardOpen.set(false);
    this.rest.stop();
    this.tracker.discardSession();
    this.toast.info('Workout discarded');
  }

  protected setsDone(s: WorkoutSession): number {
    return s.exercises.reduce((t, e) => t + e.sets.length, 0);
  }
}
