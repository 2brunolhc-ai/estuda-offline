import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { AppHeader } from '../components/AppHeader';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { getOrCreateManualPackage, updatePackageCount } from '../database/packageRepository';
import { insertQuestion } from '../database/questionRepository';
import { normalizeTags } from '../services/normalizeText';
import { ThemeColors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useThemeColors } from '../theme/ThemeContext';

type FormState = {
  discipline: string;
  subject: string;
  source: string;
  statement: string;
  alternativeA: string;
  alternativeB: string;
  alternativeC: string;
  alternativeD: string;
  alternativeE: string;
  correctAnswer: string;
  explanation: string;
  notes: string;
  tags: string;
};

const initialForm: FormState = {
  discipline: '',
  subject: '',
  source: '',
  statement: '',
  alternativeA: '',
  alternativeB: '',
  alternativeC: '',
  alternativeD: '',
  alternativeE: '',
  correctAnswer: 'A',
  explanation: '',
  notes: '',
  tags: '',
};

const answerLetters = ['A', 'B', 'C', 'D', 'E'];

export function ManualQuestionScreen() {
  const db = useSQLiteContext();
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [form, setForm] = useState<FormState>(initialForm);
  const [saving, setSaving] = useState(false);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function saveQuestion() {
    if (!form.discipline.trim() || !form.statement.trim() || !form.correctAnswer.trim()) {
      Alert.alert('Campos obrigatórios', 'Informe disciplina, enunciado e resposta correta.');
      return;
    }

    try {
      setSaving(true);
      const packageId = await getOrCreateManualPackage(db);
      const result = await insertQuestion(db, {
        packageId,
        discipline: form.discipline,
        subject: form.subject,
        source: form.source || 'Cadastro manual',
        statement: form.statement,
        alternatives: {
          A: form.alternativeA,
          B: form.alternativeB,
          C: form.alternativeC,
          D: form.alternativeD,
          E: form.alternativeE,
        },
        correctAnswer: form.correctAnswer,
        explanation: form.explanation,
        notes: form.notes,
        tags: normalizeTags(form.tags),
      });
      await updatePackageCount(db, packageId);

      if (!result.added) {
        Alert.alert('Duplicada ignorada', 'Já existe uma questão com esse enunciado e disciplina.');
        return;
      }

      Alert.alert('Questão salva', 'Questão salva no aparelho.');
      setForm(initialForm);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Não foi possível salvar a questão.';
      Alert.alert('Erro ao salvar', message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <AppHeader title="Cadastro manual" subtitle="Preencha a questão e salve offline no SQLite local." />
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Field styles={styles} colors={colors} label="Disciplina" value={form.discipline} onChangeText={(value) => update('discipline', value)} />
          <Field styles={styles} colors={colors} label="Assunto" value={form.subject} onChangeText={(value) => update('subject', value)} />
          <Field styles={styles} colors={colors} label="Origem" value={form.source} onChangeText={(value) => update('source', value)} />
          <Field
            label="Enunciado"
            value={form.statement}
            onChangeText={(value) => update('statement', value)}
            multiline
            styles={styles}
            colors={colors}
          />
          <Field styles={styles} colors={colors} label="Alternativa A" value={form.alternativeA} onChangeText={(value) => update('alternativeA', value)} />
          <Field styles={styles} colors={colors} label="Alternativa B" value={form.alternativeB} onChangeText={(value) => update('alternativeB', value)} />
          <Field styles={styles} colors={colors} label="Alternativa C" value={form.alternativeC} onChangeText={(value) => update('alternativeC', value)} />
          <Field styles={styles} colors={colors} label="Alternativa D" value={form.alternativeD} onChangeText={(value) => update('alternativeD', value)} />
          <Field styles={styles} colors={colors} label="Alternativa E" value={form.alternativeE} onChangeText={(value) => update('alternativeE', value)} />

          <View style={styles.answerBlock}>
            <Text style={styles.label}>Resposta correta</Text>
            <View style={styles.answerRow}>
              {answerLetters.map((letter) => (
                <Pressable
                  key={letter}
                  accessibilityRole="button"
                  onPress={() => update('correctAnswer', letter)}
                  style={({ pressed }) => [
                    styles.answerChip,
                    form.correctAnswer === letter && styles.answerChipActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.answerText, form.correctAnswer === letter && styles.answerTextActive]}>
                    {letter}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Field
            label="Explicação"
            value={form.explanation}
            onChangeText={(value) => update('explanation', value)}
            multiline
            styles={styles}
            colors={colors}
          />
          <Field styles={styles} colors={colors} label="Observações" value={form.notes} onChangeText={(value) => update('notes', value)} multiline />
          <Field styles={styles} colors={colors} label="Tags" value={form.tags} onChangeText={(value) => update('tags', value)} placeholder="C; float; tipo de dado" />

          <PrimaryButton title={saving ? 'Salvando...' : 'Salvar questão offline'} onPress={saveQuestion} disabled={saving} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Field({
  styles,
  colors,
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
}: {
  styles: ReturnType<typeof createStyles>;
  colors: ThemeColors;
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? label}
        placeholderTextColor={colors.muted2}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[styles.input, multiline && styles.multiline]}
      />
    </View>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  input: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 15,
  },
  multiline: {
    minHeight: 112,
    lineHeight: 21,
  },
  answerBlock: {
    gap: spacing.sm,
  },
  answerRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  answerChip: {
    flex: 1,
    minHeight: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  answerText: {
    color: colors.muted,
    fontWeight: '900',
  },
  answerTextActive: {
    color: colors.white,
  },
  pressed: {
    opacity: 0.82,
  },
});
