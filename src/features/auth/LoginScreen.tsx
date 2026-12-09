import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch } from '../../app/hooks';
import { AppIcon, Button, Card, IconButton, ScreenContainer, TextField } from '../../components';
import type { AuthStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, typography } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';
import { useLoginMutation } from './authApi';
import { completeLogin } from './authThunks';
import { loginSchema, type LoginFormValues } from './schemas';

export function LoginScreen({ navigation }: AuthStackScreenProps<'Login'>) {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [login, { isLoading }] = useLoginMutation();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const handleFillDemo = () => {
    setApiError(null);
    setValue('username', 'emilys', { shouldValidate: true });
    setValue('password', 'emilyspass', { shouldValidate: true });
  };

  const onSubmit = async (values: LoginFormValues) => {
    setApiError(null);
    try {
      const response = await login(values).unwrap();
      await dispatch(completeLogin(response));
    } catch (err) {
      setApiError(getApiErrorMessage(err, 'Invalid username or password.'));
    }
  };

  return (
    <ScreenContainer scroll keyboardAvoiding edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={[styles.logoBadge, { backgroundColor: colors.primarySoft }]}>
            <AppIcon name="compass" size={32} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Welcome to Orbit</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Sign in to explore spaceflight news, save favourites, and keep mission notes.
          </Text>
        </View>

        <Card style={styles.card}>
          {apiError ? (
            <View
              style={[
                styles.errorBanner,
                { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
              ]}
            >
              <AppIcon name="alert-circle" size={18} color={colors.danger} />
              <Text style={[styles.errorText, { color: colors.danger }]}>{apiError}</Text>
            </View>
          ) : null}

          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="Username"
                placeholder="Enter username (e.g. emilys)"
                autoCapitalize="none"
                autoCorrect={false}
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.username?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="Password"
                placeholder="Enter your password"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.password?.message}
                rightAccessory={
                  <IconButton
                    icon={showPassword ? 'eye-off' : 'eye'}
                    onPress={() => setShowPassword((prev) => !prev)}
                    accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                    size={18}
                    color={colors.textMuted}
                  />
                }
              />
            )}
          />

          <Button
            title="Sign In"
            icon="log-in"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
          />

          <Button
            title="Fill Demo (emilys)"
            icon="zap"
            variant="secondary"
            onPress={handleFillDemo}
            disabled={isLoading}
          />
        </Card>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            New to Orbit?
          </Text>
          <Button
            title="Create an Account"
            variant="ghost"
            onPress={() => navigation.navigate('Register')}
            disabled={isLoading}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xl,
  },
  header: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.h1,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    textAlign: 'center',
    maxWidth: 320,
  },
  card: {
    gap: spacing.md,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  errorText: {
    ...typography.caption,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  footerText: {
    ...typography.body,
  },
});
