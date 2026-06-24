import { SQLiteDatabase } from 'expo-sqlite';

import { QuestionRow, rowToQuestion } from '../database/questionRepository';

export async function exportQuestionsAsJson(db: SQLiteDatabase) {
  const rows = await db.getAllAsync<QuestionRow>('SELECT * FROM questions ORDER BY created_at DESC');
  return JSON.stringify(rows.map(rowToQuestion), null, 2);
}
