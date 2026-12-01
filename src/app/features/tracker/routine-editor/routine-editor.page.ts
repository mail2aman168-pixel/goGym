import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HasUnsavedChanges } from '../../../core/guards/active-workout.guard';
import { Routine, RoutineExercise } from '../../../core/models';
import { ExerciseService } from '../../../core/services/exercise.service';
import { ToastService } from '../../../core/services/toast.service';
import { TrackerService } from '../../../core/services/tracker.service';
import { uid } from '../../../core/utils/id.utils';
import { ExerciseDemoComponent } from '../../../shared/components/exercise-demo/exercise-demo.component';
import { EmptyStateComponent, ModalComponent } from '../../../shared/components/ui.components';
import { LabelPipe } from '../../../shared/pipes/pipes';
import { ExercisePickerComponent } from '../exercise-picker.component';
import { estimateRoutineMinutes, exerciseName } from '../routine-utils';

type RowForm = FormGroup<{
  uid: FormControl<string>;
  exerciseId: FormControl<string>;
  sets: FormControl<number>;
  reps: FormControl<number>;
  restSec: FormControl<number>;
  weightKg: FormControl<number | null>;
}>;

@Component({
  selector: 'gg-routine-editor-page',
  imports: [ReactiveFormsModule, RouterLink, ExerciseDemoComponent, ModalComponent, ExercisePickerComponent, EmptyStateComponent, LabelPipe],
  templateUrl: './routine-editor.page.html',
  styles: `
    .thumb { width: 72px; flex-shrink: 0; border-radius: 0.8rem; overflow: hidden; }
    .row-card { border: 1px solid var(--gg-border); border-radius: var(--gg-radius-lg); background: var(--gg-surface); padding: 0.85rem; }
    .num { width: 1.75rem; height: 1.75rem; border-radius: 50%; background: var(--gg-surface-3); display: grid; place-items: center; font-weight: 700; font-size: 0.8rem; flex-shrink: 0; }
    .field-sm .form-control { padding-block: 0.4rem; }
    .sticky-summary { position: sticky; top: calc(var(--gg-header-h) + 1rem); }
  `,
})
export class RoutineEditorPage implements OnInit, HasUnsavedChanges {
  /** Route param (`routine/:id`). Undefined on `/tracker/new`. */
  readonly id = input<string>();
  /** Optional query param to prefill one exercise. */
  readonly exercise = input<string>();

  private readonly tracker = inject(TrackerService);
  protected readonly catalog = inject(ExerciseService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    notes: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(240)] }),
    exercises: new FormArray<RowForm>([]),
  });

  protected readonly existing = signal<Routine | null>(null);
  protected readonly notFound = signal(false);
  protected readonly pickerOpen = signal(false);
  protected readonly submitted = signal(false);
  private saved = false;

  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
  protected readonly estMinutes = computed(() => {
    this.value();
    return estimateRoutineMinutes(this.rowsToModel(), this.catalog);
  });
  protected readonly totalSets = computed(() => {
    this.value();
    return this.rows.controls.reduce((t, r) => t + (Number(r.controls.sets.value) || 0), 0);
  });

  get rows(): FormArray<RowForm> {
    return this.form.controls.exercises;
  }

  ngOnInit(): void {
    const id = this.id();
    if (id) {
      const r = this.tracker.routineById(id);
      if (!r) {
        this.notFound.set(true);
        return;
      }
      this.existing.set(r);
      this.form.patchValue({ name: r.name, notes: r.notes ?? '' });
      r.exercises.forEach((e) => this.rows.push(this.row(e)));
    } else {
      const pre = this.exercise();
      if (pre && this.catalog.find(pre)) {
        this.rows.push(this.row(this.tracker.newRoutineExercise(pre)));
        this.form.controls.name.setValue(`${this.catalog.find(pre)!.name} workout`);
      }
    }
    this.form.markAsPristine();
  }

  hasUnsavedChanges(): boolean {
    return !this.saved && this.form.dirty;
  }

  protected name(id: string): string {
    return exerciseName(id, this.catalog);
  }

  protected ids(): string[] {
    return this.rows.controls.map((r) => r.controls.exerciseId.value);
  }

  private row(e: RoutineExercise): RowForm {
    return new FormGroup({
      uid: new FormControl(e.uid, { nonNullable: true }),
      exerciseId: new FormControl(e.exerciseId, { nonNullable: true }),
      sets: new FormControl(e.sets, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(10)] }),
      reps: new FormControl(e.reps, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(100)] }),
      restSec: new FormControl(e.restSec, { nonNullable: true, validators: [Validators.required, Validators.min(0), Validators.max(600)] }),
      weightKg: new FormControl<number | null>(e.weightKg ?? null, { validators: [Validators.min(0), Validators.max(500)] }),
    });
  }

  protected addExercises(ids: string[]): void {
    ids.forEach((id) => {
      const ex = this.catalog.find(id);
      const rest = ex?.mechanics === 'compound' ? 120 : 60;
      this.rows.push(this.row({ ...this.tracker.newRoutineExercise(id, 3, ex?.timed ? 30 : 10, rest) }));
    });
    this.rows.markAsDirty();
    this.pickerOpen.set(false);
    if (ids.length) this.toast.success(`Added ${ids.length} exercise${ids.length === 1 ? '' : 's'}`);
  }

  protected move(i: number, delta: -1 | 1): void {
    const j = i + delta;
    if (j < 0 || j >= this.rows.length) return;
    const ctrl = this.rows.at(i);
    this.rows.removeAt(i, { emitEvent: false });
    this.rows.insert(j, ctrl);
    this.rows.markAsDirty();
  }

  protected remove(i: number): void {
    this.rows.removeAt(i);
    this.rows.markAsDirty();
  }

  protected invalid(ctrl: FormControl<unknown>): boolean {
    return ctrl.invalid && (ctrl.touched || this.submitted());
  }

  private rowsToModel(): RoutineExercise[] {
    return this.rows.getRawValue().map((r) => ({
      uid: r.uid || uid('x'),
      exerciseId: r.exerciseId,
      sets: Number(r.sets) || 1,
      reps: Number(r.reps) || 1,
      restSec: Number(r.restSec) || 0,
      weightKg: r.weightKg == null || (r.weightKg as unknown) === '' ? undefined : Number(r.weightKg),
    }));
  }

  protected save(startAfter = false): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.toast.error('Please fix the highlighted fields');
      return;
    }
    if (!this.rows.length) {
      this.toast.error('Add at least one exercise');
      return;
    }
    const { name, notes } = this.form.getRawValue();
    const exercises = this.rowsToModel();
    let id: string;
    const ex = this.existing();
    if (ex) {
      this.tracker.saveRoutine({ ...ex, name: name.trim(), notes: notes.trim() || undefined, exercises });
      id = ex.id;
    } else {
      id = this.tracker.createRoutine(name, exercises, notes.trim() || undefined).id;
    }
    this.saved = true;
    this.toast.success(`Routine “${name.trim()}” saved`);
    if (startAfter) {
      if (this.tracker.startSession(id)) this.router.navigate(['/workout']);
      else {
        this.toast.show('Finish your active workout first', 'warning');
        this.router.navigate(['/tracker']);
      }
    } else this.router.navigate(['/tracker']);
  }
}
