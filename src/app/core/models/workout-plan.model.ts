import { Accent, Difficulty, Equipment, FitnessGoal, MuscleGroup } from './common.model';

export interface PlanExercise {
  exerciseId: string;
  sets: number;
  /** Reps per set, e.g. "8-10", "12", "AMRAP", "30 s". */
  reps: string;
  restSec: number;
  notes?: string;
}

/** One training day template (e.g. "Push A", "Full Body B"). */
export interface PlanSession {
  id: string;
  name: string;
  focus: string;
  muscles: MuscleGroup[];
  durationMin: number;
  warmup: string;
  cooldown: string;
  exercises: PlanExercise[];
}

/**
 * A weekly layout for a given number of training days.
 * `schedule` has exactly 7 entries (Mon → Sun); each is a session id or `null` for rest.
 */
export interface WeeklyTemplate {
  days: number;
  schedule: (string | null)[];
}

export interface WorkoutPlan {
  id: string;
  name: string;
  tagline: string;
  description: string;
  level: Difficulty;
  goals: FitnessGoal[];
  targetMuscles: MuscleGroup[];
  /** Typical session length in minutes. */
  sessionDurationMin: number;
  /** 1 (easy) – 5 (very hard). */
  intensity: 1 | 2 | 3 | 4 | 5;
  equipment: Equipment[];
  equipmentAccess: 'none' | 'minimal' | 'full-gym';
  durationWeeks: number;
  sessions: PlanSession[];
  /** One template per supported training-days option, e.g. 3, 4 and 5 days. */
  weeklyTemplates: WeeklyTemplate[];
  instructions: string[];
  recovery: string[];
  progression: string;
  accent: Accent;
  popularity: number;
  featured?: boolean;
}

export interface PlanFilters {
  query: string;
  level: Difficulty | 'all';
  goal: FitnessGoal | 'all';
  maxDuration: number | null;
  equipment: WorkoutPlan['equipmentAccess'] | 'all';
  days: number | null;
}
