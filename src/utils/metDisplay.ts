import { IntensityCategory } from '../types';

/**
 * Converts a MET value to an intensity category.
 * ACSM classification:
 *   < 3.0  → light
 *   3.0–5.9 → moderate
 *   ≥ 6.0  → vigorous
 */
export function metToIntensityCategory(met: number): IntensityCategory {
  if (met < 3.0) return 'light';
  if (met < 6.0) return 'moderate';
  return 'vigorous';
}

/**
 * Converts a MET value to a human-readable intensity label.
 * Never displays raw MET values to the user.
 */
export function metToIntensityLabel(met: number): string {
  const category = metToIntensityCategory(met);
  switch (category) {
    case 'light':    return 'Light';
    case 'moderate': return 'Moderate';
    case 'vigorous': return 'Vigorous';
  }
}

/**
 * Converts a MET value to the "X× your resting rate" effort label.
 * MET is defined relative to resting (1 MET = resting metabolic rate).
 */
export function metToEffortLabel(met: number): string {
  const rounded = Math.round(met * 10) / 10;
  return `${rounded}× your resting rate`;
}

/**
 * Converts a MET value to an effort percentage based on an estimated
 * maximum MET. Used for displaying relative effort.
 * Estimated max MET ≈ 18 for average adult (can be overridden).
 */
export function metToEffortPercent(met: number, maxMet: number = 18): number {
  return Math.min(100, Math.round((met / maxMet) * 100));
}
