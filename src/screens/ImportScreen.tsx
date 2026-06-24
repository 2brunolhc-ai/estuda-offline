import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FileJson2, FileSpreadsheet, FileText, Keyboard } from 'lucide-react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { AppHeader } from '../components/AppHeader';
import { ImportOptionCard } from '../components/ImportOptionCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { RootStackParamList } from '../navigation/types';
import { importCsvContent } from '../services/importCsv';
import { importJsonContent } from '../services/importJson';
import { ImportResult } from '../services/importQuestions';
import { ThemeColors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useThemeColors } from '../theme/ThemeContext';

type ImportNavigation = NativeStackNavigationProp<RootStackParamList>;
type ImportKind = 'json' | 'csv';

export function ImportScreen() {
  const db = useSQLiteContext();
  const navigation = useNavigation<ImportNavigation>();
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [loading, setLoading] = useState<ImportKind | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);

  async function pickFile(kind: ImportKind) {
    try {
      setLoading(kind);
      setResult(null);
      const pickerResult = await DocumentPicker.getDocumentAsync({
        type:
          kind === 'json'
            ? ['application/json', 'text/json', 'text/plain']
            : ['text/csv', 'text/comma-separated-values', 'application/csv', 'text/plain'],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (pickerResult.canceled) {
        return;
      }

      const asset = pickerResult.assets[0];
      const file = new File(asset.uri);
      const content = await file.text();
      const cleanName = (asset.name ?? (kind === 'json' ? 'Importação JSON' : 'Importação CSV')).replace(
        /\.[^.]+$/,
        '',
      );
      const imported =
        kind === 'json'
          ? await importJsonContent(db, content, cleanName)
          : await importCsvContent(db, content, cleanName);

      setResult(imported);
      Alert.alert('Importação concluída', imported.message);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Não foi possível importar o arquivo.';
      Alert.alert('Erro na importação', message);
    } finally {
      setLoading(null);
    }
  }

  return (
    <Screen>
      <AppHeader
        title="Importar conteúdo"
        subtitle="Escolha um arquivo local. Depois de importar, tudo fica salvo no aparelho."
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ImportOptionCard
          title={loading === 'json' ? 'Importando JSON...' : 'Importar JSON'}
          description="Aceita lista de questões com alternativas, resposta, explicação e tags."
          icon={<FileJson2 color={colors.primary} size={24} />}
          onPress={() => pickFile('json')}
          disabled={Boolean(loading)}
        />
        <ImportOptionCard
          title={loading === 'csv' ? 'Importando CSV...' : 'Importar CSV'}
          description="Use as colunas discipline, subject, statement, alternatives e correctAnswer."
          icon={<FileSpreadsheet color={colors.primary} size={24} />}
          onPress={() => pickFile('csv')}
          disabled={Boolean(loading)}
        />
        <ImportOptionCard
          title="Cadastrar manualmente"
          description="Crie uma questão direto no app e salve no SQLite local."
          icon={<Keyboard color={colors.primary} size={24} />}
          onPress={() => navigation.navigate('ManualQuestion')}
          disabled={Boolean(loading)}
        />
        <ImportOptionCard
          title="Importar PDF"
          description="Planejado para uma próxima etapa."
          icon={<FileText color={colors.primary} size={24} />}
          disabled
          badge="Em breve"
        />

        {result ? (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>Conteúdo salvo offline no aparelho.</Text>
            <Text style={styles.resultText}>
              {result.added} adicionadas • {result.duplicates} duplicadas ignoradas
            </Text>
            <PrimaryButton title="Ver conteúdos" onPress={() => navigation.navigate('MainTabs', { screen: 'Contents' })} />
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  resultCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.success,
    backgroundColor: colors.successSoft,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  resultTitle: {
    color: '#BBF7D0',
    fontWeight: '900',
    fontSize: 16,
  },
  resultText: {
    color: colors.text,
    fontSize: 14,
    marginBottom: spacing.sm,
  },
});
