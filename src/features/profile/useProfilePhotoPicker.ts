import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  ensureCameraPermission,
  ensureMediaLibraryPermission,
  promptOpenSettings,
} from '../notes/permissionService';
import { saveProfilePhotoFromUri, getProfilePhotoUri, deleteProfilePhotoFile } from './profilePhotoStorage';

interface UseProfilePhotoPickerParams {
  userId: number;
  currentFilename?: string;
}

interface UseProfilePhotoPickerReturn {
  isPicking: boolean;
  pickFromCamera: () => Promise<string | null>;
  pickFromGallery: () => Promise<string | null>;
  removePhoto: () => Promise<void>;
}

export function useProfilePhotoPicker({
  userId,
  currentFilename,
}: UseProfilePhotoPickerParams): UseProfilePhotoPickerReturn {
  const [isPicking, setIsPicking] = useState(false);

  const persistPickedAsset = useCallback(
    async (uri: string): Promise<string | null> => {
      const savedFilename = await saveProfilePhotoFromUri(uri, userId, currentFilename);
      return getProfilePhotoUri(savedFilename);
    },
    [userId, currentFilename],
  );

  const pickFromCamera = useCallback(async (): Promise<string | null> => {
    if (isPicking) return null;
    setIsPicking(true);
    try {
      const permission = await ensureCameraPermission();
      if (permission === 'blocked') {
        promptOpenSettings('camera');
        return null;
      }
      if (permission === 'denied') {
        Alert.alert('Camera Denied', 'Camera permission was denied. You can try again anytime.');
        return null;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
        aspect: [1, 1], // Square aspect for profile photos
      });

      if (!result.canceled && result.assets[0]?.uri) {
        return await persistPickedAsset(result.assets[0].uri);
      }
      return null;
    } catch {
      Alert.alert('Camera Unavailable', 'Could not capture a photo on this device.');
      return null;
    } finally {
      setIsPicking(false);
    }
  }, [isPicking, persistPickedAsset]);

  const pickFromGallery = useCallback(async (): Promise<string | null> => {
    if (isPicking) return null;
    setIsPicking(true);
    try {
      const permission = await ensureMediaLibraryPermission();
      if (permission === 'blocked') {
        promptOpenSettings('library');
        return null;
      }
      if (permission === 'denied') {
        Alert.alert(
          'Photo Access Denied',
          'Photo library permission was denied. You can try again anytime.',
        );
        return null;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
        aspect: [1, 1], // Square aspect for profile photos
      });

      if (!result.canceled && result.assets[0]?.uri) {
        return await persistPickedAsset(result.assets[0].uri);
      }
      return null;
    } catch {
      Alert.alert('Gallery Unavailable', 'Could not open your photo library.');
      return null;
    } finally {
      setIsPicking(false);
    }
  }, [isPicking, persistPickedAsset]);

  const removePhoto = useCallback(async (): Promise<void> => {
    if (currentFilename) {
      await deleteProfilePhotoFile(currentFilename);
    }
  }, [currentFilename]);

  return { isPicking, pickFromCamera, pickFromGallery, removePhoto };
}