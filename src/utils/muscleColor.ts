import { MuscleColor, MuscleColorAlpha, MuscleColorKey } from '../theme/colors';

/**
 * Maps ExerciseDB `bodyPart` values to MuscleColor keys.
 * ExerciseDB uses these bodyPart strings (lowercase):
 * "back", "cardio", "chest", "lower arms", "lower legs",
 * "neck", "shoulders", "upper arms", "upper legs", "waist"
 */
const BODY_PART_MAP: Record<string, MuscleColorKey> = {
  'back':        'back',
  'cardio':      'cardio',
  'chest':       'chest',
  'lower arms':  'arms',
  'lower legs':  'calves',
  'neck':        'default',
  'shoulders':   'shoulders',
  'upper arms':  'arms',
  'upper legs':  'legs',
  'waist':       'core',
};

/**
 * Returns the full hex color for a given ExerciseDB bodyPart string.
 * Falls back to MuscleColor.default for unrecognized values.
 */
export function getMuscleColor(bodyPart: string): string {
  const key = BODY_PART_MAP[bodyPart.toLowerCase()] ?? 'default';
  return MuscleColor[key];
}

/**
 * Returns the 15% opacity alpha version of the muscle color.
 * Used for tag/chip backgrounds.
 */
export function getMuscleColorAlpha(bodyPart: string): string {
  const key = BODY_PART_MAP[bodyPart.toLowerCase()] ?? 'default';
  return MuscleColorAlpha[key];
}

/**
 * Returns the MuscleColorKey for a bodyPart.
 * Used when the key itself (not the hex value) is needed
 * (e.g. calendar dot rendering, recovery heatmap).
 */
export function getMuscleColorKey(bodyPart: string): MuscleColorKey {
  return BODY_PART_MAP[bodyPart.toLowerCase()] ?? 'default';
}
