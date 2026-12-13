import React, { useRef, useState, useEffect } from 'react';
import { StyleSheet, View, Image, Alert } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { Button, Card, ScreenContainer, TextField, IconButton, type TextFieldRef } from '../../components';
import type { ProfileStackScreenProps } from '../../navigation/types';
import { spacing } from '../../theme/tokens';
import { triggerSuccessHaptic } from '../../utils/haptics';
import { updateUserProfile } from '../auth/authThunks';
import { editProfileSchema, type EditProfileFormValues } from '../auth/schemas';
import { useProfilePhotoPicker } from './useProfilePhotoPicker';

export function EditProfileScreen({ navigation }: ProfileStackScreenProps<'EditProfile'>) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [saving, setSaving] = useState(false);
  const [localPhotoUri, setLocalPhotoUri] = useState<string | null>(null);
  const [currentPhotoFilename, setCurrentPhotoFilename] = useState<string | null>(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Initialize photo state from user data on mount
  useEffect(() => {
    if (!initialized && user?.image) {
      // Check if it's a local file URI
      if (user.image.startsWith('file://') || user.image.startsWith('content://')) {
        setLocalPhotoUri(user.image);
        // Extract filename from URI
        const filename = user.image.split('/').pop();
        if (filename) {
          setCurrentPhotoFilename(filename);
        }
      } else {
        // Remote URL - use as is
        setLocalPhotoUri(user.image);
      }
      setInitialized(true);
    }
  }, [user, initialized]);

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
      profilePhoto: undefined,
    },
  });

  const { isPicking, pickFromCamera, pickFromGallery, removePhoto } = useProfilePhotoPicker({
    userId: user?.id ?? 0,
    currentFilename: currentPhotoFilename ?? undefined,
  });

  const handlePhotoSelected = async (uri: string | null) => {
    if (uri) {
      setLocalPhotoUri(uri);
      setPhotoRemoved(false);
      // Extract filename from the returned URI
      const filename = uri.split('/').pop();
      if (filename) {
        setCurrentPhotoFilename(filename);
      }
    }
  };

  const handleRemovePhoto = async () => {
    await removePhoto();
    setLocalPhotoUri(null);
    setCurrentPhotoFilename(null);
    setPhotoRemoved(true);
  };

  const onSubmit = async (values: EditProfileFormValues) => {
    setSaving(true);
    try {
      const photoUri = photoRemoved ? undefined : localPhotoUri ?? undefined;
      await dispatch(
        updateUserProfile({
          ...values,
          profilePhoto: photoUri,
        }),
      );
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
          {/* Profile Photo Section */}
          <View style={styles.photoSection}>
            <View style={styles.avatarWrapper}>
              {localPhotoUri ? (
                <Image source={{ uri: localPhotoUri }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <IconButton
                    icon="user"
                    size={32}
                    color="#fff"
                    accessibilityLabel="Add profile photo"
                    onPress={() => {}}
                  />
                </View>
              )}
              <View style={styles.photoActions}>
                <View style={styles.cameraButton}>
                  <IconButton
                    icon="camera"
                    size={20}
                    color="#fff"
                    accessibilityLabel="Change profile photo"
                    onPress={() => {
                      if (isPicking) return;
                      // Show action sheet
                      Alert.alert(
                        'Update Photo',
                        'Choose an option',
                        [
                          {
                            text: 'Take Photo',
                            onPress: async () => {
                              const uri = await pickFromCamera();
                              handlePhotoSelected(uri);
                            },
                          },
                          {
                            text: 'Choose from Gallery',
                            onPress: async () => {
                              const uri = await pickFromGallery();
                              handlePhotoSelected(uri);
                            },
                          },
                          ...(localPhotoUri
                            ? [
                                {
                                  text: 'Remove Photo',
                                  style: 'destructive' as const,
                                  onPress: handleRemovePhoto,
                                },
                              ]
                            : []),
                          { text: 'Cancel', style: 'cancel' as const },
                        ],
                      );
                    }}
                  />
                </View>
              </View>
            </View>
          </View>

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
  photoSection: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  avatarWrapper: {
    position: 'relative',
    width: 100,
    height: 100,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#888',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoActions: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  cameraButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: '#fff',
    backgroundColor: '#007AFF',
  },
});
