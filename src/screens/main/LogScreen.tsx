import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export function LogScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Log</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  label: { fontSize: 18, color: '#1A1A1A' },
});
