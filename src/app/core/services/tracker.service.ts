import { Injectable, computed, inject, signal } from '@angular/core';
import {
  ActiveSessionState,
  ExerciseLog,
  PersonalRecord,
  PlanSession,
  Routine,
  RoutineExercise,
  WeekSchedule,
  WorkoutPlan,
  WorkoutSession,
} from '../models';
import { addDays, startOfWeek, toIsoDate, weekdayIndex } from '../utils/date.utils';
import { caloriesFromMet, epley1Rm } from '../utils/fitness-math';
import { round, uid } from '../utils/id.utils';
import { ExerciseService } from './exercise.service';
import { ProfileService } from './profile.service';
import { StorageService } from './storage.service';

const EMPTY_WEEK: WeekSchedule = [null, null, null, null, null, null, null];

export interface DayActivity {
  date: string;
  label: string;
  minutes: number;
  sessions: number;
  calories: number;
  isToday: boolean;
}

/** Parses plan rep strings like "8-12", "12", "30 s", "AMRAP" into a numeric target. */
export function parseRepTarget(reps: string): number {
  const nums = reps.match(/\d+/g)?.map(Number) ?? [];
  if (!nums.length) return 10;
  return nums.length > 1 ? Math.round((nums[0] + nums[1]) / 2) : nums[0];
}

/**
 * Workout routines, weekly schedule, live session and history — persisted on this device.
 * Methods are synchronous today; each maps to a future endpoint noted in its doc comment.
 */
@Injectable({ providedIn: 'root' })
export class TrackerService {
  private readonly storage = inject(StorageService);
  private readonly exercises = inject(ExerciseService);
  private readonly profile = inject(ProfileService);

  readonly routines = this.storage.persisted<Routine[]>('tracker.routines', []);
  readonly schedule = this.storage.persisted<WeekSchedule>('tracker.schedule', EMPTY_WEEK);
  /** Newest first. */
  readonly history = this.storage.persisted<WorkoutSession[]>('tracker.history', []);
  readonly active = this.storage.persisted<ActiveSessionState | null>('tracker.active', null);

  /** Ticks once per second while a session is running (drives timers without zone.js). */
  private readonly now = signal(Date.now());

  constructor() {
    setInterval(() => {
      if (this.active()?.runningSince) this.now.set(Date.now());
    }, 1000);
  }

  // ---------- Derived state ----------
  readonly hasSampleData = computed(() => this.history().some((s) => s.sample));
  readonly totalWorkouts = computed(() => this.history().length);
  readonly totalDurationSec = computed(() => this.history().reduce((t, s) => t + s.durationSec, 0));
  readonly totalCalories = computed(() => this.history().reduce((t, s) => t + s.caloriesEst, 0));
  readonly totalVolumeKg = computed(() => this.history().reduce((t, s) => t + s.volumeKg, 0));

  readonly todayIndex = computed(() => weekdayIndex(new Date(this.now())));
  readonly todayRoutine = computed(() => this.routineById(this.schedule()[this.todayIndex()]));
  readonly isRestDayToday = computed(() => this.routines().length > 0 && !this.schedule()[this.todayIndex()]);

  readonly workedOutToday = computed(() => {
    const today = toIsoDate();
    return this.history().some((s) => toIsoDate(new Date(s.startedAt)) === today);
  });

  /** Sessions per local date. */
  private readonly byDate = computed(() => {
    const map = new Map<string, WorkoutSession[]>();
    for (const s of this.history()) {
      const d = toIsoDate(new Date(s.startedAt));
      map.set(d, [...(map.get(d) ?? []), s]);
    }
    return map;
  });

  /**
   * Consecutive-day streak. Scheduled rest days don't break it, and today doesn't break it
   * until the day is over.
   */
  readonly streak = computed(() => {
    const map = this.byDate();
    const sched = this.schedule();
    const hasSchedule = sched.some(Boolean);
    let streak = 0;
    let day = new Date();
    for (let i = 0; i < 400; i++) {
      const iso = toIsoDate(day);
      if (map.has(iso)) streak++;
      else if (i === 0) {
        /* today still open */
      } else if (hasSchedule && !sched[weekdayIndex(day)]) {
        /* planned rest day */
      } else break;
      day = addDays(day, -1);
    }
    return streak;
  });

