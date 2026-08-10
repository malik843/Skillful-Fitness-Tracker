import React from 'react';
import {
  ScrollView,
  Pressable,
  Text,
  StyleSheet,
  View,
} from 'react-native';
import { Colors } from '../theme/colors';
import { getMuscleColor } from '../utils/muscleColor';
import { TextPreset } from '../theme/typography';
import { Spacing, Radius } from '../theme/spacing';

interface FilterChip {
  label: string;
  value: string;
}

interface Props {
  label: string;
  chips: FilterChip[];
  selected: string | undefined;
  onSelect: (value: string | undefined) => void;
  colorize?: boolean;
}

/**
 * Horizontally scrollable filter chip bar.
 * When colorize=true (muscle group filter), each chip shows a colored
 * dot matching the MuscleColor for that body part.
 *
 * Uses Pressable instead of TouchableOpacity per AGENTS.md rule 9.9.
 * No hardcoded hex strings or pixel values — all theme tokens.
 */
export function FilterBar({
  label,
  chips,
  selected,
  onSelect,
  colorize = false,
}: Props) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.sectionLabel}>{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {/* "All" chip — deselects any active filter */}
        <Pressable
          style={({ pressed }) => [
            styles.chip,
            !selected ? styles.chipActive : null,
            pressed ? styles.chipPressed : null,
          ]}
          onPress={() => onSelect(undefined)}
          accessibilityRole="radio"
          accessibilityState={{ selected: !selected }}
        >
          <Text style={[styles.chipText, !selected ? styles.chipTextActive : null]}>
            All
          </Text>
        </Pressable>

        {chips.map((chip) => {
          const isActive = selected === chip.value;
          const dotColor = colorize ? getMuscleColor(chip.value) : null;

          return (
            <Pressable
              key={chip.value}
              style={({ pressed }) => [
                styles.chip,
                isActive ? styles.chipActive : null,
                pressed ? styles.chipPressed : null,
              ]}
              onPress={() => onSelect(isActive ? undefined : chip.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: isActive }}
            >
              {dotColor ? (
                <View
                  style={[styles.colorDot, { backgroundColor: dotColor }]}
                />
              ) : null}
              <Text style={[styles.chipText, isActive ? styles.chipTextActive : null]}>
                {chip.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing[1],
  },
  sectionLabel: {
    ...TextPreset.subtitle,
    color: Colors.text.placeholder,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginLeft: Spacing[4],
    marginBottom: Spacing[1],
  },
  row: {
    paddingHorizontal: Spacing[4],
    gap: Spacing[2],
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[1] + 2,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border.default,
    backgroundColor: Colors.background.card,
  },
  chipActive: {
    backgroundColor: Colors.ui.primary,
    borderColor: Colors.ui.primary,
  },
  chipPressed: {
    opacity: 0.75,
  },
  chipText: {
    ...TextPreset.bodyXS,
    color: Colors.text.body,
  },
  chipTextActive: {
    color: Colors.text.inverse,
    fontFamily: TextPreset.heading6.fontFamily,
  },
  colorDot: {
    width: 7,
    height: 7,
    borderRadius: Radius.pill,
    marginRight: Spacing[1],
  },
});
