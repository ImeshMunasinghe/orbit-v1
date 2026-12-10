import React, { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { Button, Card, ScreenContainer, TextField, type TextFieldRef } from '../../components';
import type { ProfileStackScreenProps } from '../../navigation/types';
import { spacing } from '../../theme/tokens';
import { triggerSuccessHaptic } from '../../utils/haptics';
import { updateUserProfile } from '../auth/authThunks';
import { editProfileSchema, type EditProfileFormValues } from '../auth/schemas';

export function EditProfileScreen({ navigation }: ProfileStackScreenProps<'EditProfile'>) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [saving, setSaving] = useState(false);

  const lastNameRef = useRef<TextFieldRef>(null);
  const usernameRef = useRef<TextFieldRef>(null);
  const emailRef = useRef<TextFieldRef>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EditProfileFormValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      username: user?.username ?? '',
      email: user?.email ?? '',
    },
  });

  const onSubmit = async (values: EditProfileFormValues) => {
    setSaving(true);
    try {
      await dispatch(updateUserProfile(values));
      triggerSuccessHaptic();
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer scroll keyboardAvoiding>
      <View style={styles.container}>
        <Card style={styles.card}>
          <Controller
            control={control}
            name="firstName"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="First Name"
                placeholder="Emily"
                returnKeyType="next"
                onSubmitEditing={() => lastNameRef.current?.focus()}
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.firstName?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="lastName"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                ref={lastNameRef}
                label="Last Name"
                placeholder="Smith"
                returnKeyType="next"
                onSubmitEditing={() => usernameRef.current?.focus()}
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.lastName?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                ref={usernameRef}
                label="Username"
                placeholder="emilys"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.username?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                ref={emailRef}
                label="Email"
                placeholder="emily@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={() => {
                  void handleSubmit(onSubmit)();
                }}
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                error={errors.email?.message}
              />
            )}
          />

          <Button
            title="Save Changes"
            icon="check"
            loading={saving}
            onPress={() => {
              void handleSubmit(onSubmit)();
            }}
          />
        </Card>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: spacing.xl,
  },
  card: {
    gap: spacing.md,
  },
});
