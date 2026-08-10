import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MuscleRecoveryState, recoveryLabel } from '../utils/recoveryEngine';
import { Colors } from '../theme/colors';

interface RecoveryBadgeProps {
  state: MuscleRecoveryState;
}

export function RecoveryBadge({ state }: RecoveryBadgeProps) {
  let badgeColor: string = Colors.text.success;
  let bgAlpha = '#4CAF501A';

  if (state.status === 'recovering') {
    badgeColor = Colors.text.warning;
    bgAlpha = '#FF98001A';
  } else if (state.status === 'ready') {
    badgeColor = Colors.text.info;
    bgAlpha = '#2196F31A';
  }

  return (
    <View style={[styles.badge, { backgroundColor: bgAlpha }]}>
      <Text style={[styles.text, { color: badgeColor }]}>{recoveryLabel(state)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
