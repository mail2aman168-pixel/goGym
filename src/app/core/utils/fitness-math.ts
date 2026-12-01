import { ActivityLevel, FitnessGoal, Sex } from '../models';
import { round } from './id.utils';

/**
 * Pure fitness formulas. All inputs are metric (kg, cm, years).
 * These are population-level estimates; UI must present them with appropriate disclaimers.
 */

// ---------- BMI ----------
export type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obese';

export function bmi(weightKg: number, heightCm: number): number {
  const m = heightCm / 100;
  return round(weightKg / (m * m), 1);
}

export function bmiCategory(value: number): BmiCategory {
  if (value < 18.5) return 'underweight';
  if (value < 25) return 'normal';
  if (value < 30) return 'overweight';
  return 'obese';
}

/** Healthy weight range (BMI 18.5–24.9) for a height. */
export function healthyWeightRange(heightCm: number): [number, number] {
  const m2 = (heightCm / 100) ** 2;
  return [round(18.5 * m2, 1), round(24.9 * m2, 1)];
}

// ---------- BMR / TDEE ----------
/** Mifflin–St Jeor equation (kcal/day). */
export function bmrMifflin(sex: Sex, weightKg: number, heightCm: number, age: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(sex === 'male' ? base + 5 : base - 161);
}

/** Katch–McArdle (requires body-fat %). */
export function bmrKatch(weightKg: number, bodyFatPct: number): number {
  const lbm = weightKg * (1 - bodyFatPct / 100);
  return Math.round(370 + 21.6 * lbm);
}

export const ACTIVITY_LEVELS: readonly { id: ActivityLevel; label: string; factor: number; description: string }[] = [
  { id: 'sedentary', label: 'Sedentary', factor: 1.2, description: 'Desk job, little or no exercise' },
  { id: 'light', label: 'Lightly active', factor: 1.375, description: 'Light exercise 1–3 days/week' },
  { id: 'moderate', label: 'Moderately active', factor: 1.55, description: 'Moderate exercise 3–5 days/week' },
  { id: 'active', label: 'Very active', factor: 1.725, description: 'Hard exercise 6–7 days/week' },
  { id: 'very-active', label: 'Extra active', factor: 1.9, description: 'Physical job plus hard training' },
];

export function activityFactor(level: ActivityLevel): number {
  return ACTIVITY_LEVELS.find((a) => a.id === level)?.factor ?? 1.2;
}

export function tdee(bmrValue: number, level: ActivityLevel): number {
  return Math.round(bmrValue * activityFactor(level));
}

// ---------- Calorie targets ----------
export type CalorieGoal = 'lose-fast' | 'lose' | 'maintain' | 'gain' | 'gain-fast';

export const CALORIE_GOALS: readonly { id: CalorieGoal; label: string; delta: number; weeklyKg: number }[] = [
  { id: 'lose-fast', label: 'Lose ~0.75 kg/week', delta: -750, weeklyKg: -0.75 },
  { id: 'lose', label: 'Lose ~0.5 kg/week', delta: -500, weeklyKg: -0.5 },
  { id: 'maintain', label: 'Maintain weight', delta: 0, weeklyKg: 0 },
  { id: 'gain', label: 'Gain ~0.25 kg/week', delta: 250, weeklyKg: 0.25 },
  { id: 'gain-fast', label: 'Gain ~0.5 kg/week', delta: 500, weeklyKg: 0.5 },
];

/** Never recommend below a conservative floor without medical supervision. */
export function calorieTarget(tdeeValue: number, goal: CalorieGoal, sex: Sex): { target: number; floored: boolean } {
  const delta = CALORIE_GOALS.find((g) => g.id === goal)?.delta ?? 0;
  const floor = sex === 'male' ? 1500 : 1200;
  const raw = tdeeValue + delta;
  return { target: Math.max(raw, floor), floored: raw < floor };
}

// ---------- Protein ----------
/** Evidence-based ranges in g/kg body weight. */
export const PROTEIN_FACTORS: Record<FitnessGoal | 'sedentary', [number, number]> = {
  sedentary: [0.8, 1.0],
  'general-fitness': [1.2, 1.6],
  endurance: [1.2, 1.6],
  mobility: [1.0, 1.4],
  athletic: [1.4, 1.8],
  'fat-loss': [1.6, 2.2],
  'muscle-gain': [1.6, 2.2],
  strength: [1.6, 2.0],
};

export function proteinRange(weightKg: number, goal: FitnessGoal | 'sedentary'): [number, number] {
  const [lo, hi] = PROTEIN_FACTORS[goal];
  return [Math.round(weightKg * lo), Math.round(weightKg * hi)];
}

// ---------- Macros ----------
export interface MacroSplit {
  proteinG: number;
  carbsG: number;
  fatG: number;
  proteinPct: number;
  carbsPct: number;
  fatPct: number;
}

export const MACRO_PRESETS = {
  balanced: { label: 'Balanced', protein: 30, carbs: 40, fat: 30 },
  'low-carb': { label: 'Lower carb', protein: 35, carbs: 25, fat: 40 },
  'high-carb': { label: 'Performance (higher carb)', protein: 25, carbs: 50, fat: 25 },
  'high-protein': { label: 'High protein', protein: 40, carbs: 35, fat: 25 },
} as const;
export type MacroPreset = keyof typeof MACRO_PRESETS;

