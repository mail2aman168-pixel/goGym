import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ExerciseService } from '../../../core/services/exercise.service';
import { TrackerService } from '../../../core/services/tracker.service';
import { formatShortDate } from '../../../core/utils/date.utils';
import { round } from '../../../core/utils/id.utils';
import { BarChartComponent, ChartPoint, LineChartComponent } from '../../../shared/components/charts.components';
import { EmptyStateComponent, StatCardComponent } from '../../../shared/components/ui.components';
import { DurationPipe } from '../../../shared/pipes/pipes';
import { exerciseName } from '../../tracker/routine-utils';

type Metric = 'minutes' | 'sessions' | 'volumeKg';

const METRICS: { id: Metric; label: string; unit: string }[] = [
  { id: 'minutes', label: 'Minutes', unit: 'min' },
  { id: 'sessions', label: 'Sessions', unit: '' },
  { id: 'volumeKg', label: 'Volume', unit: 'kg' },
];

@Component({
  selector: 'gg-training-section',
  imports: [RouterLink, DecimalPipe, DurationPipe, BarChartComponent, LineChartComponent, EmptyStateComponent, StatCardComponent],
  template: `
    @if (!tracker.totalWorkouts()) {
      <div class="gg-card">
        <gg-empty-state icon="bi-bar-chart-line" title="No workouts logged yet" message="Finish a workout and your training volume, consistency and strength trends show up here.">
          <a routerLink="/tracker" class="btn btn-primary btn-sm">Go to tracker</a>
        </gg-empty-state>
      </div>
    } @else {
      <div class="row g-3 mb-4">
        <div class="col-6 col-lg-3"><gg-stat-card icon="bi-check2-circle" label="Workouts" [value]="tracker.totalWorkouts()" [hint]="tracker.thisWeekCount() + ' this week'" /></div>
        <div class="col-6 col-lg-3"><gg-stat-card icon="bi-stopwatch" tone="sky" label="Time trained" [value]="tracker.totalDurationSec() | duration" /></div>
        <div class="col-6 col-lg-3"><gg-stat-card icon="bi-box" tone="violet" label="Total volume" [value]="(tracker.totalVolumeKg() | number: '1.0-0') ?? '0'" unit="kg" /></div>
        <div class="col-6 col-lg-3"><gg-stat-card icon="bi-fire" tone="ember" label="Calories" [value]="(tracker.totalCalories() | number: '1.0-0') ?? '0'" unit="kcal" /></div>
      </div>

      <div class="row g-4">
        <div class="col-lg-7">
          <div class="gg-card h-100">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h2 class="h5 fw-bold mb-0">Last 8 weeks</h2>
              <div class="gg-segment" role="group" aria-label="Weekly metric">
                @for (m of metrics; track m.id) {
                  <button type="button" [attr.aria-pressed]="metric() === m.id" (click)="metric.set(m.id)">{{ m.label }}</button>
                }
              </div>
            </div>
            <gg-bar-chart [data]="weekly()" [unit]="metricUnit()" tone="sky" [highlightIndex]="7" [ariaLabel]="'Weekly ' + metricUnit() + ' for the last 8 weeks'" />
          </div>
        </div>

        <div class="col-lg-5">
          <div class="gg-card h-100">
            <h2 class="h5 fw-bold mb-3">Personal records</h2>
            @if (records().length) {
              <ul class="list-unstyled mb-0 d-flex flex-column gap-2">
                @for (r of records(); track r.exerciseId) {
                  <li class="d-flex justify-content-between align-items-center gap-2">
                    <span>
                      <span class="fw-semibold d-block">{{ r.name }}</span>
                      <span class="small text-3">{{ r.weightKg }} kg × {{ r.reps }} · {{ shortDate(r.date) }}</span>
                    </span>
                    <span class="gg-chip gg-chip-sm tabular">~{{ r.est1Rm | number: '1.0-1' }} kg 1RM</span>
                  </li>
                }
              </ul>
            } @else {
              <p class="text-2 mb-0">Log weighted sets to start tracking records.</p>
            }
          </div>
        </div>

        <div class="col-12">
          <div class="gg-card">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h2 class="h5 fw-bold mb-1">Strength trend</h2>
                <p class="small text-2 mb-0">{{ strengthText() }}</p>
              </div>
              @if (lifts().length) {
                <div>
                  <label class="visually-hidden" for="lift-select">Exercise</label>
                  <select id="lift-select" class="form-select" (change)="lift.set($any($event.target).value)">
                    @for (l of lifts(); track l.id) {
                      <option [value]="l.id" [selected]="l.id === selectedLift()">{{ l.name }}</option>
                    }
                  </select>
                </div>
              }
            </div>
            @if (strengthPoints().length > 1) {
              <gg-line-chart [data]="strengthPoints()" unit="kg" tone="violet" [height]="240" [ariaLabel]="'Estimated one-rep max over time for ' + selectedLiftName()" />
            } @else {
              <gg-empty-state icon="bi-graph-up-arrow" title="Not enough data yet" message="Log this exercise with weight in two or more sessions to see a strength trend." />
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class TrainingSectionComponent {
  protected readonly tracker = inject(TrackerService);
  private readonly catalog = inject(ExerciseService);
  protected readonly shortDate = formatShortDate;
  protected readonly metrics = METRICS;

  protected readonly metric = signal<Metric>('minutes');
  protected readonly lift = signal<string | null>(null);

  protected readonly metricUnit = computed(() => METRICS.find((m) => m.id === this.metric())!.unit);
  protected readonly weekly = computed<ChartPoint[]>(() =>
    this.tracker.weeklyTotals(8).map((w) => ({ label: w.label, value: w[this.metric()], detail: `Week of ${w.label}` })),
  );

  protected readonly records = computed(() =>
    this.tracker.personalRecords().slice(0, 6).map((r) => ({ ...r, name: exerciseName(r.exerciseId, this.catalog) })),
  );

  protected readonly lifts = computed(() => this.tracker.trackedLiftIds().map((id) => ({ id, name: exerciseName(id, this.catalog) })));
  protected readonly selectedLift = computed(() => {
    const ids = this.tracker.trackedLiftIds();
    const chosen = this.lift();
    return chosen && ids.includes(chosen) ? chosen : (ids[0] ?? null);
  });
  protected readonly selectedLiftName = computed(() => (this.selectedLift() ? exerciseName(this.selectedLift()!, this.catalog) : ''));

  private readonly strength = computed(() => (this.selectedLift() ? this.tracker.strengthHistory(this.selectedLift()!) : []));
  protected readonly strengthPoints = computed<ChartPoint[]>(() =>
    this.strength().map((p) => ({ label: formatShortDate(p.date), value: round(p.est1Rm, 1), detail: `${p.weightKg} kg × ${p.reps}` })),
  );

  protected readonly strengthText = computed(() => {
    const list = this.strength();
    if (!this.selectedLift()) return 'Estimated one-rep max (Epley) from your best set each session.';
    if (list.length < 2) return `Estimated one-rep max for ${this.selectedLiftName()}.`;
    const change = round(list.at(-1)!.est1Rm - list[0].est1Rm, 1);
    return `${this.selectedLiftName()}: ${change > 0 ? '+' : ''}${change} kg estimated 1RM across ${list.length} sessions.`;
  });
}
