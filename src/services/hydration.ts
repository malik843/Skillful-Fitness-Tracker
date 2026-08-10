import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { getDb } from '../db';
import { fetchExerciseIndexPage, ExerciseDbListEntry } from './exerciseDb';
import { resolveMet } from './metSeeder';

const SEEDED_KEY = 'exercises_seeded';

// Free plan hard cap, confirmed in AscendAPI docs. Used only as a sane upper
// bound on how many pages we'll ever paginate through in one sync — the API
// itself also stops via hasNextPage, this is just a safety backstop.
const MAX_LIBRARY_EXERCISES = 200;
const PAGE_SIZE = 25;

export async function isAlreadySeeded(): Promise<boolean> {
  const value = await AsyncStorage.getItem(SEEDED_KEY);
  return value === 'true';
}

/**
 * Writes lightweight index rows from the live API. instructions/exerciseTips/
 * overview/videoUrl/imageUrl_360 are intentionally left null here — they are
 * filled in later, lazily, per-exercise, by ensureExerciseDetail() in
 * exerciseDetailSync.ts when the user actually opens that exercise's detail
 * screen. detail_fetched_at stays null until that happens.
 */
async function writeIndexEntriesToDb(entries: ExerciseDbListEntry[]): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    for (const ex of entries) {
      const bodyPart = (ex.bodyParts?.[0] ?? 'unknown').toLowerCase();
      const targetMuscle = (ex.targetMuscles?.[0] ?? 'unknown').toLowerCase();
      const equipment = (ex.equipments?.[0] ?? 'unknown').toLowerCase();

      const { met_value, intensity_category } = resolveMet(bodyPart, targetMuscle);

      await db.runAsync(
        `INSERT OR IGNORE INTO exercises
          (exercise_id, name, body_part, target_muscle, secondary_muscles,
           equipment, image_url, image_url_360, video_url, overview,
           instructions, exercise_tips, exercise_type,
           met_value, intensity_category, seeded_at, detail_fetched_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, NULL, NULL, ?, ?, ?, ?, NULL)`,
        [
          ex.exerciseId,
          ex.name,
          bodyPart,
          targetMuscle,
          JSON.stringify(ex.secondaryMuscles ?? []),
          equipment,
          ex.imageUrl ?? '',
          ex.exerciseType ?? '',
          met_value,
          intensity_category,
          now,
        ]
      );
    }
  });
}



/**
 * Paginates through the live index using real cursor pagination
 * (limit max 25, `after` cursor from the previous page's meta.nextCursor).
 * Stops on hasNextPage === false or the MAX_LIBRARY_EXERCISES backstop —
 * whichever comes first. For the free plan this is ~8 requests total.
 */
async function syncLiveExerciseIndex(): Promise<void> {
  let after: string | undefined;
  let fetched = 0;

  while (fetched < MAX_LIBRARY_EXERCISES) {
    const { entries, meta } = await fetchExerciseIndexPage({ limit: PAGE_SIZE, after });
    if (entries.length === 0) break;

    await writeIndexEntriesToDb(entries);
    fetched += entries.length;

    if (!meta.hasNextPage || !meta.nextCursor) break;
    after = meta.nextCursor;
  }
}

/**
 * Called once from App.tsx after runMigrations().
 * Fixture fallback is deactivated — always syncs real AscendAPI v2 endpoints.
 */
export async function hydrateExercises(): Promise<void> {
  const db = await getDb();
  const countRow = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM exercises');
  const alreadyDone = await isAlreadySeeded();

  if (alreadyDone && (countRow?.count ?? 0) > 0) return;

  // Always sync live exercise index directly from AscendAPI v2 (fixture fallback deactivated)
  await syncLiveExerciseIndex();

  await AsyncStorage.setItem(SEEDED_KEY, 'true');
}

