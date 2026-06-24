export type QuestionPackage = {
  id: string;
  name: string;
  discipline?: string;
  description?: string;
  questionCount: number;
  importedAt: string;
  availableOffline: boolean;
};
