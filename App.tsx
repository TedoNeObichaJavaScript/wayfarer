import { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';

import { ErrorBoundary } from './src/components/ErrorBoundary';
import { isFirebaseConfigured } from './src/config/firebase';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { ConfigMissingScreen } from './src/screens/ConfigMissingScreen';
import { navigationTheme } from './src/theme';

// Keep the native splash screen up until the session is restored and icons are loaded,
// so the user never sees the login screen flash before auto-login kicks in.
SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ fade: true, duration: 250 });

function AppContent() {
  const { initializing } = useAuth();
  const [fontsLoaded, fontError] = useFonts(Ionicons.font);
  const ready = !initializing && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <NavigationContainer theme={navigationTheme}>
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  useEffect(() => {
    if (!isFirebaseConfigured) SplashScreen.hideAsync();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <ErrorBoundary>
        {isFirebaseConfigured ? (
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        ) : (
          <ConfigMissingScreen />
        )}
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
