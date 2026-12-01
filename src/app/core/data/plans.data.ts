import { MuscleGroup, PlanExercise, PlanSession, WeeklyTemplate, WorkoutPlan } from '../models';

/** Mock workout plan catalog. API: GET /api/plans */

// ---------- Helpers ----------
const ex = (exerciseId: string, sets: number, reps: string, restSec: number, notes?: string): PlanExercise =>
  notes ? { exerciseId, sets, reps, restSec, notes } : { exerciseId, sets, reps, restSec };

const WARMUP = '5 min easy cardio, then dynamic mobility (leg swings, arm circles, hip openers) and 1–2 light ramp-up sets of the first lift.';
const WARMUP_HOME = '5 min of marching, jumping jacks and arm circles, then 10 bodyweight squats and 10 slow cat-cows.';
const WARMUP_HEAVY = '5–8 min cardio, mobility for hips and thoracic spine, then 3–5 progressively heavier ramp-up sets on the main lift.';
const COOLDOWN = '5 min easy walk and static stretching for the muscles trained (30 s each).';
const COOLDOWN_LONG = '8–10 min of slow breathing and static stretches; foam roll any tight areas.';

function s(
  id: string,
  name: string,
  focus: string,
  muscles: MuscleGroup[],
  durationMin: number,
  exercises: PlanExercise[],
  warmup = WARMUP,
  cooldown = COOLDOWN,
): PlanSession {
  return { id, name, focus, muscles, durationMin, warmup, cooldown, exercises };
}

/** Mon → Sun; `null` is a rest day. */
const wk = (days: number, ...schedule: (string | null)[]): WeeklyTemplate => ({ days, schedule });

const _ = null;

// ======================================================================
// BEGINNER
// ======================================================================

const fullBodyFoundations: WorkoutPlan = {
  id: 'full-body-foundations',
  name: 'Full-Body Foundations',
  tagline: 'Learn the big movements and build a training habit.',
  description:
    'A balanced full-body program that teaches the squat, hinge, push, pull and carry patterns with manageable volume. Ideal for your first 8 weeks in the gym.',
  level: 'beginner',
  goals: ['general-fitness', 'muscle-gain'],
  targetMuscles: ['full-body', 'quads', 'chest', 'back', 'core'],
  sessionDurationMin: 45,
  intensity: 2,
  equipment: ['dumbbell', 'cable', 'machine', 'bench'],
  equipmentAccess: 'full-gym',
  durationWeeks: 8,
  sessions: [
    s('a', 'Full Body A', 'Squat, horizontal push and pull', ['quads', 'chest', 'back', 'core'], 45, [
      ex('goblet-squat', 3, '10-12', 90),
      ex('dumbbell-bench-press', 3, '10-12', 90),
      ex('seated-cable-row', 3, '10-12', 75),
      ex('glute-bridge', 2, '12-15', 60),
      ex('plank', 3, '30 s', 45),
    ]),
    s('b', 'Full Body B', 'Hinge, vertical push and pull', ['hamstrings', 'shoulders', 'back', 'core'], 45, [
      ex('romanian-deadlift', 3, '10-12', 90, 'Use dumbbells and keep a neutral spine.'),
      ex('dumbbell-shoulder-press', 3, '10-12', 75),
      ex('lat-pulldown', 3, '10-12', 75),
      ex('reverse-lunge', 2, '10 / leg', 60),
      ex('dead-bug', 3, '8 / side', 45),
    ]),
    s('c', 'Full Body C', 'Machines, carries and conditioning', ['full-body', 'quads', 'chest', 'forearms'], 40, [
      ex('leg-press', 3, '12', 90),
      ex('machine-chest-press', 3, '12', 75),
      ex('dumbbell-row', 3, '10 / arm', 60),
      ex('farmers-walk', 3, '30 s', 60),
      ex('side-plank', 2, '20 s / side', 45),
    ]),
  ],
  weeklyTemplates: [
    wk(3, 'a', _, 'b', _, 'c', _, _),
    wk(4, 'a', 'b', _, 'c', 'a', _, _),
    wk(5, 'a', 'b', 'c', _, 'a', 'b', _),
  ],
  instructions: [
    'Choose a weight you could lift 2–3 more reps with — technique first.',
    'Move with control: 2 seconds down, 1 second up.',
    'Rest the full interval between sets; write down weights each session.',
    'Alternate sessions A → B → C even if you miss a day.',
  ],
  recovery: [
    'Sleep 7–9 hours; most adaptation happens overnight.',
    'Mild soreness is normal for the first 2 weeks — keep moving on rest days.',
    'Walk 6,000–8,000 steps daily to support recovery.',
  ],
  progression: 'When you hit the top of the rep range on every set, add 1–2 kg (upper body) or 2–5 kg (lower body) next session.',
  accent: 'lime',
  popularity: 98,
  featured: true,
};

const beginnerWeightTraining: WorkoutPlan = {
  id: 'beginner-weight-training',
  name: 'Beginner Weight Training',
  tagline: 'Your first free-weight program, step by step.',
  description:
    'An upper/lower style introduction to dumbbells and barbells. Builds confidence on free weights while keeping volume beginner-friendly.',
  level: 'beginner',
  goals: ['muscle-gain', 'strength'],
  targetMuscles: ['chest', 'back', 'shoulders', 'quads', 'hamstrings'],
  sessionDurationMin: 50,
  intensity: 2,
  equipment: ['dumbbell', 'barbell', 'bench', 'cable'],
  equipmentAccess: 'full-gym',
  durationWeeks: 8,
  sessions: [
    s('upper', 'Upper Body', 'Chest, back, shoulders and arms', ['chest', 'back', 'shoulders', 'biceps', 'triceps'], 50, [
      ex('dumbbell-bench-press', 3, '8-12', 90),
      ex('dumbbell-row', 3, '10 / arm', 75),
      ex('dumbbell-shoulder-press', 3, '10-12', 75),
      ex('lat-pulldown', 3, '10-12', 75),
      ex('dumbbell-curl', 2, '12', 60),
      ex('triceps-pushdown', 2, '12', 60),
    ]),
    s('lower', 'Lower Body', 'Legs, glutes and core', ['quads', 'hamstrings', 'glutes', 'calves', 'core'], 50, [
      ex('goblet-squat', 3, '10-12', 90),
      ex('romanian-deadlift', 3, '10', 90),
      ex('walking-lunge', 2, '10 / leg', 75),
      ex('lying-leg-curl', 2, '12', 60),
      ex('standing-calf-raise', 3, '15', 45),
      ex('plank', 3, '30 s', 45),
    ]),
    s('full', 'Full Body Practice', 'Barbell technique day', ['full-body', 'quads', 'chest', 'back'], 45, [
      ex('back-squat', 3, '8', 120, 'Light weight — practise depth and bracing.'),
      ex('barbell-bench-press', 3, '8', 120),
      ex('barbell-row', 3, '8-10', 90),
      ex('glute-bridge', 2, '15', 60),
      ex('dead-bug', 2, '8 / side', 45),
    ]),
  ],
  weeklyTemplates: [
    wk(3, 'upper', _, 'lower', _, 'full', _, _),
    wk(4, 'upper', 'lower', _, 'upper', 'lower', _, _),
    wk(5, 'upper', 'lower', _, 'full', 'upper', 'lower', _),
  ],
  instructions: [
    'Start every exercise with the empty bar or light dumbbells to groove technique.',
    'Keep 2 reps in reserve on every set for the first 4 weeks.',
    'Film a set occasionally to check form.',
    'Log every set — progress you can see is progress you keep.',
  ],
  recovery: [
    'Leave at least one rest day between two lower-body sessions where possible.',
    'Eat ~1.6 g protein per kg body weight to support new muscle.',
    'Light stretching or a walk on rest days helps soreness.',
  ],
  progression: 'Add 2.5 kg to barbell lifts each week while form stays solid; add a rep per set on dumbbell work before increasing weight.',
  accent: 'lime',
  popularity: 90,
};

const basicStrength: WorkoutPlan = {
  id: 'basic-strength',
  name: 'Basic Strength',
  tagline: 'Simple barbell lifts. Steady weekly increases.',
  description:
    'A linear-progression program around the squat, bench press, deadlift and overhead press. Few exercises, low reps, and small jumps every session.',
  level: 'beginner',
  goals: ['strength'],
  targetMuscles: ['quads', 'hamstrings', 'chest', 'back', 'shoulders'],
  sessionDurationMin: 50,
  intensity: 3,
  equipment: ['barbell', 'bench', 'pull-up-bar'],
  equipmentAccess: 'full-gym',
  durationWeeks: 12,
  sessions: [
    s('a', 'Workout A', 'Squat · Bench · Row', ['quads', 'chest', 'back'], 50, [
      ex('back-squat', 3, '5', 180),
      ex('barbell-bench-press', 3, '5', 180),
      ex('barbell-row', 3, '6-8', 120),
      ex('plank', 2, '40 s', 60),
    ], WARMUP_HEAVY),
    s('b', 'Workout B', 'Squat · Press · Deadlift', ['quads', 'shoulders', 'hamstrings', 'back'], 50, [
      ex('back-squat', 3, '5', 180),
      ex('overhead-press', 3, '5', 150),
      ex('deadlift', 1, '5', 180, 'One heavy work set after ramp-ups.'),
      ex('chin-up', 3, 'AMRAP', 120),
    ], WARMUP_HEAVY),
    s('c', 'Accessory Day', 'Light volume and weak points', ['glutes', 'core', 'triceps', 'biceps'], 35, [
      ex('goblet-squat', 2, '10', 75),
      ex('hip-thrust', 3, '10', 90),
      ex('close-grip-bench-press', 2, '8', 90),
      ex('hammer-curl', 2, '10', 60),
      ex('hanging-leg-raise', 2, '8-10', 60),
    ]),
  ],
  weeklyTemplates: [
    wk(3, 'a', _, 'b', _, 'a', _, _),
    wk(4, 'a', _, 'b', 'c', _, 'a', _),
    wk(5, 'a', 'c', 'b', _, 'a', 'c', _),
  ],
  instructions: [
    'Alternate A and B; on the next week start with the session you did not finish on.',
    'Rest 2–3 minutes between heavy sets — strength needs full recovery.',
    'Brace your core before every rep and keep the bar path vertical.',
    'Stop a set if technique breaks down; quality reps only.',
    'Accessory day stays light — it supports, it should not exhaust.',
  ],
  recovery: [
    'Prioritise sleep; strength gains stall quickly without it.',
    'Eat at maintenance or a slight surplus while running this program.',
    'If a lift stalls three sessions in a row, reduce the weight by 10% and build back up.',
  ],
  progression: 'Add 2.5 kg to squat and deadlift and 1–2.5 kg to bench and press each session you complete all reps.',
  accent: 'lime',
  popularity: 86,
};

