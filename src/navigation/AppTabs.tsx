import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAppSelector } from '../app/hooks';
import { AppIcon } from '../components';
import { selectUserFavouritesList } from '../features/favourites/selectors';
import { useTheme } from '../theme/ThemeContext';
import { FavouritesStack } from './FavouritesStack';
import { HomeStack } from './HomeStack';
import { ProfileStack } from './ProfileStack';
import type { AppTabsParamList } from './types';

const Tab = createBottomTabNavigator<AppTabsParamList>();

export function AppTabs() {
  const { colors } = useTheme();
  const userId = useAppSelector((state) => state.auth.user?.id);
  const favouritesCount = useAppSelector((state) => selectUserFavouritesList(state, userId).length);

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
          tabBarBadge: favouritesCount > 0 ? favouritesCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.primary,
            color: colors.primaryText,
          },
          tabBarIcon: ({ color, size }) => <AppIcon name="heart" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileStack}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <AppIcon name="user" size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}
