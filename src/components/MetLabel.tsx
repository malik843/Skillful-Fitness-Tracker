import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { TextPreset } from '../theme/typography';
import { metToEffortLabel, metToIntensityLabel } from '../utils/metDisplay';

interface Props {
  met: number;
  showIcon?: boolean;
  variant?: 'full' | 'compact';
  // 'full'    → "Moderate · 5× your resting rate"
  // 'compact' → "5× resting"
}

export function MetLabel({ met, showIcon = true, variant = 'full' }: Props) {
  const effort    = metToEffortLabel(met);
  const intensity = metToIntensityLabel(met);

  const label = variant === 'full'
    ? `${intensity} · ${effort}`
    : `${Math.round(met * 10) / 10}× resting`;

  return (
    <View style={styles.row}>
      {showIcon ? (
        <Ionicons
          name="body-outline"
          size={12}
          color={Colors.ui.metLabel}
          style={styles.icon}
        />
      ) : null}
      <Text style={[TextPreset.caption, styles.label]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 3,
  },
  label: {
    color: Colors.ui.metLabel,
  },
});
