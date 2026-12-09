import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { LoadingState } from '../components';
import { restoreSession } from '../features/auth/authThunks';
import { RootNavigator } from '../navigation/RootNavigator';
import { ThemeProvider, useTheme } from '../theme/ThemeContext';
import { useAppDispatch, useAppSelector } from './hooks';
import { persistor, store } from './store';

function AppShell() {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();

  useEffect(() => {
    void dispatch(restoreSession());
  }, [dispatch]);

  return (
    <>
      <StatusBar style={colors.statusBarStyle} />
      <RootNavigator />
    </>
  );
}

function ThemedRoot() {
  const themeMode = useAppSelector((state) => state.theme.mode);

  return (
    <ThemeProvider mode={themeMode}>
      <AppShell />
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={<LoadingState message="Loading Orbit..." />} persistor={persistor}>
        <SafeAreaProvider>
          <ThemedRoot />
        </SafeAreaProvider>
      </PersistGate>
    </Provider>
  );
}
