import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch } from '../../app/hooks';
import {
  AppIcon,
  Button,
  Card,
  IconButton,
  ScreenContainer,
  TextField,
  type TextFieldRef,
} from '../../components';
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
  const passwordRef = useRef<TextFieldRef>(null);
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
          <Text style={[styles.kicker, { color: colors.primary }]}>ORBIT</Text>
          <Text style={[styles.title, { color: colors.text }]}>Sign in</Text>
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
                placeholder="emilys"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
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
                ref={passwordRef}
                label="Password"
                placeholder="Password"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={() => {
                  void handleSubmit(onSubmit)();
                }}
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

          <Button title="Sign In" onPress={handleSubmit(onSubmit)} loading={isLoading} />

          <Button
            title="Use demo account"
            variant="ghost"
            onPress={handleFillDemo}
            disabled={isLoading}
          />
        </Card>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>New here?</Text>
          <Button
            title="Create account"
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
    gap: spacing.xs,
  },
  kicker: {
    ...typography.label,
    letterSpacing: 2,
  },
  title: {
    ...typography.h1,
    fontSize: 32,
    lineHeight: 38,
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
