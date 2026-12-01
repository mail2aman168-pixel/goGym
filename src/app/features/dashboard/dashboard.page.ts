import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { WEEKDAYS_LONG } from '../../core/data/taxonomy';
import { ExerciseService } from '../../core/services/exercise.service';
import { ProfileService } from '../../core/services/profile.service';
import { ProgressService } from '../../core/services/progress.service';
import { ToastService } from '../../core/services/toast.service';
import { TrackerService } from '../../core/services/tracker.service';
import { WorkoutPlanService } from '../../core/services/workout-plan.service';
import { addDays, toIsoDate, weekdayIndex } from '../../core/utils/date.utils';
import { BarChartComponent, ChartPoint } from '../../shared/components/charts.components';
import { EmptyStateComponent, ProgressRingComponent, StatCardComponent } from '../../shared/components/ui.components';
import { DurationPipe, LabelPipe } from '../../shared/pipes/pipes';
import { estimateRoutineMinutes, exerciseName, routineMuscles } from '../tracker/routine-utils';
import { TrackerNavComponent } from '../tracker/tracker-nav.component';

type TrendMetric = 'minutes' | 'sessions' | 'volumeKg';
type DayState = 'done' | 'pending' | 'missed' | 'rest' | 'today';

@Component({
  selector: 'gg-dashboard-page',
  imports: [RouterLink, DatePipe, DecimalPipe, StatCardComponent, ProgressRingComponent, EmptyStateComponent, BarChartComponent, DurationPipe, LabelPipe, TrackerNavComponent],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss',
})
export class DashboardPage {
  protected readonly tracker = inject(TrackerService);
  protected readonly profile = inject(ProfileService);
  protected readonly progress = inject(ProgressService);
  private readonly catalog = inject(ExerciseService);
  private readonly plans = inject(WorkoutPlanService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly metric = signal<TrendMetric>('minutes');
  protected readonly metrics: { id: TrendMetric; label: string; unit: string }[] = [
    { id: 'minutes', label: 'Minutes', unit: 'min' },
    { id: 'sessions', label: 'Workouts', unit: 'workouts' },
    { id: 'volumeKg', label: 'Volume', unit: 'kg' },
  ];

  protected readonly greeting = computed(() => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  });
  protected readonly today = new Date();

  protected readonly todayInfo = computed(() => {
    const r = this.tracker.todayRoutine();
    return r ? { routine: r, minutes: estimateRoutineMinutes(r.exercises, this.catalog), muscles: routineMuscles(r.exercises, this.catalog) } : null;
  });

  protected readonly activePlan = computed(() => {
    const ap = this.profile.profile().activePlan;
    const plan = ap ? this.plans.find(ap.planId) : undefined;
    return ap && plan ? { plan, days: ap.days } : null;
  });

  protected readonly weekChart = computed<ChartPoint[]>(() =>
    this.tracker.thisWeek().map((d) => ({ label: d.label, value: d.minutes, detail: `${d.sessions} workout${d.sessions === 1 ? '' : 's'} · ~${d.calories} kcal` })),
  );
  protected readonly todayChartIndex = computed(() => this.tracker.thisWeek().findIndex((d) => d.isToday));

  protected readonly trend = computed<ChartPoint[]>(() => {
    const m = this.metric();
    return this.tracker.weeklyTotals(8).map((w) => ({ label: w.label, value: w[m], detail: `Week of ${w.label}` }));
  });
  protected readonly trendUnit = computed(() => this.metrics.find((m) => m.id === this.metric())!.unit);

  protected readonly weekStrip = computed(() => {
    const sched = this.tracker.schedule();
    const todayIdx = weekdayIndex();
    return this.tracker.thisWeek().map((d, i) => {
      const routine = this.tracker.routineById(sched[i]);
      let state: DayState;
      if (d.sessions > 0) state = 'done';
      else if (!routine) state = 'rest';
      else if (i < todayIdx) state = 'missed';
      else if (i === todayIdx) state = 'today';
      else state = 'pending';
      return { ...d, dayName: WEEKDAYS_LONG[i], routine, state };
    });
  });

  protected readonly weekCounts = computed(() => {
    const strip = this.weekStrip();
    return {
      completed: strip.filter((d) => d.state === 'done').length,
      pending: strip.filter((d) => d.state === 'pending' || d.state === 'today').length,
      missed: strip.filter((d) => d.state === 'missed').length,
    };
  });

  protected readonly weeklyGoalPct = computed(() => Math.min(100, Math.round((this.tracker.thisWeekCount() / Math.max(1, this.profile.profile().weeklyTarget)) * 100)));

  protected readonly records = computed(() =>
    this.tracker.personalRecords().slice(0, 6).map((r) => ({ ...r, name: exerciseName(r.exerciseId, this.catalog) })),
  );

  protected readonly hasSchedule = computed(() => this.tracker.schedule().some(Boolean));

  protected readonly upcomingRest = computed(() => {
    const sched = this.tracker.schedule();
    if (!this.hasSchedule()) return [];
    return Array.from({ length: 7 }, (_, i) => addDays(new Date(), i + 1))
      .filter((d) => !sched[weekdayIndex(d)])
      .slice(0, 3);
  });

  protected readonly recent = computed(() => this.tracker.history().slice(0, 3));
  protected readonly hasHistory = computed(() => this.tracker.history().length > 0);
  protected readonly hasSample = computed(() => this.tracker.hasSampleData() || this.progress.hasSampleData());

  protected readonly recoveryTips = [
    'Go for a 20–30 minute easy walk to boost blood flow.',
    'Spend 10 minutes on mobility: hips, thoracic spine and shoulders.',
    'Prioritise 7–9 hours of sleep and hit your protein target.',
  ];

  protected start(routineId?: string): void {
    // Resumes the active session if one exists, otherwise starts a new one.
    if (!this.tracker.active()) this.tracker.startSession(routineId);
    this.router.navigate(['/workout']);
  }

  protected loadSample(): void {
    this.tracker.loadSampleData();
    this.progress.loadSampleData();
    this.toast.success('Sample data loaded — clear it any time');
  }

  protected clearSample(): void {
    this.tracker.clearSampleData();
    this.progress.clearSampleData();
    this.toast.info('Sample data cleared');
  }

  protected isToday(iso: string): boolean {
    return iso === toIsoDate();
  }

  protected setCount(s: { exercises: { sets: unknown[] }[] }): number {
    return s.exercises.reduce((t, e) => t + e.sets.length, 0);
  }
}
