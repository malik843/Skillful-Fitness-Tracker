import { useState, useEffect, useCallback } from 'react';
import { getDb } from '../db';
import { Exercise, IntensityCategory } from '../types';
import { searchExerciseDb } from '../services/exerciseDb';

export interface ExerciseFilters {
  search?: string;
  bodyPart?: string;
  equipment?: string;
  intensity?: IntensityCategory;
}

/**
 * Queries exercises from SQLite with SQL-level filtering and live fuzzy matching via AscendAPI v2.
 * All search bars across the app use this hook for live fuzzy search.
 */
export function useExercises(filters: ExerciseFilters = {}) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchExercises = useCallback(async () => {
    setLoading(true);
    let cancelled = false;

    try {
      const searchTerm = filters.search?.trim() ?? '';

      // If user typed a search query (>= 2 chars), trigger live AscendAPI v2 fuzzy search
      if (searchTerm.length >= 2) {
        try {
          const liveSearchResults = await searchExerciseDb(searchTerm);
          if (liveSearchResults.length > 0) {
            const db = await getDb();
            const now = new Date().toISOString();

            for (const item of liveSearchResults) {
              await db.runAsync(
                `INSERT OR IGNORE INTO exercises
                  (exercise_id, name, body_part, target_muscle, secondary_muscles,
                   equipment, image_url, image_url_360, video_url, overview,
                   instructions, exercise_tips, exercise_type,
                   met_value, intensity_category, seeded_at, detail_fetched_at)
                 VALUES (?, ?, 'general', 'general', '[]', 'body weight', ?, NULL, NULL, NULL, NULL, NULL, 'STRENGTH', 3.5, 'moderate', ?, NULL)`,
                [item.exerciseId, item.name, item.imageUrl ?? '', now]
              );
            }
          }
        } catch (apiErr) {
          console.error('Fuzzy search API error:', apiErr);
        }
      }

      if (cancelled) return;

      const db = await getDb();
      const conditions: string[] = [];
      const params: (string | number)[] = [];

      if (searchTerm) {
        conditions.push('(LOWER(name) LIKE ? OR LOWER(target_muscle) LIKE ? OR LOWER(body_part) LIKE ?)');
        const term = `%${searchTerm.toLowerCase()}%`;
        params.push(term, term, term);
      }
      if (filters.bodyPart) {
        conditions.push('LOWER(body_part) = ?');
        params.push(filters.bodyPart.toLowerCase());
      }
      if (filters.equipment) {
        conditions.push('LOWER(equipment) = ?');
        params.push(filters.equipment.toLowerCase());
      }
      if (filters.intensity) {
        conditions.push('intensity_category = ?');
        params.push(filters.intensity);
      }

      const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const sql = `SELECT * FROM exercises ${where} ORDER BY name ASC LIMIT 100`;
      const results = await db.getAllAsync<Exercise>(sql, params);

      if (!cancelled) {
        setExercises(results);
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }, [
    filters.search,
    filters.bodyPart,
    filters.equipment,
    filters.intensity,
  ]);

  useEffect(() => {
    fetchExercises();
  }, [fetchExercises]);

  return { exercises, loading, refetch: fetchExercises };
}

/**
 * Fetches distinct body parts from the exercises table, sorted A-Z.
 * Called once on ExercisesScreen mount to populate the muscle group filter.
 */
export async function fetchBodyParts(): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ body_part: string }>(
    'SELECT DISTINCT body_part FROM exercises WHERE body_part != "general" ORDER BY body_part ASC'
  );
  return rows.map((r) => r.body_part);
}

/**
 * Fetches distinct equipment values from the exercises table, sorted A-Z.
 * Called once on ExercisesScreen mount to populate the equipment filter.
 */
export async function fetchEquipment(): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ equipment: string }>(
    'SELECT DISTINCT equipment FROM exercises WHERE equipment != "body weight" ORDER BY equipment ASC'
  );
  return rows.map((r) => r.equipment);
}
