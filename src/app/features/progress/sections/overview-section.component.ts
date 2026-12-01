import { Component, computed, inject, output } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ChallengeService } from '../../../core/services/challenge.service';
import { ExerciseService } from '../../../core/services/exercise.service';
import { ProgressService } from '../../../core/services/progress.service';
import { TrackerService } from '../../../core/services/tracker.service';
import { formatShortDate, toIsoDate } from '../../../core/utils/date.utils';
import { round } from '../../../core/utils/id.utils';
import { ChartPoint, LineChartComponent } from '../../../shared/components/charts.components';
import { EmptyStateComponent, ProgressRingComponent, StatCardComponent } from '../../../shared/components/ui.components';

interface Report {
  label: string;
  rows: { label: string; unit: string; cur: number; prev: number }[];
}

interface Milestone {
  date: string;
  icon: string;
  title: string;
  detail: string;
  tone: 'lime' | 'ember' | 'sky' | 'violet';
}

@Component({
  selector: 'gg-overview-section',
  imports: [StatCardComponent, ProgressRingComponent, LineChartComponent, EmptyStateComponent, DecimalPipe],
  styles: `
    .delta { font-size: 0.8125rem; font-weight: 700; font-variant-numeric: tabular-nums; }
    .up { color: var(--gg-good); } .down { color: var(--gg-ember); } .flat { color: var(--gg-text-3); }
    .timeline { list-style: none; padding: 0; margin: 0; position: relative; }
    .timeline::before { content: ''; position: absolute; left: 1.05rem; top: 0.5rem; bottom: 0.5rem; width: 2px; background: var(--gg-border); }
    .timeline li { position: relative; display: flex; gap: 1rem; padding-bottom: 1.1rem; }
    .timeline .gg-icon-tile { position: relative; z-index: 1; }
  `,
  template: `
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg"><gg-stat-card icon="bi-speedometer" label="Current weight" [value]="progress.latestWeight()?.kg ?? '—'" [unit]="progress.latestWeight() ? 'kg' : ''" [hint]="progress.latestWeight() ? 'Logged ' + shortDate(progress.latestWeight()!.date) : 'No weigh-ins yet'" /></div>
      <div class="col-6 col-lg"><gg-stat-card icon="bi-arrow-down-up" tone="sky" label="30-day change" [value]="change()" [unit]="progress.monthlyChange() != null ? 'kg' : ''" /></div>
      <div class="col-6 col-lg"><gg-stat-card icon="bi-bullseye" tone="violet" label="Goal progress" [value]="progress.goalProgress() != null ? progress.goalProgress() + '%' : '—'" [hint]="progress.goal().targetWeightKg ? 'Target ' + progress.goal().targetWeightKg + ' kg' : 'Set a goal'" /></div>
      <div class="col-6 col-lg"><gg-stat-card icon="bi-check2-circle" label="Workouts" [value]="tracker.totalWorkouts()" /></div>
      <div class="col-12 col-lg"><gg-stat-card icon="bi-fire" tone="ember" label="Streak" [value]="tracker.streak()" unit="days" [hint]="'Best: ' + tracker.longestStreak() + ' days'" /></div>
    </div>

    <div class="row g-4">
      <div class="col-lg-8">
        <div class="gg-card h-100">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h2 class="h5 fw-bold mb-0">Body weight trend</h2>
            <button type="button" class="btn btn-sm btn-ghost" (click)="navigate.emit('weight')">Log weight <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></button>
          </div>
          @if (weightPoints().length > 1) {
            <gg-line-chart [data]="weightPoints()" unit="kg" [target]="progress.goal().targetWeightKg" ariaLabel="Body weight over time in kilograms" />
          } @else {
            <gg-empty-state icon="bi-graph-down" title="Not enough weigh-ins yet" message="Log at least two weights to see your trend — or load sample data to explore.">
              <button type="button" class="btn btn-primary btn-sm" (click)="navigate.emit('weight')">Log weight</button>
              <button type="button" class="btn btn-ghost btn-sm" (click)="loadSample.emit()">Load sample data</button>
            </gg-empty-state>
          }
        </div>
      </div>
      <div class="col-lg-4">
        <div class="gg-card h-100 text-center d-flex flex-column align-items-center justify-content-center">
          <h2 class="h5 fw-bold mb-3 align-self-start">Goal completion</h2>
          <gg-progress-ring [value]="progress.goalProgress() ?? 0" [size]="160" [stroke]="12" tone="violet" ariaLabel="Weight goal completion">
            <div class="gg-stat-value">{{ progress.goalProgress() ?? 0 }}%</div>
            <div class="small text-3">of weight goal</div>
          </gg-progress-ring>
          <p class="small text-2 mt-3 mb-2">
            @if (progress.goal().targetWeightKg != null) {
              {{ progress.goal().startWeightKg }} kg → {{ progress.goal().targetWeightKg }} kg
            } @else {
              Set a target weight to track completion.
            }
          </p>
          <button type="button" class="btn btn-sm btn-ghost" (click)="navigate.emit('weight')">{{ progress.goal().targetWeightKg != null ? 'Edit goal' : 'Set goal' }}</button>
        </div>
      </div>

      @for (r of reports(); track r.label) {
        <div class="col-md-6">
          <div class="gg-card h-100">
            <h2 class="h5 fw-bold mb-3">{{ r.label }}</h2>
            <div class="row g-3">
              @for (row of r.rows; track row.label) {
                <div class="col-6">
                  <div class="text-label">{{ row.label }}</div>
                  <div class="fs-4 fw-bold tabular">{{ row.cur | number: '1.0-0' }}<span class="fs-6 text-3 ms-1">{{ row.unit }}</span></div>
                  @let d = row.cur - row.prev;
                  <div class="delta" [class.up]="d > 0" [class.down]="d < 0" [class.flat]="d === 0">
                    <i class="bi" [class.bi-arrow-up-short]="d > 0" [class.bi-arrow-down-short]="d < 0" [class.bi-dash]="d === 0" aria-hidden="true"></i>
                    {{ d > 0 ? '+' : '' }}{{ d | number: '1.0-0' }} vs previous
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }

      <div class="col-12">
        <div class="gg-card">
          <h2 class="h5 fw-bold mb-4">Milestone timeline</h2>
          @if (milestones().length) {
            <ol class="timeline">
              @for (m of milestones(); track m.date + m.title) {
                <li>
                  <span class="gg-icon-tile sm" [class]="m.tone === 'lime' ? '' : m.tone"><i class="bi" [class]="m.icon" aria-hidden="true"></i></span>
                  <div>
                    <div class="fw-semibold">{{ m.title }}</div>
                    <div class="small text-3">{{ shortDate(m.date) }} · {{ m.detail }}</div>
                  </div>
                </li>
              }
            </ol>
          } @else {
            <p class="text-2 mb-0">Your milestones — first workout, personal records, weight goals and completed challenges — will appear here.</p>
          }
        </div>
      </div>
    </div>
  `,
})
export class OverviewSectionComponent {
  readonly navigate = output<string>();
  readonly loadSample = output<void>();
  protected readonly progress = inject(ProgressService);
  protected readonly tracker = inject(TrackerService);
  private readonly exercises = inject(ExerciseService);
  private readonly challenges = inject(ChallengeService);