const beginnerCardio: WorkoutPlan = {
  id: 'beginner-cardio',
  name: 'Beginner Cardio',
  tagline: 'Build your engine without beating up your joints.',
  description:
    'Low-to-moderate intensity conditioning that improves heart health and stamina. Mixes steady machine cardio with short bodyweight circuits.',
  level: 'beginner',
  goals: ['endurance', 'fat-loss', 'general-fitness'],
  targetMuscles: ['full-body', 'quads', 'calves', 'core'],
  sessionDurationMin: 35,
  intensity: 2,
  equipment: ['machine', 'bodyweight'],
  equipmentAccess: 'minimal',
  durationWeeks: 6,
  sessions: [
    s('steady', 'Steady State', 'Zone 2 aerobic base', ['full-body', 'quads'], 35, [
      ex('brisk-walk', 1, '10 min', 0, 'Conversational pace.'),
      ex('rowing-machine', 1, '10 min', 60),
      ex('treadmill-run', 1, '10 min', 0, 'Easy jog or incline walk.'),
    ]),
    s('circuit', 'Cardio Circuit', 'Low-impact intervals', ['full-body', 'calves', 'core'], 30, [
      ex('jumping-jack', 3, '30 s', 30),
      ex('high-knees', 3, '20 s', 40),
      ex('bodyweight-squat', 3, '15', 30),
      ex('mountain-climber', 3, '20 s', 40),
      ex('step-up', 3, '10 / leg', 45),
    ]),
    s('mix', 'Mixed Cardio', 'Intervals on the rower and bike', ['full-body'], 30, [
      ex('rowing-machine', 6, '1 min hard', 60),
      ex('jump-rope', 4, '45 s', 45),
      ex('brisk-walk', 1, '8 min', 0, 'Cool down walk.'),
    ]),
  ],
  weeklyTemplates: [
    wk(3, 'steady', _, 'circuit', _, 'steady', _, _),
    wk(4, 'steady', 'circuit', _, 'steady', _, 'mix', _),
    wk(5, 'steady', 'circuit', 'steady', _, 'mix', 'steady', _),
  ],
  instructions: [
    'Steady sessions should feel 5–6/10 — you can still hold a conversation.',
    'Circuits are 7/10 effort; modify jumps to step-outs if needed.',
    'Breathe through your nose on easy sessions where possible.',
    'Track total minutes per week and aim to add 5 minutes weekly.',
  ],
  recovery: [
    'Supportive footwear reduces shin and knee stress.',
    'Hydrate before and after sessions, especially in heat.',
    'Swap a session for a walk if you feel run down.',
  ],
  progression: 'Increase each steady block by 2–3 minutes per week, then shorten circuit rests by 5 seconds.',
  accent: 'sky',
  popularity: 78,
};

const homeNoEquipment: WorkoutPlan = {
  id: 'home-no-equipment',
  name: 'Home Workout — No Equipment',
  tagline: 'Train anywhere with just your body weight.',
  description:
    'A complete bodyweight plan for your living room, hotel or park. Uses tempo and rep targets to keep it challenging without any gear.',
  level: 'beginner',
  goals: ['general-fitness', 'fat-loss', 'muscle-gain'],
  targetMuscles: ['full-body', 'chest', 'quads', 'glutes', 'core'],
  sessionDurationMin: 30,
  intensity: 2,
  equipment: ['bodyweight'],
  equipmentAccess: 'none',
  durationWeeks: 6,
  sessions: [
    s('upper', 'Upper & Core', 'Push-ups, pikes and planks', ['chest', 'shoulders', 'triceps', 'core'], 30, [
      ex('knee-push-up', 3, '10-15', 60, 'Progress to full push-ups when 3×15 feels easy.'),
      ex('pike-push-up', 3, '6-10', 60),
      ex('superman', 3, '12', 45),
      ex('plank', 3, '30 s', 45),
      ex('dead-bug', 3, '8 / side', 45),
    ], WARMUP_HOME),
    s('lower', 'Lower Body', 'Squats, lunges and bridges', ['quads', 'glutes', 'hamstrings', 'calves'], 30, [
      ex('bodyweight-squat', 4, '15', 45),
      ex('reverse-lunge', 3, '10 / leg', 45),
      ex('glute-bridge', 3, '15', 45),
      ex('donkey-kick', 3, '12 / leg', 30),
      ex('standing-calf-raise', 3, '20', 30),
    ], WARMUP_HOME),
    s('hiit', 'Total Body Burn', 'Bodyweight conditioning circuit', ['full-body', 'core'], 25, [
      ex('jumping-jack', 3, '40 s', 20),
      ex('bodyweight-squat', 3, '40 s', 20),
      ex('push-up', 3, '30 s', 30),
      ex('mountain-climber', 3, '30 s', 30),
      ex('burpee', 3, '20 s', 40),
      ex('bicycle-crunch', 3, '30 s', 30),
    ], WARMUP_HOME),
  ],
  weeklyTemplates: [
    wk(3, 'upper', _, 'lower', _, 'hiit', _, _),
    wk(4, 'upper', 'lower', _, 'hiit', _, 'lower', _),
    wk(5, 'upper', 'lower', 'hiit', _, 'upper', 'lower', _),
  ],
  instructions: [
    'Clear a 2 × 2 m space and use a mat or towel for floor work.',
    'Slow the lowering phase to 3 seconds to make easy moves harder.',
    'For circuits, move straight between exercises and rest after the round.',
    'Keep a water bottle nearby and stop if you feel dizzy.',
  ],
  recovery: [
    'Stretch hips and chest after sitting-heavy days.',
    'Light walking on rest days keeps you consistent.',
    'Expect soreness in glutes and core during week 1.',
  ],
  progression: 'Add 2 reps per set each week; when you exceed 20 reps, switch to a harder variation (knee → full push-up, squat → jump squat).',
  accent: 'lime',
  popularity: 95,
  featured: true,
};

const beginnerFatLoss: WorkoutPlan = {
  id: 'beginner-fat-loss',
  name: 'Beginner Fat Loss',
  tagline: 'Strength circuits plus cardio to burn and build.',
  description:
    'Combines full-body resistance circuits with short cardio finishers. Keeps muscle while you lose fat — pair with a modest calorie deficit.',
  level: 'beginner',
  goals: ['fat-loss', 'general-fitness'],
  targetMuscles: ['full-body', 'quads', 'glutes', 'core'],
  sessionDurationMin: 40,
  intensity: 3,
  equipment: ['dumbbell', 'kettlebell', 'machine', 'bodyweight'],
  equipmentAccess: 'minimal',
  durationWeeks: 8,
  sessions: [
    s('circuit-a', 'Circuit A', 'Full-body dumbbell circuit', ['full-body', 'quads', 'chest', 'back'], 40, [
      ex('goblet-squat', 3, '12', 30),
      ex('push-up', 3, '8-12', 30),
      ex('dumbbell-row', 3, '12 / arm', 30),
      ex('reverse-lunge', 3, '10 / leg', 30),
      ex('mountain-climber', 3, '30 s', 60, 'Rest 60–90 s after each full round.'),
    ]),
    s('circuit-b', 'Circuit B', 'Hinge and carry focus', ['hamstrings', 'glutes', 'shoulders', 'core'], 40, [
      ex('kettlebell-swing', 3, '15', 30),
      ex('dumbbell-shoulder-press', 3, '12', 30),
      ex('glute-bridge', 3, '15', 30),
      ex('farmers-walk', 3, '30 s', 30),
      ex('bicycle-crunch', 3, '30 s', 60),
    ]),
    s('cardio', 'Cardio Day', 'Intervals + steady finish', ['full-body'], 30, [
      ex('rowing-machine', 8, '30 s hard', 60),
      ex('jumping-jack', 3, '45 s', 30),
      ex('brisk-walk', 1, '10 min', 0),
    ]),
  ],
  weeklyTemplates: [
    wk(3, 'circuit-a', _, 'circuit-b', _, 'cardio', _, _),
    wk(4, 'circuit-a', 'cardio', _, 'circuit-b', _, 'cardio', _),
    wk(5, 'circuit-a', 'cardio', 'circuit-b', _, 'circuit-a', 'cardio', _),
  ],
  instructions: [
    'Perform circuits as rounds: one set of each exercise, then repeat.',
    'Pick weights that feel challenging by rep 10 but never sloppy.',
    'Keep effort high but controlled — this is not a race.',
    'Aim for 8,000+ daily steps alongside training.',
  ],
  recovery: [
    'A 300–500 kcal daily deficit is enough; larger deficits hurt recovery.',
    'Keep protein high (1.6–2.2 g/kg) to preserve muscle.',
    'Take an extra rest day if sleep drops below 6 hours.',
  ],
  progression: 'Add one round to each circuit by week 4, then increase weights while keeping rest periods the same.',
  accent: 'ember',
  popularity: 92,
  featured: true,
};

