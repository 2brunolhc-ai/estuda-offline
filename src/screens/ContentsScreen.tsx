import { useCallback, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Archive, FilePlus2 } from 'lucide-react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { AppHeader } from '../components/AppHeader';
import { ContentPackageCard } from '../components/ContentPackageCard';
import { EmptyState } from '../components/EmptyState';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { deletePackage, listPackages, renamePackage } from '../database/packageRepository';
import { RootStackParamList, TabParamList } from '../navigation/types';
import { ThemeColors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useThemeColors } from '../theme/ThemeContext';
import { QuestionPackage } from '../types/Package';

type ContentsNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Contents'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function ContentsScreen() {
  const db = useSQLiteContext();
  const navigation = useNavigation<ContentsNavigation>();
  const colors = useThemeColors();
  const styles = createStyles(colors);
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [renaming, setRenaming] = useState<QuestionPackage | null>(null);
  const [name, setName] = useState('');

  const load = useCallback(async () => {
    setPackages(await listPackages(db));
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  function confirmDelete(item: QuestionPackage) {
    Alert.alert('Apagar pacote?', `Isso remove ${item.questionCount} questões salvas neste pacote.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Apagar',
        style: 'destructive',
        onPress: async () => {
          await deletePackage(db, item.id);
          await load();
        },
      },
    ]);
  }

  function startRename(item: QuestionPackage) {
    setRenaming(item);
    setName(item.name);
  }

  async function submitRename() {
    if (!renaming || !name.trim()) {
      return;
    }

    await renamePackage(db, renaming.id, name);
    setRenaming(null);
    setName('');
    await load();
  }

  return (
    <Screen>
      <AppHeader
        title="Conteúdos"
        subtitle="Pacotes de questões disponíveis offline no aparelho."
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {packages.length ? (
          packages.map((item) => (
            <ContentPackageCard
              key={item.id}
              item={item}
              onSearch={() => navigation.navigate('Search', { packageId: item.id })}
              onRename={() => startRename(item)}
              onDelete={() => confirmDelete(item)}
            />
          ))
        ) : (
          <EmptyState
            icon={<Archive color={colors.primary} size={26} />}
            title="Você ainda não tem questões salvas."
            message="Importe conteúdo ou cadastre manualmente para criar seu primeiro pacote offline."
          >
            <PrimaryButton
              title="Importar conteúdo"
              icon={<FilePlus2 color={colors.white} size={18} />}
              onPress={() => navigation.navigate('Import')}
            />
          </EmptyState>
        )}
      </ScrollView>

      <Modal transparent visible={Boolean(renaming)} animationType="fade" onRequestClose={() => setRenaming(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Renomear pacote</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Nome do pacote"
              placeholderTextColor={colors.muted2}
              style={styles.input}
            />
            <View style={styles.modalActions}>
              <Pressable style={styles.cancelButton} onPress={() => setRenaming(null)}>
                <Text style={styles.cancelText}>Cancelar</Text>
              </Pressable>
              <PrimaryButton title="Salvar" onPress={submitRename} style={styles.saveButton} />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modalCard: {
    width: '100%',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.xl,
    gap: spacing.md,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  input: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background2,
    color: colors.text,
    paddingHorizontal: spacing.md,
    fontSize: 15,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  cancelButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: colors.text,
    fontWeight: '800',
  },
  saveButton: {
    flex: 1,
  },
});
