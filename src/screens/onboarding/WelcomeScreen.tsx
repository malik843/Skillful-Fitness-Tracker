import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingStackParamList } from '../../navigation/OnboardingNavigator';
import { Colors } from '../../theme/colors';
import { TextPreset } from '../../theme/typography';
import { Spacing, Radius, Height } from '../../theme/spacing';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.progress}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[styles.dot, i === 0 ? styles.dotFilled : styles.dotEmpty]}
          />
        ))}
      </View>

      <View style={styles.content}>
        <Text style={styles.heading}>Let's build your profile</Text>
        <Text style={styles.subtext}>
          Takes 60 seconds. Used to calculate your exact calorie burn.
        </Text>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed ? styles.primaryButtonPressed : null,
          ]}
          onPress={() => navigation.navigate('ProfileSetup', undefined)}
          accessibilityRole="button"
          accessibilityLabel="Get started"
        >
          <Text style={styles.primaryButtonText}>Get started</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.card,
    paddingHorizontal: Spacing[6],
  },
  progress: {
    flexDirection: 'row',
    gap: Spacing[2],
    marginTop: Spacing[6],
    marginBottom: Spacing[12],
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
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  heading: {
    ...TextPreset.display4,
    color: Colors.text.heading,
    marginBottom: Spacing[4],
  },
  subtext: {
    ...TextPreset.bodyL,
    color: Colors.text.body,
  },
  footer: {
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
