import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MuscleColor, MuscleColorAlpha } from '../theme/colors';
import { getMuscleColorKey } from '../utils/muscleColor';

interface WorkoutDetailCardProps {
  title: string;
  subtitle?: string;
  primaryMuscleGroup: string;
  details: Array<{
    name: string;
    sets?: number;
    reps?: number;
    weight?: number;
    duration?: number;
  }>;
}

export function WorkoutDetailCard({ title, subtitle, primaryMuscleGroup, details }: WorkoutDetailCardProps) {
  const colorKey = getMuscleColorKey(primaryMuscleGroup);
  const headerBg = MuscleColorAlpha[colorKey];
  const accentColor = MuscleColor[colorKey];

  return (
    <View style={styles.card}>
      <View style={[styles.header, { backgroundColor: headerBg, borderLeftColor: accentColor }]}>
        <View>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
        <View style={[styles.tag, { backgroundColor: accentColor }]}>
          <Text style={styles.tagText}>{primaryMuscleGroup.toUpperCase()}</Text>
        </View>
      </View>
      <View style={styles.content}>
        {details.map((item, index) => (
          <View key={index} style={styles.row}>
            <Text style={styles.exerciseName}>{item.name}</Text>
            <Text style={styles.exerciseStats}>
              {item.sets ? `${item.sets} sets` : ''}
              {item.reps ? ` × ${item.reps} reps` : ''}
              {item.weight ? ` @ ${item.weight}kg` : ''}
              {item.duration ? ` · ${item.duration}m` : ''}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    overflow: 'hidden',
    marginBottom: 16,
  },
  header: {
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderLeftWidth: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  subtitle: {
    fontSize: 12,
    color: '#666666',
    marginTop: 2,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  content: {
    padding: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  exerciseName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    flex: 1,
  },
  exerciseStats: {
    fontSize: 13,
    color: '#666666',
  },
});
