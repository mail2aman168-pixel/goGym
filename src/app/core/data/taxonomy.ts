import { Accent, Difficulty, Equipment, FitnessGoal, LabeledOption, MuscleGroup } from '../models';

/** Display metadata for enumerations. Single source of truth for labels and icons (Bootstrap Icons). */

export const MUSCLE_GROUPS: readonly LabeledOption<MuscleGroup>[] = [
  { id: 'chest', label: 'Chest', icon: 'bi-shield-shaded' },
  { id: 'back', label: 'Back', icon: 'bi-arrows-collapse-vertical' },
  { id: 'shoulders', label: 'Shoulders', icon: 'bi-triangle' },
  { id: 'biceps', label: 'Biceps', icon: 'bi-lightning-charge' },
  { id: 'triceps', label: 'Triceps', icon: 'bi-lightning' },
  { id: 'forearms', label: 'Forearms', icon: 'bi-hand-index' },
  { id: 'core', label: 'Abs & Core', icon: 'bi-grid-3x3' },
  { id: 'quads', label: 'Quadriceps', icon: 'bi-chevron-double-up' },
  { id: 'hamstrings', label: 'Hamstrings', icon: 'bi-chevron-double-down' },
  { id: 'glutes', label: 'Glutes', icon: 'bi-circle-half' },
  { id: 'calves', label: 'Calves', icon: 'bi-caret-up' },
  { id: 'full-body', label: 'Full Body', icon: 'bi-person-arms-up' },
];

export const EQUIPMENT: readonly LabeledOption<Equipment>[] = [
  { id: 'bodyweight', label: 'Bodyweight', icon: 'bi-person' },
  { id: 'dumbbell', label: 'Dumbbells', icon: 'bi-dash-lg' },
  { id: 'barbell', label: 'Barbell', icon: 'bi-distribute-horizontal' },
  { id: 'kettlebell', label: 'Kettlebell', icon: 'bi-bag' },
  { id: 'cable', label: 'Cable', icon: 'bi-bezier2' },
  { id: 'machine', label: 'Machine', icon: 'bi-gear-wide-connected' },
  { id: 'resistance-band', label: 'Resistance band', icon: 'bi-infinity' },
  { id: 'pull-up-bar', label: 'Pull-up bar', icon: 'bi-dash-square' },
  { id: 'bench', label: 'Bench', icon: 'bi-layout-sidebar-inset' },
  { id: 'ez-bar', label: 'EZ bar', icon: 'bi-activity' },
  { id: 'box', label: 'Plyo box', icon: 'bi-box' },
  { id: 'dip-station', label: 'Dip station', icon: 'bi-align-middle' },
];

export const DIFFICULTIES: readonly (LabeledOption<Difficulty> & { accent: Accent; level: number })[] = [
  { id: 'beginner', label: 'Beginner', icon: 'bi-reception-1', accent: 'lime', level: 1, description: 'New to training or returning after a long break.' },
  { id: 'intermediate', label: 'Intermediate', icon: 'bi-reception-2', accent: 'sky', level: 2, description: '6+ months of consistent training with solid technique.' },
  { id: 'advanced', label: 'Advanced', icon: 'bi-reception-4', accent: 'ember', level: 3, description: '2+ years of structured training and recovery habits.' },
];

export const FITNESS_GOALS: readonly LabeledOption<FitnessGoal>[] = [
  { id: 'fat-loss', label: 'Lose fat', icon: 'bi-fire', description: 'Burn calories and lean out while keeping muscle.' },
  { id: 'muscle-gain', label: 'Build muscle', icon: 'bi-trophy', description: 'Add size with hypertrophy-focused training.' },
  { id: 'strength', label: 'Get stronger', icon: 'bi-lightning-charge', description: 'Move heavier weights on the big lifts.' },
  { id: 'endurance', label: 'Endurance', icon: 'bi-heart-pulse', description: 'Boost stamina and cardiovascular fitness.' },
  { id: 'general-fitness', label: 'Stay fit', icon: 'bi-emoji-smile', description: 'Feel better, move better, stay consistent.' },
  { id: 'mobility', label: 'Mobility', icon: 'bi-universal-access', description: 'Improve flexibility and joint health.' },
  { id: 'athletic', label: 'Athletic', icon: 'bi-stopwatch', description: 'Power, speed and agility for sport.' },
];

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export const WEEKDAYS_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

const byId = <T extends string>(list: readonly LabeledOption<T>[]) =>
  Object.fromEntries(list.map((o) => [o.id, o])) as Record<T, LabeledOption<T>>;

export const MUSCLE_MAP = byId(MUSCLE_GROUPS);
export const EQUIPMENT_MAP = byId(EQUIPMENT);
export const GOAL_MAP = byId(FITNESS_GOALS);
export const DIFFICULTY_MAP = byId(DIFFICULTIES) as Record<Difficulty, (typeof DIFFICULTIES)[number]>;
