import { Injectable, computed, inject } from '@angular/core';
import { UserProfile } from '../models';
import { StorageService } from './storage.service';

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  age: null,
  sex: null,
  heightCm: null,
  weightKg: null,
  activityLevel: 'moderate',
  goal: 'general-fitness',
  level: 'beginner',
  weeklyTarget: 4,
  activePlan: null,
};

/** Assumed body weight for calorie estimates when the user hasn't entered one. */
export const FALLBACK_WEIGHT_KG = 70;

/**
 * Local user profile. There is no account system yet — everything is stored on this device.
 * API: GET/PUT /api/me/profile once authentication exists.
 */
@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly storage = inject(StorageService);

  readonly profile = this.storage.persisted<UserProfile>('profile', DEFAULT_PROFILE);
  readonly displayName = computed(() => this.profile().name.trim() || 'Athlete');
  readonly initials = computed(() =>
    this.displayName()
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
  );
  readonly weightForEstimates = computed(() => this.profile().weightKg ?? FALLBACK_WEIGHT_KG);
  readonly isComplete = computed(() => {
    const p = this.profile();
    return !!(p.age && p.sex && p.heightCm && p.weightKg);
  });

  update(patch: Partial<UserProfile>): void {
    this.profile.update((p) => ({ ...p, ...patch }));
  }

  followPlan(planId: string, days: number): void {
    this.update({ activePlan: { planId, days, startedAt: new Date().toISOString() } });
  }

  stopPlan(): void {
    this.update({ activePlan: null });
  }

  reset(): void {
    this.profile.set(DEFAULT_PROFILE);
  }
}