  readonly longestStreak = computed(() => {
    const dates = [...this.byDate().keys()].sort();
    let best = 0;
    let run = 0;
    let prev: Date | null = null;
    for (const iso of dates) {
      const d = new Date(iso);
      run = prev && Math.round((d.getTime() - prev.getTime()) / 86_400_000) === 1 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = d;
    }
    return best;
  });

  /** Mon → Sun of the current week. */
  readonly thisWeek = computed<DayActivity[]>(() => this.weekActivity(0));

  readonly thisWeekCount = computed(() => this.thisWeek().reduce((t, d) => t + d.sessions, 0));

  /** Best estimated 1RM per exercise. */
  readonly personalRecords = computed<PersonalRecord[]>(() => {
    const best = new Map<string, PersonalRecord>();
    for (const s of this.history()) {
      for (const ex of s.exercises) {
        for (const set of ex.sets) {
          if (!set.done || set.weightKg <= 0 || set.reps <= 0) continue;
          const est = epley1Rm(set.weightKg, set.reps);
          const cur = best.get(ex.exerciseId);
          if (!cur || est > cur.est1Rm) {
            best.set(ex.exerciseId, { exerciseId: ex.exerciseId, weightKg: set.weightKg, reps: set.reps, est1Rm: est, date: s.startedAt, sessionId: s.id });
          }
        }
      }
    }
    return [...best.values()].sort((a, b) => b.est1Rm - a.est1Rm);
  });

  /** Live elapsed seconds of the active session. */
  readonly activeElapsedSec = computed(() => {
    const a = this.active();
    if (!a) return 0;
    const running = a.runningSince ? Math.floor((this.now() - a.runningSince) / 1000) : 0;
    return a.elapsedBefore + Math.max(0, running);
  });

  readonly activeProgress = computed(() => {
    const a = this.active();
    if (!a) return { done: 0, total: 0, pct: 0 };
    const sets = a.session.exercises.flatMap((e) => e.sets);
    const done = sets.filter((s) => s.done).length;
    return { done, total: sets.length, pct: sets.length ? Math.round((done / sets.length) * 100) : 0 };
  });

  // ---------- Queries ----------
  routineById(id: string | null | undefined): Routine | undefined {
    return id ? this.routines().find((r) => r.id === id) : undefined;
  }

  sessionById(id: string): WorkoutSession | undefined {
    return this.history().find((s) => s.id === id);
  }

