import { Sex } from '../types';
import { calculateRMR } from './rmr';

/**
 * PATH 1 — Standard MET (default)
 * Formula: Calories = MET × weight_kg × (duration_mins / 60)
 * Used when: no RMR or HR data available.
 */
export function calcStandardMET(
  met: number,
  weight_kg: number,
  duration_mins: number
): number {
  return met * weight_kg * (duration_mins / 60);
}

/**
 * PATH 2 — Corrected MET (precision mode)
 * Uses Harris-Benedict RMR to personalize the MET value per individual.
 * Formula:
 *   correctedMET = (standardMET × 3.5) / (RMR / (weight_kg × 1440))
 *   Calories = correctedMET × weight_kg × (duration_mins / 60)
 * Used when: user has provided age, height, sex (RMR can be computed).
 */
export function calcCorrectedMET(
  met: number,
  weight_kg: number,
  height_cm: number,
  age: number,
  sex: Sex,
  duration_mins: number
): number {
  const rmr = calculateRMR(sex, weight_kg, height_cm, age);
  const correctedMet = (met * 3.5) / (rmr / (weight_kg * 1440));
  return correctedMet * weight_kg * (duration_mins / 60);
}

/**
 * PATH 3 — HR-based MET fallback
 * ACSM cardiovascular disease linear model.
 * Formula: MET = 6 × (HR_exercise - HR_rest) / HR_rest + 1
 * Used when: user has a resting HR recorded and logged HR during session.
 */
export function calcHRBasedMET(
  hr_exercise: number,
  hr_rest: number,
  weight_kg: number,
  duration_mins: number
): number {
  const met = 6 * ((hr_exercise - hr_rest) / hr_rest) + 1;
  return met * weight_kg * (duration_mins / 60);
}

/**
 * Master calorie resolver.
 * Selects the most precise path based on available data.
 * Priority: HR > Corrected MET > Standard MET
 *
 * This is the only function callers should use. Never call path functions
 * directly from UI components.
 */
export interface CalorieInput {
  met: number;
  weight_kg: number;
  duration_mins: number;
  // Corrected MET inputs (optional)
  height_cm?: number;
  age?: number;
  sex?: Sex;
  // HR inputs (optional)
  hr_exercise?: number;
  hr_rest?: number;
  // Mode override
  precisionMode?: boolean; // if true, forces Corrected MET when data available
}

export interface CalorieResult {
  kcal: number;
  path: 'standard' | 'corrected' | 'hr_based';
  met_used: number;
}

export function resolveCalories(input: CalorieInput): CalorieResult {
  const {
    met, weight_kg, duration_mins,
    height_cm, age, sex,
    hr_exercise, hr_rest,
    precisionMode = false,
  } = input;

  // PATH 3: HR-based (highest priority when HR data present)
  if (hr_exercise && hr_rest && hr_exercise > hr_rest) {
    const kcal = calcHRBasedMET(hr_exercise, hr_rest, weight_kg, duration_mins);
    const met_used = 6 * ((hr_exercise - hr_rest) / hr_rest) + 1;
    return { kcal: Math.round(kcal * 10) / 10, path: 'hr_based', met_used };
  }

  // PATH 2: Corrected MET (when precision mode + full profile available)
  if (precisionMode && height_cm && age && sex) {
    const kcal = calcCorrectedMET(met, weight_kg, height_cm, age, sex, duration_mins);
    return { kcal: Math.round(kcal * 10) / 10, path: 'corrected', met_used: met };
  }

  // PATH 1: Standard MET (default fallback)
  const kcal = calcStandardMET(met, weight_kg, duration_mins);
  return { kcal: Math.round(kcal * 10) / 10, path: 'standard', met_used: met };
}

/**
 * Computes total session calories by summing across all log details.
 * Called by useWorkoutLog and the context builder.
 * Calories are NEVER stored — always computed at query time.
 */
export interface SessionExercise {
  met: number;
  duration_mins: number;
  hr_exercise?: number;
}

export function calcSessionCalories(
  exercises: SessionExercise[],
  user: { weight_kg: number; height_cm: number; age: number; sex: Sex; resting_hr?: number },
  precisionMode = false
): number {
  return exercises.reduce((total, ex) => {
    const result = resolveCalories({
      met: ex.met,
      weight_kg: user.weight_kg,
      duration_mins: ex.duration_mins,
      height_cm: user.height_cm,
      age: user.age,
      sex: user.sex,
      hr_exercise: ex.hr_exercise,
      hr_rest: user.resting_hr,
      precisionMode,
    });
    return total + result.kcal;
  }, 0);
}