const beginnerMuscleBuilding: WorkoutPlan = {
  id: 'beginner-muscle-building',
  name: 'Beginner Muscle Building',
  tagline: 'Hypertrophy basics: moderate reps, full range, consistency.',
  description:
    'A push/pull/legs-inspired rotation with beginner-appropriate volume. Every muscle is trained twice per week at higher frequencies.',
  level: 'beginner',
  goals: ['muscle-gain'],
  targetMuscles: ['chest', 'back', 'shoulders', 'quads', 'glutes', 'biceps', 'triceps'],
  sessionDurationMin: 50,
  intensity: 3,
  equipment: ['dumbbell', 'cable', 'machine', 'bench'],
  equipmentAccess: 'full-gym',
  durationWeeks: 10,
  sessions: [
    s('push', 'Push', 'Chest, shoulders, triceps', ['chest', 'shoulders', 'triceps'], 50, [
      ex('machine-chest-press', 3, '10-12', 90),
      ex('incline-dumbbell-press', 3, '10-12', 90),
      ex('lateral-raise', 3, '12-15', 60),
      ex('triceps-pushdown', 3, '12', 60),
      ex('overhead-triceps-extension', 2, '12', 60),
    ]),
    s('pull', 'Pull', 'Back, rear delts, biceps', ['back', 'biceps', 'shoulders'], 50, [
      ex('lat-pulldown', 3, '10-12', 90),
      ex('seated-cable-row', 3, '10-12', 90),
      ex('face-pull', 3, '15', 60),
      ex('dumbbell-curl', 3, '12', 60),
      ex('hammer-curl', 2, '12', 60),
    ]),
    s('legs', 'Legs', 'Quads, hamstrings, glutes, calves', ['quads', 'hamstrings', 'glutes', 'calves'], 50, [
      ex('leg-press', 3, '10-12', 120),
      ex('romanian-deadlift', 3, '10', 90),
      ex('leg-extension', 3, '12-15', 60),
      ex('lying-leg-curl', 3, '12', 60),
      ex('standing-calf-raise', 3, '15', 45),
    ]),
  ],
  weeklyTemplates: [
    wk(3, 'push', _, 'pull', _, 'legs', _, _),
    wk(4, 'push', 'pull', _, 'legs', 'push', _, _),
    wk(5, 'push', 'pull', 'legs', _, 'push', 'pull', _),
  ],
  instructions: [
    'Use a full range of motion and a 1-second squeeze at peak contraction.',
    'Stop each set 1–2 reps short of failure.',
    'Keep rest consistent so you can compare sessions.',
    'Next week, start where the rotation left off (e.g. legs after pull).',
  ],
  recovery: [
    'Eat in a small surplus (~200–300 kcal) to fuel growth.',
    'Protein at each meal; 1.6–2.2 g/kg daily.',
    'Deload every 6–8 weeks by halving sets for a week.',
  ],
  progression: 'Double progression: hit the top of the rep range on all sets, then add the smallest weight increment.',
  accent: 'violet',
  popularity: 89,
};

const mobilityFlexibility: WorkoutPlan = {
  id: 'mobility-flexibility',
  name: 'Mobility & Flexibility',
  tagline: 'Move better, feel better, train longer.',
  description:
    'Short, gentle sessions targeting hips, hamstrings, spine and shoulders. Great as a standalone plan or alongside strength training.',
  level: 'beginner',
  goals: ['mobility', 'general-fitness'],
  targetMuscles: ['full-body', 'hamstrings', 'glutes', 'back', 'shoulders'],
  sessionDurationMin: 25,
  intensity: 1,
  equipment: ['bodyweight'],
  equipmentAccess: 'none',
  durationWeeks: 6,
  sessions: [
    s('hips', 'Hips & Legs', 'Hip flexors, hamstrings, glutes', ['hamstrings', 'glutes', 'quads'], 25, [
      ex('worlds-greatest-stretch', 2, '5 / side', 30),
      ex('hip-flexor-stretch', 2, '45 s / side', 15),
      ex('hamstring-stretch', 2, '45 s / side', 15),
      ex('glute-bridge', 2, '12', 30),
      ex('bodyweight-squat', 2, '10', 30, 'Pause 3 s at the bottom.'),
    ], WARMUP_HOME, COOLDOWN_LONG),
    s('spine', 'Spine & Shoulders', 'Thoracic rotation and posture', ['back', 'shoulders', 'core'], 25, [
      ex('cat-cow', 2, '10', 15),
      ex('thoracic-rotation', 2, '8 / side', 15),
      ex('superman', 2, '10', 30),
      ex('dead-hang', 3, '20 s', 45, 'Use a pull-up bar if available, otherwise skip.'),
      ex('dead-bug', 2, '8 / side', 30),
    ], WARMUP_HOME, COOLDOWN_LONG),
    s('flow', 'Full-Body Flow', 'Flowing sequence for recovery days', ['full-body'], 20, [
      ex('cat-cow', 1, '10', 0),
      ex('worlds-greatest-stretch', 2, '4 / side', 15),
      ex('thoracic-rotation', 1, '8 / side', 15),
      ex('hip-flexor-stretch', 1, '60 s / side', 15),
      ex('hamstring-stretch', 1, '60 s / side', 0),
    ], WARMUP_HOME, COOLDOWN_LONG),
  ],
  weeklyTemplates: [
    wk(3, 'hips', _, 'spine', _, 'flow', _, _),
    wk(4, 'hips', _, 'spine', _, 'flow', 'hips', _),
    wk(5, 'hips', 'spine', _, 'flow', 'hips', 'spine', _),
  ],
  instructions: [
    'Stretch to mild tension, never pain.',
    'Breathe slowly; exhale to sink deeper into each position.',
    'Consistency beats intensity — short daily sessions work best.',
    'Retest a toe-touch and overhead reach every two weeks.',
  ],
  recovery: [
    'These sessions are recovery-friendly and can follow strength days.',
    'Stay warm — stretch after a walk or shower.',
    'Reduce range if any joint feels pinchy.',
  ],
  progression: 'Add 15 seconds to each hold every two weeks and progress to deeper variations as range improves.',
  accent: 'sky',
  popularity: 74,
};

// ======================================================================
// INTERMEDIATE
// ======================================================================

const ppl: WorkoutPlan = {
  id: 'push-pull-legs',
  name: 'Push / Pull / Legs',
  tagline: 'The classic split for balanced size and strength.',
  description:
    'Trains movement patterns on separate days so each session can go deeper. Run it 4–6 days per week depending on your schedule.',
  level: 'intermediate',
  goals: ['muscle-gain', 'strength'],
  targetMuscles: ['chest', 'back', 'shoulders', 'quads', 'hamstrings', 'biceps', 'triceps'],
  sessionDurationMin: 60,
  intensity: 3,
  equipment: ['barbell', 'dumbbell', 'cable', 'machine', 'bench', 'pull-up-bar'],
  equipmentAccess: 'full-gym',
  durationWeeks: 12,
  sessions: [
    s('push', 'Push', 'Chest, shoulders, triceps', ['chest', 'shoulders', 'triceps'], 60, [
      ex('barbell-bench-press', 4, '6-8', 150),
      ex('overhead-press', 3, '8-10', 120),
      ex('incline-dumbbell-press', 3, '10-12', 90),
      ex('lateral-raise', 4, '12-15', 60),
      ex('triceps-pushdown', 3, '10-12', 60),
      ex('overhead-triceps-extension', 3, '12', 60),
    ]),
    s('pull', 'Pull', 'Back, rear delts, biceps', ['back', 'biceps', 'shoulders', 'forearms'], 60, [
      ex('deadlift', 3, '5', 180),
      ex('pull-up', 4, '6-10', 120),
      ex('barbell-row', 3, '8-10', 90),
      ex('face-pull', 3, '15', 60),
      ex('barbell-curl', 3, '8-10', 60),
      ex('hammer-curl', 2, '12', 60),
    ]),
    s('legs', 'Legs', 'Quads, hamstrings, glutes, calves', ['quads', 'hamstrings', 'glutes', 'calves'], 60, [
      ex('back-squat', 4, '6-8', 180),
      ex('romanian-deadlift', 3, '8-10', 120),
      ex('leg-press', 3, '10-12', 90),
      ex('lying-leg-curl', 3, '12', 60),
      ex('standing-calf-raise', 4, '12-15', 45),
      ex('hanging-leg-raise', 3, '10-12', 60),
    ]),
  ],
  weeklyTemplates: [
    wk(4, 'push', 'pull', _, 'legs', 'push', _, _),
    wk(5, 'push', 'pull', 'legs', _, 'push', 'pull', _),
    wk(6, 'push', 'pull', 'legs', 'push', 'pull', 'legs', _),
  ],
  instructions: [
    'Lead each day with the heaviest compound lift while you are fresh.',
    'Leave 1–2 reps in reserve on compounds; isolation work can go closer to failure.',
    'On 4–5 day schedules, continue the rotation where you left off next week.',
    'Track top-set weights for the first two lifts of each day.',
  ],
  recovery: [
    'On the 6-day version, keep Sunday fully off and sleep 8 hours.',
    'Deload every 5–6 weeks: same exercises, ~60% of the volume.',
    'Eat 1.6–2.2 g/kg protein and enough carbohydrate to fuel volume.',
  ],
  progression: 'Add weight to compounds when all sets reach the top of the range; add a set to lagging muscles every 3–4 weeks.',
  accent: 'sky',
  popularity: 99,
  featured: true,
};

