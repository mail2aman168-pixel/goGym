import { DemoProp, DemoScenery, MotionPattern, MuscleGroup } from '../../../core/models';

/**
 * Keyframe poses for the animated exercise figure.
 *
 * Coordinate space: 120 × 100 viewBox, ground at y = 92, figure faces right (+x).
 * Angles are segment directions in degrees: 0 = straight down, 90 = forward (+x),
 * 180 = straight up, -90 = backward (-x).
 *
 * A limb is either two segment angles (`a` upper, `b` lower) or an IK target (`to`)
 * with a bend side (+1 bends the joint "forward" relative to a downward limb).
 */
export type Vec = readonly [number, number];
export type Limb = { a: number; b: number } | { to: Vec; bend: 1 | -1 };

export interface Pose {
  hip: Vec;
  /** Direction hip → shoulder. */
  torso: number;
  arm: Limb;
  arm2?: Limb;
  leg: Limb;
  leg2?: Limb;
  /** Ankle → toe direction (default 90). */
  toe?: number;
  toe2?: number;
  /** Near hand direction (absolute degrees). When set, a hand segment is drawn and props attach to the fingertips. */
  wrist?: number;
}

export interface MotionDef {
  poses: Pose[];
  /** Milliseconds per transition between consecutive poses. */
  tempo: number;
  /** Front-facing (both sides drawn in full colour). */
  front?: boolean;
  prop: DemoProp;
  scenery: DemoScenery;
  /** Neutral (hammer) grip: dumbbells are drawn perpendicular to the forearm. */
  neutralGrip?: boolean;
  /** Where the cable attaches when the scenery has a cable pulley (default: hand). */
  cableTo?: 'hand' | 'ankle';
}

export const SEG = { torso: 26, upperArm: 13, foreArm: 13, thigh: 18, shin: 18, toe: 6, neck: 9, head: 6.5, hand: 4.5 } as const;

const STAND: Pose = { hip: [58, 56], torso: 180, arm: { a: 0, b: 0 }, leg: { to: [58, 92], bend: 1 } };
const hang = { a: 0, b: 0 } as const;
const foot = (x: number, y = 92): Limb => ({ to: [x, y], bend: 1 });

