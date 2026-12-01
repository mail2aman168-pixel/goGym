import { Challenge, ChallengeDay } from '../models';

/** Mock challenge catalog. API: GET /api/challenges */

/** Builds a progressive plan: `start` + `step` every `every` days, with rest on every `restEvery`-th day. */
function progression(days: number, start: number, step: number, unit: string, opts: { every?: number; restEvery?: number; max?: number } = {}): ChallengeDay[] {
  const every = opts.every ?? 1;
  let training = 0;
  return Array.from({ length: days }, (_, i) => {
    const day = i + 1;
    if (opts.restEvery && day % opts.restEvery === 0) return { day, target: 'Rest & recover', amount: 0, rest: true };
    const amount = Math.min(opts.max ?? Infinity, start + Math.floor(training / every) * step);
    training++;
    return { day, target: `${amount.toLocaleString()} ${unit}`, amount };
  });
}

/** Cycles through a list of named daily targets. */
function rotation(days: number, items: { target: string; amount: number; rest?: boolean }[]): ChallengeDay[] {
  return Array.from({ length: days }, (_, i) => ({ day: i + 1, ...items[i % items.length] }));
}

export const CHALLENGES: Challenge[] = [
  {
    id: '7-day-beginner',
    name: '7-Day Beginner Kickstart',
    tagline: 'One week to build the habit.',
    description: 'Short, approachable daily sessions that introduce the basic movement patterns — squat, push, hinge, core — and finish with an active-recovery day.',
    durationDays: 7,
    difficulty: 'beginner',
    category: 'habit',
    unit: 'minutes',
    icon: 'bi-rocket-takeoff',
    accent: 'lime',
    days: [
      { day: 1, target: '15 min full-body basics', amount: 15 },
      { day: 2, target: '20 min brisk walk', amount: 20 },
      { day: 3, target: '15 min lower body + core', amount: 15 },
      { day: 4, target: '10 min mobility flow', amount: 10 },
      { day: 5, target: '20 min upper body + core', amount: 20 },
      { day: 6, target: '25 min walk or easy cycle', amount: 25 },
      { day: 7, target: 'Rest & stretch', amount: 0, rest: true },
    ],
    tips: ['Schedule your session like a meeting — same time each day.', 'Stop 1–2 reps before form breaks down.', 'Celebrate finishing, not perfection.'],
    badge: { name: 'First Steps', icon: 'bi-rocket-takeoff-fill' },
  },
  {
    id: '30-day-fitness',
    name: '30-Day Fitness Challenge',
    tagline: 'Full-body fitness, one day at a time.',
    description: 'A month of rotating strength, cardio and mobility days with a rest day every week. Session length grows gradually so you finish fitter than you started.',
    durationDays: 30,
    difficulty: 'intermediate',
    category: 'cardio',
    unit: 'minutes',
    icon: 'bi-calendar2-check',
    accent: 'sky',
    days: progression(30, 20, 5, 'min workout', { every: 7, restEvery: 7, max: 40 }),
    tips: ['Alternate hard and easy days.', 'Track your sessions in the Tracker to see your streak.', 'Sleep 7–9 hours — recovery is where fitness is built.'],
    badge: { name: 'Month Strong', icon: 'bi-calendar2-check-fill' },
  },
  {
    id: '30-day-fat-loss',
    name: '30-Day Fat-Loss Challenge',
    tagline: 'Move more, every day.',
    description: 'Daily conditioning targets combining steps, circuits and intervals. Pair it with a modest calorie deficit (see the calorie calculator) for best results.',
    durationDays: 30,
    difficulty: 'intermediate',
    category: 'fat-loss',
    unit: 'minutes',
    icon: 'bi-fire',
    accent: 'ember',
    days: rotation(30, [
      { target: '25 min circuit + 8k steps', amount: 25 },
      { target: '30 min brisk walk + 8k steps', amount: 30 },
      { target: '20 min HIIT intervals', amount: 20 },
      { target: '30 min strength circuit', amount: 30 },
      { target: '40 min zone 2 cardio', amount: 40 },
      { target: '20 min HIIT + core', amount: 20 },
      { target: 'Active rest — light walk', amount: 0, rest: true },
    ]),
    tips: ['Aim for 0.5 kg/week — faster losses tend to cost muscle.', 'Keep protein high (1.6–2.2 g/kg).', 'Steps add up: they burn more than most people expect.'],
    badge: { name: 'Fat Burner', icon: 'bi-fire' },
  },
  {
    id: '30-day-push-up',
    name: '30-Day Push-Up Challenge',
    tagline: 'From 10 to 50 push-ups a day.',
    description: 'Progressive daily push-up volume, split into as many sets as you need. Rest days every fifth day let your chest, shoulders and triceps adapt.',
    durationDays: 30,
    difficulty: 'intermediate',
    category: 'strength',
    unit: 'push-ups',
    icon: 'bi-arrow-down-up',
    accent: 'lime',
    days: progression(30, 10, 2, 'push-ups', { restEvery: 5, max: 60 }),
    tips: ['Split the total into sets of 5–15 throughout the day.', 'Use knee push-ups or an incline to keep form strict.', 'Squeeze glutes and brace — body in one straight line.'],
    badge: { name: 'Push Master', icon: 'bi-award-fill' },
  },
  {
    id: 'plank-challenge',
    name: '21-Day Plank Challenge',
    tagline: 'Build a rock-solid core.',
    description: 'Hold a forearm plank a little longer every day — from 20 seconds to over 2 minutes. Break the time into holds if needed.',
    durationDays: 21,
    difficulty: 'beginner',
    category: 'core',
    unit: 'seconds',
    icon: 'bi-hourglass-split',
    accent: 'violet',
    days: progression(21, 20, 6, 'seconds', { restEvery: 7 }),
    tips: ['Elbows under shoulders, ribs down, glutes squeezed.', 'Quality over time — stop when hips sag.', 'Breathe slowly through your nose.'],
    badge: { name: 'Iron Core', icon: 'bi-shield-fill-check' },
  },
  {
    id: 'squat-challenge',
    name: '30-Day Squat Challenge',
    tagline: 'Stronger legs in a month.',
    description: 'Bodyweight squats with steadily rising volume. Keep heels down and chest up; add a pause at the bottom when it gets easy.',
    durationDays: 30,
    difficulty: 'beginner',
    category: 'strength',
    unit: 'squats',
    icon: 'bi-chevron-double-down',
    accent: 'sky',
    days: progression(30, 30, 5, 'squats', { restEvery: 6, max: 150 }),
    tips: ['Sit back and down, knees tracking over toes.', 'Spread reps across the day if needed.', 'Hold a light weight once 100 feels easy.'],
    badge: { name: 'Leg Legend', icon: 'bi-lightning-charge-fill' },
  },
  {
    id: 'daily-walking',
    name: 'Daily Walking Challenge',
    tagline: 'Step your way to better health.',
    description: 'Build up from 6,000 to 10,000+ steps a day over four weeks. Walking improves cardiovascular health, mood and recovery.',
    durationDays: 28,
    difficulty: 'beginner',
    category: 'cardio',
    unit: 'steps',
    icon: 'bi-person-walking',
    accent: 'lime',
    days: progression(28, 6000, 1000, 'steps', { every: 7, max: 10000 }),
    tips: ['Take a 10-minute walk after meals.', 'Use stairs and park further away.', 'Most phones count steps automatically.'],
    badge: { name: 'Trailblazer', icon: 'bi-signpost-2-fill' },
  },
  {
    id: 'consistency',
    name: '4-Week Consistency Challenge',
    tagline: 'Show up 4 times a week.',
    description: 'The habit that beats every program: train at least four days per week for a month. Any workout counts — tick off each training day.',
    durationDays: 28,
    difficulty: 'beginner',
    category: 'habit',
    unit: 'workouts',
    icon: 'bi-check2-all',
    accent: 'violet',
    days: rotation(28, [
      { target: 'Workout #1 of the week', amount: 1 },
      { target: 'Rest day', amount: 0, rest: true },
      { target: 'Workout #2 of the week', amount: 1 },
      { target: 'Rest day', amount: 0, rest: true },
      { target: 'Workout #3 of the week', amount: 1 },
      { target: 'Workout #4 of the week', amount: 1 },
      { target: 'Rest day', amount: 0, rest: true },
    ]),
    tips: ['Pick fixed training days and protect them.', 'Short sessions count — 20 minutes beats zero.', 'Never miss twice in a row.'],
    badge: { name: 'Unbreakable', icon: 'bi-infinity' },
  },
  {
    id: '14-day-core',
    name: '14-Day Core Challenge',
    tagline: 'Two weeks of focused ab work.',
    description: 'Daily 10–15 minute core circuits rotating anti-extension, anti-rotation and flexion work: planks, dead bugs, leg raises and Russian twists.',
    durationDays: 14,
    difficulty: 'intermediate',
    category: 'core',
    unit: 'rounds',
    icon: 'bi-grid-3x3',
    accent: 'ember',
    days: progression(14, 2, 1, 'core circuit rounds', { every: 3, restEvery: 7, max: 5 }),
    tips: ['Move slowly — control beats speed.', 'Exhale fully on each rep to engage deep abs.', 'Visible abs also need low body fat; train and eat well.'],
    badge: { name: 'Core Crusher', icon: 'bi-gem' },
  },
];
