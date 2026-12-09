import React from 'react';
import Feather from '@expo/vector-icons/Feather';
import type { StyleProp, TextStyle } from 'react-native';

export type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

interface AppIconProps {
  name: FeatherIconName;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
}

export function AppIcon({ name, size = 20, color, style }: AppIconProps) {
  return <Feather name={name} size={size} color={color} style={style} />;
}
