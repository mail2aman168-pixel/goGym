import { Component, computed, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ProgressService } from '../../../core/services/progress.service';
import { ToastService } from '../../../core/services/toast.service';
import { daysBetween, formatShortDate, fromIsoDate, toIsoDate } from '../../../core/utils/date.utils';
import { round } from '../../../core/utils/id.utils';
import { ChartPoint, LineChartComponent } from '../../../shared/components/charts.components';
import { EmptyStateComponent, ProgressRingComponent } from '../../../shared/components/ui.components';

export const notFuture = (c: AbstractControl): ValidationErrors | null => (c.value && c.value > toIsoDate() ? { future: true } : null);
export const futureOnly = (c: AbstractControl): ValidationErrors | null => (c.value && c.value <= toIsoDate() ? { past: true } : null);

@Component({
  selector: 'gg-weight-section',
  imports: [ReactiveFormsModule, LineChartComponent, EmptyStateComponent, ProgressRingComponent],
  template: `
    <div class="row g-4">
      <div class="col-lg-4 d-flex flex-column gap-4">
        <form class="gg-card" [formGroup]="weightForm" (ngSubmit)="logWeight()" novalidate>
          <h2 class="h5 fw-bold mb-3">Log body weight</h2>
          <div class="mb-3">
            <label class="form-label" for="w-kg">Weight (kg)</label>
            <input id="w-kg" type="number" inputmode="decimal" step="0.1" class="form-control form-control-lg" formControlName="kg"
                   [class.is-invalid]="invalid(weightForm.controls.kg)" aria-describedby="w-kg-err" />
            <div class="invalid-feedback" id="w-kg-err">Enter a weight between 25 and 350 kg.</div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="w-date">Date</label>
            <input id="w-date" type="date" class="form-control" formControlName="date" [max]="today" [class.is-invalid]="invalid(weightForm.controls.date)" />
            <div class="invalid-feedback">Pick a date that isn't in the future.</div>
          </div>
          <button type="submit" class="btn btn-primary w-100"><i class="bi bi-plus-lg me-1" aria-hidden="true"></i>Save weigh-in</button>
          <p class="small text-3 mt-2 mb-0">One entry per day — saving the same date replaces it.</p>
        </form>

        <form class="gg-card" [formGroup]="goalForm" (ngSubmit)="saveGoal()" novalidate>
          <h2 class="h5 fw-bold mb-3">Weight goal</h2>
          <div class="row g-2">
            <div class="col-6">
              <label class="form-label" for="g-start">Start (kg)</label>
              <input id="g-start" type="number" step="0.1" class="form-control" formControlName="startWeightKg" [class.is-invalid]="invalid(goalForm.controls.startWeightKg)" />
            </div>
            <div class="col-6">
              <label class="form-label" for="g-target">Target (kg)</label>
              <input id="g-target" type="number" step="0.1" class="form-control" formControlName="targetWeightKg" [class.is-invalid]="invalid(goalForm.controls.targetWeightKg)" />
            </div>
            <div class="col-12">
              <label class="form-label" for="g-date">Target date (optional)</label>
              <input id="g-date" type="date" class="form-control" formControlName="targetDate" [min]="today" [class.is-invalid]="invalid(goalForm.controls.targetDate)" />
              <div class="invalid-feedback">Target date must be in the future.</div>
            </div>
          </div>
          @if (goalForm.touched && goalForm.invalid) {
            <div class="small text-ember mt-2">Start and target weights must be between 25 and 350 kg.</div>
          }
          <button type="submit" class="btn btn-ghost w-100 mt-3">Save goal</button>
        </form>
      </div>

      <div class="col-lg-8 d-flex flex-column gap-4">
        <div class="gg-card">
          <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
            <div>
              <h2 class="h5 fw-bold mb-1">Weight progress</h2>
              <p class="small text-2 mb-0">{{ paceText() }}</p>
            </div>
            @if (progress.goalProgress() != null) {
              <gg-progress-ring [value]="progress.goalProgress()!" [size]="70" [stroke]="7" tone="violet" ariaLabel="Goal completion"><span class="small fw-bold">{{ progress.goalProgress() }}%</span></gg-progress-ring>
            }
          </div>
          @if (points().length > 1) {
            <gg-line-chart [data]="points()" unit="kg" [height]="260" [target]="progress.goal().targetWeightKg" targetLabel="Goal" ariaLabel="Body weight trend in kilograms" />
          } @else {
            <gg-empty-state icon="bi-graph-down" title="Log two or more weigh-ins" message="Your weight chart appears once you have at least two entries." />
          }
        </div>

        <div class="gg-card">
          <h2 class="h5 fw-bold mb-3">Entries</h2>
          @if (entries().length) {
            <div class="table-responsive">
              <table class="table align-middle mb-0">
                <thead><tr><th scope="col">Date</th><th scope="col" class="text-end">Weight</th><th scope="col" class="text-end">Change</th><th scope="col"><span class="visually-hidden">Actions</span></th></tr></thead>
                <tbody>
                  @for (e of visible(); track e.date) {
                    <tr>
                      <td>{{ shortDate(e.date) }} @if (e.sample) { <span class="gg-chip gg-chip-sm ms-1">sample</span> }</td>
                      <td class="text-end tabular fw-semibold">{{ e.kg }} kg</td>
                      <td class="text-end tabular" [class.text-sky]="e.delta < 0" [class.text-ember]="e.delta > 0">{{ e.delta === 0 ? '—' : (e.delta > 0 ? '+' : '') + e.delta }}</td>
                      <td class="text-end"><button type="button" class="btn btn-ghost btn-icon btn-sm" (click)="remove(e.date)" [attr.aria-label]="'Delete entry from ' + shortDate(e.date)"><i class="bi bi-trash" aria-hidden="true"></i></button></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            @if (entries().length > 10) {
              <button type="button" class="btn btn-sm btn-ghost mt-3" (click)="showAll.set(!showAll())">{{ showAll() ? 'Show less' : 'Show all ' + entries().length + ' entries' }}</button>
            }
          } @else {
            <p class="text-2 mb-0">No entries yet.</p>
          }
        </div>
      </div>
    </div>
  `,
})
export class WeightSectionComponent {
  protected readonly progress = inject(ProgressService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly today = toIsoDate();
  protected readonly shortDate = formatShortDate;
  protected readonly showAll = signal(false);

  protected readonly weightForm = this.fb.group({
    kg: this.fb.control<number | null>(this.progress.latestWeight()?.kg ?? null, [Validators.required, Validators.min(25), Validators.max(350)]),
    date: this.fb.control(toIsoDate(), [Validators.required, notFuture]),
  });

  protected readonly goalForm = this.fb.group({
    startWeightKg: this.fb.control<number | null>(this.progress.goal().startWeightKg ?? this.progress.weights()[0]?.kg ?? null, [Validators.required, Validators.min(25), Validators.max(350)]),
    targetWeightKg: this.fb.control<number | null>(this.progress.goal().targetWeightKg, [Validators.required, Validators.min(25), Validators.max(350)]),
    targetDate: this.fb.control<string>(this.progress.goal().targetDate ?? '', [futureOnly]),
  });

  protected readonly points = computed<ChartPoint[]>(() => this.progress.weights().map((w) => ({ label: formatShortDate(w.date), value: w.kg })));
  protected readonly entries = computed(() => {
    const list = this.progress.weights();
    return list.map((w, i) => ({ ...w, delta: i ? round(w.kg - list[i - 1].kg, 1) : 0 })).reverse();
  });
  protected readonly visible = computed(() => (this.showAll() ? this.entries() : this.entries().slice(0, 10)));

  protected readonly paceText = computed(() => {
    const list = this.progress.weights();
    const goal = this.progress.goal();
    if (list.length < 2) return 'Log regularly — weekly averages are more meaningful than single days.';
    const first = list[0];
    const last = list.at(-1)!;
    const days = Math.max(1, daysBetween(fromIsoDate(first.date), fromIsoDate(last.date)));
    const perWeek = round(((last.kg - first.kg) / days) * 7, 2);
    let text = `Average pace: ${perWeek > 0 ? '+' : ''}${perWeek} kg/week.`;
    if (goal.targetWeightKg != null) {
      const remaining = round(goal.targetWeightKg - last.kg, 1);
      if (remaining === 0 || Math.sign(remaining) !== Math.sign(goal.targetWeightKg - (goal.startWeightKg ?? first.kg))) text += ' Goal reached — great work!';
      else if (perWeek !== 0 && Math.sign(perWeek) === Math.sign(remaining)) {
        const weeks = Math.ceil(remaining / perWeek);
        text += ` At this pace you'd reach ${goal.targetWeightKg} kg in about ${weeks} week${weeks === 1 ? '' : 's'}.`;
        if (goal.targetDate) {
          const weeksLeft = daysBetween(new Date(), fromIsoDate(goal.targetDate)) / 7;
          text += weeks <= weeksLeft ? ' You’re on track for your target date.' : ' That’s behind your target date.';
        }
      } else text += ` ${Math.abs(remaining)} kg to go — the trend is currently moving away from your goal.`;
    }
    return text;
  });

  protected invalid(c: AbstractControl): boolean {
    return c.invalid && (c.touched || c.dirty);
  }

  protected logWeight(): void {
    if (this.weightForm.invalid) {
      this.weightForm.markAllAsTouched();
      return;
    }
    const { kg, date } = this.weightForm.getRawValue();
    this.progress.logWeight(kg!, date);
    this.toast.success(`Logged ${kg} kg`);
    this.weightForm.markAsPristine();
    this.weightForm.markAsUntouched();
    if (this.goalForm.controls.startWeightKg.value == null) this.goalForm.controls.startWeightKg.setValue(this.progress.goal().startWeightKg);
  }

  protected saveGoal(): void {
    if (this.goalForm.invalid) {
      this.goalForm.markAllAsTouched();
      return;
    }
    const v = this.goalForm.getRawValue();
    this.progress.setGoal({ startWeightKg: v.startWeightKg, targetWeightKg: v.targetWeightKg, targetDate: v.targetDate || null });
    this.toast.success('Goal saved');
  }

  protected remove(date: string): void {
    this.progress.deleteWeight(date);
    this.toast.info('Entry deleted');
  }
}
