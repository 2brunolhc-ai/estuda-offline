import { ChevronRight, CheckCircle2 } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ThemeColors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useThemeColors } from '../theme/ThemeContext';
import { Question } from '../types/Question';
import { OfflineBadge } from './OfflineBadge';

type QuestionCardProps = {
  question: Question;
  onPress: () => void;
  matchReason?: string;
};

export function QuestionCard({ question, onPress, matchReason }: QuestionCardProps) {
  const colors = useThemeColors();
  const styles = createStyles(colors);

  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.body}>
        <Text style={styles.statement} numberOfLines={4}>
          {question.statement}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>{question.discipline}</Text>
          {question.subject ? <Text style={styles.dot}>•</Text> : null}
          {question.subject ? <Text style={styles.meta}>{question.subject}</Text> : null}
        </View>
        <View style={styles.badges}>
          <OfflineBadge />
          <View style={styles.answerBadge}>
            <CheckCircle2 color={colors.primary} size={13} />
            <Text style={styles.answerBadgeText}>Resposta cadastrada</Text>
          </View>
          {matchReason ? <Text style={styles.reason}>{matchReason}</Text> : null}
        </View>
      </View>
      <ChevronRight color={colors.muted} size={20} />
    </Pressable>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.84,
  },
  body: {
    flex: 1,
    gap: spacing.sm,
  },
  statement: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs,
  },
  meta: {
    color: colors.muted,
    fontSize: 12,
  },
  dot: {
    color: colors.muted2,
    fontSize: 12,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  answerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  answerBadgeText: {
    color: '#C7D2FE',
    fontSize: 11,
    fontWeight: '800',
  },
  reason: {
    color: colors.muted2,
    fontSize: 11,
  },
});
