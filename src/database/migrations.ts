import { SQLiteDatabase } from 'expo-sqlite';

import { SETTINGS_KEYS } from './db';
import { createPackage, deletePackage, updatePackageCount } from './packageRepository';
import { getQuestionCount, insertQuestions } from './questionRepository';
import { getSetting, setSetting } from './settingsRepository';
import { bundledQuestions } from '../data/bundledQuestions';
import { QuestionInput } from '../types/Question';

const demoQuestions: QuestionInput[] = [
  {
    discipline: 'Programação em C',
    subject: 'Tipos de dados',
    source: 'Lista de exercícios',
    statement:
      'Considerando a linguagem de programação C, para uma variável armazenar números de ponto flutuante, deve ser declarada como:',
    alternatives: {
      A: 'real',
      B: 'int',
      C: 'numeric',
      D: 'point',
      E: 'float',
    },
    correctAnswer: 'E',
    explanation:
      'Em linguagem C, o tipo float é usado para armazenar números com casas decimais.',
    notes: '',
    tags: ['C', 'float', 'tipo de dado'],
  },
  {
    discipline: 'Programação em C',
    subject: 'Estruturas de repetição',
    source: 'Lista de exercícios',
    statement:
      'Considerando a linguagem de programação C, qual estrutura é indicada quando se sabe previamente quantas repetições serão executadas?',
    alternatives: {
      A: 'if',
      B: 'for',
      C: 'switch',
      D: 'break',
      E: 'return',
    },
    correctAnswer: 'B',
    explanation:
      'A estrutura for é indicada quando o número de iterações é conhecido ou controlado por contador.',
    tags: ['C', 'for', 'repetição'],
  },
  {
    discipline: 'Programação em C',
    subject: 'Estruturas de repetição',
    source: 'Lista de exercícios',
    statement:
      'Considerando a linguagem de programação C, qual estrutura repete um bloco enquanto uma condição permanecer verdadeira?',
    alternatives: {
      A: 'while',
      B: 'case',
      C: 'typedef',
      D: 'include',
      E: 'scanf',
    },
    correctAnswer: 'A',
    explanation:
      'A estrutura while testa a condição antes de cada repetição e executa o bloco enquanto ela for verdadeira.',
    tags: ['C', 'while', 'laço'],
  },
  {
    discipline: 'Programação em C',
    subject: 'Estruturas de repetição',
    source: 'Lista de exercícios',
    statement:
      'Considerando a linguagem de programação C, qual estrutura executa o bloco ao menos uma vez antes de testar a condição?',
    alternatives: {
      A: 'for',
      B: 'while',
      C: 'do while',
      D: 'switch',
      E: 'else',
    },
    correctAnswer: 'C',
    explanation:
      'No do while, o teste da condição ocorre depois da primeira execução do bloco.',
    tags: ['C', 'do while', 'repetição'],
  },
  {
    discipline: 'Programação em C',
    subject: 'Estruturas de seleção',
    source: 'Lista de exercícios',
    statement:
      'Considerando a linguagem de programação C, qual estrutura facilita testar uma variável contra vários valores constantes?',
    alternatives: {
      A: 'switch',
      B: 'float',
      C: 'while',
      D: 'printf',
      E: 'continue',
    },
    correctAnswer: 'A',
    explanation:
      'A estrutura switch organiza múltiplos casos de comparação para uma mesma expressão.',
    tags: ['C', 'switch', 'seleção'],
  },
  {
    discipline: 'Programação em C',
    subject: 'Vetores',
    source: 'Lista de exercícios',
    statement:
      'Considerando a linguagem de programação C, um vetor é usado para armazenar:',
    alternatives: {
      A: 'apenas textos longos',
      B: 'vários valores do mesmo tipo em posições indexadas',
      C: 'funções sem retorno',
      D: 'comandos de compilação',
      E: 'somente números negativos',
    },
    correctAnswer: 'B',
    explanation:
      'Um vetor agrupa elementos do mesmo tipo e permite acesso por índice.',
    tags: ['C', 'vetor', 'array'],
  },
  {
    discipline: 'Programação em C',
    subject: 'Matrizes',
    source: 'Lista de exercícios',
    statement:
      'Considerando a linguagem de programação C, uma matriz pode ser compreendida como:',
    alternatives: {
      A: 'um vetor bidimensional organizado por linhas e colunas',
      B: 'uma variável booleana',
      C: 'uma função recursiva obrigatória',
      D: 'um arquivo externo',
      E: 'um operador lógico',
    },
    correctAnswer: 'A',
    explanation:
      'Uma matriz em C é uma coleção bidimensional de elementos, acessada por dois índices.',
    tags: ['C', 'matriz', 'vetores'],
  },
];

