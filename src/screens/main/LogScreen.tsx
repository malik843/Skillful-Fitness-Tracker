import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Modal,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useWorkoutLog, LogDetailInput } from '../../hooks/useWorkoutLog';
import { useExercises } from '../../hooks/useExercises';
import { scheduleNEATReminders } from '../../services/neatReminder';
import { SessionSummarySheet } from '../../components/SessionSummarySheet';
import { Exercise } from '../../types';
import { Colors } from '../../theme/colors';

export function LogScreen() {
  const { computeLiveCalories, saveWorkoutLog, saving } = useWorkoutLog();
  const insets = useSafeAreaInsets();
  const [isActive, setIsActive] = useState(false);
  const [loggedExercises, setLoggedExercises] = useState<
    Array<Exercise & {
      sets: string;
      reps: string;
      weight: string;
      duration: string;
      hr: string;
    }>
  >([]);

  // Search Exercises modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { exercises, loading } = useExercises({ search: searchQuery });

  // Summary sheet state
  const [summaryVisible, setSummaryVisible] = useState(false);
  const [completedLogId, setCompletedLogId] = useState<number | null>(null);

  // Live calorie calculation
  const [liveCalories, setLiveCalories] = useState(0);

  // Custom selected workout date
  const [workoutDate, setWorkoutDate] = useState<Date>(new Date());

  const adjustWorkoutDate = (days: number) => {
    setWorkoutDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + days);
      return d;
    });
  };

  const formatWorkoutDate = (date: Date) => {
    const today = new Date();
    if (date.toDateString() === today.toDateString()) {
      return 'TODAY';
    }
    const day = date.getDate();
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    return `${day} ${months[date.getMonth()]}`;
  };

  useEffect(() => {
    if (!isActive) {
      setLiveCalories(0);
      return;
    }
    const detailsInput: LogDetailInput[] = loggedExercises.map((ex, index) => ({
      exercise_id: ex.exercise_id,
      met_value: ex.met_value ?? 3.5,
      actual_sets: parseInt(ex.sets) || undefined,
      actual_reps: parseInt(ex.reps) || undefined,
      weight_kg: parseFloat(ex.weight) || undefined,
      duration_mins: parseFloat(ex.duration) || 10,
      heart_rate_avg: parseInt(ex.hr) || undefined,
      sort_order: index,
    }));
    const result = computeLiveCalories(detailsInput);
    setLiveCalories(result.total_kcal);
  }, [loggedExercises, isActive, computeLiveCalories]);

  const handleStartWorkout = () => {
    setIsActive(true);
    setLoggedExercises([]);
    setWorkoutDate(new Date());
  };

  const handleAddExercise = (exercise: Exercise) => {
    setLoggedExercises((prev) => [
      ...prev,
      {
        ...exercise,
        sets: '3',
        reps: '10',
        weight: '60',
        duration: '10',
        hr: '',
      },
    ]);
    setModalVisible(false);
    setSearchQuery('');
  };

  const handleRemoveExercise = (index: number) => {
    setLoggedExercises((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateExercise = (
    index: number,
    field: 'sets' | 'reps' | 'weight' | 'duration' | 'hr',
    value: string
  ) => {
    setLoggedExercises((prev) =>
      prev.map((ex, i) => (i === index ? { ...ex, [field]: value } : ex))
    );
  };

  const handleFinishWorkout = async () => {
    if (loggedExercises.length === 0) {
      Alert.alert('Empty Session', 'Please add at least one exercise to your log.');
      return;
    }

    try {
      const detailsInput: LogDetailInput[] = loggedExercises.map((ex, index) => ({
        exercise_id: ex.exercise_id,
        met_value: ex.met_value ?? 3.5,
        actual_sets: parseInt(ex.sets) || undefined,
        actual_reps: parseInt(ex.reps) || undefined,
        weight_kg: parseFloat(ex.weight) || undefined,
        duration_mins: parseFloat(ex.duration) || 10,
        heart_rate_avg: parseInt(ex.hr) || undefined,
        sort_order: index,
      }));

      const dateStr = workoutDate.toISOString().split('T')[0];
      const logId = await saveWorkoutLog(detailsInput, {
        status: 'completed',
        session_notes: 'Logged workout via Log Screen',
        date: dateStr,
      });

      // Schedule NEAT reminders if any vigorous exercise was performed
      const hasVigorous = loggedExercises.some(
        (ex) => ex.intensity_category === 'vigorous'
      );
      if (hasVigorous) {
        await scheduleNEATReminders(workoutDate);
      }

      setCompletedLogId(logId);
      setSummaryVisible(true);
      setIsActive(false);
      setLoggedExercises([]);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to save workout log.');
    }
  };

  const handleCancelWorkout = () => {
    Alert.alert(
      'Cancel Workout',
      'Are you sure you want to discard this workout log?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Discard',
          style: 'destructive',
          onPress: () => {
            setIsActive(false);
            setLoggedExercises([]);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {!isActive ? (
        <View style={[styles.emptyContainer, { paddingTop: insets.top }]}>
          <Text style={styles.emptyTitle}>Track Your Training 🏋️</Text>
          <Text style={styles.emptySubtitle}>
            Log your sets, reps, and duration to calculate precise energy expenditure.
          </Text>
          <Pressable style={styles.startButton} onPress={handleStartWorkout}>
            <Text style={styles.startButtonText}>Start Empty Workout</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.activeContainer}>
          {/* Dark Header Banner per start empty workout.png */}
          <View style={[styles.activeHeaderDark, { paddingTop: insets.top > 0 ? insets.top + 8 : 16 }]}>
            <Pressable style={styles.darkHeaderBackBtn} onPress={handleCancelWorkout}>
              <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
            </Pressable>
            <View style={styles.darkHeaderCenter}>
              <Text style={styles.headerLabelDark}>ENERGY BURNT</Text>
              <Text style={styles.headerValDark}>{liveCalories} kcal</Text>
            </View>
            <View style={{ width: 28 }} />
          </View>

          {/* Date Selector Row */}
          <View style={styles.dateStripContainer}>
            <Pressable onPress={() => adjustWorkoutDate(-1)} style={styles.dateArrowBtn}>
              <Ionicons name="chevron-back" size={20} color="#555555" />
            </Pressable>
            <Text style={styles.dateStripText}>{formatWorkoutDate(workoutDate)}</Text>
            <Pressable onPress={() => adjustWorkoutDate(1)} style={styles.dateArrowBtn}>
              <Ionicons name="chevron-forward" size={20} color="#555555" />
            </Pressable>
          </View>

          <ScrollView style={styles.workoutScrollView} contentContainerStyle={{ paddingBottom: 100 }}>
            {/* Dashed Add Exercise button (placed at the top) */}
            <Pressable
              style={styles.dashedAddBtn}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.dashedAddBtnText}>+ Add Exercise</Text>
            </Pressable>

            {loggedExercises.map((ex, index) => (
              <View key={index} style={styles.exerciseCard}>
                <View style={styles.exerciseHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.exerciseName}>{ex.name}</Text>
                    <Text style={styles.exerciseMuscle}>
                      {ex.body_part.toUpperCase()} · {ex.target_muscle.toUpperCase()}
                    </Text>
                  </View>
                  <Pressable
                    style={styles.removeButton}
                    onPress={() => handleRemoveExercise(index)}
                  >
                    <Text style={styles.removeButtonText}>Remove</Text>
                  </Pressable>
                </View>

                <View style={styles.fieldsGrid}>
                  <View style={styles.fieldBox}>
                    <Text style={styles.fieldLabel}>SETS</Text>
                    <TextInput
                      style={styles.fieldInput}
                      keyboardType="numeric"
                      value={ex.sets}
                      onChangeText={(val) =>
                        handleUpdateExercise(index, 'sets', val)
                      }
                    />
                  </View>
                  <View style={styles.fieldBox}>
                    <Text style={styles.fieldLabel}>REPS</Text>
                    <TextInput
                      style={styles.fieldInput}
                      keyboardType="numeric"
                      value={ex.reps}
                      onChangeText={(val) =>
                        handleUpdateExercise(index, 'reps', val)
                      }
                    />
                  </View>
                  <View style={styles.fieldBox}>
                    <Text style={styles.fieldLabel}>WT (KG)</Text>
                    <TextInput
                      style={styles.fieldInput}
                      keyboardType="numeric"
                      value={ex.weight}
                      onChangeText={(val) =>
                        handleUpdateExercise(index, 'weight', val)
                      }
                    />
                  </View>
                  <View style={styles.fieldBox}>
                    <Text style={styles.fieldLabel}>MINS</Text>
                    <TextInput
                      style={styles.fieldInput}
                      keyboardType="numeric"
                      value={ex.duration}
                      onChangeText={(val) =>
                        handleUpdateExercise(index, 'duration', val)
                      }
                    />
                  </View>
                  <View style={[styles.fieldBox, { flex: 1.5 }]}>
                    <Text style={styles.fieldLabel}>HEART RATE (AVG)</Text>
                    <TextInput
                      style={styles.fieldInput}
                      placeholder="Optional"
                      keyboardType="numeric"
                      value={ex.hr}
                      onChangeText={(val) =>
                        handleUpdateExercise(index, 'hr', val)
                      }
                    />
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>

          {/* Large circular Finish Workout button centered at bottom */}
          <View style={styles.bottomBtnContainer}>
            <Pressable
              style={[styles.circleFinishBtn, saving && { opacity: 0.7 }]}
              onPress={handleFinishWorkout}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Ionicons name="barbell" size={32} color="#FFFFFF" />
              )}
            </Pressable>
          </View>
        </View>
      )}

      {/* Add Exercise Modal */}
      <Modal visible={modalVisible} animationType="slide">
        <View style={[styles.modalContainer, { paddingTop: insets.top > 0 ? insets.top + 10 : 20 }]}>
          <Text style={styles.modalTitle}>Select Exercise</Text>
          <TextInput
            style={styles.searchBar}
            placeholder="Search exercises..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />

          {loading ? (
            <ActivityIndicator size="large" color={Colors.text.primary} style={{ marginTop: 20 }} />
          ) : (
            <FlatList
              data={exercises}
              keyExtractor={(item) => item.exercise_id}
              contentContainerStyle={{ paddingBottom: 20 }}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.exerciseSelectRow}
                  onPress={() => handleAddExercise(item)}
                >
                  <View>
                    <Text style={styles.selectRowName}>{item.name}</Text>
                    <Text style={styles.selectRowDetail}>
                      {item.body_part.toUpperCase()} · {item.target_muscle.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.selectRowMet}>{item.met_value} MET</Text>
                </Pressable>
              )}
            />
          )}

          <Pressable
            style={styles.modalCloseButton}
            onPress={() => {
              setModalVisible(false);
              setSearchQuery('');
            }}
          >
            <Text style={styles.modalCloseButtonText}>Close</Text>
          </Pressable>
        </View>
      </Modal>

      {/* Completion Summary Sheet */}
      <SessionSummarySheet
        visible={summaryVisible}
        logId={completedLogId}
        onClose={() => setSummaryVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  startButton: {
    backgroundColor: '#1A1A1A',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 8,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  activeContainer: {
    flex: 1,
  },
  activeHeaderDark: {
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 16,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  darkHeaderBackBtn: {
    padding: 4,
  },
  darkHeaderCenter: {
    alignItems: 'center',
    flex: 1,
  },
  headerLabelDark: {
    fontSize: 10,
    fontWeight: '700',
    color: '#888888',
    letterSpacing: 1.5,
  },
  headerValDark: {
    fontSize: 26,
    fontWeight: '700',
    color: '#E8704A',
    marginTop: 2,
  },
  dateStripContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    backgroundColor: '#FFFFFF',
  },
  dateArrowBtn: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  dateStripText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#555555',
    marginHorizontal: 16,
    letterSpacing: 0.5,
  },
  dashedAddBtn: {
    borderWidth: 1.5,
    borderColor: '#D0D0D0',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
    backgroundColor: '#F9F9F9',
  },
  dashedAddBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#444444',
  },
  workoutScrollView: {
    flex: 1,
    padding: 16,
  },
  exerciseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 16,
    marginBottom: 16,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  exerciseMuscle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#888888',
    marginTop: 2,
  },
  removeButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    backgroundColor: '#F5F5F5',
  },
  removeButtonText: {
    fontSize: 12,
    color: '#F44336',
    fontWeight: '600',
  },
  fieldsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  fieldBox: {
    flex: 1,
    marginHorizontal: 3,
  },
  fieldLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#888888',
    marginBottom: 4,
    textAlign: 'center',
  },
  fieldInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 4,
    paddingVertical: 6,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  addExerciseButton: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 30,
  },
  addExerciseButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#666666',
  },
  bottomBtnContainer: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleFinishBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  modalContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  searchBar: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  exerciseSelectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  selectRowName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333333',
  },
  selectRowDetail: {
    fontSize: 11,
    color: '#888888',
    marginTop: 2,
  },
  selectRowMet: {
    fontSize: 13,
    fontWeight: '700',
    color: '#E8704A',
  },
  modalCloseButton: {
    backgroundColor: '#F5F5F5',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  modalCloseButtonText: {
    color: '#333333',
    fontSize: 16,
    fontWeight: '700',
  },
});
