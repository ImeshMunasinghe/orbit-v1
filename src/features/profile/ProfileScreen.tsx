import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { AppIcon, Button, Card, ScreenContainer, type FeatherIconName } from '../../components';
import { useTheme, type ThemeMode } from '../../theme/ThemeContext';
import { setThemeMode } from '../../theme/themeSlice';
import { radius, spacing, typography } from '../../theme/tokens';
import { triggerLightHaptic, triggerSuccessHaptic } from '../../utils/haptics';
import { logoutUser } from '../auth/authThunks';
import { selectUserFavouritesList } from '../favourites/selectors';
import {
  cleanupOrphanedPhotos,
  formatBytes,
  getPhotoStorageStats,
  type PhotoStorageStats,
} from '../notes/photoStorage';
import { selectUserNotesMap } from '../notes/selectors';
import {
  selectReadCount,
  setReaderTextSize,
  type ReaderTextSize,
} from '../preferences/preferencesSlice';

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

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const themeMode = useAppSelector((state) => state.theme.mode);
  const readerTextSize = useAppSelector((state) => state.preferences.readerTextSize);
  const favourites = useAppSelector((state) => selectUserFavouritesList(state, user?.id));
  const userNotesMap = useAppSelector((state) => selectUserNotesMap(state, user?.id));
  const allNotesByUser = useAppSelector((state) => state.notes.byUserId);
  const readCount = useAppSelector((state) => selectReadCount(state, user?.id));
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

  const noteStats = useMemo(() => {
    let notes = 0;
    let photos = 0;
    for (const entry of Object.values(userNotesMap)) {
      if (entry.text) notes += 1;
      if (entry.photoFilename) photos += 1;
    }
    return { notes, photos };
  }, [userNotesMap]);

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

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to sign out of Orbit?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => {
          void dispatch(logoutUser());
        },
      },
    ]);
  };

  const fullName = user ? `${user.firstName} ${user.lastName}`.trim() : 'Explorer';
  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || 'O'
    : 'O';

  return (
    <ScreenContainer scroll>
      <View style={styles.container}>
        <Card style={styles.profileCard}>
          <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
            {user?.image ? (
              <Image source={{ uri: user.image }} style={styles.avatarImage} />
            ) : (
              <Text style={[styles.initials, { color: colors.primary }]}>{initials}</Text>
            )}
          </View>
          <Text style={[styles.name, { color: colors.text }]}>{fullName}</Text>
          {user?.username ? (
            <Text style={[styles.handle, { color: colors.primary }]}>@{user.username}</Text>
          ) : null}
          {user?.email ? (
            <View style={styles.emailRow}>
              <AppIcon name="mail" size={14} color={colors.textMuted} />
              <Text style={[styles.email, { color: colors.textMuted }]}>{user.email}</Text>
            </View>
          ) : null}
        </Card>

        <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <AppIcon name="bar-chart-2" size={18} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Explorer Stats</Text>
          </View>
          <View style={styles.statsRow}>
            {[
              { label: 'Saved', value: favourites.length },
              { label: 'Notes', value: noteStats.notes },
              { label: 'Photos', value: noteStats.photos },
              { label: 'Read', value: readCount },
            ].map((stat) => (
              <View
                key={stat.label}
                style={[styles.statBox, { backgroundColor: colors.background }]}
              >
                <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>{stat.label}</Text>
              </View>
            ))}
          </View>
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

        <Button title="Log Out" icon="log-out" variant="danger" onPress={handleLogout} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  profileCard: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  avatarImage: {
    width: 80,
    height: 80,
  },
  initials: {
    ...typography.h1,
  },
  name: {
    ...typography.h2,
  },
  handle: {
    ...typography.label,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  email: {
    ...typography.caption,
  },
  sectionCard: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.title,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statBox: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    ...typography.h2,
  },
  statLabel: {
    ...typography.caption,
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
