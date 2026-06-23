import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getMuscleColor, getMuscleColorAlpha } from '../utils/muscleColor';
import { TextPreset } from '../theme/typography';

interface Props {
  bodyPart: string;    // ExerciseDB bodyPart value
  label?: string;      // Override display label (default: capitalize bodyPart)
  size?: 'sm' | 'md';
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function MuscleTag({ bodyPart, label, size = 'md' }: Props) {
  const color = getMuscleColor(bodyPart);
  const bg    = getMuscleColorAlpha(bodyPart);
  const text  = label ?? capitalize(bodyPart);

  return (
    <View style={[
      styles.tag,
      { backgroundColor: bg },
      size === 'sm' ? styles.tagSm : null,
    ]}>
      <Text style={[
        TextPreset.subtitle,
        { color },
        size === 'sm' ? styles.textSm : null,
      ]}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  tagSm: {
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  textSm: {
    fontSize: 10,
  },
});
