import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingStackParamList } from '../../navigation/OnboardingNavigator';
import { Colors } from '../../theme/colors';
import { TextPreset } from '../../theme/typography';
import { Spacing, Radius, Height } from '../../theme/spacing';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Availability'>;

export function AvailabilityScreen({ navigation, route }: Props) {
  const params = route.params;
  const [restingHr, setRestingHr] = useState(
    params.resting_hr?.toString() ?? ''
  );
  const [calorieTarget, setCalorieTarget] = useState(
    params.calorie_target?.toString() ?? ''
  );

  function handleContinue() {
    navigation.navigate('OnboardingComplete', {
      ...params,
      resting_hr: restingHr.trim() ? parseInt(restingHr, 10) : undefined,
      calorie_target: calorieTarget.trim()
        ? parseInt(calorieTarget, 10)
        : undefined,
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.progress}>
            {[0, 1, 2, 3, 4].map((i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i <= 3 ? styles.dotFilled : styles.dotEmpty,
                ]}
              />
            ))}
          </View>

          <Text style={styles.heading}>Optional metrics</Text>
          <Text style={styles.subtext}>
            These improve precision but are completely optional.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Resting HR (bpm) — optional"
            placeholderTextColor={Colors.text.placeholder}
            keyboardType="numeric"
            value={restingHr}
            onChangeText={setRestingHr}
            accessibilityLabel="Resting heart rate in beats per minute"
          />
          <Text style={styles.helper}>
            Enables heart-rate based calorie correction during workouts.
          </Text>

          <TextInput
            style={[styles.input, styles.inputSpaced]}
            placeholder="Daily calorie goal (kcal) — optional"
            placeholderTextColor={Colors.text.placeholder}
            keyboardType="numeric"
            value={calorieTarget}
            onChangeText={setCalorieTarget}
            accessibilityLabel="Daily calorie target in kilocalories"
          />
          <Text style={styles.helper}>
            Your personal daily energy intake target. We'll show progress toward it.
          </Text>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed ? styles.primaryButtonPressed : null,
            ]}
            onPress={handleContinue}
            accessibilityRole="button"
            accessibilityLabel="Continue to summary"
          >
            <Text style={styles.primaryButtonText}>Continue</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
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
  input: {
    height: Height.inputField,
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing[4],
    ...TextPreset.bodyL,
    color: Colors.text.heading,
  },
  inputSpaced: {
    marginTop: Spacing[5],
  },
  helper: {
    ...TextPreset.caption,
    color: Colors.text.placeholder,
    marginTop: Spacing[1],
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
  primaryButtonPressed: {
    opacity: 0.8,
  },
  primaryButtonText: {
    ...TextPreset.buttonL,
    color: Colors.text.inverse,
  },
});
