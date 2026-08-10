import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDashboard } from '../../hooks/useDashboard';
import { useRecoveryState } from '../../hooks/useRecoveryState';
import { useUser } from '../../context/UserContext';
import { RingChart } from '../../components/RingChart';
import { RecoveryBadge } from '../../components/RecoveryBadge';
import { Colors } from '../../theme/colors';

export function DashboardScreen() {
  const { state: { user } } = useUser();
  const insets = useSafeAreaInsets();
  const {
    eee,
    neat,
    completedNeats,
    weeklyCalories,
    loading: dashLoading,
    addNeatActivity,
  } = useDashboard();

  const {
    recoveryStates,
    loading: recLoading,
  } = useRecoveryState();

  const loading = dashLoading || recLoading;
  const bmr = user?.rmr_kcal ? Math.round(user.rmr_kcal) : 1500;
  const dailyTarget = user?.calorie_target ?? 2000;
  const totalBurned = Math.round(bmr + eee + neat);

  const neatPresets = [
    { name: '10-Min Walk 🚶', met: 2.5, duration: 10 },
    { name: 'Stretching 🧘', met: 2.0, duration: 10 },
    { name: 'Stairs 🪜', met: 4.0, duration: 5 },
    { name: 'Light Cleaning 🧹', met: 2.5, duration: 15 },
  ];

  // Helper to draw weekly columns
  const renderWeeklyChart = () => {
    if (weeklyCalories.length === 0) return null;
    const maxVal = Math.max(...weeklyCalories, 500); // minimum scale limit
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    // Get last 7 days names
    const chartDays: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      chartDays.push(days[d.getDay()]);
    }

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.sectionTitle}>Weekly Active Burn (EEE)</Text>
        <View style={styles.barChartRow}>
          {weeklyCalories.map((kcal, index) => {
            const heightPct = (kcal / maxVal) * 100;
            return (
              <View key={index} style={styles.chartColumn}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { height: `${Math.max(heightPct, 5)}%` },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>{chartDays[index]}</Text>
                <Text style={styles.barVal}>{kcal}</Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top > 0 ? insets.top : 16 }]}
    >
      {loading ? (
        <ActivityIndicator size="large" color="#1A1A1A" style={{ marginTop: 40 }} />
      ) : (
        <React.Fragment>
          {/* Top Ring Chart widget */}
          <View style={styles.ringCard}>
            <RingChart
              bmr={bmr}
              eee={eee}
              neat={neat}
              target={dailyTarget}
              size={220}
            />
            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#5B8CFF' }]} />
                <Text style={styles.legendText}>BMR: {bmr} kcal</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#E8704A' }]} />
                <Text style={styles.legendText}>EEE: {eee} kcal</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#A8E040' }]} />
                <Text style={styles.legendText}>NEAT: {neat} kcal</Text>
              </View>
            </View>
          </View>

          {/* Weekly expenditure bar chart */}
          {renderWeeklyChart()}

          {/* Quick NEAT log shortcuts */}
          <View style={styles.neatCard}>
            <Text style={styles.sectionTitle}>Offset NEAT Suppression</Text>
            <Text style={styles.sectionSubtitle}>
              Log active movement to offset post-workout sedentarism:
            </Text>
            <View style={styles.presetGrid}>
              {neatPresets.map((preset, index) => (
                <Pressable
                  key={index}
                  style={styles.presetBtn}
                  onPress={() =>
                    addNeatActivity(preset.name, preset.met, preset.duration)
                  }
                >
                  <Text style={styles.presetBtnText}>{preset.name}</Text>
                  <Text style={styles.presetBtnSub}>
                    +{Math.round(preset.met * (user?.weight_kg ?? 70) * (preset.duration / 60))} kcal
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* List logged NEAT today */}
            {completedNeats.length > 0 && (
              <View style={styles.completedNeatList}>
                <Text style={styles.subHeader}>Completed Today</Text>
                {completedNeats.map((item, index) => (
                  <View key={index} style={styles.neatRow}>
                    <Text style={styles.neatName}>{item.activity_name}</Text>
                    <Text style={styles.neatKcal}>+{Math.round(item.kcal)} kcal</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Muscle Cooldown states */}
          <View style={styles.recoveryCard}>
            <Text style={styles.sectionTitle}>Muscle Cooldown States</Text>
            <View style={styles.recoveryGrid}>
              {recoveryStates.map((state, index) => (
                <View key={index} style={styles.recoveryRow}>
                  <Text style={styles.muscleName}>{state.bodyPart.toUpperCase()}</Text>
                  <RecoveryBadge state={state} />
                </View>
              ))}
            </View>
          </View>
        </React.Fragment>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  content: {
    padding: 16,
    paddingBottom: 30,
  },
  ringCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666666',
  },
  chartContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 12,
  },
  barChartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
    paddingTop: 20,
  },
  chartColumn: {
    alignItems: 'center',
    flex: 1,
  },
  barTrack: {
    height: 80,
    width: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: '#E8704A',
    borderRadius: 6,
  },
  barLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: '#888888',
    marginTop: 8,
  },
  barVal: {
    fontSize: 9,
    fontWeight: '700',
    color: '#1A1A1A',
    marginTop: 2,
  },
  neatCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 16,
    marginBottom: 16,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  presetBtn: {
    width: '48%',
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 6,
    padding: 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  presetBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333333',
  },
  presetBtnSub: {
    fontSize: 10,
    color: '#E8704A',
    fontWeight: '700',
    marginTop: 4,
  },
  completedNeatList: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
  },
  subHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: '#888888',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  neatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  neatName: {
    fontSize: 13,
    color: '#333333',
  },
  neatKcal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#A8E040',
  },
  recoveryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 16,
  },
  recoveryGrid: {
    marginTop: 10,
  },
  recoveryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  muscleName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333333',
  },
});
