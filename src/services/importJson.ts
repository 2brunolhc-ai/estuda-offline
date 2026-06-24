import { SQLiteDatabase } from 'expo-sqlite';

import { QuestionInput } from '../types/Question';
import { normalizeTags } from './normalizeText';
import { importQuestionsAsPackage, ImportResult } from './importQuestions';

type JsonQuestion = Record<string, unknown>;

export async function importJsonContent(
  db: SQLiteDatabase,
  content: string,
  packageName = 'Importação JSON',
): Promise<ImportResult> {
  const questions = parseJsonQuestions(content);
  return importQuestionsAsPackage(db, questions, packageName, 'Importado de arquivo JSON.');
}

export function parseJsonQuestions(content: string): QuestionInput[] {
  let parsed: unknown;

  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('JSON inválido. Confira se o arquivo contém uma lista de questões.');
  }

  if (!Array.isArray(parsed)) {
    throw new Error('O JSON precisa ser uma lista de questões.');
  }

  return parsed.map((item, index) => toQuestionInput(assertObject(item, index), index));
}

function toQuestionInput(item: JsonQuestion, index: number): QuestionInput {
  const alternatives = assertObject(item.alternatives, index, 'alternatives');
  const discipline = readRequiredString(item.discipline, index, 'discipline');
  const statement = readRequiredString(item.statement, index, 'statement');
  const correctAnswer = readRequiredString(item.correctAnswer, index, 'correctAnswer').toUpperCase();

  return {
    discipline,
    subject: readOptionalString(item.subject),
    source: readOptionalString(item.source),
    statement,
    alternatives: {
      A: readOptionalString(alternatives.A),
      B: readOptionalString(alternatives.B),
      C: readOptionalString(alternatives.C),
      D: readOptionalString(alternatives.D),
      E: readOptionalString(alternatives.E),
    },
    correctAnswer,
    explanation: readOptionalString(item.explanation),
    notes: readOptionalString(item.notes),
    tags: normalizeTags(Array.isArray(item.tags) ? item.tags.map(String) : readOptionalString(item.tags)),
  };
}

function assertObject(value: unknown, index: number, field = 'item'): JsonQuestion {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`Questão ${index + 1}: campo ${field} precisa ser um objeto.`);
  }

  return value as JsonQuestion;
}

function readRequiredString(value: unknown, index: number, field: string) {
  const text = readOptionalString(value);

  if (!text) {
    throw new Error(`Questão ${index + 1}: campo obrigatório ausente: ${field}.`);
  }

  return text;
}

function readOptionalString(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : undefined;
}
