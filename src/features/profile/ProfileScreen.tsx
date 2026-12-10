import React, { useLayoutEffect, useMemo } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { AppIcon, Button, Card, IconButton, ScreenContainer } from '../../components';
import type { ProfileStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, typography } from '../../theme/tokens';
import { logoutUser } from '../auth/authThunks';
import { selectUserFavouritesList } from '../favourites/selectors';
import { selectUserNotesMap } from '../notes/selectors';
import { selectReadCount } from '../preferences/preferencesSlice';

export function ProfileScreen({ navigation }: ProfileStackScreenProps<'Profile'>) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favourites = useAppSelector((state) => selectUserFavouritesList(state, user?.id));
  const userNotesMap = useAppSelector((state) => selectUserNotesMap(state, user?.id));
  const readCount = useAppSelector((state) => selectReadCount(state, user?.id));
  const { colors } = useTheme();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <IconButton
          icon="settings"
          color={colors.text}
          onPress={() => navigation.navigate('Settings')}
          accessibilityLabel="Open settings"
        />
      ),
    });
  }, [colors.text, navigation]);

  const noteStats = useMemo(() => {
    let notes = 0;
    let photos = 0;
    for (const entry of Object.values(userNotesMap)) {
      if (entry.text) notes += 1;
      if (entry.photoFilename) photos += 1;
    }
    return { notes, photos };
  }, [userNotesMap]);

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

  const stats = [
    { label: 'Saved', value: favourites.length },
    { label: 'Notes', value: noteStats.notes },
    { label: 'Photos', value: noteStats.photos },
    { label: 'Read', value: readCount },
  ];

  return (
    <ScreenContainer scroll>
      <View style={styles.container}>
        <Card style={styles.profileCard}>
          <IconButton
            icon="edit-2"
            size={18}
            color={colors.textMuted}
            onPress={() => navigation.navigate('EditProfile')}
            accessibilityLabel="Edit profile"
            style={styles.cardEditIcon}
          />
          <View style={styles.profileTop}>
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
          </View>

          <View style={[styles.statsStrip, { borderTopColor: colors.border }]}>
            {stats.map((stat, idx) => (
              <React.Fragment key={stat.label}>
                {idx > 0 ? (
                  <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                ) : null}
                <View style={styles.statCell}>
                  <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
                  <Text style={[styles.statLabel, { color: colors.textMuted }]}>{stat.label}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>
        </Card>

        <Card style={styles.settingsCard}>
          <Pressable
            onPress={() => navigation.navigate('Settings')}
            accessibilityRole="button"
            accessibilityLabel="Settings"
            style={({ pressed }) => [styles.settingsRow, { opacity: pressed ? 0.75 : 1 }]}
          >
            <View style={styles.sectionHeader}>
              <AppIcon name="settings" size={18} color={colors.primary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Settings</Text>
            </View>
            <AppIcon name="chevron-right" size={18} color={colors.textMuted} />
          </Pressable>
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
    padding: 0,
    overflow: 'hidden',
  },
  profileTop: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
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
  cardEditIcon: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    zIndex: 1,
  },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingVertical: spacing.md,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
  },
  statValue: {
    ...typography.title,
    fontSize: 18,
  },
  statLabel: {
    ...typography.caption,
    fontSize: 12,
  },
  settingsCard: {
    padding: 0,
    overflow: 'hidden',
  },
  settingsRow: {
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.body,
    fontWeight: '600',
  },
});
