import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/types';
import { ExerciseMediaHeader } from '../../components/ExerciseMediaHeader';
import { MuscleTag } from '../../components/MuscleTag';
import { useUser } from '../../context/UserContext';
import { resolveCalories } from '../../utils/calorieEngine';
import { metToEffortLabel, metToIntensityLabel } from '../../utils/metDisplay';
import { estimateAvgDurationMins, formatAvgDuration } from '../../utils/exerciseEstimates';
import { ensureExerciseDetail } from '../../services/exerciseDetailSync';
import { Colors } from '../../theme/colors';
import { TextPreset } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';

type DetailRoute = RouteProp<RootStackParamList, 'ExerciseDetail'>;
type DetailNav = StackNavigationProp<RootStackParamList, 'ExerciseDetail'>;

function safeParseArray(json: string | undefined): string[] {
  if (!json) return [];
  try {
    const parsed: unknown = JSON.parse(json);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function ExerciseDetailScreen() {
  const route = useRoute<DetailRoute>();
  const navigation = useNavigation<DetailNav>();
  const { exercise } = route.params;
  const { state: { user } } = useUser();

  const [currentExercise, setCurrentExercise] = useState(exercise);
  const [detailLoading, setDetailLoading] = useState(!exercise.detail_fetched_at);
  const [detailError, setDetailError] = useState(false);

  useEffect(() => {
    if (exercise.detail_fetched_at) {
      setDetailLoading(false);
      return;
    }
    let cancelled = false;
    ensureExerciseDetail(exercise)
      .then((updated) => {
        if (!cancelled) setCurrentExercise(updated);
      })
      .catch(() => {
        if (!cancelled) setDetailError(true);
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });
    return () => { cancelled = true; };
  }, [exercise.exercise_id]);

  const instructions = useMemo(
    () => safeParseArray(currentExercise.instructions),
    [currentExercise.instructions]
  );
  const tips = useMemo(
    () => safeParseArray(currentExercise.exercise_tips),
    [currentExercise.exercise_tips]
  );
  const secondaryMuscles = useMemo(
    () => safeParseArray(currentExercise.secondary_muscles),
    [currentExercise.secondary_muscles]
  );

  const avgDurationMins = estimateAvgDurationMins(currentExercise);
  const met = currentExercise.met_value ?? 3.5;

  // Calorie estimate uses the placeholder avg duration above and the
  // logged-in user's profile. This is an ESTIMATE for browsing purposes only
  // — actual logged sessions use real duration via useWorkoutLog/LogScreen.
  const calorieEstimate = user
    ? resolveCalories({
        met,
        weight_kg: user.weight_kg,
        duration_mins: avgDurationMins,
        height_cm: user.height_cm,
        age: user.age,
        sex: user.sex,
      })
    : null;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ExerciseMediaHeader
        bodyPart={currentExercise.body_part}
        imageUrl={currentExercise.image_url || currentExercise.image_url_360}
        videoUrl={currentExercise.video_url}
        onClose={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Title row */}
        <View style={styles.titleRow}>
          <Text style={[TextPreset.display6, styles.title]} numberOfLines={2}>
            {currentExercise.name}
          </Text>
          <MuscleTag bodyPart={currentExercise.body_part} />
        </View>

        <Text style={[TextPreset.bodyS, styles.avgTime]}>
          Avg. time · {formatAvgDuration(avgDurationMins)}
        </Text>

        {/* Instructions */}
        <View style={styles.section}>
          <Text style={[TextPreset.heading3, styles.sectionHeading]}>Instructions</Text>
          {instructions.length > 0 ? (
            instructions.map((step, i) => (
              <View key={i} style={styles.listRow}>
                <Text style={[TextPreset.bodyM, styles.listIndex]}>{i + 1}.</Text>
                <Text style={[TextPreset.bodyM, styles.listText]}>{step}</Text>
              </View>
            ))
          ) : detailLoading ? (
            <Text style={[TextPreset.bodyM, styles.emptyText]}>Loading instructions...</Text>
          ) : detailError ? (
            <Text style={[TextPreset.bodyM, styles.emptyText]}>
              Couldn't load instructions right now — check your connection and reopen this exercise.
            </Text>
          ) : (
            <Text style={[TextPreset.bodyM, styles.emptyText]}>
              No instructions available yet.
            </Text>
          )}
        </View>

        {/* Tips */}
        <View style={styles.section}>
          <Text style={[TextPreset.heading3, styles.sectionHeading]}>Tips</Text>
          {tips.length > 0 ? (
            tips.map((tip, i) => (
              <View key={i} style={styles.listRow}>
                <Text style={[TextPreset.bodyM, styles.listIndex]}>·</Text>
                <Text style={[TextPreset.bodyM, styles.listText]}>{tip}</Text>
              </View>
            ))
          ) : detailLoading ? (
            <Text style={[TextPreset.bodyM, styles.emptyText]}>Loading tips...</Text>
          ) : detailError ? (
            <Text style={[TextPreset.bodyM, styles.emptyText]}>
              Couldn't load tips right now — check your connection and reopen this exercise.
            </Text>
          ) : (
            <Text style={[TextPreset.bodyM, styles.emptyText]}>
              No tips available yet.
            </Text>
          )}
        </View>

        {/* Target muscles */}
        <View style={styles.section}>
          <Text style={[TextPreset.heading3, styles.sectionHeading]}>
            Target Muscles
          </Text>
          <View style={styles.muscleRow}>
            <View style={styles.primaryMuscleTag}>
              <Text style={[TextPreset.bodyS, styles.primaryMuscleText]}>
                {capitalize(currentExercise.target_muscle)} · Primary
              </Text>
            </View>
          </View>
          {secondaryMuscles.length > 0 ? (
            <View style={styles.muscleRow}>
              {secondaryMuscles.map((m, i) => (
                <View key={i} style={styles.secondaryMuscleTag}>
                  <Text style={[TextPreset.bodyS, styles.secondaryMuscleText]}>
                    {capitalize(m)}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        {/* Calorie details */}
        <View style={[styles.section, styles.lastSection]}>
          <Text style={[TextPreset.heading3, styles.sectionHeading]}>
            Calories details
          </Text>
          {calorieEstimate ? (
            <>
              <Text style={[TextPreset.bodyM, styles.emptyText]}>
                Roughly {calorieEstimate.kcal} kcal for a typical{' '}
                {formatAvgDuration(avgDurationMins)} session at your weight.
              </Text>
              <Text style={[TextPreset.caption, styles.intensityLabel]}>
                {metToIntensityLabel(met)} · {metToEffortLabel(met)}
              </Text>
            </>
          ) : (
            <Text style={[TextPreset.bodyM, styles.emptyText]}>
              Complete onboarding to see a personalized calorie estimate.
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.card,
  },
  content: {
    padding: Spacing[5],
    paddingBottom: Spacing[10],
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing[3],
    marginTop: Spacing[4],
  },
  title: {
    flex: 1,
    color: Colors.text.heading,
  },
  avgTime: {
    color: Colors.text.placeholder,
    marginTop: Spacing[1],
  },
  section: {
    marginTop: Spacing[6],
  },
  lastSection: {
    marginBottom: Spacing[6],
  },
  sectionHeading: {
    color: Colors.text.heading,
    marginBottom: Spacing[2],
  },
  listRow: {
    flexDirection: 'row',
    gap: Spacing[2],
    marginBottom: Spacing[2],
  },
  listIndex: {
    color: Colors.text.muted,
    width: 16,
  },
  listText: {
    flex: 1,
    color: Colors.text.body,
  },
  emptyText: {
    color: Colors.text.muted,
  },
  muscleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing[2],
    marginBottom: Spacing[2],
  },
  primaryMuscleTag: {
    backgroundColor: Colors.ui.primary,
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[1] + 2,
    borderRadius: Radius.pill,
  },
  primaryMuscleText: {
    color: Colors.text.inverse,
  },
  secondaryMuscleTag: {
    backgroundColor: Colors.background.input,
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[1] + 2,
    borderRadius: Radius.pill,
  },
  secondaryMuscleText: {
    color: Colors.text.body,
  },
  intensityLabel: {
    color: Colors.ui.metLabel,
    marginTop: Spacing[1],
  },
});
