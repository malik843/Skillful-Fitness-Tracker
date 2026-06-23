import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingStackParamList } from '../../navigation/OnboardingNavigator';
import { GoalType } from '../../types';
import { Colors } from '../../theme/colors';
import { TextPreset } from '../../theme/typography';
import { Spacing, Radius, Height } from '../../theme/spacing';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Goal'>;

interface GoalOption {
  value: GoalType;
  title: string;
  description: string;
}

const GOAL_OPTIONS: GoalOption[] = [
  {
    value: 'fat_loss',
    title: 'Fat loss',
    description: 'Reduce body fat, preserve muscle',
  },
  {
    value: 'muscle_gain',
    title: 'Muscle gain',
    description: 'Build size and strength',
  },
  {
    value: 'endurance',
    title: 'Endurance',
    description: 'Improve cardiovascular fitness',
  },
  {
    value: 'general',
    title: 'General fitness',
    description: 'Stay active and healthy',
  },
];

export function GoalScreen({ navigation, route }: Props) {
  const params = route.params;
  const [selectedGoal, setSelectedGoal] = useState<GoalType | null>(
    params.goal_type ?? null
  );

  function handleContinue() {
    if (!selectedGoal) return;
    navigation.navigate('Availability', {
      ...params,
      goal_type: selectedGoal,
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.progress}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i <= 2 ? styles.dotFilled : styles.dotEmpty,
              ]}
            />
          ))}
        </View>

        <Text style={styles.heading}>What's your primary goal?</Text>
        <Text style={styles.subtext}>
          We'll tailor your workout plan and calorie targets around this.
        </Text>

        <View style={styles.grid}>
          {GOAL_OPTIONS.map((option) => (
            <Pressable
              key={option.value}
              style={[
                styles.card,
                selectedGoal === option.value ? styles.cardSelected : null,
              ]}
              onPress={() => setSelectedGoal(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: selectedGoal === option.value }}
            >
              <Text style={styles.cardTitle}>{option.title}</Text>
              <Text style={styles.cardDescription}>{option.description}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[
            styles.primaryButton,
            selectedGoal ? null : styles.primaryButtonDisabled,
          ]}
          onPress={handleContinue}
          disabled={!selectedGoal}
          accessibilityRole="button"
          accessibilityLabel="Continue to availability"
        >
          <Text style={styles.primaryButtonText}>Continue</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.card,
  },
  scroll: {
    paddingHorizontal: Spacing[6],
    paddingBottom: Spacing[4],
  },
  progress: {
    flexDirection: 'row',
    gap: Spacing[2],
    marginTop: Spacing[6],
    marginBottom: Spacing[8],
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotFilled: {
    backgroundColor: Colors.ui.primary,
  },
  dotEmpty: {
    borderWidth: 1.5,
    borderColor: Colors.ui.primary,
    backgroundColor: 'transparent',
  },
  heading: {
    ...TextPreset.display4,
    color: Colors.text.heading,
    marginBottom: Spacing[2],
  },
  subtext: {
    ...TextPreset.bodyL,
    color: Colors.text.body,
    marginBottom: Spacing[8],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing[3],
  },
  card: {
    width: '47%',
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: Radius.lg,
    padding: Spacing[4],
    minHeight: 100,
    justifyContent: 'flex-end',
  },
  cardSelected: {
    borderColor: Colors.border.focus,
    borderWidth: 2,
  },
  cardTitle: {
    ...TextPreset.heading4,
    color: Colors.text.heading,
    marginBottom: Spacing[1],
  },
  cardDescription: {
    ...TextPreset.bodyXS,
    color: Colors.text.body,
  },
  footer: {
    paddingHorizontal: Spacing[6],
    paddingBottom: Spacing[8],
  },
  primaryButton: {
    backgroundColor: Colors.ui.primary,
    height: Height.buttonLarge,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonDisabled: {
    backgroundColor: Colors.text.placeholder,
  },
  primaryButtonText: {
    ...TextPreset.buttonL,
    color: Colors.text.inverse,
  },
});
