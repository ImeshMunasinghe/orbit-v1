import { Alert, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export type PhotoPermissionOutcome = 'granted' | 'limited' | 'denied' | 'blocked';

export async function ensureCameraPermission(): Promise<PhotoPermissionOutcome> {
  const current = await ImagePicker.getCameraPermissionsAsync();
  if (current.granted) {
    return 'granted';
  }

  const requested = await ImagePicker.requestCameraPermissionsAsync();
  if (requested.granted) {
    return 'granted';
  }
  if (!requested.canAskAgain) {
    return 'blocked';
  }
  return 'denied';
}

export async function ensureMediaLibraryPermission(): Promise<PhotoPermissionOutcome> {
  const current = await ImagePicker.getMediaLibraryPermissionsAsync();
  if (current.granted) {
    return current.accessPrivileges === 'limited' ? 'limited' : 'granted';
  }

  const requested = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (requested.granted) {
    return requested.accessPrivileges === 'limited' ? 'limited' : 'granted';
  }
  if (!requested.canAskAgain) {
    return 'blocked';
  }
  return 'denied';
}

export function promptOpenSettings(source: 'camera' | 'library'): void {
  const label = source === 'camera' ? 'Camera' : 'Photo Library';
  Alert.alert(
    `${label} Permission Required`,
    `Orbit needs ${label.toLowerCase()} access to attach photos to your saved articles. Please enable it in your device settings.`,
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Open Settings',
        onPress: () => {
          void Linking.openSettings();
        },
      },
    ],
  );
}
