import React from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../theme/ThemeContext';
import { radius } from '../theme/tokens';
import { AppIcon } from './AppIcon';

interface HeartButtonProps {
  filled: boolean;
  onPress: () => void;
  accessibilityLabel: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export function HeartButton({
  filled,
  onPress,
  accessibilityLabel,
  size = 20,
  style,
}: HeartButtonProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: filled }}
      style={({ pressed }) => [styles.button, { opacity: pressed ? 0.7 : 1 }, style]}
    >
      {filled ? (
        <Ionicons name="heart" size={size + 2} color={colors.heart} />
      ) : (
        <AppIcon name="heart" size={size} color={colors.textMuted} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 48,
    minHeight: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