const upperLower: WorkoutPlan = {
  id: 'upper-lower-split',
  name: 'Upper / Lower Split',
  tagline: 'Twice-weekly frequency with built-in recovery.',
  description:
    'Alternates heavy and moderate upper and lower days. A great balance of strength and hypertrophy for lifters with 6+ months of training.',
  level: 'intermediate',
  goals: ['muscle-gain', 'strength', 'general-fitness'],
  targetMuscles: ['chest', 'back', 'shoulders', 'quads', 'hamstrings', 'glutes'],
  sessionDurationMin: 60,
  intensity: 3,
  equipment: ['barbell', 'dumbbell', 'cable', 'machine', 'bench'],
  equipmentAccess: 'full-gym',
  durationWeeks: 10,
  sessions: [
    s('upper-h', 'Upper — Heavy', 'Strength on bench and row', ['chest', 'back', 'shoulders', 'triceps'], 60, [
      ex('barbell-bench-press', 4, '5-6', 180),
      ex('barbell-row', 4, '6-8', 150),
      ex('overhead-press', 3, '6-8', 120),
      ex('chin-up', 3, '6-8', 120),
      ex('skull-crusher', 3, '8-10', 75),
    ]),
    s('lower-h', 'Lower — Heavy', 'Squat and hinge strength', ['quads', 'hamstrings', 'glutes', 'core'], 60, [
      ex('back-squat', 4, '5-6', 180),
      ex('romanian-deadlift', 3, '6-8', 150),
      ex('bulgarian-split-squat', 3, '8 / leg', 90),
      ex('standing-calf-raise', 3, '10-12', 60),
      ex('ab-wheel-rollout', 3, '8-10', 60),
    ]),
    s('upper-v', 'Upper — Volume', 'Hypertrophy for chest, back, arms', ['chest', 'back', 'biceps', 'triceps', 'shoulders'], 55, [
      ex('incline-dumbbell-press', 3, '10-12', 90),
      ex('lat-pulldown', 3, '10-12', 90),
      ex('cable-crossover', 3, '12-15', 60),
      ex('seated-cable-row', 3, '12', 75),
      ex('lateral-raise', 3, '15', 45),
      ex('dumbbell-curl', 3, '12', 45),
    ]),
    s('lower-v', 'Lower — Volume', 'Quads, glutes and hamstrings', ['quads', 'glutes', 'hamstrings', 'calves'], 55, [
      ex('leg-press', 4, '10-12', 120),
      ex('hip-thrust', 3, '10-12', 90),
      ex('walking-lunge', 3, '12 / leg', 75),
      ex('lying-leg-curl', 3, '12-15', 60),
      ex('seated-calf-raise', 3, '15', 45),
    ]),
  ],
  weeklyTemplates: [
    wk(4, 'upper-h', 'lower-h', _, 'upper-v', 'lower-v', _, _),
    wk(5, 'upper-h', 'lower-h', _, 'upper-v', 'lower-v', 'upper-h', _),
    wk(6, 'upper-h', 'lower-h', 'upper-v', 'lower-v', 'upper-h', 'lower-h', _),
  ],
  instructions: [
    'Heavy days: long rests, crisp technique, stop 1–2 reps shy of failure.',
    'Volume days: shorter rests and a focus on muscle tension.',
    'Never train lower body three days in a row.',
    'Warm up thoroughly before heavy squats and presses.',
  ],
  recovery: [
    'Place rest days after the two lower-body sessions when possible.',
    'Sleep and protein are your main recovery levers.',
    'Deload every 6 weeks.',
  ],
  progression: 'Heavy days: add 2.5 kg when you hit 6 reps on all sets. Volume days: add reps first, then weight.',
  accent: 'sky',
  popularity: 94,
  featured: true,
};

const muscleBuilding: WorkoutPlan = {
  id: 'intermediate-muscle-building',
  name: 'Muscle Building',
  tagline: 'Moderate weights, generous volume, real growth.',
  description:
    'A hypertrophy-first program organised by muscle pairings. Each muscle gets 12–16 weekly sets with a mix of compounds and isolation.',
  level: 'intermediate',
  goals: ['muscle-gain'],
  targetMuscles: ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'glutes'],
  sessionDurationMin: 60,
  intensity: 3,
  equipment: ['barbell', 'dumbbell', 'cable', 'machine', 'bench', 'ez-bar'],
  equipmentAccess: 'full-gym',
  durationWeeks: 12,
  sessions: [
    s('chest-back', 'Chest & Back', 'Antagonist pairing', ['chest', 'back'], 60, [
      ex('incline-dumbbell-press', 4, '8-10', 90),
      ex('pull-up', 4, '8-10', 90),
      ex('machine-chest-press', 3, '10-12', 75),
      ex('seated-cable-row', 3, '10-12', 75),
      ex('dumbbell-fly', 3, '12-15', 60),
      ex('face-pull', 3, '15', 45),
    ]),
    s('legs', 'Legs', 'Quad and glute emphasis', ['quads', 'glutes', 'hamstrings', 'calves'], 60, [
      ex('front-squat', 4, '8', 150),
      ex('hip-thrust', 4, '10', 90),
      ex('leg-extension', 3, '12-15', 60),
      ex('lying-leg-curl', 3, '12', 60),
      ex('standing-calf-raise', 4, '12-15', 45),
    ]),
    s('shoulders-arms', 'Shoulders & Arms', 'Delts, biceps, triceps', ['shoulders', 'biceps', 'triceps'], 55, [
      ex('dumbbell-shoulder-press', 4, '8-10', 90),
      ex('lateral-raise', 4, '12-15', 45),
      ex('rear-delt-fly', 3, '15', 45),
      ex('barbell-curl', 3, '10', 60),
      ex('skull-crusher', 3, '10', 60),
      ex('hammer-curl', 3, '12', 45),
    ]),
  ],
  weeklyTemplates: [
    wk(4, 'chest-back', 'legs', _, 'shoulders-arms', 'chest-back', _, _),
    wk(5, 'chest-back', 'legs', 'shoulders-arms', _, 'chest-back', 'legs', _),
    wk(6, 'chest-back', 'legs', 'shoulders-arms', 'chest-back', 'legs', 'shoulders-arms', _),
  ],
  instructions: [
    'Control the eccentric (2–3 s) and use a full range of motion.',
    'Isolation sets can be taken to 0–1 reps in reserve.',
    'Superset antagonist pairs to save time if needed.',
    'Keep a log and beat last week by one rep or a little weight.',
  ],
  recovery: [
    'A 5–10% calorie surplus supports muscle gain.',
    'Split protein across 3–5 meals.',
    'Deload in week 6 and week 12.',
  ],
  progression: 'Add one set per muscle every two weeks up to the plan maximum, then deload and repeat with heavier loads.',
  accent: 'violet',
  popularity: 88,
};

const strengthTraining: WorkoutPlan = {
  id: 'intermediate-strength',
  name: 'Strength Training',
  tagline: 'Weekly undulating loads on the big four.',
  description:
    'Heavy, medium and light days rotate across the squat, bench, deadlift and press so you can push strength without burning out.',
  level: 'intermediate',
  goals: ['strength'],
  targetMuscles: ['quads', 'hamstrings', 'chest', 'back', 'shoulders'],
  sessionDurationMin: 65,
  intensity: 4,
  equipment: ['barbell', 'bench', 'pull-up-bar', 'dumbbell'],
  equipmentAccess: 'full-gym',
  durationWeeks: 12,
  sessions: [
    s('squat', 'Squat Day', 'Heavy squat + accessories', ['quads', 'glutes', 'core'], 65, [
      ex('back-squat', 5, '3-5', 240),
      ex('front-squat', 3, '6', 150),
      ex('bulgarian-split-squat', 3, '8 / leg', 90),
      ex('hanging-leg-raise', 3, '10', 60),
    ], WARMUP_HEAVY),
    s('bench', 'Bench Day', 'Heavy press + upper back', ['chest', 'triceps', 'back'], 60, [
      ex('barbell-bench-press', 5, '3-5', 240),
      ex('close-grip-bench-press', 3, '6-8', 150),
      ex('barbell-row', 4, '6-8', 120),
      ex('face-pull', 3, '15', 60),
    ], WARMUP_HEAVY),
    s('deadlift', 'Deadlift Day', 'Heavy pull + posterior chain', ['hamstrings', 'back', 'glutes', 'forearms'], 60, [
      ex('deadlift', 4, '3-5', 240),
      ex('romanian-deadlift', 3, '6-8', 150),
      ex('pull-up', 4, '5-8', 120),
      ex('farmers-walk', 3, '40 s', 90),
    ], WARMUP_HEAVY),
    s('press', 'Press Day', 'Overhead strength + arms', ['shoulders', 'triceps', 'biceps'], 55, [
      ex('overhead-press', 5, '4-6', 180),
      ex('dumbbell-bench-press', 3, '8-10', 90),
      ex('chin-up', 3, '6-8', 120),
      ex('barbell-curl', 3, '8', 60),
    ], WARMUP_HEAVY),
  ],
  weeklyTemplates: [
    wk(4, 'squat', 'bench', _, 'deadlift', 'press', _, _),
    wk(5, 'squat', 'bench', 'deadlift', _, 'press', 'squat', _),
    wk(6, 'squat', 'bench', 'deadlift', 'press', 'squat', 'bench', _),
  ],
  instructions: [
    'Work up to the prescribed sets at RPE 7–8 (2–3 reps left).',
    'Rest 3–4 minutes on main lifts; strength is limited by recovery between sets.',
    'Use a spotter or safety pins for heavy bench and squat.',
    'Accessories support the main lift — do not grind them.',
  ],
  recovery: [
    'Sleep 8 hours; heavy training demands it.',
    'Mobility for hips and thoracic spine on rest days.',
    'Deload every 4th week at ~70% of working weights.',
  ],
  progression: 'Add 2.5 kg to main lifts each week for three weeks, deload, then restart 5 kg above your previous starting point.',
  accent: 'ember',
  popularity: 85,
};

const fatLossConditioning: WorkoutPlan = {
  id: 'fat-loss-conditioning',
  name: 'Fat Loss & Conditioning',
  tagline: 'Lift to keep muscle, condition to burn fat.',
  description:
    'Strength supersets paired with metabolic finishers and dedicated conditioning days. Designed to support a calorie deficit without losing performance.',
  level: 'intermediate',
  goals: ['fat-loss', 'endurance'],
  targetMuscles: ['full-body', 'quads', 'glutes', 'back', 'core'],
  sessionDurationMin: 50,
  intensity: 4,
  equipment: ['barbell', 'dumbbell', 'kettlebell', 'machine', 'box'],
  equipmentAccess: 'full-gym',
  durationWeeks: 8,
  sessions: [
    s('lower', 'Lower Strength + Finisher', 'Squat, hinge, sled-style finisher', ['quads', 'hamstrings', 'glutes'], 50, [
      ex('back-squat', 4, '6-8', 120),
      ex('romanian-deadlift', 3, '8-10', 90),
      ex('walking-lunge', 3, '12 / leg', 60),
      ex('kettlebell-swing', 5, '20', 40, 'Finisher: move fast, rest briefly.'),
    ]),
    s('upper', 'Upper Strength + Finisher', 'Push/pull supersets', ['chest', 'back', 'shoulders'], 50, [
      ex('barbell-bench-press', 4, '6-8', 90),
      ex('barbell-row', 4, '8', 90),
      ex('dumbbell-shoulder-press', 3, '10', 60),
      ex('lat-pulldown', 3, '10-12', 60),
      ex('burpee', 5, '10', 40),
    ]),
    s('metcon', 'Metabolic Conditioning', 'EMOM-style full-body circuit', ['full-body', 'core'], 40, [
      ex('thruster', 5, '10', 50),
      ex('box-jump', 5, '8', 50),
      ex('mountain-climber', 5, '30 s', 30),
      ex('rowing-machine', 5, '250 m', 60),
    ]),
    s('zone2', 'Zone 2 Cardio', 'Easy aerobic base', ['full-body'], 40, [
      ex('treadmill-run', 1, '30 min', 0, 'Incline walk or easy jog.'),
      ex('plank', 3, '45 s', 45),
      ex('side-plank', 2, '30 s / side', 30),
    ]),
  ],
  weeklyTemplates: [
    wk(4, 'lower', 'upper', _, 'metcon', _, 'zone2', _),
    wk(5, 'lower', 'upper', 'zone2', _, 'metcon', 'zone2', _),
    wk(6, 'lower', 'upper', 'zone2', 'lower', 'metcon', 'zone2', _),
  ],
  instructions: [
    'Keep strength work heavy — it is what preserves muscle in a deficit.',
    'Finishers are short and intense; scale reps rather than form.',
    'Zone 2 should feel easy: nasal breathing and conversation pace.',
    'Monitor weekly average weight, not daily fluctuations.',
  ],
  recovery: [
    'Aim for a 15–20% calorie deficit at most.',
    'Keep protein high (2 g/kg) and fibre-rich vegetables at most meals.',
    'If performance drops two weeks running, add 200 kcal or a rest day.',
  ],
  progression: 'Reduce finisher rests by 5 s each week and add one round to the metcon every two weeks.',
  accent: 'ember',
  popularity: 87,
};

