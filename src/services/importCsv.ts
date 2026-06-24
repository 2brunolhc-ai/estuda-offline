import { SQLiteDatabase } from 'expo-sqlite';

import { QuestionInput } from '../types/Question';
import { importQuestionsAsPackage, ImportResult } from './importQuestions';
import { normalizeTags } from './normalizeText';

const requiredHeaders = [
  'discipline',
  'subject',
  'source',
  'statement',
  'alternativeA',
  'alternativeB',
  'alternativeC',
  'alternativeD',
  'alternativeE',
  'correctAnswer',
  'explanation',
  'notes',
  'tags',
];

export async function importCsvContent(
  db: SQLiteDatabase,
  content: string,
  packageName = 'Importação CSV',
): Promise<ImportResult> {
  const questions = parseCsvQuestions(content);
  return importQuestionsAsPackage(db, questions, packageName, 'Importado de arquivo CSV.');
}

export function parseCsvQuestions(content: string): QuestionInput[] {
  const lines = content
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);

  if (lines.length < 2) {
    throw new Error('CSV inválido. Inclua cabeçalho e ao menos uma questão.');
  }

  const headers = parseCsvLine(lines[0]).map((header) => header.trim());
  const missing = requiredHeaders.filter((header) => !headers.includes(header));

  if (missing.length) {
    throw new Error(`CSV sem colunas obrigatórias: ${missing.join(', ')}.`);
  }

  return lines.slice(1).map((line, index) => {
    const cells = parseCsvLine(line);
    const row = buildRow(headers, cells);
    const rowNumber = index + 2;

    if (!row.discipline || !row.statement || !row.correctAnswer) {
      throw new Error(`Linha ${rowNumber}: discipline, statement e correctAnswer são obrigatórios.`);
    }

    return {
      discipline: row.discipline,
      subject: row.subject,
      source: row.source,
      statement: row.statement,
      alternatives: {
        A: row.alternativeA,
        B: row.alternativeB,
        C: row.alternativeC,
        D: row.alternativeD,
        E: row.alternativeE,
      },
      correctAnswer: row.correctAnswer.toUpperCase(),
      explanation: row.explanation,
      notes: row.notes,
      tags: normalizeTags(row.tags),
    };
  });
}

function buildRow(headers: string[], cells: string[]) {
  const normalizedCells = [...cells];

  if (normalizedCells.length > headers.length) {
    normalizedCells[headers.length - 1] = normalizedCells.slice(headers.length - 1).join(',');
    normalizedCells.length = headers.length;
  }

  return headers.reduce<Record<string, string>>((row, header, index) => {
    row[header] = normalizedCells[index]?.trim() ?? '';
    return row;
  }, {});
}

function parseCsvLine(line: string) {
  const cells: string[] = [];
  let current = '';
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === '"' && quoted && next === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      quoted = !quoted;
      continue;
    }

    if (char === ',' && !quoted) {
      cells.push(current);
      current = '';
      continue;
    }

    current += char;
  }

  cells.push(current);
  return cells;
}
