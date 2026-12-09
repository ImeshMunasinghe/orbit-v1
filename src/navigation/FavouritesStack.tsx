import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DetailsScreen } from '../features/articles/DetailsScreen';
import { FavouritesScreen } from '../features/favourites/FavouritesScreen';
import type { FavouritesStackParamList } from './types';

const Stack = createNativeStackNavigator<FavouritesStackParamList>();

export function FavouritesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{ title: 'Favourites' }}
      />
      <Stack.Screen name="Details" component={DetailsScreen} options={{ title: 'Article' }} />
    </Stack.Navigator>
  );
}