const hypertrophy: WorkoutPlan = {
  id: 'hypertrophy-program',
  name: 'Hypertrophy Program',
  tagline: 'Science-based volume for maximum muscle growth.',
  description:
    'High-frequency hypertrophy with progressive set volume, lengthened-position exercises and intensity techniques on the last set.',
  level: 'intermediate',
  goals: ['muscle-gain'],
  targetMuscles: ['chest', 'back', 'shoulders', 'quads', 'hamstrings', 'glutes', 'biceps', 'triceps'],
  sessionDurationMin: 65,
  intensity: 4,
  equipment: ['barbell', 'dumbbell', 'cable', 'machine', 'bench'],
  equipmentAccess: 'full-gym',
  durationWeeks: 10,
  sessions: [
    s('upper-a', 'Upper A', 'Chest & lats priority', ['chest', 'back', 'triceps'], 65, [
      ex('incline-dumbbell-press', 4, '8-10', 120),
      ex('lat-pulldown', 4, '10-12', 90),
      ex('cable-crossover', 3, '12-15', 60),
      ex('dumbbell-row', 3, '10 / arm', 75),
      ex('overhead-triceps-extension', 3, '12-15', 60),
      ex('lateral-raise', 3, '15-20', 45),
    ]),
    s('lower-a', 'Lower A', 'Quad priority', ['quads', 'glutes', 'calves'], 60, [
      ex('back-squat', 4, '8-10', 150),
      ex('leg-press', 3, '12-15', 90),
      ex('leg-extension', 3, '15', 60, 'Last set: drop set.'),
      ex('walking-lunge', 2, '12 / leg', 75),
      ex('standing-calf-raise', 4, '12-15', 45),
    ]),
    s('upper-b', 'Upper B', 'Shoulders & arms priority', ['shoulders', 'biceps', 'triceps', 'back'], 60, [
      ex('overhead-press', 4, '8-10', 120),
      ex('chin-up', 3, '8-10', 90),
      ex('rear-delt-fly', 3, '15', 45),
      ex('preacher-curl', 3, '10-12', 60),
      ex('triceps-pushdown', 3, '12-15', 60),
      ex('hammer-curl', 2, '12', 45),
    ]),
    s('lower-b', 'Lower B', 'Hamstring & glute priority', ['hamstrings', 'glutes', 'core'], 60, [
      ex('romanian-deadlift', 4, '8-10', 150),
      ex('hip-thrust', 4, '10-12', 90),
      ex('lying-leg-curl', 3, '12-15', 60),
      ex('bulgarian-split-squat', 3, '10 / leg', 75),
      ex('hanging-leg-raise', 3, '12', 60),
    ]),
  ],
  weeklyTemplates: [
    wk(4, 'upper-a', 'lower-a', _, 'upper-b', 'lower-b', _, _),
    wk(5, 'upper-a', 'lower-a', 'upper-b', _, 'lower-b', 'upper-a', _),
    wk(6, 'upper-a', 'lower-a', 'upper-b', 'lower-b', 'upper-a', 'lower-a', _),
  ],
  instructions: [
    'Week 1 starts at 3 reps in reserve; reduce by one each week down to 0–1.',
    'Emphasise the stretched position — pause briefly at the bottom.',
    'Use intensity techniques (drop sets, rest-pause) only on the final isolation set.',
    'Keep exercise selection fixed for the full block to track progress.',
  ],
  recovery: [
    'Deload after week 5 and week 10.',
    'Calorie surplus of 200–400 kcal and 1.6–2.2 g/kg protein.',
    'Light cardio 2× weekly helps work capacity.',
  ],
  progression: 'Add one set to each muscle group per week for 4 weeks, then deload and restart volume at a higher load.',
  accent: 'violet',
  popularity: 91,
};

const coreStrengthening: WorkoutPlan = {
  id: 'core-strengthening',
  name: 'Core Strengthening',
  tagline: 'A strong, stable midsection for everything else.',
  description:
    'Anti-extension, anti-rotation and flexion work in short focused sessions, plus compound lifts that demand bracing.',
  level: 'intermediate',
  goals: ['general-fitness', 'strength', 'athletic'],
  targetMuscles: ['core', 'glutes', 'back'],
  sessionDurationMin: 35,
  intensity: 3,
  equipment: ['bodyweight', 'pull-up-bar', 'cable', 'kettlebell'],
  equipmentAccess: 'minimal',
  durationWeeks: 8,
  sessions: [
    s('stability', 'Stability', 'Anti-extension and anti-rotation', ['core', 'glutes'], 35, [
      ex('dead-bug', 3, '10 / side', 45),
      ex('plank', 3, '45-60 s', 45),
      ex('side-plank', 3, '30-45 s / side', 30),
      ex('glute-bridge', 3, '15', 45),
      ex('superman', 3, '12', 45),
    ]),
    s('strength', 'Core Strength', 'Loaded and hanging core work', ['core', 'back', 'forearms'], 35, [
      ex('hanging-leg-raise', 4, '8-12', 60),
      ex('ab-wheel-rollout', 4, '8-10', 60),
      ex('russian-twist', 3, '20', 45),
      ex('farmers-walk', 3, '40 s', 60),
      ex('dead-hang', 2, '30 s', 45),
    ]),
    s('dynamic', 'Dynamic Core', 'Conditioning with rotation', ['core', 'full-body'], 30, [
      ex('mountain-climber', 4, '30 s', 30),
      ex('bicycle-crunch', 4, '30 s', 30),
      ex('kettlebell-swing', 4, '15', 45),
      ex('lying-leg-raise', 3, '12-15', 45),
      ex('crunch', 3, '15-20', 30),
    ]),
  ],
  weeklyTemplates: [
    wk(4, 'stability', _, 'strength', _, 'dynamic', 'stability', _),
    wk(5, 'stability', 'strength', _, 'dynamic', 'stability', 'strength', _),
    wk(6, 'stability', 'strength', 'dynamic', 'stability', 'strength', 'dynamic', _),
  ],
  instructions: [
    'Brace like you are about to be poked in the stomach — ribs down, glutes on.',
    'Quality over duration: end a plank when your hips sag.',
    'Exhale fully on the hardest part of each rep.',
    'Pair this plan with 2–3 strength sessions for best results.',
  ],
  recovery: [
    'Core muscles recover quickly but avoid back-to-back heavy loaded days.',
    'Stop any exercise that causes back pain and regress the variation.',
    'Hip flexor stretching helps prevent lower-back tightness.',
  ],
  progression: 'Add 10 s to holds or 2 reps per set each week; progress to harder variations (e.g. knees → straight-leg raises).',
  accent: 'lime',
  popularity: 76,
};

const progressiveOverload: WorkoutPlan = {
  id: 'progressive-overload',
  name: 'Progressive Overload',
  tagline: 'A structured 3-week wave that keeps you progressing.',
  description:
    'Built on a 3-week loading wave (volume → intensity → peak) on four foundational lifts, followed by a deload. The plan teaches you how to progress on purpose.',
  level: 'intermediate',
  goals: ['strength', 'muscle-gain'],
  targetMuscles: ['quads', 'chest', 'back', 'hamstrings', 'shoulders'],
  sessionDurationMin: 60,
  intensity: 4,
  equipment: ['barbell', 'dumbbell', 'bench', 'cable', 'pull-up-bar'],
  equipmentAccess: 'full-gym',
  durationWeeks: 12,
  sessions: [
    s('a', 'Squat + Bench', 'Main lifts with back-off sets', ['quads', 'chest', 'triceps'], 60, [
      ex('back-squat', 4, '5-8', 180, 'Wave: wk1 4×8, wk2 4×6, wk3 4×5.'),
      ex('barbell-bench-press', 4, '5-8', 180),
      ex('goblet-squat', 2, '12', 75),
      ex('dumbbell-fly', 3, '12', 60),
      ex('triceps-pushdown', 3, '12', 60),
    ], WARMUP_HEAVY),
    s('b', 'Deadlift + Press', 'Posterior chain and shoulders', ['hamstrings', 'back', 'shoulders'], 60, [
      ex('deadlift', 3, '3-6', 210, 'Wave: wk1 3×6, wk2 3×5, wk3 3×3.'),
      ex('overhead-press', 4, '5-8', 150),
      ex('pull-up', 4, '6-10', 90),
      ex('lateral-raise', 3, '15', 45),
      ex('barbell-curl', 3, '10', 60),
    ], WARMUP_HEAVY),
    s('c', 'Volume Day', 'Moderate loads, more reps', ['full-body', 'glutes', 'back'], 55, [
      ex('front-squat', 3, '8-10', 120),
      ex('incline-dumbbell-press', 3, '10-12', 90),
      ex('seated-cable-row', 3, '10-12', 75),
      ex('hip-thrust', 3, '10-12', 90),
      ex('hanging-leg-raise', 3, '10', 60),
    ]),
  ],
  weeklyTemplates: [
    wk(4, 'a', 'b', _, 'c', 'a', _, _),
    wk(5, 'a', 'b', 'c', _, 'a', 'b', _),
    wk(6, 'a', 'b', 'c', 'a', 'b', 'c', _),
  ],
  instructions: [
    'Follow the wave on main lifts: fewer reps and heavier weight each week for three weeks.',
    'Week 4 is a deload — same exercises at 60% volume.',
    'Record your top set; beating it is the definition of progress.',
    'Accessories use double progression (reps, then weight).',
  ],
  recovery: [
    'Respect the deload week — it is where fatigue clears and strength shows up.',
    'Eat at maintenance or slight surplus.',
    'Keep two non-consecutive rest days where possible.',
  ],
  progression: 'After each 4-week block, add 2.5–5 kg to the week-1 starting weights and repeat the wave.',
  accent: 'sky',
  popularity: 83,
};

