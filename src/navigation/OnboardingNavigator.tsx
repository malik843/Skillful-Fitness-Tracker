import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { WelcomeScreen } from '../screens/onboarding/WelcomeScreen';
import { ProfileSetupScreen } from '../screens/onboarding/ProfileSetupScreen';
import { GoalScreen } from '../screens/onboarding/GoalScreen';
import { AvailabilityScreen } from '../screens/onboarding/AvailabilityScreen';
import { OnboardingCompleteScreen } from '../screens/onboarding/OnboardingCompleteScreen';
import { Sex, GoalType } from '../types';

export type OnboardingStackParamList = {
  Welcome: undefined;
  ProfileSetup: {
    age?: number;
    weight_kg?: number;
    height_cm?: number;
    sex?: Sex;
    goal_type?: GoalType;
    resting_hr?: number;
    calorie_target?: number;
  } | undefined;
  Goal: {
    age: number;
    weight_kg: number;
    height_cm: number;
    sex: Sex;
    goal_type?: GoalType;
    resting_hr?: number;
    calorie_target?: number;
  };
  Availability: {
    age: number;
    weight_kg: number;
    height_cm: number;
    sex: Sex;
    goal_type: GoalType;
    resting_hr?: number;
    calorie_target?: number;
  };
  OnboardingComplete: {
    age: number;
    weight_kg: number;
    height_cm: number;
    sex: Sex;
    goal_type: GoalType;
    resting_hr?: number;
    calorie_target?: number;
  };
};

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

export function OnboardingNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
      <Stack.Screen name="Goal" component={GoalScreen} />
      <Stack.Screen name="Availability" component={AvailabilityScreen} />
      <Stack.Screen
        name="OnboardingComplete"
        component={OnboardingCompleteScreen}
      />
    </Stack.Navigator>
  );
}
