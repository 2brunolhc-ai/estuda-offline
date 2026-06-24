import { Calendar, MoreHorizontal, Search, Trash2 } from 'lucide-react-native';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ThemeColors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useThemeColors } from '../theme/ThemeContext';
import { QuestionPackage } from '../types/Package';
import { OfflineBadge } from './OfflineBadge';

type ContentPackageCardProps = {
  item: QuestionPackage;
  onSearch?: () => void;
  onRename?: () => void;
  onDelete?: () => void;
  compact?: boolean;
};

export function ContentPackageCard({
  item,
  onSearch,
  onRename,
  onDelete,
  compact = false,
}: ContentPackageCardProps) {
  const colors = useThemeColors();
  const styles = createStyles(colors);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.icon}>
          <Text style={styles.iconText}>{item.name.slice(0, 1).toUpperCase()}</Text>
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.meta}>
            {item.discipline || 'Conteúdo'} • {item.questionCount} questões
          </Text>
        </View>
      </View>
      <View style={styles.footer}>
        <View style={styles.dateRow}>
          <Calendar color={colors.muted} size={14} />
          <Text style={styles.date}>{formatDate(item.importedAt)}</Text>
        </View>
        <OfflineBadge label="Disponível offline" />
      </View>
      {!compact ? (
        <View style={styles.actions}>
          <Action icon={<Search color={colors.text} size={15} />} label="Pesquisar" onPress={onSearch} styles={styles} />
          <Action icon={<MoreHorizontal color={colors.text} size={15} />} label="Renomear" onPress={onRename} styles={styles} />
          <Action icon={<Trash2 color={colors.danger} size={15} />} label="Apagar" onPress={onDelete} danger styles={styles} />
        </View>
      ) : null}
    </View>
  );
}

function Action({
  icon,
  label,
  onPress,
  danger,
  styles,
}: {
  icon: ReactNode;
  label: string;
  onPress?: () => void;
  danger?: boolean;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
      {icon}
      <Text style={[styles.actionText, danger && styles.dangerText]}>{label}</Text>
    </Pressable>
  );
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }).format(
    new Date(date),
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  iconText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '900',
  },
  copy: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 3,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  date: {
    color: colors.muted,
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  action: {
    flex: 1,
    minHeight: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.82,
  },
  actionText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  dangerText: {
    color: '#FCA5A5',
  },
});
