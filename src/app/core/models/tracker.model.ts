import { IsoDateTime } from './common.model';

/** An exercise slot inside a user-created routine. */
export interface RoutineExercise {
  /** Unique within the routine (the same exercise may appear twice). */
  uid: string;
  exerciseId: string;
  sets: number;
  /** Target reps (or seconds for timed exercises). */
  reps: number;
  restSec: number;
  /** Optional starting weight in kg. */
  weightKg?: number;
}

export interface Routine {
  id: string;
  name: string;
  notes?: string;
  exercises: RoutineExercise[];
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
  /** Set when the routine was imported from a catalog plan session. */
  source?: { planId: string; sessionId: string };
}

/** Monday → Sunday. Each entry is a routine id or `null` (rest day). */
export type WeekSchedule = (string | null)[];

export interface SetLog {
  reps: number;
  weightKg: number;
  done: boolean;
}

export interface ExerciseLog {
  uid: string;
  exerciseId: string;
  targetReps: number;
  restSec: number;
  sets: SetLog[];
}

export interface WorkoutSession {
  id: string;
  routineId?: string;
  name: string;
  startedAt: IsoDateTime;
  endedAt?: IsoDateTime;
  /** Active training time in seconds (excludes paused time). */
  durationSec: number;
  exercises: ExerciseLog[];
  /** Estimated using exercise MET values and the user's body weight. */
  caloriesEst: number;
  /** Sum of reps × kg over completed sets. */
  volumeKg: number;
  notes?: string;
  /** True for entries created by "Load sample data". */
  sample?: boolean;
}

export interface ActiveSessionState {
  session: WorkoutSession;
  /** Epoch ms when the current running segment started; null when paused. */
  runningSince: number | null;
  /** Accumulated seconds before `runningSince`. */
  elapsedBefore: number;
  currentExerciseIndex: number;
}

export interface PersonalRecord {
  exerciseId: string;
  weightKg: number;
  reps: number;
  /** Estimated one-rep max (Epley). */
  est1Rm: number;
  date: IsoDateTime;
  sessionId: string;
}
