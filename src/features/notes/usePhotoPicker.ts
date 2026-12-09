import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAppDispatch } from '../../app/hooks';
import { saveNotePhoto } from './notesSlice';
import {
  ensureCameraPermission,
  ensureMediaLibraryPermission,
  promptOpenSettings,
} from './permissionService';
import { savePhotoFromUri } from './photoStorage';

interface UsePhotoPickerParams {
  userId: number | string;
  articleId: number;
  currentFilename?: string;
}

export function usePhotoPicker({ userId, articleId, currentFilename }: UsePhotoPickerParams) {
  const dispatch = useAppDispatch();
  const [isPicking, setIsPicking] = useState(false);

  const persistPickedAsset = useCallback(
    async (uri: string) => {
      const savedFilename = await savePhotoFromUri(uri, articleId, currentFilename);
      dispatch(saveNotePhoto({ userId, articleId, photoFilename: savedFilename }));
    },
    [articleId, currentFilename, dispatch, userId],
  );

  const pickFromCamera = useCallback(async () => {
    if (isPicking) return;
    setIsPicking(true);
    try {
      const permission = await ensureCameraPermission();
      if (permission === 'blocked') {
        promptOpenSettings('camera');
        return;
      }
      if (permission === 'denied') {
        Alert.alert('Camera Denied', 'Camera permission was denied. You can try again anytime.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        await persistPickedAsset(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Camera Unavailable', 'Could not capture a photo on this device.');
    } finally {
      setIsPicking(false);
    }
  }, [isPicking, persistPickedAsset]);

  const pickFromGallery = useCallback(async () => {
    if (isPicking) return;
    setIsPicking(true);
    try {
      const permission = await ensureMediaLibraryPermission();
      if (permission === 'blocked') {
        promptOpenSettings('library');
        return;
      }
      if (permission === 'denied') {
        Alert.alert(
          'Photo Access Denied',
          'Photo library permission was denied. You can try again anytime.',
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        await persistPickedAsset(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Gallery Unavailable', 'Could not open your photo library.');
    } finally {
      setIsPicking(false);
    }
  }, [isPicking, persistPickedAsset]);

  return { isPicking, pickFromCamera, pickFromGallery };
}
