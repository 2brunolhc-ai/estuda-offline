import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BookmarkCheck } from 'lucide-react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { AppHeader } from '../components/AppHeader';
import { EmptyState } from '../components/EmptyState';
import { QuestionCard } from '../components/QuestionCard';
import { Screen } from '../components/Screen';
import { getReviewQuestions } from '../database/questionRepository';
import { RootStackParamList, TabParamList } from '../navigation/types';
import { ThemeColors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useThemeColors } from '../theme/ThemeContext';
import { Question } from '../types/Question';

type ReviewTab = 'favorite' | 'review' | 'viewed' | 'missed';

type ReviewNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Review'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const tabs: { key: ReviewTab; label: string }[] = [
  { key: 'favorite', label: 'Favoritas' },
  { key: 'review', label: 'Revisar depois' },
  { key: 'viewed', label: 'Vistas' },
  { key: 'missed', label: 'Errei' },
];

export function ReviewScreen() {
  const db = useSQLiteContext();
  const navigation = useNavigation<ReviewNavigation>();
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [tab, setTab] = useState<ReviewTab>('favorite');
  const [questions, setQuestions] = useState<Question[]>([]);

  const load = useCallback(async () => {
    setQuestions(await getReviewQuestions(db, tab));
  }, [db, tab]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Screen>
      <AppHeader title="Revisão" subtitle="Favoritas, revisar depois, vistas recentemente e questões marcadas como erro." />
      <View style={styles.tabs}>
        {tabs.map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            onPress={() => setTab(item.key)}
            style={({ pressed }) => [styles.tab, tab === item.key && styles.tabActive, pressed && styles.pressed]}
          >
            <Text style={[styles.tabText, tab === item.key && styles.tabTextActive]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {questions.length ? (
          questions.map((question) => (
            <QuestionCard
              key={question.id}
              question={question}
              onPress={() => navigation.navigate('QuestionDetail', { questionId: question.id })}
            />
          ))
        ) : (
          <EmptyState
            icon={<BookmarkCheck color={colors.primary} size={26} />}
            title="Nada por aqui ainda."
            message="Abra uma questão para favoritar, marcar revisão ou registrar seu progresso."
          />
        )}
      </ScrollView>
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  tab: {
    flex: 1,
    minHeight: 40,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  tabActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  tabText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '900',
    textAlign: 'center',
  },
  tabTextActive: {
    color: colors.white,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.82,
  },
});
