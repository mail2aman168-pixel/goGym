import { Component, computed, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MeasurementEntry, MeasurementKey } from '../../../core/models';
import { ProgressService } from '../../../core/services/progress.service';
import { ToastService } from '../../../core/services/toast.service';
import { formatShortDate, toIsoDate } from '../../../core/utils/date.utils';
import { round } from '../../../core/utils/id.utils';
import { ChartPoint, LineChartComponent } from '../../../shared/components/charts.components';
import { EmptyStateComponent } from '../../../shared/components/ui.components';
import { notFuture } from './weight-section.component';

const METRICS: { key: MeasurementKey; label: string; unit: string; min: number; max: number }[] = [
  { key: 'waist', label: 'Waist', unit: 'cm', min: 40, max: 200 },
  { key: 'chest', label: 'Chest', unit: 'cm', min: 50, max: 200 },
  { key: 'hips', label: 'Hips', unit: 'cm', min: 50, max: 200 },
  { key: 'arms', label: 'Arms', unit: 'cm', min: 15, max: 70 },
  { key: 'thighs', label: 'Thighs', unit: 'cm', min: 25, max: 110 },
  { key: 'bodyFatPct', label: 'Body fat', unit: '%', min: 3, max: 60 },
];

const atLeastOne: ValidatorFn = (g: AbstractControl): ValidationErrors | null =>
  METRICS.some((m) => g.get(m.key)?.value != null && g.get(m.key)?.value !== '') ? null : { empty: true };

@Component({
  selector: 'gg-measurements-section',
  imports: [ReactiveFormsModule, LineChartComponent, EmptyStateComponent],
  template: `
    <div class="row g-4">
      <div class="col-lg-4">
        <form class="gg-card" [formGroup]="form" (ngSubmit)="save()" novalidate>
          <h2 class="h5 fw-bold mb-1">Log measurements</h2>
          <p class="small text-3 mb-3">Measure in the morning, relaxed, at the same spots each time. Fill any fields you track.</p>
          <div class="mb-3">
            <label class="form-label" for="m-date">Date</label>
            <input id="m-date" type="date" class="form-control" formControlName="date" [max]="today" [class.is-invalid]="form.controls.date.invalid && form.controls.date.touched" />
            <div class="invalid-feedback">Choose today or a past date.</div>
          </div>
          <div class="row g-2">
            @for (m of metrics; track m.key) {
              <div class="col-6">
                <label class="form-label" [for]="'m-' + m.key">{{ m.label }} ({{ m.unit }})</label>
                <input [id]="'m-' + m.key" type="number" step="0.1" inputmode="decimal" class="form-control" [formControlName]="m.key"
                       [class.is-invalid]="form.get(m.key)!.invalid && form.get(m.key)!.touched" />
                <div class="invalid-feedback">{{ m.min }}–{{ m.max }} {{ m.unit }}</div>
              </div>
            }
          </div>
          @if (form.errors?.['empty'] && form.touched) {
            <div class="small text-ember mt-2">Enter at least one measurement.</div>
          }
          <button type="submit" class="btn btn-primary w-100 mt-3">Save measurements</button>
        </form>
      </div>
      <div class="col-lg-8 d-flex flex-column gap-4">
        <div class="gg-card">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h2 class="h5 fw-bold mb-0">{{ current().label }} over time</h2>
            <div class="gg-chip-row-scroll" role="group" aria-label="Choose measurement">
              @for (m of metrics; track m.key) {
                <button type="button" class="gg-chip gg-chip-sm" [attr.aria-pressed]="metric() === m.key" (click)="metric.set(m.key)">{{ m.label }}</button>
              }
            </div>
          </div>
          @if (points().length > 1) {
            <gg-line-chart [data]="points()" [unit]="current().unit" tone="sky" [ariaLabel]="current().label + ' measurement trend'" />
          } @else {
            <gg-empty-state icon="bi-rulers" title="Not enough data" [message]="'Log ' + current().label.toLowerCase() + ' at least twice to see a trend.'" />
          }
        </div>
        <div class="gg-card">
          <h2 class="h5 fw-bold mb-3">History</h2>
          @if (rows().length) {
            <div class="table-responsive">
              <table class="table align-middle small mb-0">
                <thead>
                  <tr><th scope="col">Date</th>
                    @for (m of metrics; track m.key) { <th scope="col" class="text-end">{{ m.label }}</th> }
                    <th scope="col"><span class="visually-hidden">Actions</span></th></tr>
                </thead>
                <tbody>
                  @for (r of rows(); track r.entry.date) {
                    <tr>
                      <td class="text-nowrap">{{ shortDate(r.entry.date) }} @if (r.entry.sample) { <span class="gg-chip gg-chip-sm">sample</span> }</td>
                      @for (m of metrics; track m.key) {
                        <td class="text-end tabular text-nowrap">
                          @if (r.entry[m.key] != null) {
                            {{ r.entry[m.key] }}
                            @if (r.delta[m.key]; as d) { <span class="d-block small" [class.text-sky]="d < 0" [class.text-ember]="d > 0">{{ d > 0 ? '+' : '' }}{{ d }}</span> }
                          } @else { <span class="text-3">—</span> }
                        </td>
                      }
                      <td class="text-end"><button type="button" class="btn btn-ghost btn-icon btn-sm" (click)="remove(r.entry.date)" [attr.aria-label]="'Delete measurements from ' + shortDate(r.entry.date)"><i class="bi bi-trash" aria-hidden="true"></i></button></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          } @else {
            <p class="text-2 mb-0">No measurements yet.</p>
          }
        </div>
      </div>
    </div>
  `,
})
export class MeasurementsSectionComponent {
  private readonly progress = inject(ProgressService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly metrics = METRICS;
  protected readonly today = toIsoDate();
  protected readonly shortDate = formatShortDate;
  protected readonly metric = signal<MeasurementKey>('waist');
  protected readonly current = computed(() => METRICS.find((m) => m.key === this.metric())!);

  protected readonly form = this.fb.group(
    {
      date: this.fb.control(toIsoDate(), [Validators.required, notFuture]),
      ...Object.fromEntries(METRICS.map((m) => [m.key, this.fb.control<number | null>(null, [Validators.min(m.min), Validators.max(m.max)])])),
    },
    { validators: atLeastOne },
  );

  protected readonly points = computed<ChartPoint[]>(() =>
    this.progress
      .measurements()
      .filter((m) => m[this.metric()] != null)
      .map((m) => ({ label: formatShortDate(m.date), value: m[this.metric()]! })),
  );

  protected readonly rows = computed(() => {
    const list = this.progress.measurements();
    return list
      .map((entry, i) => {
        const delta: Partial<Record<MeasurementKey, number>> = {};
        const prev = list.slice(0, i).reverse();
        for (const m of METRICS) {
          const before = prev.find((p) => p[m.key] != null)?.[m.key];
          if (entry[m.key] != null && before != null) delta[m.key] = round(entry[m.key]! - before, 1);
        }
        return { entry, delta };
      })
      .reverse();
  });

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue() as Record<string, unknown>;
    const entry: MeasurementEntry = { date: raw['date'] as string };
    for (const m of METRICS) {
      const v = raw[m.key];
      if (v != null && v !== '') entry[m.key] = round(Number(v), 1);
    }
    this.progress.logMeasurement(entry);
    this.toast.success('Measurements saved');
    this.form.reset({ date: toIsoDate() });
  }

  protected remove(date: string): void {
    this.progress.deleteMeasurement(date);
    this.toast.info('Measurements deleted');
  }
}
