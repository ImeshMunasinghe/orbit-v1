import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { AppIcon, Card, ScreenContainer, type FeatherIconName } from '../../components';
import type { ProfileStackScreenProps } from '../../navigation/types';
import { useTheme, type ThemeMode } from '../../theme/ThemeContext';
import { setThemeMode } from '../../theme/themeSlice';
import { radius, spacing, typography } from '../../theme/tokens';
import { triggerLightHaptic, triggerSuccessHaptic } from '../../utils/haptics';
import {
  cleanupOrphanedPhotos,
  formatBytes,
  getPhotoStorageStats,
  type PhotoStorageStats,
} from '../notes/photoStorage';
import { getProfilePhotoStorageStats } from '../profile/profilePhotoStorage';
import { setReaderTextSize, type ReaderTextSize } from '../preferences/preferencesSlice';

const THEME_LABELS: Record<ThemeMode, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

const TEXT_SIZE_LABELS: Record<ReaderTextSize, string> = {
  compact: 'Compact',
  default: 'Default',
  large: 'Large',
};

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: FeatherIconName }[] = [
  { value: 'system', label: 'System', icon: 'smartphone' },
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
];

const TEXT_SIZE_OPTIONS: { value: ReaderTextSize; label: string; icon: FeatherIconName }[] = [
  { value: 'compact', label: 'Compact', icon: 'minimize-2' },
  { value: 'default', label: 'Default', icon: 'type' },
  { value: 'large', label: 'Large', icon: 'maximize-2' },
];

type ActivePicker = 'appearance' | 'textSize' | null;

