import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DetailsScreen } from '../features/articles/DetailsScreen';
import { HomeScreen } from '../features/articles/HomeScreen';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Orbit' }} />
      <Stack.Screen name="Details" component={DetailsScreen} options={{ title: 'Article' }} />
    </Stack.Navigator>
  );
}
