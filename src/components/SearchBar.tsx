import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { TextPreset } from '../theme/typography';
import { Spacing, Radius, Height } from '../theme/spacing';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  style?: any;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search exercises...',
  style,
}: Props) {
  return (
    <View style={[styles.container, style]}>
      <Ionicons
        name="search-outline"
        size={18}
        color={Colors.text.placeholder}
        style={styles.icon}
      />
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.text.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel="Search exercises"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.input,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing[3],
    height: Height.buttonMedium,
    marginHorizontal: Spacing[4],
    marginVertical: Spacing[2],
  },
  icon: {
    marginRight: Spacing[2],
  },
  input: {
    flex: 1,
    ...TextPreset.bodyM,
    color: Colors.text.body,
  },
});
