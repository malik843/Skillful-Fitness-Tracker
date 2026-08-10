import React, { useEffect } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { getDb } from '../db';
import { useUser } from '../context/UserContext';
import { User } from '../types';
import { OnboardingNavigator } from './OnboardingNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { RootStackParamList } from './types';
import { ExerciseDetailScreen } from '../screens/main/ExerciseDetailScreen';

const Stack = createStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { state, dispatch } = useUser();

  useEffect(() => {
    const restoreUser = async () => {
      const db = await getDb();
      const user = await db.getFirstAsync<User>('SELECT * FROM users LIMIT 1');
      if (user) {
        dispatch({ type: 'SET_USER', payload: user });
      }
    };
    restoreUser();
  }, [dispatch]);

  if (state.isOnboarded) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={MainTabNavigator} />
        <Stack.Screen
          name="ExerciseDetail"
          component={ExerciseDetailScreen}
          options={{ presentation: 'modal' }}
        />
      </Stack.Navigator>
    );
  }

  return <OnboardingNavigator />;
}
