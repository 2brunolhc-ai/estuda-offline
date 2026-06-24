import { SQLiteDatabase } from 'expo-sqlite';

import { createId } from '../services/createId';
import { buildSearchableText, normalizeTags, normalizeText } from '../services/normalizeText';
import { Question, QuestionInput, SearchHistory } from '../types/Question';

export type QuestionRow = {
  id: string;
  package_id: string | null;
  title: string | null;
  discipline: string;
  subject: string | null;
  source: string | null;
  statement: string;
  alternative_a: string | null;
  alternative_b: string | null;
  alternative_c: string | null;
  alternative_d: string | null;
  alternative_e: string | null;
  correct_answer: string;
  explanation: string | null;
  notes: string | null;
  tags_json: string | null;
  searchable_text: string;
  statement_key: string;
  discipline_key: string;
  favorite: number;
  review_later: number;
  created_at: string;
  updated_at: string | null;
};

type SearchHistoryRow = {
  id: string;
  query: string;
  created_at: string;
};

export function rowToQuestion(row: QuestionRow): Question {
  const tags = row.tags_json ? (JSON.parse(row.tags_json) as string[]) : [];

  return {
    id: row.id,
    title: row.title ?? undefined,
    discipline: row.discipline,
    subject: row.subject ?? undefined,
    source: row.source ?? undefined,
    statement: row.statement,
    alternatives: {
      A: row.alternative_a ?? undefined,
      B: row.alternative_b ?? undefined,
      C: row.alternative_c ?? undefined,
      D: row.alternative_d ?? undefined,
      E: row.alternative_e ?? undefined,
    },
    correctAnswer: row.correct_answer,
    explanation: row.explanation ?? undefined,
    notes: row.notes ?? undefined,
    tags,
    favorite: Boolean(row.favorite),
    reviewLater: Boolean(row.review_later),
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? undefined,
    packageId: row.package_id ?? undefined,
  };
}

