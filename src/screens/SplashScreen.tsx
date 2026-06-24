import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BookOpenCheck, WifiOff } from 'lucide-react-native';

import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

export function SplashScreen() {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.primary, colors.primary2]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.icon}
      >
        <BookOpenCheck color={colors.white} size={46} />
      </LinearGradient>
      <Text style={styles.title}>Estuda Offline</Text>
      <Text style={styles.subtitle}>Pesquise questões mesmo sem internet.</Text>
      <View style={styles.badge}>
        <WifiOff color={colors.success} size={15} />
        <Text style={styles.badgeText}>100% offline</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  icon: {
    width: 94,
    height: 94,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xl,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  badgeText: {
    color: colors.text,
    fontWeight: '800',
    fontSize: 13,
  },
});
