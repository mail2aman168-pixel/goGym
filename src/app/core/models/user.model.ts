import { Difficulty, FitnessGoal } from './common.model';

export type Sex = 'male' | 'female';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active';

export type ThemeMode = 'light' | 'dark' | 'system';

/** Stored locally on this device only (no account system yet). */
export interface UserProfile {
  name: string;
  age: number | null;
  sex: Sex | null;
  heightCm: number | null;
  weightKg: number | null;
  activityLevel: ActivityLevel;
  goal: FitnessGoal;
  level: Difficulty;
  /** Target training sessions per week. */
  weeklyTarget: number;
  /** Selected catalog plan the user is following. */
  activePlan: { planId: string; days: number; startedAt: string } | null;
}

export interface Reminder {
  id: string;
  label: string;
  /** 24h "HH:mm". */
  time: string;
  /** 0 = Monday … 6 = Sunday. */
  days: number[];
  enabled: boolean;
  type: 'workout' | 'water' | 'meal' | 'custom';
}
