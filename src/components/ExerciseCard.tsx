import React from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Exercise } from '../types';
import { MuscleTag } from './MuscleTag';
import { MetLabel } from './MetLabel';
import { Colors } from '../theme/colors';
import { TextPreset } from '../theme/typography';
import { Spacing, Radius, Height } from '../theme/spacing';

interface Props {
  exercise: Exercise;
  onPress?: (exercise: Exercise) => void;
}

export function ExerciseCard({ exercise, onPress }: Props) {
  const met = exercise.met_value ?? 3.5;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed ? styles.cardPressed : null,
      ]}
      onPress={() => onPress?.(exercise)}
      accessibilityRole="button"
      accessibilityLabel={exercise.name}
    >
      {/* Thumbnail — .webp 360p from v2 API */}
      <View style={styles.thumb}>
        {exercise.image_url_360 ? (
          <Image
            source={{ uri: exercise.image_url_360 }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
        ) : (
          <Ionicons name="barbell-outline" size={26} color={Colors.border.default} />
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Row 1: title + muscle tag */}
        <View style={styles.row}>
          <Text style={[TextPreset.heading4, styles.title]} numberOfLines={1}>
            {exercise.name}
          </Text>
          <MuscleTag bodyPart={exercise.body_part} size="sm" />
        </View>

        {/* Row 2: equipment icon + MET label */}
        <View style={styles.row}>
          <Ionicons
            name="walk-outline"
            size={12}
            color={Colors.text.muted}
            style={styles.equipmentIcon}
          />
          <Text style={[TextPreset.caption, styles.equipment]} numberOfLines={1}>
            {exercise.equipment}
          </Text>
          <MetLabel met={met} showIcon={false} variant="compact" />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.card,
    borderRadius: Radius.lg,
    marginHorizontal: Spacing[4],
    marginVertical: 5,
    padding: Spacing[3],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    minHeight: Height.exerciseCard,
  },
  cardPressed: {
    opacity: 0.75,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: Radius.md,
    backgroundColor: Colors.background.input,
    marginRight: Spacing[3],
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    color: Colors.text.heading,
  },
  equipmentIcon: {
    marginRight: 4,
  },
  equipment: {
    flex: 1,
    color: Colors.text.muted,
  },
});
