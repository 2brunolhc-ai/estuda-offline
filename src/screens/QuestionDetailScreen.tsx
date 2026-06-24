import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ClipboardCopy,
  Eye,
  GraduationCap,
  ThumbsDown,
  ThumbsUp,
  UserRound,
} from 'lucide-react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { OfflineBadge } from '../components/OfflineBadge';
import { PrimaryButton } from '../components/PrimaryButton';
import { QuestionOption } from '../components/QuestionOption';
import { Screen } from '../components/Screen';
import { AppMode } from '../database/db';
import {
  getQuestionById,
  markQuestionViewed,
  saveAnswerProgress,
  updateFavorite,
  updateReviewLater,
} from '../database/questionRepository';
import { getMode } from '../database/settingsRepository';
import { RootStackParamList } from '../navigation/types';
import { ThemeColors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { useThemeColors } from '../theme/ThemeContext';
import { Question } from '../types/Question';

type QuestionDetailProps = NativeStackScreenProps<RootStackParamList, 'QuestionDetail'>;

const letters = ['A', 'B', 'C', 'D', 'E'] as const;

export function QuestionDetailScreen({ route, navigation }: QuestionDetailProps) {
  const db = useSQLiteContext();
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [question, setQuestion] = useState<Question | null>(null);
  const [mode, setModeState] = useState<AppMode>('professor');
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answerVisible, setAnswerVisible] = useState(false);

  const load = useCallback(async () => {
    const [storedQuestion, storedMode] = await Promise.all([
      getQuestionById(db, route.params.questionId),
      getMode(db),
    ]);
    setQuestion(storedQuestion);
    setModeState(storedMode);
    setSelectedAnswer(null);
    setAnswerVisible(storedMode === 'professor');

    if (storedQuestion) {
      await markQuestionViewed(db, storedQuestion.id);
    }
  }, [db, route.params.questionId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (!question) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>Questão não encontrada.</Text>
          <PrimaryButton title="Voltar" onPress={navigation.goBack} />
        </View>
      </Screen>
    );
  }

  const correctAnswer = String(question.correctAnswer).toUpperCase();
  const revealed = mode === 'professor' || answerVisible;

  async function copyQuestion() {
    if (!question) {
      return;
    }

    const alternatives = letters
      .map((letter) => `${letter}) ${question.alternatives[letter] ?? ''}`)
      .filter((line) => !line.endsWith(') '))
      .join('\n');

    await Clipboard.setStringAsync(
      `${question.statement}\n\n${alternatives}\n\nResposta: ${question.correctAnswer}\n${question.explanation ?? ''}`,
    );
    Alert.alert('Copiado', 'Questão copiada para a área de transferência.');
  }

  async function toggleFavorite() {
    if (!question) {
      return;
    }

    const next = !question.favorite;
    await updateFavorite(db, question.id, next);
    setQuestion({ ...question, favorite: next });
  }

  async function toggleReview() {
    if (!question) {
      return;
    }

    const next = !question.reviewLater;
    await updateReviewLater(db, question.id, next);
    setQuestion({ ...question, reviewLater: next });
  }

  async function saveStudentProgress(correct: boolean) {
    if (!question) {
      return;
    }

    await saveAnswerProgress(db, question.id, selectedAnswer ?? '', correct);
    if (!correct) {
      await updateReviewLater(db, question.id, true);
      setQuestion({ ...question, reviewLater: true });
    }
    Alert.alert(correct ? 'Boa!' : 'Marcado', correct ? 'Resposta registrada como correta.' : 'Questão marcada para revisar.');
  }

  async function handleUnderstood() {
    if (!question) {
      return;
    }

    await saveAnswerProgress(db, question.id, correctAnswer, true);
    Alert.alert('Registrado', 'Questão marcada como vista.');
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <Pressable accessibilityRole="button" onPress={navigation.goBack} style={styles.backButton}>
            <ChevronLeft color={colors.text} size={22} />
          </Pressable>
          <OfflineBadge label="Resposta salva offline" />
        </View>

        <View style={styles.modeBanner}>
          {mode === 'professor' ? (
            <GraduationCap color={colors.primary} size={20} />
          ) : (
            <UserRound color={colors.primary2} size={20} />
          )}
          <Text style={styles.modeText}>
            {mode === 'professor'
              ? 'Modo Professor: resposta visível para consulta rápida.'
              : 'Modo Aluno: tente responder antes de conferir.'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.discipline}>{question.discipline}</Text>
          {question.subject ? <Text style={styles.subject}>{question.subject}</Text> : null}
          {question.source ? <Text style={styles.source}>{question.source}</Text> : null}
          <Text style={styles.statement}>{question.statement}</Text>
        </View>

        <View style={styles.options}>
          {letters.map((letter) => (
            <QuestionOption
              key={letter}
              letter={letter}
              text={question.alternatives[letter]}
              selected={selectedAnswer === letter}
              correct={correctAnswer === letter}
              revealed={revealed}
              disabled={mode === 'professor' || revealed}
              onPress={() => setSelectedAnswer(letter)}
            />
          ))}
        </View>

        {mode === 'student' && !answerVisible ? (
          <PrimaryButton
            title="Mostrar resposta"
            icon={<Eye color={colors.white} size={20} />}
            onPress={() => setAnswerVisible(true)}
          />
        ) : null}

        {revealed ? (
          <View style={styles.answerCard}>
            <Text style={styles.answerTitle}>Resposta correta: {correctAnswer}</Text>
            {question.explanation ? <Text style={styles.explanation}>{question.explanation}</Text> : null}
            {question.notes ? <Text style={styles.notes}>Observações: {question.notes}</Text> : null}
          </View>
        ) : null}

        <View style={styles.actions}>
          <PrimaryButton
            title="Copiar questão"
            variant="secondary"
            icon={<ClipboardCopy color={colors.text} size={18} />}
            onPress={copyQuestion}
          />
          <PrimaryButton
            title={question.favorite ? 'Remover favorita' : 'Favoritar'}
            variant="secondary"
            icon={
              question.favorite ? (
                <BookmarkCheck color={colors.text} size={18} />
              ) : (
                <Bookmark color={colors.text} size={18} />
              )
            }
            onPress={toggleFavorite}
          />
          <PrimaryButton
            title={question.reviewLater ? 'Remover revisão' : 'Marcar revisão'}
            variant="secondary"
            icon={<Bookmark color={colors.text} size={18} />}
            onPress={toggleReview}
          />
          {mode === 'professor' ? (
            <PrimaryButton title="Entendi" variant="success" onPress={handleUnderstood} />
          ) : null}
          {mode === 'student' && answerVisible ? (
            <View style={styles.studentActions}>
              <PrimaryButton
                title="Acertei"
                variant="success"
                icon={<ThumbsUp color={colors.white} size={18} />}
                onPress={() => saveStudentProgress(true)}
                style={styles.studentButton}
              />
              <PrimaryButton
                title="Errei"
                variant="danger"
                icon={<ThumbsDown color={colors.danger} size={18} />}
                onPress={() => saveStudentProgress(false)}
                style={styles.studentButton}
              />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.subheading,
    fontWeight: '900',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  modeText: {
    flex: 1,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  discipline: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '900',
  },
  subject: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  source: {
    color: colors.muted,
    fontSize: 12,
  },
  statement: {
    color: colors.text,
    fontSize: 17,
    lineHeight: 26,
    fontWeight: '800',
    marginTop: spacing.sm,
  },
  options: {
    gap: spacing.sm,
  },
  answerCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.success,
    backgroundColor: colors.successSoft,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  answerTitle: {
    color: '#BBF7D0',
    fontSize: 16,
    fontWeight: '900',
  },
  explanation: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 21,
  },
  notes: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  actions: {
    gap: spacing.md,
  },
  studentActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  studentButton: {
    flex: 1,
  },
});