// ======================================================================
// ADVANCED
// ======================================================================

const advancedPpl: WorkoutPlan = {
  id: 'advanced-ppl',
  name: 'Advanced Push / Pull / Legs',
  tagline: 'High-volume PPL with heavy and pump days.',
  description:
    'Each pattern appears twice weekly — a heavy strength-biased day and a high-volume hypertrophy day — for experienced lifters who recover well.',
  level: 'advanced',
  goals: ['muscle-gain', 'strength'],
  targetMuscles: ['chest', 'back', 'shoulders', 'quads', 'hamstrings', 'glutes', 'biceps', 'triceps'],
  sessionDurationMin: 75,
  intensity: 5,
  equipment: ['barbell', 'dumbbell', 'cable', 'machine', 'bench', 'pull-up-bar', 'dip-station'],
  equipmentAccess: 'full-gym',
  durationWeeks: 12,
  sessions: [
    s('push-h', 'Push — Heavy', 'Strength-biased push', ['chest', 'shoulders', 'triceps'], 75, [
      ex('barbell-bench-press', 5, '4-6', 180),
      ex('overhead-press', 4, '6-8', 150),
      ex('chest-dip', 3, '8-10', 90),
      ex('lateral-raise', 4, '12-15', 45),
      ex('close-grip-bench-press', 3, '8', 90),
    ], WARMUP_HEAVY),
    s('pull-h', 'Pull — Heavy', 'Strength-biased pull', ['back', 'biceps', 'forearms'], 75, [
      ex('deadlift', 4, '3-5', 240),
      ex('pull-up', 4, '6-8', 120, 'Add load once 3×8 is easy.'),
      ex('barbell-row', 4, '6-8', 120),
      ex('face-pull', 3, '15', 45),
      ex('barbell-curl', 4, '6-8', 75),
    ], WARMUP_HEAVY),
    s('legs-h', 'Legs — Heavy', 'Squat strength focus', ['quads', 'hamstrings', 'glutes'], 75, [
      ex('back-squat', 5, '4-6', 240),
      ex('romanian-deadlift', 4, '6-8', 150),
      ex('bulgarian-split-squat', 3, '8 / leg', 90),
      ex('standing-calf-raise', 4, '8-10', 60),
      ex('ab-wheel-rollout', 3, '10', 60),
    ], WARMUP_HEAVY),
    s('push-v', 'Push — Volume', 'Hypertrophy push', ['chest', 'shoulders', 'triceps'], 70, [
      ex('incline-dumbbell-press', 4, '8-12', 90),
      ex('machine-chest-press', 3, '10-12', 75),
      ex('cable-crossover', 3, '12-15', 60),
      ex('arnold-press', 3, '10-12', 75),
      ex('lateral-raise', 4, '15-20', 30),
      ex('overhead-triceps-extension', 3, '12-15', 60),
    ]),
    s('pull-v', 'Pull — Volume', 'Hypertrophy pull', ['back', 'biceps', 'shoulders'], 70, [
      ex('lat-pulldown', 4, '10-12', 75),
      ex('seated-cable-row', 4, '10-12', 75),
      ex('dumbbell-row', 3, '12 / arm', 60),
      ex('rear-delt-fly', 4, '15-20', 30),
      ex('preacher-curl', 3, '10-12', 60),
      ex('hammer-curl', 3, '12', 45),
    ]),
    s('legs-v', 'Legs — Volume', 'Hypertrophy legs', ['quads', 'glutes', 'hamstrings', 'calves'], 70, [
      ex('front-squat', 4, '8-10', 150),
      ex('leg-press', 4, '12-15', 90),
      ex('hip-thrust', 4, '10-12', 90),
      ex('lying-leg-curl', 4, '12-15', 60),
      ex('leg-extension', 3, '15', 45),
      ex('seated-calf-raise', 4, '15-20', 30),
    ]),
  ],
  weeklyTemplates: [
    wk(5, 'push-h', 'pull-h', 'legs-h', _, 'push-v', 'pull-v', _),
    wk(6, 'push-h', 'pull-h', 'legs-h', 'push-v', 'pull-v', 'legs-v', _),
  ],
  instructions: [
    'Heavy days: RPE 8 top sets, long rests, perfect technique.',
    'Volume days: controlled tempo, 0–2 reps in reserve, minimal rest on isolation.',
    'On the 5-day version, rotate the missing day (legs-v) into the following week.',
    'Track weekly sets per muscle; reduce volume if joints start to ache.',
  ],
  recovery: [
    'Six days of training requires 8+ hours of sleep and diligent nutrition.',
    'Deload every 4–6 weeks or when performance drops.',
    'Add 1–2 short mobility sessions weekly.',
    'Consider a planned rest week every 12 weeks.',
  ],
  progression: 'Heavy lifts: add 2.5 kg every 1–2 weeks. Volume work: add reps across a 4-week wave, then deload.',
  accent: 'ember',
  popularity: 93,
  featured: true,
};

const bodyPartSplit: WorkoutPlan = {
  id: 'body-part-split',
  name: 'Body-Part Split',
  tagline: 'One muscle group, total focus.',
  description:
    'The classic bodybuilding split: each day destroys one or two muscle groups with high volume and varied angles.',
  level: 'advanced',
  goals: ['muscle-gain'],
  targetMuscles: ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings'],
  sessionDurationMin: 70,
  intensity: 4,
  equipment: ['barbell', 'dumbbell', 'cable', 'machine', 'bench', 'ez-bar'],
  equipmentAccess: 'full-gym',
  durationWeeks: 12,
  sessions: [
    s('chest', 'Chest', 'Flat, incline and fly angles', ['chest', 'triceps'], 65, [
      ex('barbell-bench-press', 4, '6-8', 150),
      ex('incline-dumbbell-press', 4, '8-10', 90),
      ex('machine-chest-press', 3, '10-12', 75),
      ex('dumbbell-fly', 3, '12', 60),
      ex('cable-crossover', 3, '15', 45),
    ]),
    s('back', 'Back', 'Width and thickness', ['back', 'biceps'], 70, [
      ex('deadlift', 4, '5', 210),
      ex('pull-up', 4, '8-10', 90),
      ex('barbell-row', 4, '8', 90),
      ex('lat-pulldown', 3, '12', 60),
      ex('seated-cable-row', 3, '12', 60),
    ]),
    s('shoulders', 'Shoulders', 'All three delt heads', ['shoulders'], 60, [
      ex('overhead-press', 4, '6-8', 150),
      ex('arnold-press', 3, '10', 75),
      ex('lateral-raise', 5, '12-20', 30),
      ex('rear-delt-fly', 4, '15', 30),
      ex('face-pull', 3, '15', 45),
    ]),
    s('legs', 'Legs', 'Quads, hamstrings, calves', ['quads', 'hamstrings', 'glutes', 'calves'], 75, [
      ex('back-squat', 5, '6-8', 180),
      ex('leg-press', 4, '10-12', 90),
      ex('romanian-deadlift', 4, '8-10', 120),
      ex('leg-extension', 3, '15', 45),
      ex('lying-leg-curl', 3, '12', 45),
      ex('standing-calf-raise', 5, '12-15', 30),
    ]),
    s('arms', 'Arms', 'Biceps, triceps, forearms', ['biceps', 'triceps', 'forearms'], 60, [
      ex('close-grip-bench-press', 4, '6-8', 120),
      ex('barbell-curl', 4, '8-10', 60),
      ex('skull-crusher', 3, '10', 60),
      ex('preacher-curl', 3, '10-12', 60),
      ex('triceps-pushdown', 3, '12-15', 45),
      ex('wrist-curl', 3, '15', 30),
    ]),
  ],
  weeklyTemplates: [
    wk(5, 'chest', 'back', 'legs', _, 'shoulders', 'arms', _),
    wk(6, 'chest', 'back', 'legs', 'shoulders', 'arms', 'legs', _),
  ],
  instructions: [
    'Each session is long — keep transitions tight and phone away.',
    'Train each muscle to near-failure on the final 1–2 sets.',
    'Rotate exercise variations every 6–8 weeks to stay fresh.',
    'Keep legs and back days apart to protect your lower back.',
  ],
  recovery: [
    'Low frequency per muscle means you can push volume hard each session.',
    'Calorie surplus and high protein are essential for this style.',
    'Deload every 6th week.',
  ],
  progression: 'Add reps until the top of the range on all sets, then increase weight; add a set to lagging body parts.',
  accent: 'violet',
  popularity: 82,
};

