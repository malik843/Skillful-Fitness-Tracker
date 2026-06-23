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
import { Sex } from '../../types';
import { Colors } from '../../theme/colors';
import { TextPreset } from '../../theme/typography';
import { Spacing, Radius, Height } from '../../theme/spacing';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'ProfileSetup'>;

export function ProfileSetupScreen({ navigation, route }: Props) {
  const existing = route.params ?? {};
  const [age, setAge] = useState(existing.age?.toString() ?? '');
  const [weight, setWeight] = useState(existing.weight_kg?.toString() ?? '');
  const [height, setHeight] = useState(existing.height_cm?.toString() ?? '');
  const [sex, setSex] = useState<Sex | null>(existing.sex ?? null);

  const canContinue =
    age.trim().length > 0 &&
    weight.trim().length > 0 &&
    height.trim().length > 0 &&
    sex !== null;

  function handleContinue() {
    if (!canContinue || sex === null) return;
    navigation.navigate('Goal', {
      age: parseInt(age, 10),
      weight_kg: parseFloat(weight),
      height_cm: parseFloat(height),
      sex,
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
                  i <= 1 ? styles.dotFilled : styles.dotEmpty,
                ]}
              />
            ))}
          </View>

          <Text style={styles.heading}>Your body stats</Text>
          <Text style={styles.subtext}>
            Used to calculate your resting metabolic rate.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Age"
            placeholderTextColor={Colors.text.placeholder}
            keyboardType="numeric"
            value={age}
            onChangeText={setAge}
            accessibilityLabel="Age"
          />

          <TextInput
            style={styles.input}
            placeholder="Weight (kg)"
            placeholderTextColor={Colors.text.placeholder}
            keyboardType="decimal-pad"
            value={weight}
            onChangeText={setWeight}
            accessibilityLabel="Weight in kilograms"
          />

          <TextInput
            style={styles.input}
            placeholder="Height (cm)"
            placeholderTextColor={Colors.text.placeholder}
            keyboardType="decimal-pad"
            value={height}
            onChangeText={setHeight}
            accessibilityLabel="Height in centimetres"
          />

          <Text style={styles.fieldLabel}>Biological sex</Text>
          <View style={styles.sexRow}>
            <Pressable
              style={[styles.sexButton, sex === 'male' ? styles.sexSelected : null]}
              onPress={() => setSex('male')}
              accessibilityRole="radio"
              accessibilityState={{ selected: sex === 'male' }}
            >
              <Text style={[
                styles.sexButtonText,
                sex === 'male' ? styles.sexSelectedText : null,
              ]}>
                Male
              </Text>
            </Pressable>
            <Pressable
              style={[styles.sexButton, sex === 'female' ? styles.sexSelected : null]}
              onPress={() => setSex('female')}
              accessibilityRole="radio"
              accessibilityState={{ selected: sex === 'female' }}
            >
              <Text style={[
                styles.sexButtonText,
                sex === 'female' ? styles.sexSelectedText : null,
              ]}>
                Female
              </Text>
            </Pressable>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            style={[
              styles.primaryButton,
              canContinue ? null : styles.primaryButtonDisabled,
            ]}
            onPress={handleContinue}
            disabled={!canContinue}
            accessibilityRole="button"
            accessibilityLabel="Continue to goal selection"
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
    marginBottom: Spacing[4],
  },
  fieldLabel: {
    ...TextPreset.heading5,
    color: Colors.text.heading,
    marginBottom: Spacing[2],
    marginTop: Spacing[1],
  },
  sexRow: {
    flexDirection: 'row',
    gap: Spacing[3],
    marginBottom: Spacing[4],
  },
  sexButton: {
    flex: 1,
    height: Height.inputField,
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sexSelected: {
    borderColor: Colors.border.focus,
    borderWidth: 2,
    backgroundColor: Colors.background.input,
  },
  sexButtonText: {
    ...TextPreset.bodyL,
    color: Colors.text.muted,
  },
  sexSelectedText: {
    color: Colors.text.heading,
    fontWeight: '700',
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
