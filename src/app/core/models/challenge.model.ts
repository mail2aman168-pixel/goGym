import { Accent, Difficulty, IsoDate } from './common.model';

export interface ChallengeDay {
  day: number;
  /** Human target, e.g. "40 push-ups" or "Rest". */
  target: string;
  /** Numeric amount for totals; 0 on rest days. */
  amount: number;
  rest?: boolean;
}

export interface Challenge {
  id: string;
  name: string;
  tagline: string;
  description: string;
  durationDays: number;
  difficulty: Difficulty;
  category: 'strength' | 'fat-loss' | 'core' | 'cardio' | 'habit';
  unit: string;
  icon: string;
  accent: Accent;
  days: ChallengeDay[];
  tips: string[];
  badge: { name: string; icon: string };
}

/** Per-user progress for a joined challenge (persisted locally). */
export interface ChallengeProgress {
  challengeId: string;
  startedOn: IsoDate;
  completedDays: number[];
  completedOn?: IsoDate;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedOn?: IsoDate;
}
