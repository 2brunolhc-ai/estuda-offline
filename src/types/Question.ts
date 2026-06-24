export type AnswerLetter = 'A' | 'B' | 'C' | 'D' | 'E';

export type QuestionAlternatives = {
  A?: string;
  B?: string;
  C?: string;
  D?: string;
  E?: string;
};

export type Question = {
  id: string;
  title?: string;
  discipline: string;
  subject?: string;
  source?: string;
  statement: string;
  alternatives: QuestionAlternatives;
  correctAnswer: AnswerLetter | string;
  explanation?: string;
  notes?: string;
  tags?: string[];
  favorite?: boolean;
  reviewLater?: boolean;
  createdAt: string;
  updatedAt?: string;
  packageId?: string;
};

export type QuestionInput = Omit<Question, 'id' | 'createdAt' | 'updatedAt'> & {
  id?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type SearchHistory = {
  id: string;
  query: string;
  createdAt: string;
};

export type QuestionProgress = {
  questionId: string;
  viewed: boolean;
  answered?: boolean;
  selectedAnswer?: string;
  correct?: boolean;
  lastViewedAt?: string;
};
