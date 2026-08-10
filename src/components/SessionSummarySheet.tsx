import React, { useEffect, useState } from 'react';
import { Modal, View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { getDb } from '../db';
import { useUser } from '../context/UserContext';
import { calcSessionCalories } from '../utils/calorieEngine';
import { getRecoveryState, MuscleRecoveryState, recoveryLabel } from '../utils/recoveryEngine';
import { Colors } from '../theme/colors';
import { RecoveryBadge } from './RecoveryBadge';

interface SessionSummarySheetProps {
  visible: boolean;
  logId: number | null;
  onClose: () => void;
}

export function SessionSummarySheet({ visible, logId, onClose }: SessionSummarySheetProps) {
  const { state: { user } } = useUser();
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<{
    kcal: number;
    metHours: number;
    muscles: MuscleRecoveryState[];
  } | null>(null);

  useEffect(() => {
    if (!visible || !logId || !user) return;

    const loadStats = async () => {
      setLoading(true);
      try {
        const db = await getDb();
        const details = await db.getAllAsync<{
          met_value: number;
          duration_mins: number;
          body_part: string;
          heart_rate_avg?: number;
        }>(
          `SELECT ld.duration_mins, ld.heart_rate_avg, e.met_value, e.body_part
           FROM log_details ld
           JOIN exercises e ON ld.exercise_id = e.exercise_id
           WHERE ld.log_id = ?`,
          [logId]
        );

        const exercises = details.map(d => ({
          met: d.met_value ?? 3.5,
          duration_mins: d.duration_mins ?? 0,
          hr_exercise: d.heart_rate_avg ?? undefined,
        }));

        const kcal = calcSessionCalories(exercises, {
          weight_kg: user.weight_kg,
          height_cm: user.height_cm,
          age: user.age,
          sex: user.sex,
          resting_hr: user.resting_hr ?? undefined,
        });

        const metHours = details.reduce((sum, d) => sum + ((d.met_value ?? 3.5) * ((d.duration_mins ?? 0) / 60)), 0);

        const uniqueMuscles = [...new Set(details.map(d => d.body_part))];
        const muscles: MuscleRecoveryState[] = [];
        const todayStr = new Date().toISOString();

        for (const part of uniqueMuscles) {
          muscles.push(getRecoveryState(part, todayStr));
        }

        setStats({
          kcal: Math.round(kcal),
          metHours: Math.round(metHours * 10) / 10,
          muscles,
        });
      } catch (e) {
        console.error('Error loading session summary:', e);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [visible, logId, user]);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Session Summary 🎉</Text>
          <Text style={styles.subtitle}>Excellent work! Here are your training stats.</Text>

          {loading ? (
            <ActivityIndicator size="large" color={Colors.text.primary} style={{ marginVertical: 40 }} />
          ) : stats ? (
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
              <View style={styles.statsRow}>
                <View style={styles.statCard}>
                  <Text style={styles.statVal}>{stats.kcal}</Text>
                  <Text style={styles.statLbl}>KCAL BURNED</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statVal}>{stats.metHours}</Text>
                  <Text style={styles.statLbl}>MET-HOURS</Text>
                </View>
              </View>

              <Text style={styles.sectionTitle}>Muscles Hit & Recovery</Text>
              {stats.muscles.map((state, idx) => (
                <View key={idx} style={styles.muscleRow}>
                  <Text style={styles.muscleName}>{state.bodyPart.toUpperCase()}</Text>
                  <RecoveryBadge state={state} />
                </View>
              ))}
            </ScrollView>
          ) : (
            <Text style={{ marginVertical: 40, textAlign: 'center' }}>Failed to load stats</Text>
          )}

          <Pressable style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Done</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  scrollView: {
    marginVertical: 10,
  },
  content: {
    paddingBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 6,
  },
  statVal: {
    fontSize: 28,
    fontWeight: '700',
    color: '#E8704A',
  },
  statLbl: {
    fontSize: 10,
    fontWeight: '600',
    color: '#888888',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  muscleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  muscleName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
  },
  closeButton: {
    backgroundColor: '#1A1A1A',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