export const MOTIONS: Record<MotionPattern, MotionDef> = {
  squat: {
    tempo: 1100, prop: 'barbell', scenery: 'none',
    poses: [
      { hip: [56, 56], torso: 180, arm: { a: -35, b: 160 }, leg: foot(58) },
      { hip: [45, 73], torso: 140, arm: { a: -75, b: 120 }, leg: foot(58) },
    ],
  },
  'bodyweight-squat': {
    tempo: 1000, prop: 'none', scenery: 'none',
    poses: [
      { hip: [56, 56], torso: 180, arm: { a: 10, b: 10 }, leg: foot(58) },
      { hip: [45, 73], torso: 145, arm: { a: 92, b: 90 }, leg: foot(58) },
    ],
  },
  lunge: {
    tempo: 1100, prop: 'dumbbell', scenery: 'none',
    poses: [
      { hip: [60, 56], torso: 180, arm: hang, leg: foot(64), leg2: foot(58) },
      { hip: [55, 71], torso: 180, arm: hang, leg: foot(66), leg2: foot(32) },
    ],
  },
  hinge: {
    tempo: 1200, prop: 'barbell', scenery: 'none',
    poses: [
      { hip: [57, 56], torso: 180, arm: hang, leg: foot(60) },
      { hip: [45, 63], torso: 108, arm: hang, leg: foot(60) },
    ],
  },
  swing: {
    tempo: 700, prop: 'kettlebell', scenery: 'none',
    poses: [
      { hip: [46, 63], torso: 115, arm: { a: -20, b: -25 }, leg: foot(60) },
      { hip: [57, 56], torso: 180, arm: { a: 95, b: 95 }, leg: foot(60) },
    ],
  },
  'glute-bridge': {
    tempo: 1000, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [64, 87], torso: -88, arm: { to: [62, 91], bend: 1 }, leg: foot(84) },
      { hip: [62, 74], torso: -62, arm: { to: [60, 91], bend: 1 }, leg: foot(84) },
    ],
  },
  'push-up': {
    tempo: 950, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [55, 76], torso: 114, arm: { to: [79, 92], bend: -1 }, leg: { to: [22, 90], bend: -1 }, toe: 10 },
      { hip: [57, 85], torso: 98, arm: { to: [79, 92], bend: -1 }, leg: { to: [22, 90], bend: -1 }, toe: 10 },
    ],
  },
  plank: {
    tempo: 1800, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [54, 80], torso: 100, arm: { a: 0, b: 90 }, leg: { to: [22, 90], bend: -1 }, toe: 10 },
      { hip: [54, 78.5], torso: 99, arm: { a: 0, b: 90 }, leg: { to: [22, 90], bend: -1 }, toe: 10 },
    ],
  },
  'bench-press': {
    tempo: 1100, prop: 'barbell', scenery: 'bench',
    poses: [
      { hip: [66, 71], torso: -90, arm: { to: [44, 46], bend: -1 }, leg: foot(86) },
      { hip: [66, 71], torso: -90, arm: { to: [46, 62], bend: -1 }, leg: foot(86) },
    ],
  },
  'overhead-press': {
    tempo: 1100, prop: 'barbell', scenery: 'none',
    poses: [
      { ...STAND, arm: { to: [63, 29], bend: -1 } },
      { ...STAND, arm: { to: [60, 4.5], bend: -1 } },
    ],
  },
  'lateral-raise': {
    tempo: 1100, prop: 'dumbbell', scenery: 'none', front: true,
    poses: [
      { hip: [60, 56], torso: 180, arm: { a: 12, b: 12 }, arm2: { a: -12, b: -12 }, leg: foot(65), leg2: foot(55), toe: 120, toe2: -120 },
      { hip: [60, 56], torso: 180, arm: { a: 85, b: 92 }, arm2: { a: -85, b: -92 }, leg: foot(65), leg2: foot(55), toe: 120, toe2: -120 },
    ],
  },
  'jumping-jack': {
    tempo: 450, prop: 'none', scenery: 'none', front: true,
    poses: [
      { hip: [60, 56], torso: 180, arm: { a: 8, b: 6 }, arm2: { a: -8, b: -6 }, leg: foot(63), leg2: foot(57), toe: 120, toe2: -120 },
      { hip: [60, 54], torso: 180, arm: { a: 150, b: 165 }, arm2: { a: -150, b: -165 }, leg: foot(73, 90), leg2: foot(47, 90), toe: 120, toe2: -120 },
    ],
  },
  curl: {
    tempo: 1000, prop: 'dumbbell', scenery: 'none',
    poses: [
      { ...STAND, arm: { a: 2, b: 4 } },
      { ...STAND, arm: { a: -4, b: 160 } },
    ],
  },
  'triceps-extension': {
    tempo: 1000, prop: 'dumbbell', scenery: 'none',
    poses: [
      { ...STAND, arm: { a: 172, b: -15 } },
      { ...STAND, arm: { a: 172, b: 176 } },
    ],
  },
  pushdown: {
    tempo: 900, prop: 'none', scenery: 'cable',
    poses: [
      { ...STAND, torso: 172, arm: { a: 8, b: 150 } },
      { ...STAND, torso: 172, arm: { a: 8, b: 10 } },
    ],
  },
  row: {
    tempo: 950, prop: 'barbell', scenery: 'none',
    poses: [
      { hip: [47, 61], torso: 112, arm: hang, leg: foot(60) },
      { hip: [47, 61], torso: 112, arm: { a: -115, b: 0 }, leg: foot(60) },
    ],
  },
  'pull-up': {
    tempo: 1100, prop: 'none', scenery: 'pullup-bar', front: true,
    poses: [
      { hip: [60, 62], torso: 180, arm: { to: [70, 12], bend: -1 }, arm2: { to: [50, 12], bend: 1 }, leg: { a: 4, b: -8 }, leg2: { a: -4, b: 8 }, toe: 120, toe2: -120 },
      { hip: [60, 45], torso: 180, arm: { to: [70, 12], bend: -1 }, arm2: { to: [50, 12], bend: 1 }, leg: { a: 4, b: -8 }, leg2: { a: -4, b: 8 }, toe: 120, toe2: -120 },
    ],
  },
  dip: {
    tempo: 1000, prop: 'none', scenery: 'dip-bars',
    poses: [
      { hip: [58, 50], torso: 180, arm: { to: [61, 50], bend: -1 }, leg: { a: -10, b: -55 }, toe: 30 },
      { hip: [50, 60], torso: 165, arm: { to: [61, 50], bend: -1 }, leg: { a: -10, b: -55 }, toe: 30 },
    ],
  },
  crunch: {
    tempo: 900, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [64, 88], torso: -90, arm: { a: 90, b: 90 }, leg: foot(84) },
      { hip: [64, 88], torso: -118, arm: { a: 108, b: 105 }, leg: foot(84) },
    ],
  },
  'leg-raise': {
    tempo: 1200, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [60, 88], torso: -90, arm: { to: [58, 91], bend: 1 }, leg: { a: 88, b: 88 }, toe: 170 },
      { hip: [60, 88], torso: -90, arm: { to: [58, 91], bend: 1 }, leg: { a: 172, b: 176 }, toe: -100 },
    ],
  },
  'calf-raise': {
    tempo: 800, prop: 'dumbbell', scenery: 'none',
    poses: [
      { ...STAND, leg: foot(58) },
      { ...STAND, hip: [58, 51], leg: foot(58, 87), toe: 45 },
    ],
  },
  shrug: {
    tempo: 750, prop: 'dumbbell', scenery: 'none',
    poses: [
      { ...STAND, hip: [58, 57] },
      { ...STAND, hip: [58, 54.5] },
    ],
  },
  'wrist-curl': {
    // Forearm rests on the thigh; only the wrist flexes (palms up).
    tempo: 700, prop: 'dumbbell', scenery: 'seat',
    poses: [
      { hip: [50, 72], torso: 125, arm: { a: -30, b: 90 }, leg: { a: 90, b: 0 }, wrist: 25 },
      { hip: [50, 72], torso: 125, arm: { a: -30, b: 90 }, leg: { a: 90, b: 0 }, wrist: 150 },
    ],
  },
  'reverse-wrist-curl': {
    // Overhand grip: smaller extension range, slower tempo.
    tempo: 850, prop: 'dumbbell', scenery: 'seat',
    poses: [
      { hip: [50, 72], torso: 125, arm: { a: -30, b: 90 }, leg: { a: 90, b: 0 }, wrist: 45 },
      { hip: [50, 72], torso: 125, arm: { a: -30, b: 90 }, leg: { a: 90, b: 0 }, wrist: 118 },
    ],
  },
  'step-up': {
    tempo: 1100, prop: 'dumbbell', scenery: 'box',
    poses: [
      { hip: [55, 56], torso: 180, arm: hang, leg: foot(72, 76), leg2: foot(55) },
      { hip: [71, 40], torso: 180, arm: hang, leg: foot(72, 76), leg2: foot(70, 76) },
    ],
  },
  jump: {
    tempo: 650, prop: 'none', scenery: 'none',
    poses: [
      { hip: [46, 72], torso: 140, arm: { a: -45, b: -40 }, leg: foot(58) },
      { hip: [58, 38], torso: 180, arm: { a: 165, b: 170 }, leg: foot(58, 74), toe: 30 },
    ],
  },
  'mountain-climber': {
    tempo: 380, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [55, 75], torso: 114, arm: { to: [79, 92], bend: -1 }, leg: foot(22, 90), leg2: foot(62, 88), toe: 10, toe2: 30 },
      { hip: [55, 75], torso: 114, arm: { to: [79, 92], bend: -1 }, leg: foot(62, 88), leg2: foot(22, 90), toe: 30, toe2: 10 },
    ],
  },
  burpee: {
    tempo: 520, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [56, 56], torso: 180, arm: { to: [57, 56], bend: 1 }, leg: foot(58) },
      { hip: [48, 74], torso: 128, arm: { to: [76, 91], bend: -1 }, leg: foot(58) },
      { hip: [55, 76], torso: 114, arm: { to: [79, 92], bend: -1 }, leg: { to: [22, 90], bend: -1 }, toe: 10 },
      { hip: [48, 74], torso: 128, arm: { to: [76, 91], bend: -1 }, leg: foot(58) },
      { hip: [58, 44], torso: 180, arm: { to: [60, 6], bend: -1 }, leg: foot(58, 82), toe: 30 },
    ],
  },
  stretch: {
    tempo: 1600, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [57, 56], torso: 180, arm: { a: 172, b: 176 }, leg: foot(58) },
      { hip: [50, 58], torso: 62, arm: { a: 22, b: 15 }, leg: foot(58) },
    ],
  },
  run: {
    tempo: 330, prop: 'none', scenery: 'treadmill',
    poses: [
      { hip: [58, 56], torso: 178, arm: { a: -40, b: 70 }, arm2: { a: 40, b: 150 }, leg: { a: 82, b: 5 }, leg2: { a: -5, b: -5 } },
      { hip: [58, 56], torso: 178, arm: { a: 40, b: 150 }, arm2: { a: -40, b: 70 }, leg: { a: -5, b: -5 }, leg2: { a: 82, b: 5 } },
    ],
  },
  walk: {
    tempo: 600, prop: 'dumbbell', scenery: 'none',
    poses: [
      { hip: [58, 56.5], torso: 180, arm: { a: 14, b: 10 }, arm2: { a: -14, b: -8 }, leg: { a: 22, b: 2 }, leg2: { a: -18, b: -10 } },
      { hip: [58, 56.5], torso: 180, arm: { a: -14, b: -8 }, arm2: { a: 14, b: 10 }, leg: { a: -18, b: -10 }, leg2: { a: 22, b: 2 } },
    ],
  },
  'leg-extension': {
    tempo: 1000, prop: 'none', scenery: 'seat',
    poses: [
      { hip: [50, 72], torso: -176, arm: { a: 15, b: 40 }, leg: { a: 90, b: 2 } },
      { hip: [50, 72], torso: -176, arm: { a: 15, b: 40 }, leg: { a: 90, b: 85 }, toe: 170 },
    ],
  },
  'leg-curl': {
    tempo: 1000, prop: 'none', scenery: 'bench',
    poses: [
      { hip: [56, 72], torso: 90, arm: { a: 0, b: 90 }, leg: { a: -90, b: -90 }, toe: 0 },
      { hip: [56, 72], torso: 90, arm: { a: 0, b: 90 }, leg: { a: -90, b: -182 }, toe: -90 },
    ],
  },
  kickback: {
    tempo: 900, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [50, 70], torso: 90, arm: { to: [76, 92], bend: -1 }, leg: { a: 0, b: -90 }, leg2: { a: 0, b: -90 }, toe: 0, toe2: 0 },
      { hip: [50, 70], torso: 90, arm: { to: [76, 92], bend: -1 }, leg: { a: -100, b: -172 }, leg2: { a: 0, b: -90 }, toe: -90, toe2: 0 },
    ],
  },
  superman: {
    tempo: 1300, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [52, 88], torso: 90, arm: { a: 90, b: 90 }, leg: { a: -90, b: -90 }, toe: -90 },
      { hip: [52, 88], torso: 104, arm: { a: 110, b: 112 }, leg: { a: -102, b: -104 }, toe: -110 },
    ],
  },
  'dumbbell-fly': {
    tempo: 1100, prop: 'dumbbell', scenery: 'bench', front: true,
    poses: [
      { hip: [60, 71], torso: 180, arm: { a: 80, b: 84 }, arm2: { a: -80, b: -84 }, leg: foot(66), leg2: foot(54) },
      { hip: [60, 71], torso: 180, arm: { a: 160, b: 155 }, arm2: { a: -160, b: -155 }, leg: foot(66), leg2: foot(54) },
    ],
  },
  'cable-crossover': {
    tempo: 1100, prop: 'none', scenery: 'cable', front: true,
    poses: [
      { hip: [60, 56], torso: 180, arm: { a: 125, b: 130 }, arm2: { a: -125, b: -130 }, leg: foot(64), leg2: foot(56) },
      { hip: [60, 56], torso: 180, arm: { a: -15, b: 20 }, arm2: { a: 15, b: -20 }, leg: foot(64), leg2: foot(56) },
    ],
  },
  'lat-pulldown': {
    tempo: 1100, prop: 'none', scenery: 'seat', front: true,
    poses: [
      { hip: [60, 68], torso: 180, arm: { a: 150, b: 155 }, arm2: { a: -150, b: -155 }, leg: { a: 90, b: 0 }, leg2: { a: 90, b: 0 } },
      { hip: [60, 68], torso: 180, arm: { a: 45, b: 130 }, arm2: { a: -45, b: -130 }, leg: { a: 90, b: 0 }, leg2: { a: 90, b: 0 } },
    ],
  },
  'face-pull': {
    tempo: 950, prop: 'none', scenery: 'cable',
    poses: [
      { hip: [56, 56], torso: 175, arm: { to: [80, 42], bend: -1 }, leg: foot(58) },
      { hip: [56, 56], torso: 175, arm: { a: -110, b: 20 }, leg: foot(58) },
    ],
  },
  'rear-delt-fly': {
    tempo: 1000, prop: 'dumbbell', scenery: 'none',
    poses: [
      { hip: [48, 62], torso: 112, arm: { a: 2, b: 4 }, leg: foot(60) },
      { hip: [48, 62], torso: 112, arm: { a: -95, b: -80 }, leg: foot(60) },
    ],
  },
  'pike-push-up': {
    tempo: 1000, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [52, 54], torso: 65, arm: { to: [78, 92], bend: -1 }, leg: { to: [32, 92], bend: 1 } },
      { hip: [52, 60], torso: 60, arm: { to: [78, 92], bend: 1 }, leg: { to: [32, 92], bend: 1 } },
    ],
  },
  'skull-crusher': {
    tempo: 1050, prop: 'barbell', scenery: 'bench',
    poses: [
      { hip: [66, 71], torso: -90, arm: { a: 10, b: 150 }, leg: foot(86) },
      { hip: [66, 71], torso: -90, arm: { a: 10, b: 15 }, leg: foot(86) },
    ],
  },
  'dead-hang': {
    tempo: 1500, prop: 'none', scenery: 'pullup-bar', front: true,
    poses: [
      { hip: [60, 62], torso: 180, arm: { to: [70, 12], bend: -1 }, arm2: { to: [50, 12], bend: 1 }, leg: { a: 2, b: -4 }, leg2: { a: -2, b: 4 } },
      { hip: [60, 63], torso: 180, arm: { to: [70, 12], bend: -1 }, arm2: { to: [50, 12], bend: 1 }, leg: { a: 2, b: -4 }, leg2: { a: -2, b: 4 } },
    ],
  },
  'side-plank': {
    // Viewed from the front: support forearm on the floor, top arm reaching up, feet stacked.
    tempo: 1600, prop: 'none', scenery: 'floor', front: true,
    poses: [
      { hip: [57, 83], torso: 102, arm: { a: 180, b: 180 }, arm2: { a: 0, b: 90 }, leg: { to: [22, 91], bend: -1 }, toe: 10 },
      { hip: [57, 81], torso: 101, arm: { a: 178, b: 180 }, arm2: { a: 0, b: 90 }, leg: { to: [22, 91], bend: -1 }, toe: 10 },
    ],
  },
  'bicycle-crunch': {
    tempo: 700, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [64, 88], torso: -105, arm: { a: 95, b: 110 }, leg: { a: 120, b: 60 }, leg2: { a: 80, b: 85 } },
      { hip: [64, 88], torso: -105, arm: { a: 115, b: 90 }, leg: { a: 80, b: 85 }, leg2: { a: 120, b: 60 } },
    ],
  },
  'russian-twist': {
    tempo: 750, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [52, 84], torso: 140, arm: { a: 80, b: 40 }, leg: { a: 70, b: -30 } },
      { hip: [52, 84], torso: 140, arm: { a: 120, b: 80 }, leg: { a: 70, b: -30 } },
    ],
  },
  'dead-bug': {
    tempo: 1100, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [60, 88], torso: -90, arm: { a: 90, b: 90 }, leg: { a: 90, b: 0 } },
      { hip: [60, 88], torso: -90, arm: { a: 175, b: 175 }, leg: { a: 82, b: 86 } },
    ],
  },
  'ab-wheel-rollout': {
    tempo: 1200, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [44, 76], torso: 130, arm: { to: [58, 92], bend: -1 }, leg: { a: 0, b: -90 }, toe: -90 },
      { hip: [48, 86], torso: 98, arm: { to: [84, 92], bend: -1 }, leg: { a: 0, b: -90 }, toe: -90 },
    ],
  },
  'front-squat': {
    tempo: 1100, prop: 'barbell', scenery: 'none',
    poses: [
      { hip: [56, 56], torso: 180, arm: { a: 85, b: 175 }, leg: foot(58) },
      { hip: [46, 73], torso: 165, arm: { a: 85, b: 175 }, leg: foot(58) },
    ],
  },
  'sumo-squat': {
    tempo: 1050, prop: 'kettlebell', scenery: 'none', front: true,
    poses: [
      { hip: [60, 56], torso: 180, arm: { a: 12, b: 12 }, arm2: { a: -12, b: -12 }, leg: foot(70), leg2: foot(50), toe: 135, toe2: -135 },
      { hip: [60, 74], torso: 175, arm: { a: 20, b: 20 }, arm2: { a: -20, b: -20 }, leg: foot(72), leg2: foot(48), toe: 135, toe2: -135 },
    ],
  },
  'leg-press': {
    tempo: 1100, prop: 'none', scenery: 'seat',
    poses: [
      { hip: [46, 76], torso: -135, arm: { a: 20, b: 20 }, leg: { a: 45, b: -70 } },
      { hip: [46, 76], torso: -135, arm: { a: 20, b: 20 }, leg: { a: 45, b: 40 } },
    ],
  },
  'bulgarian-split-squat': {
    tempo: 1100, prop: 'dumbbell', scenery: 'bench',
    poses: [
      { hip: [58, 56], torso: 180, arm: hang, leg: foot(68), leg2: { to: [32, 75], bend: 1 } },
      { hip: [54, 72], torso: 175, arm: hang, leg: foot(68), leg2: { to: [32, 75], bend: -1 } },
    ],
  },
  'good-morning': {
    tempo: 1200, prop: 'barbell', scenery: 'none',
    poses: [
      { hip: [57, 56], torso: 180, arm: { a: -35, b: 160 }, leg: foot(60) },
      { hip: [44, 63], torso: 100, arm: { a: -75, b: 120 }, leg: foot(60) },
    ],
  },
  'nordic-curl': {
    tempo: 1300, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [48, 72], torso: 180, arm: { a: 45, b: 45 }, leg: { a: 0, b: -90 }, toe: -90 },
      { hip: [52, 78], torso: 115, arm: { to: [78, 92], bend: -1 }, leg: { a: 0, b: -90 }, toe: -90 },
    ],
  },
  'jump-rope': {
    tempo: 320, prop: 'none', scenery: 'none', front: true,
    poses: [
      { hip: [60, 56], torso: 180, arm: { a: 18, b: 85 }, arm2: { a: -18, b: -85 }, leg: foot(62), leg2: foot(58) },
      { hip: [60, 50], torso: 180, arm: { a: 22, b: 90 }, arm2: { a: -22, b: -90 }, leg: foot(62, 86), leg2: foot(58, 86), toe: 45, toe2: -45 },
    ],
  },
  'box-jump': {
    tempo: 650, prop: 'none', scenery: 'box',
    poses: [
      { hip: [46, 72], torso: 140, arm: { a: -45, b: -40 }, leg: foot(52) },
      { hip: [64, 46], torso: 175, arm: { a: 160, b: 160 }, leg: { a: 80, b: 20 } },
      { hip: [78, 54], torso: 165, arm: hang, leg: foot(78, 76.5) },
    ],
  },
  'thruster': {
    tempo: 900, prop: 'barbell', scenery: 'none',
    poses: [
      { hip: [46, 73], torso: 165, arm: { a: 85, b: 175 }, leg: foot(58) },
      { hip: [56, 56], torso: 180, arm: { to: [63, 29], bend: -1 }, leg: foot(58) },
      { hip: [56, 56], torso: 180, arm: { to: [60, 4.5], bend: -1 }, leg: foot(58) },
    ],
  },
  'power-clean': {
    tempo: 750, prop: 'barbell', scenery: 'none',
    poses: [
      { hip: [46, 68], torso: 120, arm: hang, leg: foot(60) },
      { hip: [58, 50], torso: 180, arm: hang, leg: foot(60, 88), toe: 45 },
      { hip: [50, 68], torso: 168, arm: { a: 85, b: 175 }, leg: foot(60) },
    ],
  },
  'rowing-machine': {
    tempo: 950, prop: 'none', scenery: 'seat',
    poses: [
      { hip: [48, 74], torso: 160, arm: { a: 90, b: 90 }, leg: { a: 90, b: -90 } },
      { hip: [38, 74], torso: -170, arm: { a: -40, b: 110 }, leg: { a: 90, b: 2 } },
    ],
  },
  'cat-cow': {
    tempo: 1400, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [44, 76], torso: 82, arm: { to: [72, 92], bend: -1 }, leg: { a: 0, b: -90 }, toe: -90 },
      { hip: [44, 72], torso: 105, arm: { to: [72, 92], bend: -1 }, leg: { a: 0, b: -90 }, toe: -90 },
    ],
  },
  'hanging-leg-raise': {
    tempo: 1100, prop: 'none', scenery: 'pullup-bar', front: true,
    poses: [
      { hip: [60, 62], torso: 180, arm: { to: [70, 12], bend: -1 }, arm2: { to: [50, 12], bend: 1 }, leg: { a: 0, b: 0 }, leg2: { a: 0, b: 0 } },
      { hip: [60, 62], torso: 180, arm: { to: [70, 12], bend: -1 }, arm2: { to: [50, 12], bend: 1 }, leg: { a: 90, b: 90 }, leg2: { a: 90, b: 90 }, toe: 170, toe2: 170 },
    ],
  },

  // ── Exercise-specific variations ──────────────────────────────────────────
  'knee-push-up': {
    tempo: 950, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [50, 79], torso: 115, arm: { to: [76, 92], bend: -1 }, leg: { to: [24, 76], bend: 1 }, toe: -90 },
      { hip: [52, 84], torso: 100, arm: { to: [76, 92], bend: -1 }, leg: { to: [26, 78], bend: 1 }, toe: -90 },
    ],
  },
  'close-grip-bench-press': {
    // Elbows tucked; the bar travels to the lower chest.
    tempo: 1100, prop: 'barbell', scenery: 'bench',
    poses: [
      { hip: [66, 71], torso: -90, arm: { to: [42, 46], bend: -1 }, leg: foot(86) },
      { hip: [66, 71], torso: -90, arm: { to: [50, 64], bend: -1 }, leg: foot(86) },
    ],
  },
  'incline-press': {
    tempo: 1100, prop: 'dumbbell', scenery: 'incline-bench',
    poses: [
      { hip: [62, 74], torso: -135, arm: { to: [45, 30], bend: -1 }, leg: foot(84) },
      { hip: [62, 74], torso: -135, arm: { to: [52, 50], bend: -1 }, leg: foot(84) },
    ],
  },
  'machine-chest-press': {
    tempo: 1050, prop: 'none', scenery: 'seat',
    poses: [
      { hip: [40, 72], torso: 178, arm: { to: [52, 47], bend: -1 }, leg: { a: 90, b: 0 } },
      { hip: [40, 72], torso: 178, arm: { to: [66, 47], bend: -1 }, leg: { a: 90, b: 0 } },
    ],
  },
  deadlift: {
    // Conventional pull from the floor: knees bend, bar starts over mid-foot.
    tempo: 1200, prop: 'barbell', scenery: 'none',
    poses: [
      { hip: [42, 72], torso: 125, arm: hang, leg: foot(60) },
      { hip: [57, 56], torso: 180, arm: hang, leg: foot(60) },
    ],
  },
  'single-arm-row': {
    // Knee and hand braced on the bench, working arm rows the dumbbell to the hip.
    tempo: 950, prop: 'dumbbell', scenery: 'bench',
    poses: [
      { hip: [58, 57], torso: 90, arm: { a: 0, b: 0 }, arm2: { to: [80, 75], bend: -1 }, leg: foot(54), leg2: { a: 0, b: -90 }, toe2: -90 },
      { hip: [58, 57], torso: 90, arm: { a: -135, b: 0 }, arm2: { to: [80, 75], bend: -1 }, leg: foot(54), leg2: { a: 0, b: -90 }, toe2: -90 },
    ],
  },
  'seated-cable-row': {
    tempo: 1000, prop: 'none', scenery: 'cable-row',
    poses: [
      { hip: [40, 76], torso: 145, arm: { to: [80, 66], bend: -1 }, leg: { to: [72, 84], bend: 1 }, toe: 180 },
      { hip: [40, 76], torso: 178, arm: { to: [54, 64], bend: -1 }, leg: { to: [72, 84], bend: 1 }, toe: 180 },
    ],
  },
  'inverted-row': {
    // Body straight under a low bar, heels on the floor.
    tempo: 1000, prop: 'none', scenery: 'low-bar',
    poses: [
      { hip: [47.5, 85.7], torso: 100, arm: { to: [73, 56], bend: 1 }, leg: { to: [12, 92], bend: -1 }, toe: 180 },
      { hip: [47.4, 78.5], torso: 112, arm: { to: [73, 56], bend: 1 }, leg: { to: [14, 92], bend: -1 }, toe: 180 },
    ],
  },
  'seated-press': {
    tempo: 1100, prop: 'dumbbell', scenery: 'seat',
    poses: [
      { hip: [42, 72], torso: 176, arm: { to: [49, 38], bend: -1 }, leg: { a: 90, b: 0 } },
      { hip: [42, 72], torso: 176, arm: { to: [46, 20.5], bend: -1 }, leg: { a: 90, b: 0 } },
    ],
  },
  'arnold-press': {
    // Starts with elbows in front and palms facing you, arcs out and up overhead.
    tempo: 1200, prop: 'dumbbell', scenery: 'seat',
    poses: [
      { hip: [42, 72], torso: 176, arm: { a: 35, b: 175 }, leg: { a: 90, b: 0 } },
      { hip: [42, 72], torso: 176, arm: { a: 175, b: 178 }, leg: { a: 90, b: 0 } },
    ],
  },
  'hammer-curl': {
    tempo: 1000, prop: 'dumbbell', scenery: 'none', neutralGrip: true,
    poses: [
      { ...STAND, arm: { a: 2, b: 4 } },
      { ...STAND, arm: { a: -4, b: 160 } },
    ],
  },
  'preacher-curl': {
    // Seated, upper arm braced on the angled pad.
    tempo: 1050, prop: 'barbell', scenery: 'preacher',
    poses: [
      { hip: [44, 72], torso: 165, arm: { a: 45, b: 60 }, leg: { a: 90, b: 0 } },
      { hip: [44, 72], torso: 165, arm: { a: 45, b: 165 }, leg: { a: 90, b: 0 } },
    ],
  },
  'chin-up': {
    // Narrow underhand grip; chin clears the bar.
    tempo: 1100, prop: 'none', scenery: 'pullup-bar', front: true,
    poses: [
      { hip: [60, 62], torso: 180, arm: { to: [66, 12], bend: -1 }, arm2: { to: [54, 12], bend: 1 }, leg: { a: 4, b: -8 }, leg2: { a: -4, b: 8 }, toe: 120, toe2: -120 },
      { hip: [60, 42], torso: 180, arm: { to: [66, 12], bend: -1 }, arm2: { to: [54, 12], bend: 1 }, leg: { a: 4, b: -8 }, leg2: { a: -4, b: 8 }, toe: 120, toe2: -120 },
    ],
  },
  'bench-dip': {
    // Hands on the bench edge behind, legs out in front, hips lower toward the floor.
    tempo: 1000, prop: 'none', scenery: 'low-bench',
    poses: [
      { hip: [52, 72], torso: 178, arm: { to: [45, 67], bend: -1 }, leg: { to: [82, 92], bend: 1 }, toe: 180 },
      { hip: [52, 84], torso: 176, arm: { to: [45, 67], bend: -1 }, leg: { to: [82, 92], bend: 1 }, toe: 180 },
    ],
  },
  'farmers-walk': {
    // Upright loaded carry: arms locked at the sides, short steps.
    tempo: 650, prop: 'dumbbell', scenery: 'none',
    poses: [
      { hip: [58, 56], torso: 180, arm: { a: 2, b: 2 }, arm2: { a: -2, b: -2 }, leg: { a: 15, b: 2 }, leg2: { a: -12, b: -8 } },
      { hip: [58, 56], torso: 180, arm: { a: -2, b: -2 }, arm2: { a: 2, b: 2 }, leg: { a: -12, b: -8 }, leg2: { a: 15, b: 2 } },
    ],
  },
  'high-knees': {
    // Running in place, driving each knee above hip height.
    tempo: 280, prop: 'none', scenery: 'none',
    poses: [
      { hip: [58, 55], torso: 180, arm: { a: -35, b: 60 }, arm2: { a: 35, b: 150 }, leg: { a: 100, b: 5 }, leg2: { a: 0, b: -3 } },
      { hip: [58, 55], torso: 180, arm: { a: 35, b: 150 }, arm2: { a: -35, b: 60 }, leg: { a: 0, b: -3 }, leg2: { a: 100, b: 5 } },
    ],
  },
  'walking-lunge': {
    // Steps forward into the lunge (the plain `lunge` pattern steps back).
    tempo: 1100, prop: 'dumbbell', scenery: 'none',
    poses: [
      { hip: [50, 56], torso: 180, arm: hang, leg: foot(52), leg2: foot(48) },
      { hip: [62, 71], torso: 180, arm: hang, leg: foot(78), leg2: foot(46) },
    ],
  },
  'hip-flexor-stretch': {
    // Half-kneeling: rear knee down, hips press forward, arm reaches overhead.
    tempo: 1800, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [56, 74], torso: 180, arm: { a: 10, b: -20 }, leg: { to: [74, 92], bend: 1 }, leg2: { a: -20, b: -90 }, toe2: -90 },
      { hip: [60, 74], torso: 178, arm: { a: 170, b: 176 }, leg: { to: [74, 92], bend: 1 }, leg2: { a: -35, b: -90 }, toe2: -90 },
    ],
  },
  'worlds-greatest-stretch': {
    // Deep lunge, one hand on the floor, the inside arm rotates up to the sky.
    tempo: 1500, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [56, 74], torso: 120, arm: { a: 0, b: 0 }, arm2: { to: [80, 91], bend: -1 }, leg: { to: [84, 92], bend: 1 }, leg2: { to: [20, 90], bend: -1 }, toe2: 10 },
      { hip: [56, 74], torso: 120, arm: { a: 175, b: 178 }, arm2: { to: [80, 91], bend: -1 }, leg: { to: [84, 92], bend: 1 }, leg2: { to: [20, 90], bend: -1 }, toe2: 10 },
    ],
  },
  'thoracic-rotation': {
    // Quadruped "thread the needle": the free arm sweeps under the chest, then opens to the ceiling.
    tempo: 1500, prop: 'none', scenery: 'floor',
    poses: [
      { hip: [44, 74], torso: 84, arm: { a: -35, b: -75 }, arm2: { to: [72, 92], bend: -1 }, leg: { a: 0, b: -90 }, toe: -90 },
      { hip: [44, 74], torso: 88, arm: { a: 178, b: 180 }, arm2: { to: [72, 92], bend: -1 }, leg: { a: 0, b: -90 }, toe: -90 },
    ],
  },
  'goblet-squat': {
    // Bell held at the chest, elbows down, torso upright.
    tempo: 1050, prop: 'kettlebell', scenery: 'none',
    poses: [
      { hip: [56, 56], torso: 180, arm: { a: 25, b: 170 }, leg: foot(58) },
      { hip: [45, 73], torso: 148, arm: { a: 55, b: 168 }, leg: foot(58) },
    ],
  },
  'seated-calf-raise': {
    tempo: 800, prop: 'none', scenery: 'seat',
    poses: [
      { hip: [44, 72], torso: 180, arm: { to: [60, 68], bend: -1 }, leg: { a: 90, b: 0 }, toe: 90 },
      { hip: [44, 72], torso: 180, arm: { to: [60, 66], bend: -1 }, leg: { a: 97, b: 0 }, toe: 45 },
    ],
  },
  'hip-thrust': {
    // Upper back on the bench edge, bar over the hips, drive to a flat bridge.
    tempo: 1050, prop: 'barbell', scenery: 'low-bench',
    poses: [
      { hip: [60, 84], torso: -130, arm: { to: [62, 81], bend: 1 }, leg: { to: [84, 92], bend: 1 } },
      { hip: [64, 66], torso: -90, arm: { to: [66, 63], bend: 1 }, leg: { to: [84, 92], bend: 1 } },
    ],
  },
  'cable-kickback': {
    // Standing, facing a low pulley, ankle strap: the working leg extends back.
    tempo: 950, prop: 'none', scenery: 'low-cable', cableTo: 'ankle',
    poses: [
      { hip: [56, 56], torso: 165, arm: { a: 60, b: 80 }, leg: { a: 4, b: 0 }, leg2: foot(56) },
      { hip: [56, 56], torso: 160, arm: { a: 60, b: 80 }, leg: { a: -40, b: -30 }, leg2: foot(56) },
    ],
  },
};

