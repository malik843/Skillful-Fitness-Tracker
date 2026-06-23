import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export function ExercisesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Exercises</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  label: { fontSize: 18, color: '#1A1A1A' },
});
