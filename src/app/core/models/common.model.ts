/** Shared domain primitives used across every GoGym feature. */

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'core'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'full-body';

export type Equipment =
  | 'bodyweight'
  | 'dumbbell'
  | 'barbell'
  | 'kettlebell'
  | 'cable'
  | 'machine'
  | 'resistance-band'
  | 'pull-up-bar'
  | 'bench'
  | 'ez-bar'
  | 'box'
  | 'dip-station';

export type FitnessGoal =
  | 'fat-loss'
  | 'muscle-gain'
  | 'strength'
  | 'endurance'
  | 'general-fitness'
  | 'mobility'
  | 'athletic';

/** Visual accent token used by cards/badges. Maps to --gg-* CSS custom properties. */
export type Accent = 'lime' | 'ember' | 'sky' | 'violet';

/** ISO date string, `YYYY-MM-DD`. */
export type IsoDate = string;
/** ISO date-time string. */
export type IsoDateTime = string;

export interface LabeledOption<T extends string = string> {
  id: T;
  label: string;
  icon?: string;
  description?: string;
}
