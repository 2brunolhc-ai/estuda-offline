import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BookOpenCheck, Database, FilePlus2, Search, ShieldCheck, WifiOff } from 'lucide-react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { ContentPackageCard } from '../components/ContentPackageCard';
import { EmptyState } from '../components/EmptyState';
import { ModeToggle } from '../components/ModeToggle';
import { OfflineBadge } from '../components/OfflineBadge';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { AppMode } from '../database/db';
import { listPackages } from '../database/packageRepository';
import { getQuestionCount } from '../database/questionRepository';
import { getMode, setMode } from '../database/settingsRepository';
import { RootStackParamList, TabParamList } from '../navigation/types';
import { ThemeColors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { useThemeColors } from '../theme/ThemeContext';
import { QuestionPackage } from '../types/Package';

type HomeNavigation = NativeStackNavigationProp<RootStackParamList> & {
  navigate(name: keyof TabParamList, params?: TabParamList[keyof TabParamList]): void;
};

export function HomeScreen() {
  const db = useSQLiteContext();
  const navigation = useNavigation<HomeNavigation>();
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [mode, setModeState] = useState<AppMode>('professor');
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [questionCount, setQuestionCount] = useState(0);

  const load = useCallback(async () => {
    const [storedMode, storedPackages, total] = await Promise.all([
      getMode(db),
      listPackages(db),
      getQuestionCount(db),
    ]);
    setModeState(storedMode);
    setPackages(storedPackages);
    setQuestionCount(total);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function handleModeChange(nextMode: AppMode) {
    setModeState(nextMode);
    await setMode(db, nextMode);
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={[colors.surface2, colors.primarySoft, colors.background2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroTop}>
            <View style={styles.appIcon}>
              <BookOpenCheck color={colors.white} size={32} />
            </View>
            <OfflineBadge label="100% offline" />
          </View>
          <Text style={styles.title}>Estuda Offline</Text>
          <Text style={styles.greeting}>Olá, aluno! Todo o seu conteúdo fica salvo neste aparelho.</Text>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Database color={colors.primary} size={18} />
              <Text style={styles.statNumber}>{questionCount}</Text>
              <Text style={styles.statLabel}>questões</Text>
            </View>
            <View style={styles.stat}>
              <WifiOff color={colors.success} size={18} />
              <Text style={styles.statNumber}>{packages.length}</Text>
              <Text style={styles.statLabel}>pacotes</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Modo atual</Text>
          <ModeToggle mode={mode} onChange={handleModeChange} />
          <Text style={styles.modeHelp}>
            {mode === 'professor'
              ? 'No modo professor, a resposta aparece imediatamente para consulta rápida.'
              : 'No modo aluno, a resposta fica oculta até tocar em Mostrar resposta.'}
          </Text>
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            title="Buscar questão"
            icon={<Search color={colors.white} size={20} />}
            onPress={() => navigation.navigate('Search')}
          />
          <PrimaryButton
            title="Importar conteúdo"
            variant="secondary"
            icon={<FilePlus2 color={colors.text} size={20} />}
            onPress={() => navigation.navigate('Import')}
          />
        </View>

        <View style={styles.privacyCard}>
          <ShieldCheck color={colors.primary} size={22} />
          <View style={styles.privacyCopy}>
            <Text style={styles.privacyTitle}>Privacidade e segurança</Text>
            <Text style={styles.privacyText}>Sem servidor, login ou API externa. O banco fica no celular.</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Meus conteúdos</Text>
          {packages.length ? (
            <View style={styles.list}>
              {packages.slice(0, 3).map((item) => (
                <ContentPackageCard key={item.id} item={item} compact />
              ))}
            </View>
          ) : (
            <EmptyState
              icon={<FilePlus2 color={colors.primary} size={26} />}
              title="Você ainda não importou questões."
              message="Importe um JSON, CSV ou cadastre manualmente para começar a buscar offline."
            >
              <PrimaryButton title="Importar agora" onPress={() => navigation.navigate('Import')} />
            </EmptyState>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.xl,
  },
  hero: {
    borderRadius: 28,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    gap: spacing.md,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  appIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  title: {
    color: colors.text,
    fontSize: typography.title,
    fontWeight: '900',
  },
  greeting: {
    color: colors.muted,
    fontSize: typography.body,
    lineHeight: 22,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  stat: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statNumber: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
    marginTop: spacing.xs,
  },
  statLabel: {
    color: colors.muted,
    fontSize: 12,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.subheading,
    fontWeight: '900',
  },
  modeHelp: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  actions: {
    gap: spacing.md,
  },
  privacyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  privacyCopy: {
    flex: 1,
  },
  privacyTitle: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 15,
  },
  privacyText: {
    color: colors.muted,
    marginTop: 3,
    lineHeight: 19,
    fontSize: 13,
  },
  list: {
    gap: spacing.md,
  },
});
