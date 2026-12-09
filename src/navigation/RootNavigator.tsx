import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAppSelector } from '../app/hooks';
import { LoadingState, ScreenContainer } from '../components';
import { useTheme } from '../theme/ThemeContext';
import { AppTabs } from './AppTabs';
import { AuthStack } from './AuthStack';

export function RootNavigator() {
  const status = useAppSelector((state) => state.auth.status);
  const { navigationTheme } = useTheme();

  if (status === 'idle' || status === 'loading') {
    return (
      <ScreenContainer>
        <LoadingState message="Restoring your Orbit session..." />
      </ScreenContainer>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {status === 'authenticated' ? <AppTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}
