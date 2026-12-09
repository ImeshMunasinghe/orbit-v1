import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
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

function PersistFallback() {
  return (
    <View style={styles.fallback}>
      <ActivityIndicator size="large" color="#D94E1F" />
    </View>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={<PersistFallback />} persistor={persistor}>
        <SafeAreaProvider>
          <ThemedRoot />
        </SafeAreaProvider>
      </PersistGate>
    </Provider>
  );
}

const styles = StyleSheet.create({
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
