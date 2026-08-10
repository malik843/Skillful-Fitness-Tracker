import { getDb } from '../db';
import { Exercise } from '../types';
import { fetchExerciseDetail } from './exerciseDb';
import { resolveMet } from './metSeeder';

/**
 * Ensures a given exercise row has full detail (instructions, tips,
 * overview, video, images, body parts, muscles) populated. If detail_fetched_at
 * is already set, this returns the row unchanged with zero network calls.
 * Otherwise it makes exactly one live request, merges the result into SQLite,
 * and returns the updated row.
 */
export async function ensureExerciseDetail(exercise: Exercise): Promise<Exercise> {
  if (exercise.detail_fetched_at) {
    return exercise;
  }

  const detail = await fetchExerciseDetail(exercise.exercise_id);
  const now = new Date().toISOString();

  const bodyPart = (detail.bodyParts?.[0] ?? exercise.body_part ?? 'general').toLowerCase();
  const targetMuscle = (detail.targetMuscles?.[0] ?? exercise.target_muscle ?? 'general').toLowerCase();
  const equipment = (detail.equipments?.[0] ?? exercise.equipment ?? 'body weight').toLowerCase();
  const { met_value, intensity_category } = resolveMet(bodyPart, targetMuscle);

  const db = await getDb();
  await db.runAsync(
    `UPDATE exercises SET
      body_part = ?,
      target_muscle = ?,
      secondary_muscles = ?,
      equipment = ?,
      overview = ?,
      instructions = ?,
      exercise_tips = ?,
      video_url = ?,
      image_url_360 = ?,
      exercise_type = ?,
      met_value = ?,
      intensity_category = ?,
      detail_fetched_at = ?
     WHERE exercise_id = ?`,
    [
      bodyPart,
      targetMuscle,
      JSON.stringify(detail.secondaryMuscles ?? []),
      equipment,
      detail.overview ?? '',
      JSON.stringify(detail.instructions ?? []),
      JSON.stringify(detail.exerciseTips ?? []),
      detail.videoUrl ?? '',
      detail.imageUrls?.['360p'] ?? exercise.image_url ?? '',
      detail.exerciseType ?? exercise.exercise_type ?? 'STRENGTH',
      met_value,
      intensity_category,
      now,
      exercise.exercise_id,
    ]
  );

  return {
    ...exercise,
    body_part: bodyPart,
    target_muscle: targetMuscle,
    secondary_muscles: JSON.stringify(detail.secondaryMuscles ?? []),
    equipment: equipment,
    overview: detail.overview,
    instructions: JSON.stringify(detail.instructions ?? []),
    exercise_tips: JSON.stringify(detail.exerciseTips ?? []),
    video_url: detail.videoUrl,
    image_url_360: detail.imageUrls?.['360p'] ?? exercise.image_url,
    exercise_type: detail.exerciseType ?? exercise.exercise_type ?? 'STRENGTH',
    met_value,
    intensity_category,
    detail_fetched_at: now,
  };
}