export async function initializeDatabase(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS question_packages (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      discipline TEXT,
      description TEXT,
      question_count INTEGER NOT NULL DEFAULT 0,
      imported_at TEXT NOT NULL,
      available_offline INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS questions (
      id TEXT PRIMARY KEY NOT NULL,
      package_id TEXT,
      title TEXT,
      discipline TEXT NOT NULL,
      subject TEXT,
      source TEXT,
      statement TEXT NOT NULL,
      alternative_a TEXT,
      alternative_b TEXT,
      alternative_c TEXT,
      alternative_d TEXT,
      alternative_e TEXT,
      correct_answer TEXT NOT NULL,
      explanation TEXT,
      notes TEXT,
      tags_json TEXT,
      searchable_text TEXT NOT NULL,
      statement_key TEXT NOT NULL,
      discipline_key TEXT NOT NULL,
      favorite INTEGER NOT NULL DEFAULT 0,
      review_later INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT,
      FOREIGN KEY (package_id) REFERENCES question_packages(id) ON DELETE SET NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_questions_identity
      ON questions (discipline_key, statement_key);
    CREATE INDEX IF NOT EXISTS idx_questions_searchable
      ON questions (searchable_text);
    CREATE INDEX IF NOT EXISTS idx_questions_package
      ON questions (package_id);

    CREATE TABLE IF NOT EXISTS search_history (
      id TEXT PRIMARY KEY NOT NULL,
      query TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS question_progress (
      id TEXT PRIMARY KEY NOT NULL,
      question_id TEXT NOT NULL UNIQUE,
      viewed INTEGER NOT NULL DEFAULT 0,
      answered INTEGER NOT NULL DEFAULT 0,
      selected_answer TEXT,
      correct INTEGER,
      last_viewed_at TEXT,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);

  await ensureDefaultSettings(db);
  await seedDemoDataIfNeeded(db);
  await seedPublicQuestionsIfNeeded(db);
}

async function ensureDefaultSettings(db: SQLiteDatabase) {
  if (!(await getSetting(db, SETTINGS_KEYS.mode))) {
    await setSetting(db, SETTINGS_KEYS.mode, 'professor');
  }

  if (!(await getSetting(db, SETTINGS_KEYS.theme))) {
    await setSetting(db, SETTINGS_KEYS.theme, 'dark');
  }
}

async function seedDemoDataIfNeeded(db: SQLiteDatabase) {
  const count = await getQuestionCount(db);
  const demoSeeded = await getSetting(db, SETTINGS_KEYS.demoSeeded);

  if (count > 0 || demoSeeded === 'true') {
    return;
  }

  const packageId = await createPackage(db, {
    name: 'Demonstração: Programação em C',
    discipline: 'Programação em C',
    description: 'Questões demo para testar a busca offline.',
  });

  await insertQuestions(
    db,
    demoQuestions.map((question) => ({ ...question, packageId })),
  );
  await updatePackageCount(db, packageId);
  await setSetting(db, SETTINGS_KEYS.demoSeeded, 'true');
}

async function seedPublicQuestionsIfNeeded(db: SQLiteDatabase) {
  const publicSeeded = await getSetting(db, SETTINGS_KEYS.publicSeeded);

  if (publicSeeded === 'true') {
    return;
  }

  const packageId = await createPackage(db, {
    name: 'Demonstração pública',
    discipline: 'Tecnologia',
    description: 'Questões fictícias para demonstrar a busca offline sem dados reais.',
  });

  const result = await insertQuestions(
    db,
    bundledQuestions.map((question) => ({ ...question, packageId })),
  );

  if (result.added > 0) {
    await updatePackageCount(db, packageId);
  } else {
    await deletePackage(db, packageId);
  }

  await setSetting(db, SETTINGS_KEYS.publicSeeded, 'true');
}
