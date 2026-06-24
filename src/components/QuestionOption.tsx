import { Check } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ThemeColors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useThemeColors } from '../theme/ThemeContext';

type QuestionOptionProps = {
  letter: string;
  text?: string;
  selected?: boolean;
  correct?: boolean;
  revealed?: boolean;
  disabled?: boolean;
  onPress?: () => void;
};

export function QuestionOption({
  letter,
  text,
  selected = false,
  correct = false,
  revealed = false,
  disabled = false,
  onPress,
}: QuestionOptionProps) {
  const colors = useThemeColors();
  const styles = createStyles(colors);

  if (!text) {
    return null;
  }

  const showCorrect = revealed && correct;
  const showWrong = revealed && selected && !correct;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        selected && styles.selected,
        showCorrect && styles.correct,
        showWrong && styles.wrong,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.letter, showCorrect && styles.correctLetter, showWrong && styles.wrongLetter]}>
        <Text style={styles.letterText}>{letter}</Text>
      </View>
      <Text style={styles.text}>{text}</Text>
      {showCorrect ? <Check color={colors.white} size={18} /> : null}
    </Pressable>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  option: {
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  correct: {
    borderColor: colors.success,
    backgroundColor: colors.successSoft,
  },
  wrong: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  pressed: {
    opacity: 0.84,
  },
  letter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface3,
  },
  correctLetter: {
    backgroundColor: colors.success,
  },
  wrongLetter: {
    backgroundColor: colors.danger,
  },
  letterText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  text: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
});
