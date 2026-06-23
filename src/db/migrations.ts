import * as SQLite from 'expo-sqlite';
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
  await db.withTransactionAsync(async () => {
    for (const sql of CREATE_TABLES_SQL) {
      await db.execAsync(sql);
    }
  });
}
