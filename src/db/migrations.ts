import * as SQLite from 'expo-sqlite';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CREATE_TABLES_SQL } from './schema';

const DB_NAME = 'skillfull.db';

let _db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!_db) {
    _db = await SQLite.openDatabaseAsync(DB_NAME);
  }
  return _db;
}

export async function runMigrations(): Promise<void> {
  const db = await getDb();

  // Handle table schema migration automatically for exercises (gif_url -> image_url_360)
  try {
    const tableInfo = await db.getAllAsync<{ name: string }>(
      "PRAGMA table_info(exercises)"
    );
    if (tableInfo.length > 0) {
      const hasImage360 = tableInfo.some((col) => col.name === 'image_url_360');
      if (!hasImage360) {
        console.log('Detected outdated exercises schema. Recreating exercises table...');
        await db.execAsync("DROP TABLE IF EXISTS exercises;");
        await AsyncStorage.removeItem('exercises_seeded');
      }
    }
  } catch (e) {
    // Exercises table doesn't exist yet, which is fine
  }

  await db.withTransactionAsync(async () => {
    for (const sql of CREATE_TABLES_SQL) {
      await db.execAsync(sql);
    }
  });

  // Additive column migration — safe to run on every launch. SQLite errors
  // if the column already exists, so check first via PRAGMA.
  const columns = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(exercises)`);
  const hasDetailFetchedAt = columns.some((c) => c.name === 'detail_fetched_at');
  if (!hasDetailFetchedAt) {
    await db.execAsync(`ALTER TABLE exercises ADD COLUMN detail_fetched_at TEXT`);
  }
}

