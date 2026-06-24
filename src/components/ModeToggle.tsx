import { GraduationCap, UserRound } from 'lucide-react-native';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppMode } from '../database/db';
import { ThemeColors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useThemeColors } from '../theme/ThemeContext';

type ModeToggleProps = {
  mode: AppMode;
  onChange: (mode: AppMode) => void;
};

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  const colors = useThemeColors();
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <Segment
        active={mode === 'professor'}
        icon={<GraduationCap color={mode === 'professor' ? colors.white : colors.muted} size={16} />}
        label="Professor"
        onPress={() => onChange('professor')}
        styles={styles}
      />
      <Segment
        active={mode === 'student'}
        icon={<UserRound color={mode === 'student' ? colors.white : colors.muted} size={16} />}
        label="Aluno"
        onPress={() => onChange('student')}
        styles={styles}
      />
    </View>
  );
}

function Segment({
  active,
  icon,
  label,
  onPress,
  styles,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  onPress: () => void;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.segment, active && styles.active, pressed && styles.pressed]}
    >
      {icon}
      <Text style={[styles.label, active && styles.activeLabel]}>{label}</Text>
    </Pressable>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segment: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  active: {
    backgroundColor: colors.primary,
  },
  pressed: {
    opacity: 0.84,
  },
  label: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  activeLabel: {
    color: colors.white,
  },
});
