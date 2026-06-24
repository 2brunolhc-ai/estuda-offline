import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from '@react-navigation/native';
import { DatabaseZap, Download, Moon, ShieldCheck, Trash2 } from 'lucide-react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { AppHeader } from '../components/AppHeader';
import { ModeToggle } from '../components/ModeToggle';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { AppMode } from '../database/db';
import { clearLocalData, getMode, setMode } from '../database/settingsRepository';
import { exportQuestionsAsJson } from '../services/exportData';
import { ThemeColors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useAppTheme } from '../theme/ThemeContext';

export function SettingsScreen() {
  const db = useSQLiteContext();
  const { colors, theme, setTheme } = useAppTheme();
  const styles = createStyles(colors);
  const [mode, setModeState] = useState<AppMode>('professor');

  const load = useCallback(async () => {
    const storedMode = await getMode(db);
    setModeState(storedMode);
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

  async function handleThemeChange(nextTheme: 'dark' | 'light') {
    await setTheme(nextTheme);
    Alert.alert('Tema atualizado', `Tema ${nextTheme === 'dark' ? 'escuro' : 'claro'} ativo.`);
  }

  async function exportData() {
    const json = await exportQuestionsAsJson(db);
    await Clipboard.setStringAsync(json);
    Alert.alert('Exportado', 'JSON copiado para a Ã¡rea de transferÃªncia.');
  }

  function confirmClear() {
    Alert.alert('Apagar banco local?', 'Isso remove pacotes, questÃµes, histÃ³rico e progresso deste aparelho.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Apagar',
        style: 'destructive',
        onPress: async () => {
          await clearLocalData(db);
          Alert.alert('Banco apagado', 'Os dados locais foram removidos deste aparelho.');
        },
      },
    ]);
  }

  return (
    <Screen>
      <AppHeader title="Ajustes" subtitle="Controle o modo de uso e os dados offline deste aparelho." />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Modo atual</Text>
          <ModeToggle mode={mode} onChange={handleModeChange} />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Moon color={colors.primary} size={22} />
            <Text style={styles.cardTitle}>Tema</Text>
          </View>
          <Text style={styles.cardText}>
            Tema atual: {theme === 'dark' ? 'Escuro' : 'Claro'}. A interface muda imediatamente e fica salva no aparelho.
          </Text>
          <View style={styles.themeActions}>
            <PrimaryButton
              title="Tema escuro"
              variant={theme === 'dark' ? 'primary' : 'secondary'}
              onPress={() => handleThemeChange('dark')}
              style={styles.themeButton}
            />
            <PrimaryButton
              title="Tema claro"
              variant={theme === 'light' ? 'primary' : 'secondary'}
              onPress={() => handleThemeChange('light')}
              style={styles.themeButton}
            />
          </View>
        </View>

        <View style={styles.infoCard}>
          <ShieldCheck color={colors.success} size={22} />
          <View style={styles.infoCopy}>
            <Text style={styles.infoTitle}>Este app funciona offline.</Text>
            <Text style={styles.infoText}>Seus dados ficam salvos neste aparelho, em SQLite local.</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Dados locais</Text>
          <PrimaryButton
            title="Exportar dados em JSON"
            variant="secondary"
            icon={<Download color={colors.text} size={18} />}
            onPress={exportData}
          />
          <PrimaryButton
            title="Apagar banco local"
            variant="danger"
            icon={<Trash2 color={colors.danger} size={18} />}
            onPress={confirmClear}
          />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <DatabaseZap color={colors.primary} size={22} />
            <Text style={styles.cardTitle}>Estuda Offline</Text>
          </View>
          <Text style={styles.cardText}>
            React Native, Expo, TypeScript, SQLite local, importaÃ§Ã£o JSON/CSV e navegaÃ§Ã£o mobile.
          </Text>
        </View>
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
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
  },
  cardText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  themeActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  themeButton: {
    flex: 1,
  },
  infoCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#1F7A3B',
    backgroundColor: colors.successSoft,
    padding: spacing.lg,
    flexDirection: 'row',
    gap: spacing.md,
  },
  infoCopy: {
    flex: 1,
  },
  infoTitle: {
    color: '#BBF7D0',
    fontSize: 16,
    fontWeight: '900',
  },
  infoText: {
    color: colors.text,
    marginTop: spacing.xs,
    fontSize: 13,
    lineHeight: 19,
  },
});

