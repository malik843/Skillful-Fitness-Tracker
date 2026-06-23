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


const fontMap = Platform.OS === 'ios'
  ? {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      'SFCompactRounded-Regular':  require('./assets/fonts/SF-Compact-Rounded-Regular.otf'),
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      'SFCompactRounded-Semibold': require('./assets/fonts/SF-Compact-Rounded-Semibold.otf'),
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      'SFCompactRounded-Bold':     require('./assets/fonts/SF-Compact-Rounded-Bold.otf'),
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
    runMigrations()
      .then(() => setDbReady(true))
      .catch((e) => console.error('Migration failed:', e));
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
    <UserProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </UserProvider>
  );
}