  protected readonly shortDate = formatShortDate;

  protected readonly change = computed(() => {
    const c = this.progress.monthlyChange();
    return c == null ? '—' : `${c > 0 ? '+' : ''}${c}`;
  });

  protected readonly weightPoints = computed<ChartPoint[]>(() =>
    this.progress.weights().map((w) => ({ label: formatShortDate(w.date), value: w.kg, detail: formatShortDate(w.date) })),
  );

  protected readonly reports = computed<Report[]>(() => {
    const weeks = this.tracker.weeklyTotals(2);
    const [prevW, curW] = weeks;
    const month = (offset: number) => {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - offset + 1, 1);
      const list = this.tracker.history().filter((s) => {
        const t = new Date(s.startedAt);
        return t >= start && t < end;
      });
      return {
        sessions: list.length,
        minutes: Math.round(list.reduce((t, s) => t + s.durationSec, 0) / 60),
        volume: list.reduce((t, s) => t + s.volumeKg, 0),
        kcal: list.reduce((t, s) => t + s.caloriesEst, 0),
      };
    };
    const curM = month(0);
    const prevM = month(1);
    return [
      {
        label: 'This week vs last week',
        rows: [
          { label: 'Sessions', unit: '', cur: curW.sessions, prev: prevW.sessions },
          { label: 'Minutes', unit: 'min', cur: curW.minutes, prev: prevW.minutes },
          { label: 'Volume', unit: 'kg', cur: curW.volumeKg, prev: prevW.volumeKg },
          { label: 'Calories', unit: 'kcal', cur: curW.calories, prev: prevW.calories },
        ],
      },
      {
        label: 'This month vs last month',
        rows: [
          { label: 'Sessions', unit: '', cur: curM.sessions, prev: prevM.sessions },
          { label: 'Minutes', unit: 'min', cur: curM.minutes, prev: prevM.minutes },
          { label: 'Volume', unit: 'kg', cur: curM.volume, prev: prevM.volume },
          { label: 'Calories', unit: 'kcal', cur: curM.kcal, prev: prevM.kcal },
        ],
      },
    ];
  });

  protected readonly milestones = computed<Milestone[]>(() => {
    const list: Milestone[] = [];
    const history = this.tracker.history();
    const first = history.at(-1);
    if (first) list.push({ date: toIsoDate(new Date(first.startedAt)), icon: 'bi-rocket-takeoff', title: 'First workout logged', detail: first.name, tone: 'lime' });
    if (history.length >= 10) {
      const tenth = history[history.length - 10];
      list.push({ date: toIsoDate(new Date(tenth.startedAt)), icon: 'bi-10-circle', title: '10 workouts completed', detail: 'Consistency is building', tone: 'sky' });
    }
    for (const pr of this.tracker.personalRecords().slice(0, 4)) {
      list.push({ date: toIsoDate(new Date(pr.date)), icon: 'bi-trophy', title: `PR: ${this.exercises.find(pr.exerciseId)?.name ?? pr.exerciseId}`, detail: `${pr.weightKg} kg × ${pr.reps} (est. 1RM ${pr.est1Rm} kg)`, tone: 'ember' });
    }
    const weights = this.progress.weights();
    if (weights.length) {
      list.push({ date: weights[0].date, icon: 'bi-speedometer', title: 'First weigh-in', detail: `${weights[0].kg} kg`, tone: 'violet' });
      const start = weights[0].kg;
      let step = 1;
      for (const w of weights) {
        const diff = round(Math.abs(w.kg - start), 1);
        if (diff >= step * 2) {
          list.push({ date: w.date, icon: 'bi-graph-down-arrow', title: `${step * 2} kg ${w.kg < start ? 'lost' : 'gained'}`, detail: `${w.kg} kg`, tone: 'violet' });
          step++;
        }
      }
      const target = this.progress.goal().targetWeightKg;
      const startGoal = this.progress.goal().startWeightKg;
      if (target != null && startGoal != null) {
        const hit = weights.find((w) => (target < startGoal ? w.kg <= target : w.kg >= target));
        if (hit) list.push({ date: hit.date, icon: 'bi-bullseye', title: 'Weight goal reached', detail: `${hit.kg} kg`, tone: 'lime' });
      }
    }
    for (const c of this.challenges.completed()) {
      if (c.progress?.completedOn) list.push({ date: c.progress.completedOn, icon: c.challenge.badge.icon, title: `Completed ${c.challenge.name}`, detail: `Badge: ${c.challenge.badge.name}`, tone: 'lime' });
    }
    return list.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);
  });
}