  /** Activity for the week `weeksAgo` weeks before the current one. */
  weekActivity(weeksAgo: number): DayActivity[] {
    const start = addDays(startOfWeek(), -7 * weeksAgo);
    const today = toIsoDate();
    const map = this.byDate();
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i);
      const iso = toIsoDate(d);
      const list = map.get(iso) ?? [];
      return {
        date: iso,
        label: d.toLocaleDateString(undefined, { weekday: 'short' }),
        minutes: Math.round(list.reduce((t, s) => t + s.durationSec, 0) / 60),
        sessions: list.length,
        calories: list.reduce((t, s) => t + s.caloriesEst, 0),
        isToday: iso === today,
      };
    });
  }

  /** Totals for each of the last `weeks` weeks (oldest first). */
  weeklyTotals(weeks = 8): { label: string; weekStart: string; minutes: number; sessions: number; volumeKg: number; calories: number }[] {
    return Array.from({ length: weeks }, (_, i) => {
      const ago = weeks - 1 - i;
      const days = this.weekActivity(ago);
      const start = addDays(startOfWeek(), -7 * ago);
      const end = addDays(start, 7);
      const sessions = this.history().filter((s) => {
        const t = new Date(s.startedAt);
        return t >= start && t < end;
      });
      return {
        label: start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        weekStart: toIsoDate(start),
        minutes: days.reduce((t, d) => t + d.minutes, 0),
        sessions: sessions.length,
        volumeKg: Math.round(sessions.reduce((t, s) => t + s.volumeKg, 0)),
        calories: days.reduce((t, d) => t + d.calories, 0),
      };
    });
  }

  /** Best set (by est. 1RM) per session for one exercise — oldest first. */
  strengthHistory(exerciseId: string): { date: string; est1Rm: number; weightKg: number; reps: number }[] {
    const points: { date: string; est1Rm: number; weightKg: number; reps: number }[] = [];
    for (const s of [...this.history()].reverse()) {
      const log = s.exercises.find((e) => e.exerciseId === exerciseId);
      if (!log) continue;
      let best: (typeof points)[number] | null = null;
      for (const set of log.sets) {
        if (!set.done || set.weightKg <= 0) continue;
        const est = epley1Rm(set.weightKg, set.reps);
        if (!best || est > best.est1Rm) best = { date: s.startedAt, est1Rm: est, weightKg: set.weightKg, reps: set.reps };
      }
      if (best) points.push(best);
    }
    return points;
  }

  /** Exercise ids that appear in history with weights (for strength charts). */
  readonly trackedLiftIds = computed(() => this.personalRecords().map((p) => p.exerciseId));

  // ---------- Routines ----------
  /** API: POST /api/me/routines */
  createRoutine(name: string, exercises: RoutineExercise[] = [], notes?: string): Routine {
    const now = new Date().toISOString();
    const routine: Routine = { id: uid('r'), name: name.trim() || 'New routine', notes, exercises, createdAt: now, updatedAt: now };
    this.routines.update((list) => [routine, ...list]);
    return routine;
  }

  /** API: PUT /api/me/routines/:id */
  saveRoutine(routine: Routine): void {
    const updated = { ...routine, updatedAt: new Date().toISOString() };
    this.routines.update((list) => (list.some((r) => r.id === routine.id) ? list.map((r) => (r.id === routine.id ? updated : r)) : [updated, ...list]));
  }

  /** API: DELETE /api/me/routines/:id */
  deleteRoutine(id: string): void {
    this.routines.update((list) => list.filter((r) => r.id !== id));
    this.schedule.update((week) => week.map((d) => (d === id ? null : d)));
  }

  duplicateRoutine(id: string): Routine | undefined {
    const src = this.routineById(id);
    if (!src) return undefined;
    return this.createRoutine(
      `${src.name} (copy)`,
      src.exercises.map((e) => ({ ...e, uid: uid('x') })),
      src.notes,
    );
  }

  newRoutineExercise(exerciseId: string, sets = 3, reps = 10, restSec = 90): RoutineExercise {
    return { uid: uid('x'), exerciseId, sets, reps, restSec };
  }

  /** Converts a catalog plan session into an editable routine. */
  importPlanSession(plan: WorkoutPlan, session: PlanSession): Routine {
    const existing = this.routines().find((r) => r.source?.planId === plan.id && r.source.sessionId === session.id);
    if (existing) return existing;
    const routine = this.createRoutine(
      `${plan.name} · ${session.name}`,
      session.exercises.map((e) => this.newRoutineExercise(e.exerciseId, e.sets, parseRepTarget(e.reps), e.restSec)),
      session.focus,
    );
    const withSource = { ...routine, source: { planId: plan.id, sessionId: session.id } };
    this.saveRoutine(withSource);
    return withSource;
  }

  /** Imports every session of a plan and maps them onto the weekly schedule. */
  applyPlanWeek(plan: WorkoutPlan, days: number): void {
    const template = plan.weeklyTemplates.find((t) => t.days === days) ?? plan.weeklyTemplates[0];
    if (!template) return;
    const routineBySession = new Map(plan.sessions.map((s) => [s.id, this.importPlanSession(plan, s).id]));
    this.schedule.set(template.schedule.map((sid) => (sid ? (routineBySession.get(sid) ?? null) : null)));
  }

  setScheduleDay(dayIndex: number, routineId: string | null): void {
    this.schedule.update((week) => week.map((d, i) => (i === dayIndex ? routineId : d)));
  }

  clearSchedule(): void {
    this.schedule.set(EMPTY_WEEK);
  }

  // ---------- Live session ----------
  /** Starts a session from a routine (or an empty ad-hoc session). Returns false if one is already active. */
  startSession(routineId?: string): boolean {
    if (this.active()) return false;
    const routine = this.routineById(routineId);
    const exercises: ExerciseLog[] = (routine?.exercises ?? []).map((e) => this.logFor(e));
    const session: WorkoutSession = {
      id: uid('s'),
      routineId: routine?.id,
      name: routine?.name ?? 'Quick workout',
      startedAt: new Date().toISOString(),
      durationSec: 0,
      exercises,
      caloriesEst: 0,
      volumeKg: 0,
    };
    this.now.set(Date.now());
    this.active.set({ session, runningSince: Date.now(), elapsedBefore: 0, currentExerciseIndex: 0 });
    return true;
  }

  private logFor(e: RoutineExercise): ExerciseLog {
    const lastWeight = e.weightKg ?? this.lastWeightFor(e.exerciseId) ?? 0;
    return {
      uid: e.uid,
      exerciseId: e.exerciseId,
      targetReps: e.reps,
      restSec: e.restSec,
      sets: Array.from({ length: e.sets }, () => ({ reps: e.reps, weightKg: lastWeight, done: false })),
    };
  }

  /** Most recent working weight used for an exercise (pre-fills the next session). */
  lastWeightFor(exerciseId: string): number | undefined {
    for (const s of this.history()) {
      const log = s.exercises.find((e) => e.exerciseId === exerciseId);
      const set = log?.sets.filter((x) => x.done && x.weightKg > 0).at(-1);
      if (set) return set.weightKg;
    }
    return undefined;
  }

  private patchActive(fn: (s: ActiveSessionState) => ActiveSessionState): void {
    const a = this.active();
    if (a) this.active.set(fn(a));
  }

  private patchExercises(fn: (list: ExerciseLog[]) => ExerciseLog[]): void {
    this.patchActive((a) => ({ ...a, session: { ...a.session, exercises: fn(a.session.exercises) } }));
  }

  setCurrentExercise(index: number): void {
    this.patchActive((a) => ({ ...a, currentExerciseIndex: Math.max(0, Math.min(index, a.session.exercises.length - 1)) }));
  }

  updateSet(exIndex: number, setIndex: number, patch: Partial<ExerciseLog['sets'][number]>): void {
    this.patchExercises((list) =>
      list.map((ex, i) => (i !== exIndex ? ex : { ...ex, sets: ex.sets.map((s, j) => (j === setIndex ? { ...s, ...patch } : s)) })),
    );
  }

  addSet(exIndex: number): void {
    this.patchExercises((list) =>
      list.map((ex, i) => {
        if (i !== exIndex) return ex;
        const last = ex.sets.at(-1) ?? { reps: ex.targetReps, weightKg: 0, done: false };
        return { ...ex, sets: [...ex.sets, { ...last, done: false }] };
      }),
    );
  }

  removeSet(exIndex: number, setIndex: number): void {
    this.patchExercises((list) => list.map((ex, i) => (i !== exIndex ? ex : { ...ex, sets: ex.sets.filter((_, j) => j !== setIndex) })));
  }

  addExerciseToActive(exerciseId: string, sets = 3, reps = 10, restSec = 90): void {
    this.patchExercises((list) => [...list, this.logFor(this.newRoutineExercise(exerciseId, sets, reps, restSec))]);
  }

  removeExerciseFromActive(exIndex: number): void {
    this.patchExercises((list) => list.filter((_, i) => i !== exIndex));
    this.patchActive((a) => ({ ...a, currentExerciseIndex: Math.min(a.currentExerciseIndex, Math.max(0, a.session.exercises.length - 1)) }));
  }

  pause(): void {
    this.patchActive((a) =>
      a.runningSince ? { ...a, elapsedBefore: a.elapsedBefore + Math.floor((Date.now() - a.runningSince) / 1000), runningSince: null } : a,
    );
  }

  resume(): void {
    this.now.set(Date.now());
    this.patchActive((a) => (a.runningSince ? a : { ...a, runningSince: Date.now() }));
  }

  /**
   * Completes the active session and stores it in history.
   * API: POST /api/me/sessions
   * @returns the saved session and any personal records it set.
   */
  finishSession(notes?: string): { session: WorkoutSession; newRecords: PersonalRecord[] } | null {
    const a = this.active();
    if (!a) return null;
    const prevRecords = new Map(this.personalRecords().map((p) => [p.exerciseId, p.est1Rm]));
    const durationSec = this.activeElapsedSec();
    const exercises = a.session.exercises
      .map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) }))
      .filter((e) => e.sets.length > 0);
    const session: WorkoutSession = {
      ...a.session,
      exercises,
      endedAt: new Date().toISOString(),
      durationSec,
      notes: notes?.trim() || undefined,
      volumeKg: Math.round(exercises.reduce((t, e) => t + e.sets.reduce((v, s) => v + s.reps * s.weightKg, 0), 0)),
      caloriesEst: this.estimateCalories(exercises, durationSec),
    };
    this.history.update((list) => [session, ...list]);
    this.active.set(null);

    const newRecords = this.personalRecords().filter((p) => p.sessionId === session.id && (prevRecords.get(p.exerciseId) ?? 0) < p.est1Rm);
    return { session, newRecords };
  }

  discardSession(): void {
    this.active.set(null);
  }

  /** API: DELETE /api/me/sessions/:id */
  deleteSession(id: string): void {
    this.history.update((list) => list.filter((s) => s.id !== id));
  }

  private estimateCalories(exercises: ExerciseLog[], durationSec: number): number {
    const sets = exercises.flatMap((e) => e.sets.map(() => this.exercises.find(e.exerciseId)?.met ?? 5));
    const avgMet = sets.length ? sets.reduce((t, m) => t + m, 0) / sets.length : 4;
    return caloriesFromMet(avgMet, this.profile.weightForEstimates(), durationSec / 60);
  }

  // ---------- Sample data ----------
  /**
   * Fills the last six weeks with clearly-flagged sample sessions so the dashboard and
   * charts can be explored before real data exists. Removable via `clearSampleData()`.
   */
  loadSampleData(): void {
    const plan: { name: string; lifts: [string, number, number][] }[] = [
      { name: 'Push day', lifts: [['barbell-bench-press', 60, 8], ['overhead-press', 37.5, 8], ['incline-dumbbell-press', 22, 10], ['triceps-pushdown', 25, 12]] },
      { name: 'Pull day', lifts: [['deadlift', 100, 5], ['barbell-row', 55, 8], ['lat-pulldown', 50, 10], ['dumbbell-curl', 12, 12]] },
      { name: 'Leg day', lifts: [['back-squat', 80, 6], ['romanian-deadlift', 70, 8], ['walking-lunge', 16, 10], ['standing-calf-raise', 40, 15]] },
    ];
    const known = (id: string) => !!this.exercises.find(id);
    const sessions: WorkoutSession[] = [];
    const today = new Date();
    const trainingOffsets = [0, 2, 4, 5]; // Mon, Wed, Fri, Sat pattern
    let k = 0;
    for (let w = 5; w >= 0; w--) {
      const weekStart = addDays(startOfWeek(today), -7 * w);
      for (const off of trainingOffsets) {
        const day = addDays(weekStart, off);
        if (day > today || (w === 0 && toIsoDate(day) === toIsoDate(today))) continue;
        if ((w + off) % 7 === 3) continue; // a few realistic skipped days
        const tpl = plan[k++ % plan.length];
        const progression = 1 + (5 - w) * 0.025;
        day.setHours(18, 15, 0, 0);
        const exercises: ExerciseLog[] = tpl.lifts
          .filter(([id]) => known(id))
          .map(([id, kg, reps]) => {
            const weight = round((kg * progression) / 2.5, 0) * 2.5;
            return { uid: uid('x'), exerciseId: id, targetReps: reps, restSec: 90, sets: Array.from({ length: 3 }, (_, i) => ({ reps: reps - (i === 2 ? 1 : 0), weightKg: weight, done: true })) };
          });
        const durationSec = (48 + ((w * 7 + off) % 4) * 6) * 60;
        sessions.push({
          id: uid('s'),
          name: tpl.name,
          startedAt: day.toISOString(),
          endedAt: new Date(day.getTime() + durationSec * 1000).toISOString(),
          durationSec,
          exercises,
          volumeKg: Math.round(exercises.reduce((t, e) => t + e.sets.reduce((v, s) => v + s.reps * s.weightKg, 0), 0)),
          caloriesEst: this.estimateCalories(exercises, durationSec),
          sample: true,
        });
      }
    }
    this.history.update((list) => [...list, ...sessions].sort((a, b) => b.startedAt.localeCompare(a.startedAt)));
  }

  clearSampleData(): void {
    this.history.update((list) => list.filter((s) => !s.sample));
  }

  clearAll(): void {
    this.routines.set([]);
    this.schedule.set(EMPTY_WEEK);
    this.history.set([]);
    this.active.set(null);
  }
}
