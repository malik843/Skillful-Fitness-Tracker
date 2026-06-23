import React, { useEffect } from 'react';
import { getDb } from '../db';
import { useUser } from '../context/UserContext';
import { User } from '../types';
import { OnboardingNavigator } from './OnboardingNavigator';
import { MainTabNavigator } from './MainTabNavigator';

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
    return <MainTabNavigator />;
  }

  return <OnboardingNavigator />;
}
