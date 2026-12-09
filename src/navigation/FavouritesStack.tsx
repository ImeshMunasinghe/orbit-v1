import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DetailsScreen } from '../features/articles/DetailsScreen';
import { FavouritesScreen } from '../features/favourites/FavouritesScreen';
import { useTheme } from '../theme/ThemeContext';
import type { FavouritesStackParamList } from './types';

const Stack = createNativeStackNavigator<FavouritesStackParamList>();

export function FavouritesStack() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
      }}
    >
      <Stack.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{ title: 'Favourites' }}
      />
      <Stack.Screen name="Details" component={DetailsScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}
