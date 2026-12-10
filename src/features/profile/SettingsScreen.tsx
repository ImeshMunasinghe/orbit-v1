import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { AppIcon, Button, Card, ScreenContainer, type FeatherIconName } from '../../components';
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
import { setReaderTextSize, type ReaderTextSize } from '../preferences/preferencesSlice';

const THEME_OPTIONS: { mode: ThemeMode; label: string; icon: FeatherIconName }[] = [
  { mode: 'system', label: 'System', icon: 'smartphone' },
  { mode: 'light', label: 'Light', icon: 'sun' },
  { mode: 'dark', label: 'Dark', icon: 'moon' },
];

const TEXT_SIZE_OPTIONS: { size: ReaderTextSize; label: string }[] = [
  { size: 'compact', label: 'Compact' },
  { size: 'default', label: 'Default' },
  { size: 'large', label: 'Large' },
];

export function SettingsScreen({ navigation }: ProfileStackScreenProps<'Settings'>) {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector((state) => state.theme.mode);
  const readerTextSize = useAppSelector((state) => state.preferences.readerTextSize);
  const allNotesByUser = useAppSelector((state) => state.notes.byUserId);
  const { colors } = useTheme();

  const [storageStats, setStorageStats] = useState<PhotoStorageStats>({ count: 0, totalBytes: 0 });
  const [cleaning, setCleaning] = useState(false);

  const refreshStorageStats = useCallback(async () => {
    const stats = await getPhotoStorageStats();
    setStorageStats(stats);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refreshStorageStats();
    }, [refreshStorageStats]),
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
        <Card style={styles.sectionCard}>
          <Pressable
            onPress={() => navigation.navigate('EditProfile')}
            accessibilityRole="button"
            accessibilityLabel="Edit Profile"
            style={({ pressed }) => [styles.navRow, { opacity: pressed ? 0.75 : 1 }]}
          >
            <View style={styles.sectionHeader}>
              <AppIcon name="edit-2" size={18} color={colors.primary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Edit Profile</Text>
            </View>
            <AppIcon name="chevron-right" size={18} color={colors.textMuted} />
          </Pressable>
        </Card>

        <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <AppIcon name="sliders" size={18} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance</Text>
          </View>
          <View style={styles.optionRow}>
            {THEME_OPTIONS.map((option) => {
              const active = themeMode === option.mode;
              return (
                <Pressable
                  key={option.mode}
                  onPress={() => {
                    triggerLightHaptic();
                    dispatch(setThemeMode(option.mode));
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Theme: ${option.label}`}
                  accessibilityState={{ selected: active }}
                  style={({ pressed }) => [
                    styles.optionBtn,
                    {
                      backgroundColor: active ? colors.primarySoft : colors.background,
                      borderColor: active ? colors.primary : colors.border,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <AppIcon
                    name={option.icon}
                    size={16}
                    color={active ? colors.primary : colors.textMuted}
                  />
                  <Text
                    style={[
                      styles.optionLabel,
                      { color: active ? colors.primary : colors.textSecondary },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <AppIcon name="type" size={18} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Reader Text Size</Text>
          </View>
          <View style={styles.optionRow}>
            {TEXT_SIZE_OPTIONS.map((option) => {
              const active = readerTextSize === option.size;
              return (
                <Pressable
                  key={option.size}
                  onPress={() => {
                    triggerLightHaptic();
                    dispatch(setReaderTextSize(option.size));
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Text size: ${option.label}`}
                  accessibilityState={{ selected: active }}
                  style={({ pressed }) => [
                    styles.optionBtn,
                    {
                      backgroundColor: active ? colors.primarySoft : colors.background,
                      borderColor: active ? colors.primary : colors.border,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.optionLabel,
                      { color: active ? colors.primary : colors.textSecondary },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <View style={styles.storageHeader}>
            <View style={styles.sectionHeader}>
              <AppIcon name="hard-drive" size={18} color={colors.primary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Photo Storage</Text>
            </View>
            <Text style={[styles.storageValue, { color: colors.textMuted }]}>
              {storageStats.count} {storageStats.count === 1 ? 'file' : 'files'} ·{' '}
              {formatBytes(storageStats.totalBytes)}
            </Text>
          </View>
          <Button
            title="Clean Up Orphaned Files"
            icon="trash-2"
            variant="outline"
            loading={cleaning}
            onPress={() => {
              void handleCleanupStorage();
            }}
          />
        </Card>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  sectionCard: {
    gap: spacing.md,
  },
  navRow: {
    minHeight: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.title,
  },
  optionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  optionBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  optionLabel: {
    ...typography.label,
  },
  storageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  storageValue: {
    ...typography.caption,
  },
});
