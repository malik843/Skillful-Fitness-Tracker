// app.config.js — Dynamic Expo config
// Replaces app.json for runtime env access via expo-constants.
// All static config from app.json is preserved here.

export default {
  expo: {
    name: 'SkillfullFitnessTracker',
    slug: 'SkillfullFitnessTracker',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: 'skillfullfitnesstracker',
    userInterfaceStyle: 'automatic',
    newArchEnabled: true,
    ios: {
      supportsTablet: true,
    },
    android: {
      adaptiveIcon: {
        backgroundColor: '#E6F4FE',
        foregroundImage: './assets/images/android-icon-foreground.png',
        backgroundImage: './assets/images/android-icon-background.png',
        monochromeImage: './assets/images/android-icon-monochrome.png',
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
    },
    web: {
      output: 'static',
      favicon: './assets/images/favicon.png',
    },
    fonts: [
      './assets/fonts/SF-Compact-Rounded-Regular.otf',
      './assets/fonts/SF-Compact-Rounded-Semibold.otf',
      './assets/fonts/SF-Compact-Rounded-Bold.otf',
    ],
    plugins: [
      [
        'expo-font',
        {
          fonts: [
            './assets/fonts/SF-Compact-Rounded-Regular.otf',
            './assets/fonts/SF-Compact-Rounded-Semibold.otf',
            './assets/fonts/SF-Compact-Rounded-Bold.otf',
          ],
        },
      ],
      [
        'expo-splash-screen',
        {
          image: './assets/images/splash-icon.png',
          imageWidth: 200,
          resizeMode: 'contain',
          backgroundColor: '#ffffff',
          dark: {
            backgroundColor: '#000000',
          },
        },
      ],
      'expo-sqlite',
    ],
    experiments: {
      reactCompiler: true,
    },
    extra: {
      // Injected from .env via process.env — empty string if not set,
      // hydrateExercises() will use fixture in __DEV__ so key is optional
      // for development. Required for production / forceLive mode.
      exerciseDbApiKey: process.env.EXERCISE_DB_API_KEY ?? '',
      // Vercel AI proxy URL — must be set for AI coach functionality.
      aiProxyUrl: process.env.AI_PROXY_URL ?? '',
      // Toggle for using real AscendAPI v2 endpoints
      useLiveExerciseDb: process.env.USE_LIVE_EXERCISE_DB === 'true',
    },
  },
};
