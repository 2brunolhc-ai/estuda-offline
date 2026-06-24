import { SQLiteDatabase } from 'expo-sqlite';

import { createId } from '../services/createId';
import { QuestionPackage } from '../types/Package';

type PackageRow = {
  id: string;
  name: string;
  discipline: string | null;
  description: string | null;
  question_count: number;
  imported_at: string;
  available_offline: number;
};

function rowToPackage(row: PackageRow): QuestionPackage {
  return {
    id: row.id,
    name: row.name,
    discipline: row.discipline ?? undefined,
    description: row.description ?? undefined,
    questionCount: row.question_count,
    importedAt: row.imported_at,
    availableOffline: Boolean(row.available_offline),
  };
}

export async function createPackage(
  db: SQLiteDatabase,
  input: { name: string; discipline?: string; description?: string },
) {
  const id = createId('package');
  await db.runAsync(
    `INSERT INTO question_packages
      (id, name, discipline, description, question_count, imported_at, available_offline)
     VALUES (?, ?, ?, ?, 0, ?, 1)`,
    id,
    input.name.trim(),
    input.discipline?.trim() || null,
    input.description?.trim() || null,
    new Date().toISOString(),
  );
  return id;
}

export async function getOrCreateManualPackage(db: SQLiteDatabase) {
  const existing = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM question_packages WHERE id = ? LIMIT 1',
    'manual_package',
  );

  if (existing) {
    return existing.id;
  }

  await db.runAsync(
    `INSERT INTO question_packages
      (id, name, discipline, description, question_count, imported_at, available_offline)
     VALUES (?, ?, ?, ?, 0, ?, 1)`,
    'manual_package',
    'Cadastro manual',
    'Questões cadastradas no app',
    'Criadas diretamente no celular.',
    new Date().toISOString(),
  );

  return 'manual_package';
}

export async function updatePackageCount(db: SQLiteDatabase, packageId: string) {
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM questions WHERE package_id = ?',
    packageId,
  );

  await db.runAsync(
    'UPDATE question_packages SET question_count = ? WHERE id = ?',
    row?.count ?? 0,
    packageId,
  );
}

export async function listPackages(db: SQLiteDatabase) {
  const rows = await db.getAllAsync<PackageRow>(
    'SELECT * FROM question_packages ORDER BY imported_at DESC',
  );
  return rows.map(rowToPackage);
}

export async function renamePackage(db: SQLiteDatabase, packageId: string, name: string) {
  await db.runAsync('UPDATE question_packages SET name = ? WHERE id = ?', name.trim(), packageId);
}

export async function deletePackage(db: SQLiteDatabase, packageId: string) {
  await db.runAsync('DELETE FROM questions WHERE package_id = ?', packageId);
  await db.runAsync('DELETE FROM question_packages WHERE id = ?', packageId);
}
