import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Exercise, PlanExercise, PlanSession, WorkoutPlan } from '../../core/models';
import { DIFFICULTY_MAP } from '../../core/data/taxonomy';
import { ExerciseService } from '../../core/services/exercise.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { ProfileService } from '../../core/services/profile.service';
import { ToastService } from '../../core/services/toast.service';
import { TrackerService } from '../../core/services/tracker.service';
import { WorkoutPlanService } from '../../core/services/workout-plan.service';
import { PlanCardComponent } from '../../shared/components/cards.components';
import { ExerciseDemoComponent } from '../../shared/components/exercise-demo/exercise-demo.component';
import { DifficultyBadgeComponent, EmptyStateComponent, SectionHeaderComponent } from '../../shared/components/ui.components';
import { IconPipe, LabelPipe } from '../../shared/pipes/pipes';

interface SessionRow {
  item: PlanExercise;
  exercise: Exercise | undefined;
}

@Component({
  selector: 'gg-plan-detail-page',
  imports: [RouterLink, PlanCardComponent, ExerciseDemoComponent, DifficultyBadgeComponent, EmptyStateComponent, SectionHeaderComponent, LabelPipe, IconPipe],
  templateUrl: './plan-detail.page.html',
  styleUrl: './plan-detail.page.scss',
})
export class PlanDetailPage {
  readonly id = input.required<string>();

  private readonly plans = inject(WorkoutPlanService);
  private readonly exercises = inject(ExerciseService);
  private readonly tracker = inject(TrackerService);
  private readonly profile = inject(ProfileService);
  private readonly favorites = inject(FavoritesService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly plan = computed(() => this.plans.find(this.id()));
  protected readonly levelMeta = computed(() => (this.plan() ? DIFFICULTY_MAP[this.plan()!.level] : null));
  protected readonly dayOptions = computed(() => (this.plan() ? this.plans.trainingDayOptions(this.plan()!) : []));
  protected readonly days = signal(3);
  protected readonly openSession = signal<string | null>(null);

  protected readonly week = computed(() => (this.plan() ? this.plans.week(this.plan()!, this.days()) : []));
  protected readonly todayIndex = (new Date().getDay() + 6) % 7;

  protected readonly following = computed(() => {
    const a = this.profile.profile().activePlan;
    return !!a && a.planId === this.plan()?.id;
  });
  protected readonly followingDays = computed(() => (this.following() ? this.profile.profile().activePlan!.days : null));
  protected readonly saved = computed(() => !!this.plan() && this.favorites.planIds().includes(this.plan()!.id));
  protected readonly exerciseCount = computed(() => (this.plan() ? this.plans.totalExercises(this.plan()!) : 0));

  /** Sessions with resolved exercises (ExerciseService may not know every id yet). */
  protected readonly sessionRows = computed(() => {
    const p = this.plan();
    if (!p) return new Map<string, SessionRow[]>();
    return new Map(p.sessions.map((s) => [s.id, s.exercises.map((item) => ({ item, exercise: this.exercises.find(item.exerciseId) }))]));
  });

  /** Sessions used in the selected weekly layout, with how often each appears. */
  protected readonly sessionUsage = computed(() => {
    const counts = new Map<string, number>();
    for (const d of this.week()) if (d.session) counts.set(d.session.id, (counts.get(d.session.id) ?? 0) + 1);
    return counts;
  });

  protected readonly weeklySummary = computed(() => {
    const trainingDays = this.week().filter((d) => d.session);
    const minutes = trainingDays.reduce((t, d) => t + (d.session?.durationMin ?? 0), 0);
    const sets = trainingDays.reduce((t, d) => t + (d.session?.exercises.reduce((v, e) => v + e.sets, 0) ?? 0), 0);
    const muscles = new Set(trainingDays.flatMap((d) => d.session?.muscles ?? []));
    return { days: trainingDays.length, minutes, sets, rest: 7 - trainingDays.length, muscles: muscles.size };
  });

  protected readonly similar = computed(() => {
    const p = this.plan();
    if (!p) return [];
    return this.plans
      .all()
      .filter((o) => o.id !== p.id)
      .map((o) => ({ o, score: (o.level === p.level ? 2 : 0) + o.goals.filter((g) => p.goals.includes(g)).length }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.o.popularity - a.o.popularity)
      .slice(0, 3)
      .map((x) => x.o);
  });

  protected readonly equipmentAccessLabel = computed(
    () => ({ none: 'No equipment needed', minimal: 'Minimal equipment', 'full-gym': 'Full gym access' })[this.plan()?.equipmentAccess ?? 'none'],
  );

  constructor() {
    // Reset day selection + open session when navigating between plans.
    effect(() => {
      const p = this.plan();
      if (!p) return;
      untracked(() => {
        const active = this.profile.profile().activePlan;
        const options = this.plans.trainingDayOptions(p);
        this.days.set(active?.planId === p.id && options.includes(active.days) ? active.days : options[0]);
        this.openSession.set(p.sessions[0]?.id ?? null);
      });
    });
  }

  protected toggleSession(id: string): void {
    this.openSession.update((cur) => (cur === id ? null : id));
  }

  protected follow(): void {
    const p = this.plan();
    if (!p) return;
    this.profile.followPlan(p.id, this.days());
    this.tracker.applyPlanWeek(p, this.days());
    this.toast.success(`You're now following ${p.name} (${this.days()} days/week). Your schedule is ready.`);
    this.router.navigate(['/dashboard']);
  }

  protected stopFollowing(): void {
    this.profile.stopPlan();
    this.toast.info('You stopped following this plan. Your routines are kept in the tracker.');
  }

  protected toggleSave(): void {
    const p = this.plan();
    if (!p) return;
    const now = this.favorites.togglePlan(p.id);
    this.toast.show(now ? `${p.name} saved to your plans` : 'Removed from saved plans', now ? 'success' : 'info');
  }

  protected startSession(session: PlanSession): void {
    const p = this.plan();
    if (!p) return;
    if (this.tracker.active()) {
      this.toast.info('You already have a workout in progress — resuming it.');
      this.router.navigate(['/workout']);
      return;
    }
    const routine = this.tracker.importPlanSession(p, session);
    this.tracker.startSession(routine.id);
    this.router.navigate(['/workout']);
  }

  protected saveSession(session: PlanSession): void {
    const p = this.plan();
    if (!p) return;
    const routine = this.tracker.importPlanSession(p, session);
    this.toast.success(`"${routine.name}" is in your routines`, { label: 'Open', run: () => this.router.navigate(['/tracker']) });
  }

  protected restLabel(sec: number): string {
    if (!sec) return '—';
    return sec >= 60 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} min` : `${sec} s`;
  }

  protected sessionSets(s: PlanSession): number {
    return s.exercises.reduce((t, e) => t + e.sets, 0);
  }

  protected trackPlan(p: WorkoutPlan): string {
    return p.id;
  }
}
