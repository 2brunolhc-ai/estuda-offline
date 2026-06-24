import { QuestionInput } from '../types/Question';

export function normalizeText(value: string | null | undefined) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeTags(tags: string[] | string | undefined) {
  if (!tags) {
    return [];
  }

  if (Array.isArray(tags)) {
    return tags.map((tag) => tag.trim()).filter(Boolean);
  }

  return tags
    .split(/[;,]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function buildSearchableText(question: QuestionInput) {
  return normalizeText(
    [
      question.statement,
      question.discipline,
      question.subject,
      question.source,
      ...(question.tags ?? []),
    ].join(' '),
  );
}
