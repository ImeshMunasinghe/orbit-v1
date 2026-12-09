import React from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { AppIcon, Button, Card, ScreenContainer, type FeatherIconName } from '../../components';
import { useTheme, type ThemeMode } from '../../theme/ThemeContext';
import { setThemeMode } from '../../theme/themeSlice';
import { radius, spacing, typography } from '../../theme/tokens';
import { logoutUser } from '../auth/authThunks';

const THEME_OPTIONS: { mode: ThemeMode; label: string; icon: FeatherIconName }[] = [
  { mode: 'system', label: 'System', icon: 'smartphone' },
  { mode: 'light', label: 'Light', icon: 'sun' },
  { mode: 'dark', label: 'Dark', icon: 'moon' },
];

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const themeMode = useAppSelector((state) => state.theme.mode);
  const { colors } = useTheme();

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

        <Card style={styles.appearanceCard}>
          <View style={styles.sectionHeader}>
            <AppIcon name="sliders" size={18} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance</Text>
          </View>
          <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>
            Choose how Orbit looks. Your preference is saved across restarts.
          </Text>
          <View style={styles.themeRow}>
            {THEME_OPTIONS.map((option) => {
              const active = themeMode === option.mode;
              return (
                <Pressable
                  key={option.mode}
                  onPress={() => dispatch(setThemeMode(option.mode))}
                  accessibilityRole="button"
                  accessibilityLabel={`Theme: ${option.label}`}
                  accessibilityState={{ selected: active }}
                  style={({ pressed }) => [
                    styles.themeOption,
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
                      styles.themeOptionLabel,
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

        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <AppIcon name="shield" size={18} color={colors.success} />
            <View style={styles.infoText}>
              <Text style={[styles.infoTitle, { color: colors.text }]}>Secure Session</Text>
              <Text style={[styles.infoSubtitle, { color: colors.textMuted }]}>
                Your tokens are stored in device Keychain / Keystore via Expo SecureStore.
              </Text>
            </View>
          </View>
        </Card>

        <Button
          title="Log Out"
          icon="log-out"
          variant="danger"
          onPress={handleLogout}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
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
  appearanceCard: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.title,
  },
  sectionSubtitle: {
    ...typography.caption,
  },
  themeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  themeOption: {
    flex: 1,
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  themeOptionLabel: {
    ...typography.label,
  },
  infoCard: {
    gap: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  infoText: {
    flex: 1,
    gap: 2,
  },
  infoTitle: {
    ...typography.title,
    fontSize: 15,
  },
  infoSubtitle: {
    ...typography.caption,
  },
});
