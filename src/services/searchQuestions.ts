import { SQLiteDatabase } from 'expo-sqlite';

import { getCandidateQuestions } from '../database/questionRepository';
import { Question } from '../types/Question';
import { normalizeText } from './normalizeText';

export type SearchResult = Question & {
  score: number;
  matchReason: string;
};

export async function searchOfflineQuestions(
  db: SQLiteDatabase,
  query: string,
  packageId?: string,
): Promise<SearchResult[]> {
  const term = normalizeText(query);

  if (!term) {
    return [];
  }

  const candidates = await getCandidateQuestions(db, term, packageId);

  return candidates
    .map((question) => scoreQuestion(question, term))
    .filter((result) => result.score > 0)
    .sort((first, second) => second.score - first.score)
    .slice(0, 20);
}

function scoreQuestion(question: Question, term: string): SearchResult {
  const statement = normalizeText(question.statement);
  const tags = normalizeText(question.tags?.join(' '));
  const discipline = normalizeText(question.discipline);
  const subject = normalizeText(question.subject);
  const source = normalizeText(question.source);

  if (statement.startsWith(term)) {
    return { ...question, score: 100, matchReason: 'Começa com sua busca' };
  }

  if (statement.includes(term)) {
    return { ...question, score: 72, matchReason: 'Trecho do enunciado' };
  }

  if (tags.includes(term)) {
    return { ...question, score: 48, matchReason: 'Tag relacionada' };
  }

  if (discipline.includes(term) || subject.includes(term)) {
    return { ...question, score: 34, matchReason: 'Disciplina ou assunto' };
  }

  if (source.includes(term)) {
    return { ...question, score: 22, matchReason: 'Origem relacionada' };
  }

  return { ...question, score: 0, matchReason: '' };
}
