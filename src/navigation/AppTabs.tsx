import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AppIcon } from '../components';
import { ProfileScreen } from '../features/profile/ProfileScreen';
import { useTheme } from '../theme/ThemeContext';
import { FavouritesStack } from './FavouritesStack';
import { HomeStack } from './HomeStack';
import type { AppTabsParamList } from './types';

const Tab = createBottomTabNavigator<AppTabsParamList>();

export function AppTabs() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
        },
      }}
    >
      <Tab.Screen
        name="ExploreTab"
        component={HomeStack}
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, size }) => <AppIcon name="compass" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesStack}
        options={{
          title: 'Favourites',
          tabBarIcon: ({ color, size }) => <AppIcon name="heart" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          headerShown: true,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          tabBarIcon: ({ color, size }) => <AppIcon name="user" size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}
