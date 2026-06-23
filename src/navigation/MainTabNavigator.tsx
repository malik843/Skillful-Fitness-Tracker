import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ExercisesScreen } from '../screens/main/ExercisesScreen';
import { CalendarScreen } from '../screens/main/CalendarScreen';
import { LogScreen } from '../screens/main/LogScreen';
import { ChatScreen } from '../screens/main/ChatScreen';
import { DashboardScreen } from '../screens/main/DashboardScreen';

export type MainTabParamList = {
  Exercises: undefined;
  Calendar: undefined;
  Log: undefined;
  Chat: undefined;
  Dashboard: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<keyof MainTabParamList, IoniconsName> = {
  Exercises: 'barbell-outline',
  Calendar: 'calendar-outline',
  Log: 'add-circle-outline',
  Chat: 'chatbubble-outline',
  Dashboard: 'stats-chart-outline',
};

export function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: '#1A1A1A',
        tabBarInactiveTintColor: '#AAAAAA',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E8E8E8',
        },
        tabBarIcon: ({ color, size }) => {
          const iconName = TAB_ICONS[route.name as keyof MainTabParamList];
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Exercises" component={ExercisesScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen name="Log" component={LogScreen} />
      <Tab.Screen name="Chat" component={ChatScreen} />
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
    </Tab.Navigator>
  );
}
