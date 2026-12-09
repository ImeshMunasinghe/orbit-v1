import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DetailsScreen } from '../features/articles/DetailsScreen';
import { HomeScreen } from '../features/articles/HomeScreen';
import { useTheme } from '../theme/ThemeContext';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStack() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Orbit' }} />
      <Stack.Screen name="Details" component={DetailsScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}