export function SettingsScreen({ navigation }: ProfileStackScreenProps<'Settings'>) {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector((state) => state.theme.mode);
  const readerTextSize = useAppSelector((state) => state.preferences.readerTextSize);
  const allNotesByUser = useAppSelector((state) => state.notes.byUserId);
  const { colors } = useTheme();

  const [storageStats, setStorageStats] = useState<PhotoStorageStats>({ count: 0, totalBytes: 0 });
  const [cleaning, setCleaning] = useState(false);
  const [profilePhotoStats, setProfilePhotoStats] = useState<PhotoStorageStats>({ count: 0, totalBytes: 0 });
  const [activePicker, setActivePicker] = useState<ActivePicker>(null);

  const refreshStorageStats = useCallback(async () => {
    const stats = await getPhotoStorageStats();
    setStorageStats(stats);
  }, []);

  const refreshProfilePhotoStats = useCallback(async () => {
    const stats = await getProfilePhotoStorageStats();
    setProfilePhotoStats(stats);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refreshStorageStats();
      void refreshProfilePhotoStats();
    }, [refreshStorageStats, refreshProfilePhotoStats]),
  );

  const activePhotoFilenames = useMemo(() => {
    const set = new Set<string>();
    for (const perUser of Object.values(allNotesByUser)) {
      for (const note of Object.values(perUser)) {
        if (note.photoFilename) set.add(note.photoFilename);
      }
    }
    return set;
  }, [allNotesByUser]);

  const handleCleanupStorage = async () => {
    if (cleaning) return;
    setCleaning(true);
    try {
      const removed = await cleanupOrphanedPhotos(activePhotoFilenames);
      await refreshStorageStats();
      triggerSuccessHaptic();
      Alert.alert(
        'Storage Checked',
        removed > 0
          ? `Removed ${removed} orphaned photo ${removed === 1 ? 'file' : 'files'}.`
          : 'No orphaned photo files found.',
      );
    } finally {
      setCleaning(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <View style={styles.container}>
        <Text style={[styles.groupLabel, { color: colors.textMuted }]}>ACCOUNT</Text>
        <Card style={styles.groupCard}>
          <Pressable
            onPress={() => navigation.navigate('EditProfile')}
            accessibilityRole="button"
            accessibilityLabel="Edit Profile"
            style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={styles.rowLeft}>
              <AppIcon name="edit-2" size={18} color={colors.primary} />
              <Text style={[styles.rowTitle, { color: colors.text }]}>Edit Profile</Text>
            </View>
            <AppIcon name="chevron-right" size={18} color={colors.textMuted} />
          </Pressable>
        </Card>

        <Text style={[styles.groupLabel, { color: colors.textMuted }]}>PREFERENCES</Text>
        <Card style={styles.groupCard}>
          <Pressable
            onPress={() => setActivePicker('appearance')}
            accessibilityRole="button"
            accessibilityLabel={`Appearance: ${THEME_LABELS[themeMode]}`}
            style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={styles.rowLeft}>
              <AppIcon name="sliders" size={18} color={colors.primary} />
              <Text style={[styles.rowTitle, { color: colors.text }]}>Appearance</Text>
            </View>
            <View style={styles.rowRight}>
              <Text style={[styles.rowValue, { color: colors.textMuted }]}>
                {THEME_LABELS[themeMode]}
              </Text>
              <AppIcon name="chevron-right" size={18} color={colors.textMuted} />
            </View>
          </Pressable>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Pressable
            onPress={() => setActivePicker('textSize')}
            accessibilityRole="button"
            accessibilityLabel={`Reader Text Size: ${TEXT_SIZE_LABELS[readerTextSize]}`}
            style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={styles.rowLeft}>
              <AppIcon name="type" size={18} color={colors.primary} />
              <Text style={[styles.rowTitle, { color: colors.text }]}>Reader Text Size</Text>
            </View>
            <View style={styles.rowRight}>
              <Text style={[styles.rowValue, { color: colors.textMuted }]}>
                {TEXT_SIZE_LABELS[readerTextSize]}
              </Text>
              <AppIcon name="chevron-right" size={18} color={colors.textMuted} />
            </View>
          </Pressable>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Pressable
            onPress={() => {
              void handleCleanupStorage();
            }}
            accessibilityRole="button"
            accessibilityLabel="Clean up orphaned photo storage"
            style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={styles.rowLeft}>
              <AppIcon name="hard-drive" size={18} color={colors.primary} />
              <View>
                <Text style={[styles.rowTitle, { color: colors.text }]}>Photo Storage</Text>
                <Text style={[styles.rowSubvalue, { color: colors.textMuted }]}>
                  {storageStats.count} {storageStats.count === 1 ? 'file' : 'files'} ·{' '}
                  {formatBytes(storageStats.totalBytes)}
                </Text>
              </View>
            </View>
            {cleaning ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Text style={[styles.actionText, { color: colors.primary }]}>Clean up</Text>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Profile photo storage"
            style={styles.row}
          >
            <View style={styles.rowLeft}>
              <AppIcon name="image" size={18} color={colors.primary} />
              <View>
                <Text style={[styles.rowTitle, { color: colors.text }]}>Profile Photo Storage</Text>
                <Text style={[styles.rowSubvalue, { color: colors.textMuted }]}>
                  {profilePhotoStats.count} {profilePhotoStats.count === 1 ? 'file' : 'files'} ·{' '}
                  {formatBytes(profilePhotoStats.totalBytes)}
                </Text>
              </View>
            </View>
          </Pressable>
        </Card>
      </View>

      <Modal
        visible={activePicker !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setActivePicker(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setActivePicker(null)}>
          <Pressable
            style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={[styles.sheetTitle, { color: colors.text }]}>
              {activePicker === 'appearance' ? 'Appearance' : 'Reader Text Size'}
            </Text>

            {activePicker === 'appearance'
              ? THEME_OPTIONS.map((option) => {
                  const selected = themeMode === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => {
                        triggerLightHaptic();
                        dispatch(setThemeMode(option.value));
                        setActivePicker(null);
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      style={[
                        styles.sheetRow,
                        {
                          backgroundColor: selected ? colors.primarySoft : 'transparent',
                        },
                      ]}
                    >
                      <View style={styles.rowLeft}>
                        <AppIcon
                          name={option.icon}
                          size={18}
                          color={selected ? colors.primary : colors.textMuted}
                        />
                        <Text
                          style={[
                            styles.rowTitle,
                            { color: selected ? colors.primary : colors.text },
                          ]}
                        >
                          {option.label}
                        </Text>
                      </View>
                      {selected ? <AppIcon name="check" size={18} color={colors.primary} /> : null}
                    </Pressable>
                  );
                })
              : TEXT_SIZE_OPTIONS.map((option) => {
                  const selected = readerTextSize === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => {
                        triggerLightHaptic();
                        dispatch(setReaderTextSize(option.value));
                        setActivePicker(null);
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      style={[
                        styles.sheetRow,
                        {
                          backgroundColor: selected ? colors.primarySoft : 'transparent',
                        },
                      ]}
                    >
                      <View style={styles.rowLeft}>
                        <AppIcon
                          name={option.icon}
                          size={18}
                          color={selected ? colors.primary : colors.textMuted}
                        />
                        <Text
                          style={[
                            styles.rowTitle,
                            { color: selected ? colors.primary : colors.text },
                          ]}
                        >
                          {option.label}
                        </Text>
                      </View>
                      {selected ? <AppIcon name="check" size={18} color={colors.primary} /> : null}
                    </Pressable>
                  );
                })}
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  groupLabel: {
    ...typography.label,
    fontSize: 11,
    letterSpacing: 1,
    marginTop: spacing.sm,
    marginLeft: spacing.xs,
  },
  groupCard: {
    padding: 0,
    overflow: 'hidden',
  },
  row: {
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  rowTitle: {
    ...typography.body,
    fontWeight: '600',
  },
  rowValue: {
    ...typography.caption,
  },
  rowSubvalue: {
    ...typography.caption,
    marginTop: 2,
  },
  actionText: {
    ...typography.label,
  },
  divider: {
    height: 1,
    marginLeft: spacing.lg + 18 + spacing.md,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  sheet: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  sheetTitle: {
    ...typography.h2,
    marginBottom: spacing.sm,
  },
  sheetRow: {
    minHeight: 48,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