export async function insertQuestion(db: SQLiteDatabase, input: QuestionInput) {
  const tags = normalizeTags(input.tags);
  const now = new Date().toISOString();
  const id = input.id ?? createId('question');
  const statementKey = normalizeText(input.statement);
  const disciplineKey = normalizeText(input.discipline);
  const searchableText = buildSearchableText({ ...input, tags });

  const existing = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM questions WHERE statement_key = ? AND discipline_key = ? LIMIT 1',
    statementKey,
    disciplineKey,
  );

  if (existing) {
    return { added: false, duplicate: true, id: existing.id };
  }

  await db.runAsync(
    `INSERT INTO questions (
      id, package_id, title, discipline, subject, source, statement,
      alternative_a, alternative_b, alternative_c, alternative_d, alternative_e,
      correct_answer, explanation, notes, tags_json, searchable_text,
      statement_key, discipline_key, favorite, review_later, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    input.packageId ?? null,
    input.title ?? null,
    input.discipline.trim(),
    input.subject?.trim() || null,
    input.source?.trim() || null,
    input.statement.trim(),
    input.alternatives.A?.trim() || null,
    input.alternatives.B?.trim() || null,
    input.alternatives.C?.trim() || null,
    input.alternatives.D?.trim() || null,
    input.alternatives.E?.trim() || null,
    String(input.correctAnswer).trim().toUpperCase(),
    input.explanation?.trim() || null,
    input.notes?.trim() || null,
    JSON.stringify(tags),
    searchableText,
    statementKey,
    disciplineKey,
    input.favorite ? 1 : 0,
    input.reviewLater ? 1 : 0,
    input.createdAt ?? now,
    input.updatedAt ?? now,
  );

  return { added: true, duplicate: false, id };
}

export async function insertQuestions(db: SQLiteDatabase, questions: QuestionInput[]) {
  let added = 0;
  let duplicates = 0;
  const insertedIds: string[] = [];

  for (const question of questions) {
    const result = await insertQuestion(db, question);
    if (result.added) {
      added += 1;
      insertedIds.push(result.id);
    } else {
      duplicates += 1;
    }
  }

  return { added, duplicates, insertedIds };
}

export async function getQuestionById(db: SQLiteDatabase, id: string) {
  const row = await db.getFirstAsync<QuestionRow>('SELECT * FROM questions WHERE id = ? LIMIT 1', id);
  return row ? rowToQuestion(row) : null;
}

export async function getQuestionCount(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM questions');
  return row?.count ?? 0;
}

export async function getQuestionsForPackage(db: SQLiteDatabase, packageId: string) {
  const rows = await db.getAllAsync<QuestionRow>(
    'SELECT * FROM questions WHERE package_id = ? ORDER BY created_at DESC',
    packageId,
  );
  return rows.map(rowToQuestion);
}

export async function getCandidateQuestions(
  db: SQLiteDatabase,
  normalizedTerm: string,
  packageId?: string,
) {
  const values: (string | number)[] = [`%${normalizedTerm}%`];
  let where = 'searchable_text LIKE ?';

  if (packageId) {
    where += ' AND package_id = ?';
    values.push(packageId);
  }

  const rows = await db.getAllAsync<QuestionRow>(
    `SELECT * FROM questions WHERE ${where} ORDER BY created_at DESC LIMIT 250`,
    ...values,
  );

  return rows.map(rowToQuestion);
}

export async function updateFavorite(db: SQLiteDatabase, questionId: string, favorite: boolean) {
  await db.runAsync(
    'UPDATE questions SET favorite = ?, updated_at = ? WHERE id = ?',
    favorite ? 1 : 0,
    new Date().toISOString(),
    questionId,
  );
}

export async function updateReviewLater(db: SQLiteDatabase, questionId: string, reviewLater: boolean) {
  await db.runAsync(
    'UPDATE questions SET review_later = ?, updated_at = ? WHERE id = ?',
    reviewLater ? 1 : 0,
    new Date().toISOString(),
    questionId,
  );
}

export async function saveSearchHistory(db: SQLiteDatabase, query: string) {
  const normalized = query.trim();

  if (!normalized) {
    return;
  }

  await db.runAsync(
    'INSERT INTO search_history (id, query, created_at) VALUES (?, ?, ?)',
    createId('history'),
    normalized,
    new Date().toISOString(),
  );
}

export async function getSearchHistory(db: SQLiteDatabase) {
  const rows = await db.getAllAsync<SearchHistoryRow>(
    `SELECT id, query, MAX(created_at) as created_at
     FROM search_history
     GROUP BY query
     ORDER BY created_at DESC
     LIMIT 8`,
  );

  return rows.map<SearchHistory>((row) => ({
    id: row.id,
    query: row.query,
    createdAt: row.created_at,
  }));
}

export async function markQuestionViewed(db: SQLiteDatabase, questionId: string) {
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO question_progress (id, question_id, viewed, answered, selected_answer, correct, last_viewed_at)
     VALUES (?, ?, 1, 0, NULL, NULL, ?)
     ON CONFLICT(question_id) DO UPDATE SET viewed = 1, last_viewed_at = excluded.last_viewed_at`,
    createId('progress'),
    questionId,
    now,
  );
}

export async function saveAnswerProgress(
  db: SQLiteDatabase,
  questionId: string,
  selectedAnswer: string,
  correct: boolean,
) {
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO question_progress (id, question_id, viewed, answered, selected_answer, correct, last_viewed_at)
     VALUES (?, ?, 1, 1, ?, ?, ?)
     ON CONFLICT(question_id) DO UPDATE SET
      viewed = 1,
      answered = 1,
      selected_answer = excluded.selected_answer,
      correct = excluded.correct,
      last_viewed_at = excluded.last_viewed_at`,
    createId('progress'),
    questionId,
    selectedAnswer,
    correct ? 1 : 0,
    now,
  );
}

export async function getReviewQuestions(
  db: SQLiteDatabase,
  type: 'favorite' | 'review' | 'viewed' | 'missed',
) {
  if (type === 'favorite') {
    const rows = await db.getAllAsync<QuestionRow>(
      'SELECT * FROM questions WHERE favorite = 1 ORDER BY updated_at DESC',
    );
    return rows.map(rowToQuestion);
  }

  if (type === 'review') {
    const rows = await db.getAllAsync<QuestionRow>(
      'SELECT * FROM questions WHERE review_later = 1 ORDER BY updated_at DESC',
    );
    return rows.map(rowToQuestion);
  }

  const condition = type === 'missed' ? 'p.answered = 1 AND p.correct = 0' : 'p.viewed = 1';
  const rows = await db.getAllAsync<QuestionRow>(
    `SELECT q.*
     FROM questions q
     INNER JOIN question_progress p ON p.question_id = q.id
     WHERE ${condition}
     ORDER BY p.last_viewed_at DESC
     LIMIT 50`,
  );

  return rows.map(rowToQuestion);
}
