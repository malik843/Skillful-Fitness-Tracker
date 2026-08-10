import { Exercise } from '../types';

/**
 * PLACEHOLDER HEURISTIC — not derived from real usage data.
 * Once enough workout_logs / log_details history accumulates, replace this
 * with a query-based average (AVG(duration_mins) per exercise_id) instead.
 *
 * Until then: a coarse estimate by exercise_type / equipment, in minutes,
 * covering a typical working-set block (not counting rest between exercises).
 */
export function estimateAvgDurationMins(
  exercise: Pick<Exercise, 'exercise_type' | 'equipment'>
): number {
  const type = (exercise.exercise_type ?? '').toUpperCase();
  const equipment = (exercise.equipment ?? '').toLowerCase();

  if (type === 'CARDIO') return 15;
  if (equipment === 'body weight') return 8;
  return 5; // default: typical strength working-set block
}

/**
 * Formats minutes as a short display string, e.g. "~5 min".
 */
export function formatAvgDuration(mins: number): string {
  return `~${mins} min`;
}
