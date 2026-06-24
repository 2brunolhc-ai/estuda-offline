import { WifiOff } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { ThemeColors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useThemeColors } from '../theme/ThemeContext';

type OfflineBadgeProps = {
  label?: string;
};

export function OfflineBadge({ label = 'Offline' }: OfflineBadgeProps) {
  const colors = useThemeColors();
  const styles = createStyles(colors);

  return (
    <View style={styles.badge}>
      <WifiOff color={colors.success} size={13} />
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: '#1F7A3B',
  },
  text: {
    color: '#86EFAC',
    fontSize: 11,
    fontWeight: '800',
  },
});
