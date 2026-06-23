import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingStackParamList } from '../../navigation/OnboardingNavigator';
import { getDb } from '../../db';
import { calculateRMR } from '../../utils/rmr';
import { useUser } from '../../context/UserContext';
import { User } from '../../types';
import { Colors } from '../../theme/colors';
import { TextPreset } from '../../theme/typography';
import { Spacing, Radius, Height } from '../../theme/spacing';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingComplete'>;

const GOAL_LABELS: Record<string, string> = {
  fat_loss:     'Fat loss',
  muscle_gain:  'Muscle gain',
  endurance:    'Endurance',
  general:      'General fitness',
};

const SEX_LABELS: Record<string, string> = {
  male:   'Male',
  female: 'Female',
};

export function OnboardingCompleteScreen({ route }: Props) {
  const data = route.params;
  const { dispatch } = useUser();
  const [loading, setLoading] = useState(false);

  const rmr = calculateRMR(data.sex, data.weight_kg, data.height_cm, data.age);

  async function handleStartTraining() {
    if (loading) return;
    setLoading(true);
    try {
      const db = await getDb();

      await db.runAsync(
        `INSERT INTO users
          (age, weight_kg, height_cm, sex, resting_hr, goal_type, calorie_target, rmr_kcal)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.age,
          data.weight_kg,
          data.height_cm,
          data.sex,
          data.resting_hr ?? null,
          data.goal_type,
          data.calorie_target ?? null,
          rmr,
        ]
      );

      const user = await db.getFirstAsync<User>('SELECT * FROM users LIMIT 1');
      if (user) {
        dispatch({ type: 'SET_USER', payload: user });
      }
      // Navigation to MainTabNavigator is handled by RootNavigator
      // watching isOnboarded — no explicit navigate() call needed here
    } catch (e) {
      console.error('Failed to save user:', e);
      Alert.alert('Error', 'Failed to save your profile. Please try again.');
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.progress}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={[styles.dot, styles.dotFilled]} />
          ))}
        </View>

        <Text style={styles.heading}>You're all set 🎉</Text>
        <Text style={styles.subtext}>Here's a summary of your profile.</Text>

        <View style={styles.summaryCard}>
          <SummaryRow label="Age" value={`${data.age} years`} />
          <SummaryRow label="Weight" value={`${data.weight_kg} kg`} />
          <SummaryRow label="Height" value={`${data.height_cm} cm`} />
          <SummaryRow label="Sex" value={SEX_LABELS[data.sex]} />
          <SummaryRow label="Goal" value={GOAL_LABELS[data.goal_type]} />
          {data.resting_hr !== undefined ? (
            <SummaryRow label="Resting HR" value={`${data.resting_hr} bpm`} />
          ) : null}
          {data.calorie_target !== undefined ? (
            <SummaryRow
              label="Daily calorie goal"
              value={`${data.calorie_target} kcal`}
            />
          ) : null}
        </View>

        <View style={styles.rmrCard}>
          <Text style={styles.rmrLabel}>
            Your estimated resting metabolism
          </Text>
          <Text style={styles.rmrValue}>{Math.round(rmr)} kcal/day</Text>
          <Text style={styles.rmrHint}>
            This is how many calories your body burns at rest each day.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[
            styles.primaryButton,
            loading ? styles.primaryButtonDisabled : null,
          ]}
          onPress={handleStartTraining}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="Start training"
        >
          {loading ? (
            <ActivityIndicator color={Colors.text.inverse} />
          ) : (
            <Text style={styles.primaryButtonText}>Start training</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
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
  heading: {
    ...TextPreset.display4,
    color: Colors.text.heading,
    marginBottom: Spacing[2],
  },
  subtext: {
    ...TextPreset.bodyL,
    color: Colors.text.body,
    marginBottom: Spacing[6],
  },
  summaryCard: {
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: Radius.lg,
    padding: Spacing[4],
    marginBottom: Spacing[4],
    gap: Spacing[3],
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLabel: {
    ...TextPreset.bodyS,
    color: Colors.text.body,
  },
  rowValue: {
    ...TextPreset.heading5,
    color: Colors.text.heading,
    fontWeight: '600',
  },
  rmrCard: {
    backgroundColor: Colors.background.input,
    borderRadius: Radius.lg,
    padding: Spacing[5],
    marginBottom: Spacing[4],
  },
  rmrLabel: {
    ...TextPreset.heading6,
    color: Colors.text.body,
    marginBottom: Spacing[1],
  },
  rmrValue: {
    ...TextPreset.display4,
    color: Colors.text.heading,
    marginBottom: Spacing[2],
  },
  rmrHint: {
    ...TextPreset.caption,
    color: Colors.text.placeholder,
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
