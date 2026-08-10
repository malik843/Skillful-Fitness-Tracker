import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { TextPreset } from '../theme/typography';
import { Spacing, Radius } from '../theme/spacing';
import { DispatchResult } from '../services/functionDispatcher';

interface Props {
  result: DispatchResult & { functionName: string };
}

const FUNCTION_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  schedule_workout: 'calendar-outline',
  build_routine: 'barbell-outline',
  update_calorie_target: 'flame-outline',
  set_rest_day: 'bed-outline',
  suggest_neat_activity: 'walk-outline',
  explain_calorie_calculation: 'calculator-outline',
};

export const FunctionCallCard = memo(function FunctionCallCard({ result }: Props) {
  const icon: keyof typeof Ionicons.glyphMap =
    FUNCTION_ICONS[result.functionName] ?? 'checkmark-circle-outline';
  const color = result.success ? Colors.intensity.light : Colors.intensity.vigorous;

  return (
    <View style={[styles.card, { borderColor: color }]}>
      <Ionicons name={icon} size={16} color={color} />
      <Text style={[TextPreset.caption, styles.label, { color }]}>
        {result.message}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
    marginTop: Spacing[1],
    padding: Spacing[2],
    borderRadius: Radius.md,
    borderWidth: 1,
    backgroundColor: Colors.background.card,
    maxWidth: '85%',
  },
  label: {
    flex: 1,
  },
});
