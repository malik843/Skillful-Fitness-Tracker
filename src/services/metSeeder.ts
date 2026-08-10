import metMapping from '../assets/met-mapping.json';
import { IntensityCategory } from '../types';

interface MetResult {
  met_value: number;
  intensity_category: IntensityCategory;
}

const DEFAULT_MET = 3.5;
const DEFAULT_INTENSITY: IntensityCategory = 'moderate';

/**
 * Resolves MET value and intensity category for a given
 * ExerciseDB bodyPart + targetMuscle combination.
 *
 * Key format: "bodyPart:targetMuscle" (lowercase, matching ExerciseDB values)
 * Sourced from the 2024 Adult Compendium of Physical Activities.
 * Falls back to 3.5 MET / moderate if no match found.
 */
export function resolveMet(bodyPart: string, targetMuscle: string): MetResult {
  const key = `${bodyPart.toLowerCase()}:${targetMuscle.toLowerCase()}`;
  const entry = (metMapping as Record<string, { met: number; intensity: string }>)[key];

  if (!entry) {
    return { met_value: DEFAULT_MET, intensity_category: DEFAULT_INTENSITY };
  }

  return {
    met_value: entry.met,
    intensity_category: entry.intensity as IntensityCategory,
  };
}