/** Which figure segment to highlight for a target muscle. */
export type Segment = 'torso' | 'upperArm' | 'foreArm' | 'thigh' | 'shin' | 'all';

export const MUSCLE_SEGMENT: Record<MuscleGroup, Segment> = {
  chest: 'torso',
  back: 'torso',
  core: 'torso',
  shoulders: 'upperArm',
  biceps: 'upperArm',
  triceps: 'upperArm',
  forearms: 'foreArm',
  quads: 'thigh',
  hamstrings: 'thigh',
  glutes: 'thigh',
  calves: 'shin',
  'full-body': 'all',
};

/** Static shapes drawn behind the figure for each scenery. */
export type SceneShape =
  | { tag: 'rect'; cls: string; x: number; y: number; w: number; h: number; rx: number }
  | { tag: 'line'; cls: string; x1: number; y1: number; x2: number; y2: number }
  | { tag: 'circle'; cls: string; cx: number; cy: number; r: number };

const rect = (x: number, y: number, w: number, h: number, rx = 2): SceneShape => ({ tag: 'rect', cls: 'scene', x, y, w, h, rx });
const post = (x1: number, y1: number, x2: number, y2: number, thick = false): SceneShape =>
  ({ tag: 'line', cls: thick ? 'scene-line thick' : 'scene-line', x1, y1, x2, y2 });
