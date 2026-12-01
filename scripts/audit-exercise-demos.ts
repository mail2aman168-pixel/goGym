// Audits exercise demo images: renders every exercise (start + end keyframe), fails on duplicate renders,
// and writes a contact sheet for visual review. Usage: npm run audit:demos [-- out.html [id,id,...]]
import { writeFileSync } from 'node:fs';
import { EXERCISES } from '../src/app/core/data/exercises.data';
import { MOTIONS, MUSCLE_SEGMENT, SCENERY, CABLE_ANCHOR } from '../src/app/shared/components/exercise-demo/motion-poses';
import { figureAttrs, solvePose } from '../src/app/shared/components/exercise-demo/figure-geometry';

const out = process.argv[2] ?? "exercise-demos.html";
const attr = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(' ');

function render(e: (typeof EXERCISES)[number], poseIdx: number) {
  const def = MOTIONS[e.demo.motion];
  if (!def) throw new Error(`Missing motion ${e.demo.motion} for ${e.id}`);
  const prop = e.demo.prop ?? def.prop;
  const scenery = e.demo.scenery ?? def.scenery;
  const muscles = [...(e.primaryMuscles ?? [e.primaryMuscle]), ...e.secondaryMuscles];
  const segs = [...new Set(muscles.map((m) => MUSCLE_SEGMENT[m]))];
  const all = segs.includes('all');
  const limb = all ? [] : segs;
  const p = figureAttrs(solvePose(def.poses[poseIdx]), { def, prop, scenery, segments: limb });
  const fig = all ? '#ef4444' : '#111';
  const far = def.front ? fig : '#777';
  const L = (k: string, style: string) => (p[k] ? `<line ${attr(p[k])} style="${style}"/>` : '');
  const P = (k: string, style: string) => (p[k] ? `<polyline ${attr(p[k])} style="fill:none;${style}"/>` : '');
  const scene = (SCENERY[scenery] ?? []).map((s) =>
    s.tag === 'rect' ? `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.rx}" fill="#ddd" stroke="#888" stroke-width=".6"/>`
    : s.tag === 'line' ? `<line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="#888" stroke-width="${s.cls.includes('thick') ? 2.6 : 1.6}"/>`
    : `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="#ddd" stroke="#888" stroke-width=".6"/>`).join('');
  const st = 'stroke-linecap:round;stroke-linejoin:round;';
  const hl = limb.flatMap((s) => [L(`hl-${s}-2`, `stroke:#ef4444;stroke-width:4.5;opacity:.6;${st}`), L(`hl-${s}`, `stroke:#ef4444;stroke-width:5.6;${st}`)]).join('');
  const props = prop === 'barbell'
    ? `${L('bar', 'stroke:#555;stroke-width:1.8')}<circle ${attr(p['plate'])} r="7.5" fill="#eee" stroke="#6b7280" stroke-width="2.4"/><circle ${attr(p['hub'])} r="1.6" fill="#6b7280"/>`
    : prop === 'dumbbell' ? `${L('db', `stroke:#6b7280;stroke-width:4.5;${st}`)}`
    : prop === 'kettlebell' ? `<circle ${attr(p['kb'])} r="4.6" fill="#6b7280"/>` : '';
  const body = [
    `<line x1="6" y1="92.5" x2="114" y2="92.5" stroke="#aaa" stroke-width=".6" stroke-dasharray="2 3"/>`, scene,
    CABLE_ANCHOR[scenery] ? L('cable', 'stroke:#888;stroke-width:.9') : '',
    P('leg2', `stroke:${far};stroke-width:4.5;${st}`), P('arm2', `stroke:${far};stroke-width:4.5;${st}`),
    prop === 'dumbbell' ? L('db2', `stroke:#6b7280;stroke-width:4.5;${st}`) : '',
    P('leg', `stroke:${fig};stroke-width:5;${st}`), L('torso', `stroke:${fig};stroke-width:5;${st}`),
    `<circle ${attr(p['head'])} r="6.5" fill="#111"/>`, P('arm', `stroke:${fig};stroke-width:5;${st}`),
    L('palm', `stroke:${fig};stroke-width:4;${st}`), hl, props,
  ].join('');
  return `<svg viewBox="0 0 120 100" width="180" height="150">${body}</svg>`;
}

const sigs = new Map<string, string[]>();
const only = process.argv[3]?.split(',');
const cards = EXERCISES.map((e) => {
  const def = MOTIONS[e.demo.motion];
  const a = render(e, 0), b = render(e, def.poses.length - 1);
  // Signature ignores muscle highlights so we compare the movement image itself.
  const sig = (a + b).replace(/<line[^>]*#ef4444[^>]*\/>/g, '').replace(/#ef4444/g, '#111');
  sigs.set(sig, [...(sigs.get(sig) ?? []), e.id]);
  if (only && !only.includes(e.id)) return '';
  return `<div class="c"><div>${a}${b}</div><b>${e.name}</b><small>${e.demo.motion} · ${e.equipment.join(', ')}</small></div>`;
});
const dups = [...sigs.values()].filter((ids) => ids.length > 1);
console.log(`exercises: ${EXERCISES.length}, unique renders: ${sigs.size}`);
console.log(dups.length ? `DUPLICATES:\n${dups.map((d) => '  ' + d.join(' = ')).join('\n')}` : 'no duplicate renders');
writeFileSync(out, `<!doctype html><meta charset="utf-8"><style>body{font:12px system-ui;margin:8px;display:grid;grid-template-columns:repeat(${only ? 4 : 6},1fr);gap:6px}
.c{border:1px solid #ddd;border-radius:6px;padding:4px;background:#fff}.c svg{width:50%;height:auto;background:#f6f6f2}.c b,.c small{display:block}</style>${cards.join('')}`);
if (dups.length) process.exitCode = 1;