export function macrosFromPercent(calories: number, proteinPct: number, carbsPct: number, fatPct: number): MacroSplit {
  return {
    proteinG: Math.round((calories * proteinPct) / 100 / 4),
    carbsG: Math.round((calories * carbsPct) / 100 / 4),
    fatG: Math.round((calories * fatPct) / 100 / 9),
    proteinPct,
    carbsPct,
    fatPct,
  };
}

// ---------- Body fat ----------
/** U.S. Navy circumference method. All in cm. `hipCm` is required for females. */
export function bodyFatNavy(sex: Sex, heightCm: number, neckCm: number, waistCm: number, hipCm?: number): number | null {
  const log10 = Math.log10;
  if (sex === 'male') {
    if (waistCm - neckCm <= 0) return null;
    return round(495 / (1.0324 - 0.19077 * log10(waistCm - neckCm) + 0.15456 * log10(heightCm)) - 450, 1);
  }
  if (hipCm == null || waistCm + hipCm - neckCm <= 0) return null;
  return round(495 / (1.29579 - 0.35004 * log10(waistCm + hipCm - neckCm) + 0.221 * log10(heightCm)) - 450, 1);
}

/** Deurenberg BMI-based estimate (rough fallback). */
export function bodyFatFromBmi(bmiValue: number, age: number, sex: Sex): number {
  return round(1.2 * bmiValue + 0.23 * age - 10.8 * (sex === 'male' ? 1 : 0) - 5.4, 1);
}

export type BodyFatCategory = 'essential' | 'athletic' | 'fitness' | 'average' | 'high';

export function bodyFatCategory(pct: number, sex: Sex): BodyFatCategory {
  const t = sex === 'male' ? [6, 14, 18, 25] : [14, 21, 25, 32];
  if (pct < t[0]) return 'essential';
  if (pct < t[1]) return 'athletic';
  if (pct < t[2]) return 'fitness';
  if (pct < t[3]) return 'average';
  return 'high';
}

// ---------- Ideal weight ----------
export interface IdealWeightResult {
  devine: number;
  robinson: number;
  miller: number;
  hamwi: number;
  bmiRange: [number, number];
}

export function idealWeight(sex: Sex, heightCm: number): IdealWeightResult {
  const inchesOver5ft = Math.max(0, heightCm / 2.54 - 60);
  const m = sex === 'male';
  return {
    devine: round((m ? 50 : 45.5) + 2.3 * inchesOver5ft, 1),
    robinson: round((m ? 52 : 49) + (m ? 1.9 : 1.7) * inchesOver5ft, 1),
    miller: round((m ? 56.2 : 53.1) + (m ? 1.41 : 1.36) * inchesOver5ft, 1),
    hamwi: round((m ? 48 : 45.5) + (m ? 2.7 : 2.2) * inchesOver5ft, 1),
    bmiRange: healthyWeightRange(heightCm),
  };
}

// ---------- Water ----------
/** ~35 ml/kg baseline + ~500 ml per hour of exercise + climate adjustment. Returns litres. */
export function waterIntakeLitres(weightKg: number, exerciseMinPerDay: number, climate: 'temperate' | 'hot'): number {
  const base = weightKg * 0.035;
  const exercise = (exerciseMinPerDay / 60) * 0.5;
  const heat = climate === 'hot' ? 0.5 : 0;
  return round(base + exercise + heat, 1);
}

// ---------- One-rep max ----------
export function oneRepMax(weight: number, reps: number): { epley: number; brzycki: number; lombardi: number; average: number } {
  if (reps <= 1) return { epley: weight, brzycki: weight, lombardi: weight, average: weight };
  const epley = weight * (1 + reps / 30);
  const brzycki = reps < 37 ? (weight * 36) / (37 - reps) : epley;
  const lombardi = weight * reps ** 0.1;
  return { epley: round(epley, 1), brzycki: round(brzycki, 1), lombardi: round(lombardi, 1), average: round((epley + brzycki + lombardi) / 3, 1) };
}

/** Epley estimate, used for personal-record comparisons. */
export function epley1Rm(weight: number, reps: number): number {
  return reps <= 1 ? weight : round(weight * (1 + reps / 30), 1);
}

/** Percent-of-1RM table rows (reps → % of max), standard strength-training approximations. */
export const ONE_RM_PERCENT_TABLE: readonly { pct: number; reps: number }[] = [
  { pct: 100, reps: 1 },
  { pct: 95, reps: 2 },
  { pct: 93, reps: 3 },
  { pct: 90, reps: 4 },
  { pct: 87, reps: 5 },
  { pct: 85, reps: 6 },
  { pct: 83, reps: 7 },
  { pct: 80, reps: 8 },
  { pct: 77, reps: 9 },
  { pct: 75, reps: 10 },
  { pct: 70, reps: 12 },
  { pct: 65, reps: 15 },
];

// ---------- Calories burned ----------
/** kcal = MET × kg × hours. */
export function caloriesFromMet(met: number, weightKg: number, minutes: number): number {
  return Math.round(met * weightKg * (minutes / 60));
}

// ---------- Unit conversion ----------
export const kgToLb = (kg: number) => round(kg * 2.20462, 1);
export const lbToKg = (lb: number) => round(lb / 2.20462, 1);
export const cmToIn = (cm: number) => round(cm / 2.54, 1);
export const inToCm = (inch: number) => round(inch * 2.54, 1);