const pulley = (cx: number, cy: number, r = 3): SceneShape => ({ tag: 'circle', cls: 'scene', cx, cy, r });

export const SCENERY: Record<DemoScenery, readonly SceneShape[]> = {
  none: [],
  floor: [rect(12, 92, 96, 2.4, 1.2)],
  bench: [rect(30, 75, 52, 4), post(36, 79, 36, 92), post(76, 79, 76, 92)],
  'incline-bench': [post(60, 78, 34, 52, true), rect(56, 77, 18, 4), post(50, 70, 50, 92), post(68, 81, 68, 92)],
  'low-bench': [rect(12, 67, 34, 4), post(16, 71, 16, 92), post(42, 71, 42, 92)],
  seat: [rect(34, 74, 28, 4), post(48, 78, 48, 92), post(34, 74, 31, 44)],
  preacher: [rect(34, 74, 22, 4), post(45, 78, 45, 92), post(51, 51.5, 60, 60.5, true), post(58, 60, 58, 92)],
  'pullup-bar': [post(34, 12, 86, 12, true), post(36, 12, 36, 92), post(84, 12, 84, 92)],
  'dip-bars': [post(50, 51.5, 78, 51.5, true), post(54, 52, 54, 92), post(74, 52, 74, 92)],
  'low-bar': [post(58, 56, 92, 56, true), post(60, 56, 60, 92), post(90, 56, 90, 92)],
  box: [rect(64, 76.5, 30, 15.5)],
  cable: [pulley(86, 8), post(86, 8, 96, 8), post(96, 4, 96, 92)],
  'low-cable': [post(100, 4, 100, 92), pulley(96, 80, 2.5), post(96, 80, 100, 80)],
  'cable-row': [post(100, 4, 100, 92), pulley(98, 70, 2.5), rect(26, 78, 30, 4), post(41, 82, 41, 92), post(76, 72, 78, 90)],
  treadmill: [rect(16, 89, 86, 3.5, 1.75), post(96, 89, 92, 50), post(92, 50, 84, 52)],
};

/** Pulley position for sceneries with a cable; the cable runs from here to the hand (or ankle). */
export const CABLE_ANCHOR: Partial<Record<DemoScenery, Vec>> = {
  cable: [86, 8],
  'low-cable': [96, 80],
  'cable-row': [98, 70],
};