const advancedHypertrophy: WorkoutPlan = {
  id: 'advanced-hypertrophy',
  name: 'Advanced Hypertrophy',
  tagline: 'Periodised volume with intensity techniques.',
  description:
    'A periodised block for experienced lifters: high frequency, controlled tempos, myo-reps and drop sets strategically placed to break plateaus.',
  level: 'advanced',
  goals: ['muscle-gain'],
  targetMuscles: ['chest', 'back', 'shoulders', 'quads', 'glutes', 'hamstrings', 'biceps', 'triceps'],
  sessionDurationMin: 70,
  intensity: 5,
  equipment: ['barbell', 'dumbbell', 'cable', 'machine', 'bench'],
  equipmentAccess: 'full-gym',
  durationWeeks: 8,
  sessions: [
    s('upper-1', 'Upper 1', 'Chest & back emphasis', ['chest', 'back'], 70, [
      ex('incline-dumbbell-press', 4, '6-8', 120, 'Tempo 3-1-1.'),
      ex('pull-up', 4, '6-10', 120),
      ex('machine-chest-press', 3, '10-12', 75, 'Last set: myo-reps.'),
      ex('seated-cable-row', 3, '10-12', 75),
      ex('cable-crossover', 3, '15', 45),
      ex('rear-delt-fly', 3, '20', 30),
    ]),
    s('lower-1', 'Lower 1', 'Quad emphasis', ['quads', 'glutes'], 70, [
      ex('back-squat', 4, '6-8', 180),
      ex('leg-press', 4, '10-15', 90),
      ex('bulgarian-split-squat', 3, '10 / leg', 75),
      ex('leg-extension', 3, '15-20', 45, 'Drop set on the final set.'),
      ex('standing-calf-raise', 4, '10-12', 45),
    ]),
    s('upper-2', 'Upper 2', 'Shoulders & arms emphasis', ['shoulders', 'biceps', 'triceps'], 65, [
      ex('dumbbell-shoulder-press', 4, '8-10', 90),
      ex('lat-pulldown', 3, '10-12', 75),
      ex('lateral-raise', 4, '15-20', 30, 'Myo-reps on final set.'),
      ex('preacher-curl', 3, '10-12', 60),
      ex('skull-crusher', 3, '10-12', 60),
      ex('hammer-curl', 3, '12', 45),
    ]),
    s('lower-2', 'Lower 2', 'Posterior chain emphasis', ['hamstrings', 'glutes', 'core'], 65, [
      ex('romanian-deadlift', 4, '6-8', 150),
      ex('hip-thrust', 4, '8-12', 90),
      ex('lying-leg-curl', 4, '10-15', 60),
      ex('walking-lunge', 3, '12 / leg', 75),
      ex('hanging-leg-raise', 3, '12-15', 45),
    ]),
    s('pump', 'Pump & Weak Points', 'Arms, delts and calves', ['biceps', 'triceps', 'shoulders', 'calves'], 50, [
      ex('dumbbell-curl', 4, '12-15', 45),
      ex('triceps-pushdown', 4, '12-15', 45),
      ex('lateral-raise', 4, '15-20', 30),
      ex('face-pull', 3, '20', 30),
      ex('seated-calf-raise', 4, '15-20', 30),
    ]),
  ],
  weeklyTemplates: [
    wk(5, 'upper-1', 'lower-1', _, 'upper-2', 'lower-2', 'pump', _),
    wk(6, 'upper-1', 'lower-1', 'pump', 'upper-2', 'lower-2', 'pump', _),
  ],
  instructions: [
    'Weeks 1–3 accumulate volume; week 4 adds intensity techniques; week 5 deloads.',
    'Intensity techniques go on the last set of machine/cable work only.',
    'Keep RIR honest — log how many reps you had left.',
    'Choose stable machines for drop sets to stay safe near failure.',
  ],
  recovery: [
    'Expect high fatigue; sleep and food are non-negotiable.',
    'Take an extra rest day if resting heart rate rises 5+ bpm above normal.',
    'Daily walking aids recovery between hard sessions.',
  ],
  progression: 'Add 1–2 sets per muscle per week through the accumulation phase, then reset after the deload with heavier starting loads.',
  accent: 'ember',
  popularity: 84,
};

const powerlifting: WorkoutPlan = {
  id: 'strength-powerlifting',
  name: 'Strength & Powerlifting',
  tagline: 'Peak your squat, bench and deadlift.',
  description:
    'A block-periodised powerlifting program with competition lifts, close variations and targeted accessories. Ends with a testing week for new 1RMs.',
  level: 'advanced',
  goals: ['strength'],
  targetMuscles: ['quads', 'hamstrings', 'glutes', 'chest', 'back', 'triceps'],
  sessionDurationMin: 80,
  intensity: 5,
  equipment: ['barbell', 'bench', 'pull-up-bar', 'dumbbell'],
  equipmentAccess: 'full-gym',
  durationWeeks: 12,
  sessions: [
    s('squat-h', 'Heavy Squat', 'Competition squat', ['quads', 'glutes', 'core'], 80, [
      ex('back-squat', 5, '2-4', 300, 'RPE 8–9.'),
      ex('front-squat', 3, '5', 180),
      ex('good-morning', 3, '8', 120),
      ex('ab-wheel-rollout', 3, '10', 60),
    ], WARMUP_HEAVY),
    s('bench-h', 'Heavy Bench', 'Competition bench', ['chest', 'triceps', 'shoulders'], 75, [
      ex('barbell-bench-press', 6, '2-4', 270, 'Pause each rep on the chest.'),
      ex('close-grip-bench-press', 4, '5', 180),
      ex('dumbbell-row', 4, '8 / arm', 90),
      ex('skull-crusher', 3, '10', 75),
    ], WARMUP_HEAVY),
    s('deadlift-h', 'Heavy Deadlift', 'Competition deadlift', ['hamstrings', 'back', 'glutes', 'forearms'], 75, [
      ex('deadlift', 5, '1-3', 300, 'RPE 8–9.'),
      ex('romanian-deadlift', 3, '6', 180),
      ex('pull-up', 4, '6', 120),
      ex('farmers-walk', 3, '30 m', 120),
    ], WARMUP_HEAVY),
    s('bench-v', 'Volume Bench & Press', 'Upper-body volume', ['chest', 'shoulders', 'triceps', 'back'], 70, [
      ex('barbell-bench-press', 4, '6-8', 150, '70–75% of max.'),
      ex('overhead-press', 4, '6', 150),
      ex('barbell-row', 4, '8', 120),
      ex('triceps-pushdown', 3, '12', 60),
      ex('face-pull', 3, '15', 45),
    ]),
    s('lower-v', 'Volume Lower', 'Squat and pull volume', ['quads', 'hamstrings', 'glutes'], 70, [
      ex('back-squat', 4, '6', 180, '70% of max.'),
      ex('deadlift', 3, '4', 210, 'Speed pulls at 65–70%.'),
      ex('bulgarian-split-squat', 3, '8 / leg', 90),
      ex('hip-thrust', 3, '10', 90),
      ex('plank', 3, '60 s', 60),
    ]),
  ],
  weeklyTemplates: [
    wk(5, 'squat-h', 'bench-h', _, 'deadlift-h', 'bench-v', 'lower-v', _),
    wk(6, 'squat-h', 'bench-h', 'lower-v', 'deadlift-h', 'bench-v', 'squat-h', _),
  ],
  instructions: [
    'Base percentages on a current, honest 1RM or training max (90% of 1RM).',
    'Use competition commands (pause, rack) on heavy days.',
    'Always use spotters or safety arms for heavy squats and bench.',
    'Weeks 1–4 volume, 5–8 strength, 9–11 peaking, 12 test week.',
    'Keep accessories at RPE 7; they support, not compete.',
  ],
  recovery: [
    'Heavy singles are neurologically taxing — 8+ hours sleep.',
    'Eat at maintenance or above; never peak in a deficit.',
    'Deload after each 4-week block.',
    'Address small aches early with load management and mobility.',
  ],
  progression: 'Increase heavy-day intensity ~2.5% per week within each block while reducing reps; test new maxes in week 12.',
  accent: 'ember',
  popularity: 80,
};

const advancedConditioning: WorkoutPlan = {
  id: 'advanced-conditioning',
  name: 'Advanced Conditioning',
  tagline: 'Elite engine work: intervals, metcons and strength.',
  description:
    'Mixes heavy strength, mixed-modal metcons and interval running to build a big aerobic and anaerobic engine.',
  level: 'advanced',
  goals: ['endurance', 'fat-loss', 'athletic'],
  targetMuscles: ['full-body', 'quads', 'glutes', 'core', 'shoulders'],
  sessionDurationMin: 60,
  intensity: 5,
  equipment: ['barbell', 'kettlebell', 'dumbbell', 'box', 'machine', 'pull-up-bar'],
  equipmentAccess: 'full-gym',
  durationWeeks: 8,
  sessions: [
    s('strength', 'Strength + Short Metcon', 'Heavy lift then 10-minute burner', ['quads', 'back', 'full-body'], 60, [
      ex('front-squat', 5, '3', 180),
      ex('power-clean', 5, '2', 150),
      ex('thruster', 5, '10', 30, 'Pair with burpees: 5 rounds for time.'),
      ex('burpee', 5, '10', 60),
    ], WARMUP_HEAVY),
    s('intervals', 'Interval Run', 'VO₂max intervals', ['full-body', 'calves', 'quads'], 45, [
      ex('treadmill-run', 6, '3 min hard', 120),
      ex('jump-rope', 4, '1 min', 45),
      ex('plank', 3, '60 s', 45),
    ]),
    s('metcon', 'Long Metcon', '20-minute AMRAP', ['full-body', 'core', 'shoulders'], 50, [
      ex('kettlebell-swing', 5, '20', 0),
      ex('pull-up', 5, '10', 0),
      ex('box-jump', 5, '15', 0),
      ex('rowing-machine', 5, '250 m', 0),
      ex('mountain-climber', 5, '40', 90, 'Rest only after full rounds.'),
    ]),
    s('aerobic', 'Aerobic Base', 'Long zone 2', ['full-body'], 50, [
      ex('rowing-machine', 1, '20 min', 120, 'Zone 2.'),
      ex('treadmill-run', 1, '20 min', 0, 'Easy pace.'),
      ex('side-plank', 3, '45 s / side', 30),
    ]),
  ],
  weeklyTemplates: [
    wk(5, 'strength', 'intervals', _, 'metcon', 'aerobic', 'strength', _),
    wk(6, 'strength', 'intervals', 'aerobic', 'metcon', 'strength', 'aerobic', _),
  ],
  instructions: [
    'Never sacrifice technique on Olympic-style lifts for speed.',
    'Intervals at 90% max heart rate; easy days genuinely easy.',
    'Record metcon scores and retest every 4 weeks.',
    'Scale box jumps to step-ups if your Achilles feels stiff.',
  ],
  recovery: [
    'Fuel with carbohydrates around hard sessions.',
    'Monitor resting heart rate and HRV if you have a wearable.',
    'One full rest day each week is mandatory.',
  ],
  progression: 'Add one interval rep every 2 weeks and aim to beat each metcon score by one round when retested.',
  accent: 'sky',
  popularity: 79,
};

