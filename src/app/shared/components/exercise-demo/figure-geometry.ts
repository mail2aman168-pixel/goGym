import { DemoProp, DemoScenery } from '../../../core/models';
import { CABLE_ANCHOR, Limb, MotionDef, Pose, SEG, Segment, Vec } from './motion-poses';

/**
 * Framework-free geometry for the exercise figure. Shared by the Angular component and
 * by offline tooling (e.g. contact-sheet rendering), so both always draw the same thing.
 */
export interface Frame {
  hip: Vec; shoulder: Vec; head: Vec;
  elbow: Vec; hand: Vec; knee: Vec; ankle: Vec; toe: Vec;
  elbow2: Vec; hand2: Vec; knee2: Vec; ankle2: Vec; toe2: Vec;
  /** Where the near hand grips a prop: the fingertips when a wrist angle is posed, else the hand. */
  grip: Vec;
}

const rad = (d: number) => (d * Math.PI) / 180;
const step = (p: Vec, deg: number, len: number): Vec => [p[0] + Math.sin(rad(deg)) * len, p[1] + Math.cos(rad(deg)) * len];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpV = (a: Vec, b: Vec, t: number): Vec => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const f2 = (n: number) => n.toFixed(2);
export const pts = (...p: Vec[]) => p.map(([x, y]) => `${f2(x)},${f2(y)}`).join(' ');

/** Two-bone limb: returns [joint, end]. */
function solveLimb(root: Vec, limb: Limb, l1: number, l2: number): [Vec, Vec] {
  if ('a' in limb) {
    const joint = step(root, limb.a, l1);
    return [joint, step(joint, limb.b, l2)];
  }
  const dx = limb.to[0] - root[0];
  const dy = limb.to[1] - root[1];
  const reach = l1 + l2 - 0.01;
  let d = Math.hypot(dx, dy) || 0.001;
  const end: Vec = d > reach ? [root[0] + (dx / d) * reach, root[1] + (dy / d) * reach] : limb.to;
  d = Math.min(d, reach);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const ux = dx / Math.hypot(dx, dy || 0.001);
  const uy = dy / Math.hypot(dx, dy || 0.001);
  const mid: Vec = [root[0] + ux * a, root[1] + uy * a];
  // Perpendicular (uy, -ux): for a downward limb this points forward (+x).
  return [[mid[0] + uy * h * limb.bend, mid[1] - ux * h * limb.bend], end];
}

function lerpLimb(a: Limb, b: Limb, t: number): Limb {
  if ('a' in a && 'a' in b) return { a: lerp(a.a, b.a, t), b: lerp(a.b, b.b, t) };
  if ('to' in a && 'to' in b) return { to: lerpV(a.to, b.to, t), bend: a.bend };
  return t < 0.5 ? a : b;
}

export function lerpPose(p: Pose, q: Pose, t: number): Pose {
  return {
    hip: lerpV(p.hip, q.hip, t),
    torso: lerp(p.torso, q.torso, t),
    arm: lerpLimb(p.arm, q.arm, t),
    arm2: lerpLimb(p.arm2 ?? p.arm, q.arm2 ?? q.arm, t),
    leg: lerpLimb(p.leg, q.leg, t),
    leg2: lerpLimb(p.leg2 ?? p.leg, q.leg2 ?? q.leg, t),
    toe: lerp(p.toe ?? 90, q.toe ?? 90, t),
    toe2: lerp(p.toe2 ?? p.toe ?? 90, q.toe2 ?? q.toe ?? 90, t),
    wrist: p.wrist === undefined || q.wrist === undefined ? undefined : lerp(p.wrist, q.wrist, t),
  };
}

export function solvePose(p: Pose): Frame {
  const shoulder = step(p.hip, p.torso, SEG.torso);
  const head = step(shoulder, p.torso, SEG.neck);
  const [elbow, hand] = solveLimb(shoulder, p.arm, SEG.upperArm, SEG.foreArm);
  const [elbow2, hand2] = solveLimb(shoulder, p.arm2 ?? p.arm, SEG.upperArm, SEG.foreArm);
  const [knee, ankle] = solveLimb(p.hip, p.leg, SEG.thigh, SEG.shin);
  const [knee2, ankle2] = solveLimb(p.hip, p.leg2 ?? p.leg, SEG.thigh, SEG.shin);
  return {
    hip: p.hip, shoulder, head, elbow, hand, knee, ankle, elbow2, hand2, knee2, ankle2,
    toe: step(ankle, p.toe ?? 90, SEG.toe),
    toe2: step(ankle2, p.toe2 ?? p.toe ?? 90, SEG.toe),
    grip: p.wrist === undefined ? hand : step(hand, p.wrist, SEG.hand),
  };
}

