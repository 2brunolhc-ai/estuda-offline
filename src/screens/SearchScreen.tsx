import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, RouteProp, useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FileSearch, SearchX } from 'lucide-react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { AppHeader } from '../components/AppHeader';
import { EmptyState } from '../components/EmptyState';
import { PrimaryButton } from '../components/PrimaryButton';
import { QuestionCard } from '../components/QuestionCard';
import { Screen } from '../components/Screen';
import { SearchBar } from '../components/SearchBar';
import { listPackages } from '../database/packageRepository';
import { getSearchHistory, saveSearchHistory } from '../database/questionRepository';
import { RootStackParamList, TabParamList } from '../navigation/types';
import { searchOfflineQuestions, SearchResult } from '../services/searchQuestions';
import { ThemeColors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useThemeColors } from '../theme/ThemeContext';
import { SearchHistory } from '../types/Question';
import { QuestionPackage } from '../types/Package';

type SearchNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Search'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type SearchRoute = RouteProp<TabParamList, 'Search'>;

export function SearchScreen() {
  const db = useSQLiteContext();
  const route = useRoute<SearchRoute>();
  const navigation = useNavigation<SearchNavigation>();
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [query, setQuery] = useState('');
  const [packageId, setPackageId] = useState<string | undefined>(route.params?.packageId);
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [history, setHistory] = useState<SearchHistory[]>([]);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setPackageId(route.params?.packageId);
      void Promise.all([listPackages(db), getSearchHistory(db)]).then(([storedPackages, storedHistory]) => {
        setPackages(storedPackages);
        setHistory(storedHistory);
      });
    }, [db, route.params?.packageId]),
  );

  useEffect(() => {
    const timeout = setTimeout(async () => {
      if (!query.trim()) {
        setResults([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      const nextResults = await searchOfflineQuestions(db, query, packageId);
      setResults(nextResults);
      setLoading(false);
    }, 200);

    return () => clearTimeout(timeout);
  }, [db, packageId, query]);

  async function openQuestion(questionId: string) {
    await saveSearchHistory(db, query);
    navigation.navigate('QuestionDetail', { questionId });
  }

  return (
    <Screen>
      <AppHeader
        title="Buscar questão"
        subtitle="Digite o início do enunciado e encontre a resposta offline."
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <SearchBar value={query} onChangeText={setQuery} />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          <FilterChip active={!packageId} label="Todos" onPress={() => setPackageId(undefined)} styles={styles} />
          {packages.map((item) => (
            <FilterChip
              key={item.id}
              active={packageId === item.id}
              label={item.name}
              onPress={() => setPackageId(item.id)}
              styles={styles}
            />
          ))}
        </ScrollView>

        {!query.trim() ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Buscas recentes</Text>
            {history.length ? (
              <View style={styles.history}>
                {history.map((item) => (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    onPress={() => setQuery(item.query)}
                    style={styles.historyChip}
                  >
                    <Text style={styles.historyText}>{item.query}</Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <EmptyState
                icon={<FileSearch color={colors.primary} size={26} />}
                title="Digite o início da questão"
                message="A busca ignora acentos, maiúsculas e espaços duplicados."
              />
            )}
          </View>
        ) : null}

        {query.trim() ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{loading ? 'Buscando...' : `${results.length} resultados encontrados`}</Text>
            {results.length ? (
              <View style={styles.results}>
                {results.map((question) => (
                  <QuestionCard
                    key={question.id}
                    question={question}
                    matchReason={question.matchReason}
                    onPress={() => openQuestion(question.id)}
                  />
                ))}
              </View>
            ) : !loading ? (
              <EmptyState
                icon={<SearchX color={colors.primary} size={26} />}
                title="Não encontrei essa questão."
                message="Tente digitar menos palavras, confira se o conteúdo foi importado ou pesquise por uma palavra-chave."
              >
                <PrimaryButton title="Importar conteúdo" onPress={() => navigation.navigate('Import')} />
              </EmptyState>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

function FilterChip({
  label,
  active,
  onPress,
  styles,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.filterChip, active && styles.filterChipActive, pressed && styles.pressed]}
    >
      <Text style={[styles.filterText, active && styles.filterTextActive]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  filters: {
    gap: spacing.sm,
    paddingRight: spacing.xl,
  },
  filterChip: {
    maxWidth: 220,
    minHeight: 38,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  filterChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  filterText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  filterTextActive: {
    color: colors.text,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
  },
  history: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  historyChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  historyText: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 13,
  },
  results: {
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.82,
  },
});