const athleticPerformance: WorkoutPlan = {
  id: 'athletic-performance',
  name: 'Athletic Performance',
  tagline: 'Power, speed and resilience for sport.',
  description:
    'Plyometrics, explosive lifts, unilateral strength and conditioning — structured like a professional off-season program.',
  level: 'advanced',
  goals: ['athletic', 'strength', 'endurance'],
  targetMuscles: ['full-body', 'quads', 'hamstrings', 'glutes', 'core', 'calves'],
  sessionDurationMin: 65,
  intensity: 4,
  equipment: ['barbell', 'dumbbell', 'kettlebell', 'box', 'pull-up-bar'],
  equipmentAccess: 'full-gym',
  durationWeeks: 10,
  sessions: [
    s('power-lower', 'Lower Power', 'Jumps + explosive lower', ['quads', 'glutes', 'calves'], 65, [
      ex('box-jump', 5, '3', 90, 'Step down — maximal intent each jump.'),
      ex('power-clean', 5, '3', 150),
      ex('front-squat', 4, '4', 180),
      ex('bulgarian-split-squat', 3, '6 / leg', 90),
      ex('nordic-curl', 3, '5', 90),
    ], WARMUP_HEAVY),
    s('power-upper', 'Upper Power', 'Explosive push and pull', ['chest', 'back', 'shoulders'], 60, [
      ex('push-up', 4, '6 explosive', 60),
      ex('barbell-bench-press', 4, '4', 150),
      ex('pull-up', 4, '5', 120),
      ex('dumbbell-row', 3, '8 / arm', 75),
      ex('face-pull', 3, '15', 45),
    ], WARMUP_HEAVY),
    s('speed', 'Speed & Agility', 'Sprints, rope and core', ['full-body', 'calves', 'core'], 45, [
      ex('high-knees', 5, '15 s', 60),
      ex('jump-squat', 4, '5', 75),
      ex('jump-rope', 5, '45 s', 45),
      ex('treadmill-run', 6, '15 s sprint', 75),
      ex('russian-twist', 3, '20', 45),
    ]),
    s('strength', 'Strength Endurance', 'Unilateral and carries', ['hamstrings', 'glutes', 'core', 'forearms'], 55, [
      ex('romanian-deadlift', 4, '6', 150),
      ex('step-up', 3, '8 / leg', 75),
      ex('kettlebell-swing', 4, '15', 60),
      ex('farmers-walk', 4, '40 m', 90),
      ex('side-plank', 3, '45 s / side', 30),
    ]),
  ],
  weeklyTemplates: [
    wk(5, 'power-lower', 'power-upper', _, 'speed', 'strength', 'power-upper', _),
    wk(6, 'power-lower', 'power-upper', 'speed', 'strength', 'power-lower', 'speed', _),
  ],
  instructions: [
    'Power work comes first in every session while you are fresh.',
    'Low reps, full rest, maximal speed on plyometrics and cleans.',
    'Stop a plyometric set the moment ground contacts feel slow or heavy.',
    'Coordinate this plan with your sport practice load.',
  ],
  recovery: [
    'Soft-tissue work and mobility 10 minutes daily.',
    'Reduce plyometric volume during heavy sport weeks.',
    'Sleep is the best performance enhancer available.',
  ],
  progression: 'Progress jump height/box height and load on strength lifts every 2 weeks; keep plyometric contacts under 100 per session.',
  accent: 'ember',
  popularity: 77,
};

const muscleSpecialization: WorkoutPlan = {
  id: 'arms-shoulders-specialization',
  name: 'Arms & Shoulders Specialization',
  tagline: 'Bring up lagging arms and delts in 8 weeks.',
  description:
    'A specialization block: arms and shoulders get high frequency and volume while the rest of the body is trained on maintenance volume.',
  level: 'advanced',
  goals: ['muscle-gain'],
  targetMuscles: ['biceps', 'triceps', 'shoulders', 'forearms'],
  sessionDurationMin: 60,
  intensity: 4,
  equipment: ['barbell', 'dumbbell', 'cable', 'ez-bar', 'bench', 'dip-station'],
  equipmentAccess: 'full-gym',
  durationWeeks: 8,
  sessions: [
    s('arms-h', 'Arms — Heavy', 'Compound arm strength', ['biceps', 'triceps'], 60, [
      ex('close-grip-bench-press', 4, '6-8', 120),
      ex('chin-up', 4, '6-8', 120),
      ex('chest-dip', 3, '8-10', 90),
      ex('barbell-curl', 4, '8', 75),
      ex('skull-crusher', 3, '10', 75),
    ]),
    s('delts', 'Delts', 'All heads, high volume', ['shoulders'], 55, [
      ex('overhead-press', 4, '6-8', 150),
      ex('lateral-raise', 5, '12-20', 30),
      ex('arnold-press', 3, '10-12', 75),
      ex('rear-delt-fly', 4, '15-20', 30),
      ex('face-pull', 3, '15', 45),
    ]),
    s('arms-p', 'Arms — Pump', 'Isolation and forearms', ['biceps', 'triceps', 'forearms'], 50, [
      ex('preacher-curl', 4, '10-12', 60),
      ex('overhead-triceps-extension', 4, '12-15', 60),
      ex('hammer-curl', 3, '12', 45),
      ex('triceps-pushdown', 3, '15', 45),
      ex('wrist-curl', 3, '15-20', 30),
      ex('reverse-wrist-curl', 3, '15-20', 30),
    ]),
    s('maint', 'Maintenance Full Body', 'Keep the rest of you strong', ['chest', 'back', 'quads', 'hamstrings'], 55, [
      ex('back-squat', 3, '6-8', 150),
      ex('barbell-bench-press', 3, '6-8', 150),
      ex('romanian-deadlift', 3, '8', 120),
      ex('lat-pulldown', 3, '10', 75),
      ex('hanging-leg-raise', 3, '12', 45),
    ]),
  ],
  weeklyTemplates: [
    wk(5, 'arms-h', 'delts', 'maint', _, 'arms-p', 'delts', _),
    wk(6, 'arms-h', 'delts', 'maint', 'arms-p', 'delts', 'maint', _),
  ],
  instructions: [
    'Specialise one area at a time — keep other muscles at maintenance volume.',
    'Rotate elbow-friendly variations if joints feel irritated.',
    'Full stretch and squeeze on every isolation rep.',
    'Take progress photos and arm measurements every 2 weeks.',
  ],
  recovery: [
    'Elbows and shoulders are sensitive to volume — warm up thoroughly.',
    'A slight calorie surplus maximises results.',
    'Return to a balanced plan after 8 weeks.',
  ],
  progression: 'Add a set to arm and delt isolation work every two weeks; increase weight when reps exceed the range.',
  accent: 'violet',
  popularity: 75,
};

const advancedCore: WorkoutPlan = {
  id: 'advanced-core',
  name: 'Advanced Core Training',
  tagline: 'Bulletproof trunk strength for heavy lifting.',
  description:
    'Heavy loaded carries, hanging work, rollouts and anti-rotation drills that transfer to big lifts and athletic movement.',
  level: 'advanced',
  goals: ['strength', 'athletic', 'general-fitness'],
  targetMuscles: ['core', 'back', 'glutes', 'forearms'],
  sessionDurationMin: 45,
  intensity: 4,
  equipment: ['pull-up-bar', 'kettlebell', 'dumbbell', 'cable', 'barbell'],
  equipmentAccess: 'full-gym',
  durationWeeks: 8,
  sessions: [
    s('anti-ext', 'Anti-Extension', 'Rollouts and long-lever planks', ['core', 'shoulders'], 45, [
      ex('ab-wheel-rollout', 5, '10-12', 75),
      ex('plank', 3, '90 s', 60, 'Add a plate on the back once easy.'),
      ex('dead-bug', 3, '12 / side', 45),
      ex('hanging-leg-raise', 4, '12-15', 60),
    ]),
    s('rotation', 'Rotation & Anti-Rotation', 'Obliques and transverse abdominis', ['core', 'glutes'], 40, [
      ex('russian-twist', 4, '24', 45),
      ex('side-plank', 4, '60 s / side', 30),
      ex('bicycle-crunch', 3, '40', 30),
      ex('kettlebell-swing', 4, '20', 60),
    ]),
    s('loaded', 'Loaded Core', 'Carries and heavy bracing', ['core', 'back', 'forearms'], 45, [
      ex('farmers-walk', 5, '40 m', 90),
      ex('good-morning', 3, '8', 120),
      ex('superman', 3, '15', 45),
      ex('dead-hang', 3, '45 s', 60),
      ex('lying-leg-raise', 3, '15', 45),
    ]),
  ],
  weeklyTemplates: [
    wk(5, 'anti-ext', 'rotation', _, 'loaded', 'anti-ext', 'rotation', _),
    wk(6, 'anti-ext', 'rotation', 'loaded', 'anti-ext', 'rotation', 'loaded', _),
  ],
  instructions: [
    'Can be run alongside a strength program — place it after main lifts.',
    'Move slowly on rollouts; stop before your lower back arches.',
    'Breathe behind the brace on carries.',
    'Use straps-free grip on carries to build forearm strength.',
  ],
  recovery: [
    'Avoid heavy loaded core work the day before heavy deadlifts.',
    'Hip flexor and lat stretching keeps the pelvis neutral.',
    'Reduce volume if lower-back fatigue lingers.',
  ],
  progression: 'Progress to standing rollouts, toes-to-bar and heavier carries; add 5 kg to carries every 2 weeks.',
  accent: 'lime',
  popularity: 72,
};

export const WORKOUT_PLANS: WorkoutPlan[] = [
  // Beginner
  fullBodyFoundations,
  beginnerWeightTraining,
  basicStrength,
  beginnerCardio,
  homeNoEquipment,
  beginnerFatLoss,
  beginnerMuscleBuilding,
  mobilityFlexibility,
  // Intermediate
  ppl,
  upperLower,
  muscleBuilding,
  strengthTraining,
  fatLossConditioning,
  hypertrophy,
  coreStrengthening,
  progressiveOverload,
  // Advanced
  advancedPpl,
  bodyPartSplit,
  advancedHypertrophy,
  powerlifting,
  advancedConditioning,
  athleticPerformance,
  muscleSpecialization,
  advancedCore,
];
