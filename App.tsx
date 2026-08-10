import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
} from '@expo-google-fonts/nunito';
import { UserProvider } from './src/context/UserContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { runMigrations } from './src/db';
import { hydrateExercises } from './src/services/hydration';
import { requestNotificationPermission } from './src/services/neatReminder';


import { SafeAreaProvider } from 'react-native-safe-area-context';

/**
 * Build the font map for the current platform.
 *
 * iOS: SF Compact Rounded — files in assets/fonts/ (hyphenated filenames).
 * Android: Nunito from @expo-google-fonts/nunito.
 */
const fontMap =
  Platform.OS === 'ios'
    ? {
        'SFCompactRounded-Regular': require('./assets/fonts/SF-Compact-Rounded-Regular.otf'),
        'SFCompactRounded-Semibold': require('./assets/fonts/SF-Compact-Rounded-Semibold.otf'),
        'SFCompactRounded-Bold': require('./assets/fonts/SF-Compact-Rounded-Bold.otf'),
        Nunito_400Regular,
        Nunito_600SemiBold,
        Nunito_700Bold,
      }
    : {
        Nunito_400Regular,
        Nunito_600SemiBold,
        Nunito_700Bold,
      };

export default function App() {
  const [dbReady, setDbReady] = useState(false);

  const [fontsLoaded] = useFonts(fontMap);

  useEffect(() => {
    const init = async () => {
      await runMigrations();
      try {
        await hydrateExercises();
      } catch (e) {
        // Do not let a live ExerciseDB failure block the app from opening.
        // The Exercises tab will simply show whatever's already synced
        // (possibly nothing yet) — better than an infinite loading screen.
        console.error('Exercise hydration failed, continuing without it:', e);
      }
      await requestNotificationPermission();
      setDbReady(true);
    };
    init().catch((e) => console.error('App init failed:', e));
  }, []);

  const appReady = dbReady && fontsLoaded;

  if (!appReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <UserProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </UserProvider>
    </SafeAreaProvider>
  );
}
