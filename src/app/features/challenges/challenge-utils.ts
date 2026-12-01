import { Accent, Challenge } from '../../core/models';
import { ChallengeStatus } from '../../core/services/challenge.service';

export const CHALLENGE_CATEGORIES: { id: Challenge['category'] | 'all'; label: string; icon: string }[] = [
  { id: 'all', label: 'All', icon: 'bi-grid' },
  { id: 'strength', label: 'Strength', icon: 'bi-lightning-charge' },
  { id: 'fat-loss', label: 'Fat loss', icon: 'bi-fire' },
  { id: 'core', label: 'Core', icon: 'bi-grid-3x3' },
  { id: 'cardio', label: 'Cardio', icon: 'bi-heart-pulse' },
  { id: 'habit', label: 'Habit', icon: 'bi-check2-all' },
];

export const tileClass = (a: Accent): string => (a === 'lime' ? '' : a);

/** Today's day entry for a joined challenge. */
export function todayEntry(s: ChallengeStatus) {
  return s.currentDay ? s.challenge.days.find((d) => d.day === s.currentDay) : undefined;
}

/** Consecutive completed training days ending at today (or yesterday), skipping rest days. */
export function challengeStreak(s: ChallengeStatus): number {
  if (!s.progress || !s.currentDay) return 0;
  const done = new Set(s.progress.completedDays);
  let streak = 0;
  for (let d = s.currentDay; d >= 1; d--) {
    const entry = s.challenge.days.find((x) => x.day === d);
    if (entry?.rest) continue;
    if (done.has(d)) streak++;
    else if (d === s.currentDay) continue;
    else break;
  }
  return streak;
}
