import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  Text,
  StyleSheet,
  ActivityIndicator,
  ListRenderItem,
  Pressable,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  useExercises,
  fetchBodyParts,
  fetchEquipment,
  ExerciseFilters,
} from '../../hooks/useExercises';
import { SearchBar } from '../../components/SearchBar';
import { FilterBar } from '../../components/FilterBar';
import { ExerciseCard } from '../../components/ExerciseCard';
import { Exercise, IntensityCategory } from '../../types';
import { Colors } from '../../theme/colors';
import { TextPreset } from '../../theme/typography';
import { Spacing } from '../../theme/spacing';

const INTENSITY_CHIPS = [
  { label: 'Light',    value: 'light' },
  { label: 'Moderate', value: 'moderate' },
  { label: 'Vigorous', value: 'vigorous' },
];

/**
 * Hoisted keyExtractor — stable reference, never re-created.
 * Per AGENTS.md rule 2.1: avoid inline functions in list props.
 */
const keyExtractor = (item: Exercise): string => item.exercise_id;

export function ExercisesScreen() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [search, setSearch]       = useState('');
  const [bodyPart, setBodyPart]   = useState<string | undefined>();
  const [equipment, setEquipment] = useState<string | undefined>();
  const [intensity, setIntensity] = useState<IntensityCategory | undefined>();
  const [showFilters, setShowFilters] = useState(false);

  // renderItem is defined inside the component because it closes over
  // `navigation`. useCallback stabilises the reference so the FlatList
  // doesn't re-render items on unrelated state changes.
  const renderItem: ListRenderItem<Exercise> = useCallback(
    ({ item }) => (
      <ExerciseCard
        exercise={item}
        onPress={(exercise) =>
          navigation.navigate('ExerciseDetail', { exercise })
        }
      />
    ),
    [navigation]
  );

  const [bodyPartChips, setBodyPartChips] =
    useState<{ label: string; value: string }[]>([]);
  const [equipmentChips, setEquipmentChips] =
    useState<{ label: string; value: string }[]>([]);

  const filters: ExerciseFilters = { search, bodyPart, equipment, intensity };
  const { exercises, loading } = useExercises(filters);

  // Load filter chip data once on mount — both calls are independent
  useEffect(() => {
    fetchBodyParts().then((parts) =>
      setBodyPartChips(parts.map((p) => ({ label: capitalize(p), value: p })))
    );
    fetchEquipment().then((eq) =>
      setEquipmentChips(eq.map((e) => ({ label: capitalize(e), value: e })))
    );
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Screen heading */}
      <Text style={styles.heading}>Exercises</Text>

      {/* Search Row */}
      <View style={styles.searchRow}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          style={styles.searchBarOverride}
        />
        <Pressable
          style={[styles.filterToggleBtn, showFilters && styles.filterToggleActive]}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons
            name="options-outline"
            size={22}
            color={showFilters ? '#A8E040' : '#1A1A1A'}
          />
        </Pressable>
      </View>

      {/* Conditionally rendered Filters */}
      {showFilters && (
        <View style={styles.filtersBlock}>
          {/* Muscle group filter — colorize dots per MuscleColor map */}
          <FilterBar
            label="Muscle group"
            chips={bodyPartChips}
            selected={bodyPart}
            onSelect={(v) => setBodyPart(v)}
            colorize
          />

          {/* Equipment filter */}
          <FilterBar
            label="Equipment"
            chips={equipmentChips}
            selected={equipment}
            onSelect={(v) => setEquipment(v)}
          />

          {/* Intensity filter */}
          <FilterBar
            label="Intensity"
            chips={INTENSITY_CHIPS}
            selected={intensity}
            onSelect={(v) => setIntensity(v as IntensityCategory | undefined)}
          />
        </View>
      )}

      {/* Exercise list — FlatList virtualizes items per AGENTS.md rule 2.6 */}
      {loading ? (
        <ActivityIndicator
          style={styles.loader}
          size="large"
          color={Colors.ui.primary}
        />
      ) : (
        <FlatList
          data={exercises}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<Text style={styles.empty}>No exercises found</Text>}
          removeClippedSubviews
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
        />
      )}
    </SafeAreaView>
  );
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.screen,
  },
  heading: {
    ...TextPreset.display5,
    color: Colors.text.heading,
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[3],
    paddingBottom: Spacing[1],
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: Spacing[4],
    marginBottom: Spacing[1],
  },
  searchBarOverride: {
    flex: 1,
    marginRight: Spacing[2],
  },
  filterToggleBtn: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: Colors.background.input,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  filterToggleActive: {
    borderColor: '#A8E040',
    backgroundColor: '#A8E04015',
  },
  filtersBlock: {
    paddingBottom: Spacing[2],
  },
  loader: {
    marginTop: Spacing[12],
  },
  list: {
    paddingVertical: Spacing[2],
  },
  empty: {
    ...TextPreset.bodyM,
    color: Colors.text.placeholder,
    textAlign: 'center',
    marginTop: Spacing[12],
  },
});
