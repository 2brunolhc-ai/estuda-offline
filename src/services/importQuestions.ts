import { SQLiteDatabase } from 'expo-sqlite';

import { createPackage, deletePackage, updatePackageCount } from '../database/packageRepository';
import { insertQuestions } from '../database/questionRepository';
import { QuestionInput } from '../types/Question';

export type ImportResult = {
  added: number;
  duplicates: number;
  total: number;
  packageId?: string;
  message: string;
};

export async function importQuestionsAsPackage(
  db: SQLiteDatabase,
  questions: QuestionInput[],
  packageName: string,
  description: string,
): Promise<ImportResult> {
  if (!questions.length) {
    throw new Error('Nenhuma questão válida encontrada no arquivo.');
  }

  const packageId = await createPackage(db, {
    name: packageName,
    discipline: questions[0]?.discipline,
    description,
  });

  const result = await insertQuestions(
    db,
    questions.map((question) => ({ ...question, packageId })),
  );

  if (result.added === 0) {
    await deletePackage(db, packageId);
  } else {
    await updatePackageCount(db, packageId);
  }

  return {
    added: result.added,
    duplicates: result.duplicates,
    total: questions.length,
    packageId: result.added > 0 ? packageId : undefined,
    message: `Importação concluída: ${result.added} adicionadas, ${result.duplicates} duplicadas ignoradas. Conteúdo salvo offline no aparelho.`,
  };
}
