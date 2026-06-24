import { SQLiteDatabase } from 'expo-sqlite';

import { AppMode, AppTheme, SETTINGS_KEYS } from './db';

export async function getSetting(db: SQLiteDatabase, key: string) {
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ? LIMIT 1',
    key,
  );
  return row?.value ?? null;
}

export async function setSetting(db: SQLiteDatabase, key: string, value: string) {
  await db.runAsync(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    key,
    value,
  );
}

export async function getMode(db: SQLiteDatabase): Promise<AppMode> {
  const value = await getSetting(db, SETTINGS_KEYS.mode);
  return value === 'student' ? 'student' : 'professor';
}

export async function setMode(db: SQLiteDatabase, mode: AppMode) {
  await setSetting(db, SETTINGS_KEYS.mode, mode);
}

export async function getTheme(db: SQLiteDatabase): Promise<AppTheme> {
  const value = await getSetting(db, SETTINGS_KEYS.theme);
  return value === 'light' ? 'light' : 'dark';
}

export async function setTheme(db: SQLiteDatabase, theme: AppTheme) {
  await setSetting(db, SETTINGS_KEYS.theme, theme);
}

export async function clearLocalData(db: SQLiteDatabase) {
  await db.runAsync('DELETE FROM question_progress');
  await db.runAsync('DELETE FROM search_history');
  await db.runAsync('DELETE FROM questions');
  await db.runAsync('DELETE FROM question_packages');
}
