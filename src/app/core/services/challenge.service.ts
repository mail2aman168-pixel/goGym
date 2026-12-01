import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Challenge, ChallengeProgress } from '../models';
import { CHALLENGES } from '../data/challenges.data';
import { daysBetween, fromIsoDate, toIsoDate } from '../utils/date.utils';
import { StorageService } from './storage.service';

export interface ChallengeStatus {
  challenge: Challenge;
  progress: ChallengeProgress | null;
  /** 1-based day number the user should be on today (null when not joined). */
  currentDay: number | null;
  completedCount: number;
  /** Training (non-rest) days completed / total training days. */
  pct: number;
  state: 'not-started' | 'active' | 'completed';
}

/** Challenge catalog (mock) + the user's local progress. API: /api/challenges, /api/me/challenges */
@Injectable({ providedIn: 'root' })
export class ChallengeService {
  private readonly storage = inject(StorageService);

  readonly all = signal<readonly Challenge[]>(CHALLENGES).asReadonly();
  readonly progress = this.storage.persisted<ChallengeProgress[]>('challenges.progress', []);

  readonly statuses = computed<ChallengeStatus[]>(() => this.all().map((c) => this.statusFor(c)));
  readonly active = computed(() => this.statuses().filter((s) => s.state === 'active'));
  readonly completed = computed(() => this.statuses().filter((s) => s.state === 'completed'));
  readonly earnedBadges = computed(() => this.completed().map((s) => ({ ...s.challenge.badge, challengeId: s.challenge.id, earnedOn: s.progress?.completedOn })));

  /** API: GET /api/challenges */
  getAll(): Observable<readonly Challenge[]> {
    return of(this.all());
  }

  find(id: string): Challenge | undefined {
    return this.all().find((c) => c.id === id);
  }

  status(id: string): ChallengeStatus | undefined {
    return this.statuses().find((s) => s.challenge.id === id);
  }

  private statusFor(challenge: Challenge): ChallengeStatus {
    const progress = this.progress().find((p) => p.challengeId === challenge.id) ?? null;
    const trainingDays = challenge.days.filter((d) => !d.rest).map((d) => d.day);
    const completedCount = progress ? progress.completedDays.filter((d) => trainingDays.includes(d)).length : 0;
    const pct = trainingDays.length ? Math.round((completedCount / trainingDays.length) * 100) : 0;
    const currentDay = progress ? Math.min(challenge.durationDays, daysBetween(fromIsoDate(progress.startedOn), new Date()) + 1) : null;
    const state = !progress ? 'not-started' : progress.completedOn ? 'completed' : 'active';
    return { challenge, progress, currentDay, completedCount, pct, state };
  }

  /** API: POST /api/me/challenges/:id/join */
  join(id: string): void {
    if (this.progress().some((p) => p.challengeId === id)) return;
    this.progress.update((list) => [...list, { challengeId: id, startedOn: toIsoDate(), completedDays: [] }]);
  }

  leave(id: string): void {
    this.progress.update((list) => list.filter((p) => p.challengeId !== id));
  }

  restart(id: string): void {
    this.progress.update((list) => list.map((p) => (p.challengeId === id ? { challengeId: id, startedOn: toIsoDate(), completedDays: [] } : p)));
  }

  /** Toggles a day's completion. Returns true when this action completed the whole challenge. */
  toggleDay(id: string, day: number): boolean {
    const challenge = this.find(id);
    if (!challenge) return false;
    let justCompleted = false;
    this.progress.update((list) =>
      list.map((p) => {
        if (p.challengeId !== id) return p;
        const has = p.completedDays.includes(day);
        const completedDays = has ? p.completedDays.filter((d) => d !== day) : [...p.completedDays, day].sort((a, b) => a - b);
        const allDone = challenge.days.filter((d) => !d.rest).every((d) => completedDays.includes(d.day));
        justCompleted = allDone && !p.completedOn;
        return { ...p, completedDays, completedOn: allDone ? (p.completedOn ?? toIsoDate()) : undefined };
      }),
    );
    return justCompleted;
  }

  clearAll(): void {
    this.progress.set([]);
  }
}
