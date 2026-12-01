export interface NavLink {
  label: string;
  path: string;
  icon: string;
  description?: string;
  exact?: boolean;
  query?: Record<string, string>;
}

export interface NavItem extends NavLink {
  /** Dropdown/mega-menu children. */
  children?: NavLink[];
  /** Render children as a wide mega menu. */
  mega?: boolean;
}

export const CALCULATOR_LINKS: NavLink[] = [
  { label: 'BMI', path: '/calculators/bmi', icon: 'bi-speedometer2', description: 'Body mass index' },
  { label: 'BMR', path: '/calculators/bmr', icon: 'bi-fire', description: 'Calories at rest' },
  { label: 'TDEE', path: '/calculators/tdee', icon: 'bi-lightning-charge', description: 'Total daily energy' },
  { label: 'Calorie target', path: '/calculators/calories', icon: 'bi-bullseye', description: 'Daily calorie goal' },
  { label: 'Protein', path: '/calculators/protein', icon: 'bi-egg-fried', description: 'Daily protein needs' },
  { label: 'Macros', path: '/calculators/macros', icon: 'bi-pie-chart', description: 'Protein · carbs · fat' },
  { label: 'Body fat', path: '/calculators/body-fat', icon: 'bi-percent', description: 'Navy method estimate' },
  { label: 'Ideal weight', path: '/calculators/ideal-weight', icon: 'bi-person-check', description: 'Four formulas compared' },
  { label: 'Water intake', path: '/calculators/water', icon: 'bi-droplet', description: 'Daily hydration' },
  { label: 'One-rep max', path: '/calculators/one-rep-max', icon: 'bi-trophy', description: 'Estimate your 1RM' },
];

export const MAIN_NAV: NavItem[] = [
  { label: 'Home', path: '/', icon: 'bi-house', exact: true },
  {
    label: 'Plans',
    path: '/plans',
    icon: 'bi-journal-text',
    mega: true,
    children: [
      { label: 'Beginner plans', path: '/plans', query: { level: 'beginner' }, icon: 'bi-reception-1', description: '3–5 day foundations' },
      { label: 'Intermediate plans', path: '/plans', query: { level: 'intermediate' }, icon: 'bi-reception-2', description: 'PPL, upper/lower, hypertrophy' },
      { label: 'Advanced plans', path: '/plans', query: { level: 'advanced' }, icon: 'bi-reception-4', description: 'Powerlifting, specialization' },
      { label: 'Saved plans', path: '/profile', query: { tab: 'saved' }, icon: 'bi-bookmark', description: 'Plans you bookmarked' },
    ],
  },
  { label: 'Exercises', path: '/exercises', icon: 'bi-person-arms-up' },
  {
    label: 'Tracker',
    path: '/tracker',
    icon: 'bi-stopwatch',
    children: [
      { label: 'Dashboard', path: '/dashboard', icon: 'bi-grid-1x2', description: 'Your training at a glance' },
      { label: 'My routines', path: '/tracker', icon: 'bi-list-check', description: 'Build & schedule workouts', exact: true },
      { label: 'Workout history', path: '/tracker/history', icon: 'bi-clock-history', description: 'Every session you logged' },
      { label: 'Timers', path: '/tracker/timers', icon: 'bi-alarm', description: 'Interval, rest & stopwatch' },
    ],
  },
  { label: 'Nutrition', path: '/nutrition', icon: 'bi-egg-fried' },
  { label: 'Calculators', path: '/calculators', icon: 'bi-calculator', mega: true, children: CALCULATOR_LINKS },
  { label: 'Challenges', path: '/challenges', icon: 'bi-flag' },
  { label: 'Progress', path: '/progress', icon: 'bi-graph-up-arrow' },
  // {
  //   label: 'Learn',
  //   path: '/articles',
  //   icon: 'bi-book',
  //   children: [
  //     { label: 'Articles', path: '/articles', icon: 'bi-newspaper', description: 'Training & nutrition guides' },
  //     { label: 'Glossary', path: '/learn/glossary', icon: 'bi-alphabet', description: 'Fitness terms explained' },
  //     { label: 'Equipment guide', path: '/learn/equipment', icon: 'bi-tools', description: 'Know your gym' },
  //     { label: 'Workout music', path: '/learn/music', icon: 'bi-music-note-beamed', description: 'Playlists by tempo' },
  //     { label: 'FAQ', path: '/learn/faq', icon: 'bi-question-circle', description: 'Common questions' },
  //     { label: 'Contact & feedback', path: '/learn/contact', icon: 'bi-envelope', description: 'Get in touch' },
  //   ],
  // },
];

/** Bottom tab bar on mobile. */
export const TAB_BAR: NavLink[] = [
  { label: 'Home', path: '/', icon: 'bi-house', exact: true },
  { label: 'Plans', path: '/plans', icon: 'bi-journal-text' },
  { label: 'Train', path: '/dashboard', icon: 'bi-lightning-charge-fill' },
  { label: 'Exercises', path: '/exercises', icon: 'bi-person-arms-up' },
  { label: 'Progress', path: '/progress', icon: 'bi-graph-up-arrow' },
];
