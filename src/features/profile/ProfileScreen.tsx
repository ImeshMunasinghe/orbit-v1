import React from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { AppIcon, Button, Card, ScreenContainer } from '../../components';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, typography } from '../../theme/tokens';
import { logoutUser } from '../auth/authThunks';

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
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
