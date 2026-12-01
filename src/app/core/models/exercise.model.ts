import { Difficulty, Equipment, MuscleGroup } from './common.model';

/**
 * Motion patterns rendered by the animated SVG demo (`gg-exercise-demo`).
 * Each pattern has keyframe poses in `shared/components/exercise-demo/motion-poses.ts`.
 */
export type MotionPattern =
  | 'squat'
  | 'bodyweight-squat'
  | 'front-squat'
  | 'sumo-squat'
  | 'lunge'
  | 'bulgarian-split-squat'
  | 'hinge'
  | 'good-morning'
  | 'swing'
  | 'glute-bridge'
  | 'push-up'
  | 'pike-push-up'
  | 'ab-wheel-rollout'
  | 'plank'
  | 'side-plank'
  | 'bench-press'
  | 'dumbbell-fly'
  | 'cable-crossover'
  | 'overhead-press'
  | 'lateral-raise'
  | 'rear-delt-fly'
  | 'face-pull'
  | 'jumping-jack'
  | 'jump-rope'
  | 'curl'
  | 'triceps-extension'
  | 'skull-crusher'
  | 'pushdown'
  | 'row'
  | 'rowing-machine'
  | 'pull-up'
  | 'lat-pulldown'
  | 'dead-hang'
  | 'dip'
  | 'crunch'
  | 'bicycle-crunch'
  | 'russian-twist'
  | 'dead-bug'
  | 'leg-raise'
  | 'hanging-leg-raise'
  | 'calf-raise'
  | 'shrug'
  | 'wrist-curl'
  | 'step-up'
  | 'jump'
  | 'box-jump'
  | 'mountain-climber'
  | 'burpee'
  | 'thruster'
  | 'power-clean'
  | 'stretch'
  | 'cat-cow'
  | 'run'
  | 'walk'
  | 'leg-press'
  | 'leg-extension'
  | 'leg-curl'
  | 'nordic-curl'
  | 'kickback'
  | 'superman'
  // Exercise-specific variations (so each exercise has its own accurate demo)
  | 'knee-push-up'
  | 'close-grip-bench-press'
  | 'incline-press'
  | 'machine-chest-press'
  | 'deadlift'
  | 'single-arm-row'
  | 'seated-cable-row'
  | 'inverted-row'
  | 'seated-press'
  | 'arnold-press'
  | 'hammer-curl'
  | 'preacher-curl'
  | 'chin-up'
  | 'bench-dip'
  | 'reverse-wrist-curl'
  | 'farmers-walk'
  | 'high-knees'
  | 'walking-lunge'
  | 'hip-flexor-stretch'
  | 'worlds-greatest-stretch'
  | 'thoracic-rotation'
  | 'goblet-squat'
  | 'seated-calf-raise'
  | 'hip-thrust'
  | 'cable-kickback';

/** Object held in the hands during the demo. */
export type DemoProp = 'none' | 'barbell' | 'dumbbell' | 'kettlebell';

/** Static environment drawn behind the figure. */
export type DemoScenery =
  | 'none' | 'floor' | 'bench' | 'incline-bench' | 'low-bench' | 'seat' | 'preacher'
  | 'pullup-bar' | 'dip-bars' | 'low-bar' | 'box' | 'cable' | 'low-cable' | 'cable-row' | 'treadmill';

export interface ExerciseDemo {
  motion: MotionPattern;
  /** Overrides the pattern's default prop. */
  prop?: DemoProp;
  /** Overrides the pattern's default scenery. */
  scenery?: DemoScenery;
}

/**
 * Optional real media (GIF or short looping video). When present it replaces the SVG demo.
 * Media is lazy-loaded only when the demo scrolls into view.
 */
export interface ExerciseMedia {
  type: 'video' | 'gif';
  src: string;
  poster?: string;
}

export interface SetRepRecommendation {
  /** e.g. "3–4" */
  sets: string;
  /** e.g. "8–12" or "30–45 s" */
  reps: string;
  /** e.g. "60–90 s" */
  rest: string;
}

export interface Exercise {
  id: string;
  name: string;
  primaryMuscle: MuscleGroup;
  /** Explicit primary targeted muscles when multiple are targeted (e.g. Squats: Quads + Glutes). Falls back to [primaryMuscle]. */
  primaryMuscles?: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  equipment: Equipment[];
  difficulty: Difficulty;
  mechanics: 'compound' | 'isolation';
  demo: ExerciseDemo;
  media?: ExerciseMedia;
  /** Audit and verification state for the demonstration video. */
  videoStatus?: 'verified' | 'flagged' | 'review';
  /** Optional review note if a video was flagged or replaced. */
  reviewNote?: string;
  /** One-line description shown on cards. */
  summary: string;
  startingPosition: string;
  steps: string[];
  recommendations: {
    beginner: SetRepRecommendation;
    intermediate: SetRepRecommendation;
    advanced: SetRepRecommendation;
  };
  commonMistakes: string[];
  safetyTips: string[];
  /** Rough energy cost used for calorie estimates (MET value). */
  met: number;
  /** Whether sets are measured in seconds instead of repetitions (planks, carries…). */
  timed?: boolean;
  /** Higher = shown first in "popular" sort. 1–100. */
  popularity: number;
  tags?: string[];
}
