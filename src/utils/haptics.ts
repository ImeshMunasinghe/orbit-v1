import * as Haptics from 'expo-haptics';

export function triggerLightHaptic(): void {
  try {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Ignore on unsupported platforms or test environments
  }
}

export function triggerSuccessHaptic(): void {
  try {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // Ignore on unsupported platforms or test environments
  }
}