/** Smooth ease with a short hold at each end of the movement. */
export const ease = (t: number) => {
  const held = Math.min(1, Math.max(0, (t - 0.12) / 0.76));
  return 0.5 - Math.cos(held * Math.PI) / 2;
};

/** `phase` counts transitions; poses ping-pong for 2-pose motions and cycle for longer ones. */
export function poseAt(def: MotionDef, phase: number): Pose {
  const poses = def.poses;
  if (poses.length === 1) return poses[0];
  const cycle = poses.length === 2 ? [0, 1] : poses.map((_, i) => i);
  const idx = Math.floor(phase) % cycle.length;
  const from = poses[cycle[idx]];
  const to = poses[cycle[(idx + 1) % cycle.length]];
  return lerpPose(from, to, ease(phase - Math.floor(phase)));
}

export interface FigureOptions {
  def: MotionDef;
  prop: DemoProp;
  scenery: DemoScenery;
  segments: readonly Segment[];
}

const lineAttrs = (a: Vec, b: Vec) => ({ x1: f2(a[0]), y1: f2(a[1]), x2: f2(b[0]), y2: f2(b[1]) });

/** Dumbbell handle centred on `p`, either horizontal or perpendicular to the forearm (neutral grip). */
function dumbbell(p: Vec, elbow: Vec, neutral: boolean) {
  if (!neutral) return lineAttrs([p[0] - 3.5, p[1]], [p[0] + 3.5, p[1]]);
  const dx = p[0] - elbow[0], dy = p[1] - elbow[1], len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * 3.5, ny = (dx / len) * 3.5;
  return lineAttrs([p[0] - nx, p[1] - ny], [p[0] + nx, p[1] + ny]);
}

/** Attribute values for every animated part, keyed by the part's `data-p` name. */
export function figureAttrs(f: Frame, o: FigureOptions): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {
    torso: lineAttrs(f.hip, f.shoulder),
    head: { cx: f2(f.head[0]), cy: f2(f.head[1]) },
    arm: { points: pts(f.shoulder, f.elbow, f.hand) },
    arm2: { points: pts(f.shoulder, f.elbow2, f.hand2) },
    leg: { points: pts(f.hip, f.knee, f.ankle, f.toe) },
    leg2: { points: pts(f.hip, f.knee2, f.ankle2, f.toe2) },
  };
  if (o.def.poses.some((p) => p.wrist !== undefined)) out['palm'] = lineAttrs(f.hand, f.grip);

  for (const seg of o.segments) {
    const id = `hl-${seg}`;
    if (seg === 'torso') out[id] = lineAttrs(f.hip, f.shoulder);
    if (seg === 'upperArm') { out[id] = lineAttrs(f.shoulder, f.elbow); out[`${id}-2`] = lineAttrs(f.shoulder, f.elbow2); }
    if (seg === 'foreArm') { out[id] = lineAttrs(f.elbow, f.hand); out[`${id}-2`] = lineAttrs(f.elbow2, f.hand2); }
    if (seg === 'thigh') { out[id] = lineAttrs(f.hip, f.knee); out[`${id}-2`] = lineAttrs(f.hip, f.knee2); }
    if (seg === 'shin') { out[id] = lineAttrs(f.knee, f.ankle); out[`${id}-2`] = lineAttrs(f.knee2, f.ankle2); }
  }

  const g = f.grip;
  switch (o.prop) {
    case 'barbell':
      out['plate'] = { cx: f2(g[0]), cy: f2(g[1]) };
      out['hub'] = { cx: f2(g[0]), cy: f2(g[1]) };
      if (o.def.front) out['bar'] = lineAttrs([f.hand2[0] - 8, f.hand2[1]], [f.hand[0] + 8, f.hand[1]]);
      break;
    case 'dumbbell':
      out['db'] = dumbbell(g, f.elbow, !!o.def.neutralGrip);
      out['db2'] = dumbbell(f.hand2, f.elbow2, !!o.def.neutralGrip);
      break;
    case 'kettlebell':
      out['kb'] = { cx: f2(g[0]), cy: f2(g[1] + 4) };
      break;
  }

  const anchor = CABLE_ANCHOR[o.scenery];
  if (anchor) out['cable'] = lineAttrs(anchor, o.def.cableTo === 'ankle' ? f.ankle : f.hand);
  return out;
}
