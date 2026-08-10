import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
  Dimensions,
  FlatList,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/types';
import { Exercise } from '../../types';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassView } from 'expo-glass-effect';
import { getDb } from '../../db';
import { useUser } from '../../context/UserContext';
import { useCalendar } from '../../hooks/useCalendar';
import { MuscleColor, MuscleColorAlpha, Colors } from '../../theme/colors';
import { getMuscleColorKey } from '../../utils/muscleColor';
import { metToIntensityCategory } from '../../utils/metDisplay';

const { width } = Dimensions.get('window');

interface TrainedMuscleRow {
  date: string;
  body_part: string;
}

interface CompletedExerciseDetail {
  detail_id: number;
  log_id: number;
  date: string;
  exercise_id: string;
  name: string;
  body_part: string;
  target_muscle: string;
  secondary_muscles: string | null;
  image_url: string | null;
  image_url_360: string | null;
  video_url: string | null;
  met_value: number;
  intensity_category: string;
  equipment: string;
  exercise_type: string | null;
  overview: string | null;
  instructions: string | null;
  exercise_tips: string | null;
  seeded_at: string | null;
  detail_fetched_at: string | null;
  actual_sets: number;
  actual_reps: number;
  weight_kg: number;
  duration_mins: number;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function CalendarScreen() {
  const { state: { user } } = useUser();
  const { events, fetchEvents, addEvent, deleteEvent } = useCalendar();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const [currentView, setCurrentView] = useState<'detail' | 'timeline'>('detail');
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [trainedMuscles, setTrainedMuscles] = useState<TrainedMuscleRow[]>([]);
  const [completedExercises, setCompletedExercises] = useState<CompletedExerciseDetail[]>([]);
  const [loading, setLoading] = useState(false);

  const dayListRef = useRef<FlatList>(null);
  const [displayMonth, setDisplayMonth] = useState('');

  // Memoize continuous 3-year horizontal days list centered around active year
  const infiniteDays = useMemo(() => {
    const year = new Date(selectedDate).getFullYear();
    const list = [];
    const startDate = new Date(year - 1, 0, 1);
    const endDate = new Date(year + 1, 11, 31);
    let curr = new Date(startDate);
    while (curr <= endDate) {
      list.push(new Date(curr));
      curr.setDate(curr.getDate() + 1);
    }
    return list;
  }, [selectedDate]);

  // Sync displayed header month when the user selects a new date
  useEffect(() => {
    const month = new Date(selectedDate).toLocaleDateString('en-US', { month: 'long' });
    setDisplayMonth(month);
  }, [selectedDate]);

  // Centering transition to scroll the selectedDate into view
  useEffect(() => {
    if (currentView === 'detail' && dayListRef.current && infiniteDays.length > 0) {
      const targetStr = selectedDate;
      const index = infiniteDays.findIndex(
        (d) => d.toISOString().split('T')[0] === targetStr
      );
      if (index !== -1) {
        setTimeout(() => {
          dayListRef.current?.scrollToIndex({
            index,
            animated: true,
            viewPosition: 0.5,
          });
        }, 120);
      }
    }
  }, [selectedDate, currentView, infiniteDays]);

  // Tab focus effect to open detail view for today
  useFocusEffect(
    useCallback(() => {
      setCurrentView('detail');
      setSelectedDate(new Date().toISOString().split('T')[0]);
    }, [])
  );

  // Fetch heatmap and exercises on date/view change
  const loadData = useCallback(async () => {
    if (!user?.user_id) return;
    try {
      const db = await getDb();

      // Get all muscles trained by user for calendar timeline dots
      const muscleRows = await db.getAllAsync<TrainedMuscleRow>(
        `SELECT wl.date, e.body_part
         FROM log_details ld
         JOIN exercises e ON ld.exercise_id = e.exercise_id
         JOIN workout_logs wl ON ld.log_id = wl.log_id
         WHERE wl.user_id = ? AND wl.status = 'completed'`,
        [user.user_id]
      );
      setTrainedMuscles(muscleRows);

      // Get completed exercises details for the selected day
      const exerciseRows = await db.getAllAsync<CompletedExerciseDetail>(
        `SELECT ld.detail_id, wl.log_id, wl.date,
                e.exercise_id, e.name, e.body_part, e.target_muscle,
                e.secondary_muscles, e.image_url, e.image_url_360,
                e.video_url, e.met_value, e.intensity_category, e.equipment,
                e.exercise_type, e.overview, e.instructions, e.exercise_tips,
                e.seeded_at, e.detail_fetched_at,
                ld.actual_sets, ld.actual_reps, ld.weight_kg, ld.duration_mins
         FROM log_details ld
         JOIN exercises e ON ld.exercise_id = e.exercise_id
         JOIN workout_logs wl ON ld.log_id = wl.log_id
         WHERE wl.user_id = ? AND wl.status = 'completed' AND wl.date = ?`,
        [user.user_id, selectedDate]
      );
      setCompletedExercises(exerciseRows);
    } catch (e) {
      console.error('Error loading calendar data:', e);
    }
  }, [user?.user_id, selectedDate]);

  useEffect(() => {
    const year = new Date().getFullYear();
    fetchEvents(`${year}-01-01`, `${year}-12-31`);
    loadData();
  }, [fetchEvents, loadData, selectedDate]);

  // Compute 7-day strip centered around selectedDate
  const getWeekStrip = () => {
    const current = new Date(selectedDate);
    const strip = [];
    for (let i = -3; i <= 3; i++) {
      const d = new Date(current);
      d.setDate(current.getDate() + i);
      strip.push(d);
    }
    return strip;
  };

  const handleAddEvent = async (type: 'rest' | 'recovery' | 'workout') => {
    try {
      setLoading(true);
      await addEvent({
        scheduled_date: selectedDate,
        event_type: type,
        ai_scheduled: false,
        notes: `User planned ${type} day`,
      });
      const year = new Date().getFullYear();
      await fetchEvents(`${year}-01-01`, `${year}-12-31`);
      Alert.alert('Success', `${type.toUpperCase()} scheduled successfully.`);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to schedule event.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEvent = async (eventId: number) => {
    try {
      setLoading(true);
      await deleteEvent(eventId);
      const year = new Date().getFullYear();
      await fetchEvents(`${year}-01-01`, `${year}-12-31`);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to delete event.');
    } finally {
      setLoading(false);
    }
  };

  const handlePressExercise = (item: CompletedExerciseDetail) => {
    // Build a full Exercise object from the joined query data
    const exercise: Exercise = {
      exercise_id: item.exercise_id,
      name: item.name,
      body_part: item.body_part,
      target_muscle: item.target_muscle,
      secondary_muscles: item.secondary_muscles ?? undefined,
      equipment: item.equipment,
      image_url: item.image_url ?? undefined,
      image_url_360: item.image_url_360 ?? undefined,
      video_url: item.video_url ?? undefined,
      overview: item.overview ?? undefined,
      instructions: item.instructions ?? undefined,
      exercise_tips: item.exercise_tips ?? undefined,
      exercise_type: item.exercise_type ?? undefined,
      met_value: item.met_value,
      intensity_category: item.intensity_category as Exercise['intensity_category'],
      seeded_at: item.seeded_at ?? undefined,
      detail_fetched_at: item.detail_fetched_at ?? undefined,
    };
    navigation.navigate('ExerciseDetail', { exercise });
  };

  const handleLongPressExercise = (detailId: number, name: string) => {
    Alert.alert(
      'Workout Entry Actions',
      `Manage entry for "${name}"`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Entry',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              const db = await getDb();
              await db.runAsync('DELETE FROM log_details WHERE detail_id = ?', [detailId]);
              await loadData();
            } catch (e) {
              console.error(e);
              Alert.alert('Error', 'Failed to delete log entry.');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  // Generate standard calendar month slots
  const getMonthSlots = (year: number, monthIdx: number) => {
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const firstDayIndex = new Date(year, monthIdx, 1).getDay();

    const slots: Array<{ day: number | null; dateStr: string | null }> = [];

    // Pads front blank slots
    for (let i = 0; i < firstDayIndex; i++) {
      slots.push({ day: null, dateStr: null });
    }

    // Days slots
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      slots.push({ day: d, dateStr });
    }

    return slots;
  };

  // Horizontal day selector pill text formatting
  const formatStripDay = (date: Date) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const itemStr = date.toISOString().split('T')[0];
    const dayNum = date.getDate();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthStr = months[date.getMonth()];
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayOfWeekStr = daysOfWeek[date.getDay()];

    if (itemStr === todayStr) {
      return `Today, ${dayNum} ${monthStr}`;
    } else {
      return `${dayOfWeekStr}, ${dayNum} ${monthStr}`;
    }
  };

  // Exercise intensity category mapping to level
  const getIntensityLevel = (met: number) => {
    const cat = metToIntensityCategory(met);
    switch (cat) {
      case 'light': return 'Beginner';
      case 'moderate': return 'Intermediate';
      case 'vigorous': return 'Advanced';
    }
  };

  const getIntensityColor = (met: number) => {
    const cat = metToIntensityCategory(met);
    return Colors.intensity[cat];
  };

  const selectedDayEvents = events.filter(
    (ev) => ev.scheduled_date === selectedDate
  );

  const hexToRgba = (hex: string, alpha: number) => {
    if (hex === 'transparent') {
      return `rgba(0, 0, 0, ${alpha})`;
    }
    let c = hex.replace('#', '');
    if (c.length === 3) {
      c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    }
    const r = parseInt(c.substring(0, 2), 16);
    const g = parseInt(c.substring(2, 4), 16);
    const b = parseInt(c.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const getSelectedDayColor = () => {
    if (completedExercises.length > 0) {
      const colorKey = getMuscleColorKey(completedExercises[0].body_part);
      return MuscleColor[colorKey] || '#A8E040';
    }
    return 'transparent';
  };

  const onScroll = useCallback((event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const widthVal = event.nativeEvent.layoutMeasurement.width;
    const centerPoint = offsetX + widthVal / 2;
    const index = Math.floor(centerPoint / 52);
    const centerDate = infiniteDays[index];
    if (centerDate) {
      const monthStr = centerDate.toLocaleDateString('en-US', { month: 'long' });
      if (monthStr !== displayMonth) {
        setDisplayMonth(monthStr);
      }
    }
  }, [infiniteDays, displayMonth]);

  // Render Day Detail View (calender 2.png / 3.png style)
  const renderDetailView = () => {
    const weekStrip = getWeekStrip();
    const selectedDateObj = new Date(selectedDate);
    const monthName = selectedDateObj.toLocaleDateString('en-US', { month: 'long' });
    const selectedDayColor = getSelectedDayColor();
    const headerHeight = (insets.top > 0 ? insets.top + 8 : 16) + 116;

    return (
      <View style={{ flex: 1 }}>
        <ScrollView
          style={styles.detailContentScroll}
          contentContainerStyle={{
            paddingTop: headerHeight + 12,
            paddingHorizontal: 16,
            paddingBottom: 40,
          }}
        >
          <Text style={styles.longPressHint}>
            press & hold exercises for more Actions
          </Text>

          <View style={styles.schedulePanelCard}>
            <Text style={styles.subHeaderLabel}>Schedule Day</Text>
            <View style={styles.scheduleButtonsRow}>
              <Pressable
                style={[styles.scheduleBtn, { backgroundColor: '#F0F0F0' }]}
                onPress={() => handleAddEvent('rest')}
              >
                <Text style={[styles.scheduleBtnText, { color: '#666666' }]}>
                  Rest Day
                </Text>
              </Pressable>
              <Pressable
                style={[styles.scheduleBtn, { backgroundColor: '#E6F4FE' }]}
                onPress={() => handleAddEvent('recovery')}
              >
                <Text style={[styles.scheduleBtnText, { color: '#2196F3' }]}>
                  Recovery
                </Text>
              </Pressable>
              <Pressable
                style={[styles.scheduleBtn, { backgroundColor: '#FFF2EE' }]}
                onPress={() => handleAddEvent('workout')}
              >
                <Text style={[styles.scheduleBtnText, { color: '#E8704A' }]}>
                  Workout
                </Text>
              </Pressable>
            </View>
          </View>

          {completedExercises.length > 0 ? (
            completedExercises.map((item, idx) => {
              const colorKey = getMuscleColorKey(item.body_part);
              const tagBg = MuscleColorAlpha[colorKey];
              const tagColor = MuscleColor[colorKey];
              const metColor = getIntensityColor(item.met_value);

              return (
                <Pressable
                  key={idx}
                  style={styles.exerciseCard}
                  onPress={() => handlePressExercise(item)}
                  onLongPress={() =>
                    handleLongPressExercise(item.detail_id, item.name)
                  }
                >
                  <View style={styles.exerciseThumbContainer}>
                    {item.image_url_360 ? (
                      <Image
                        source={{ uri: item.image_url_360 }}
                        style={styles.exerciseThumb}
                        contentFit="cover"
                      />
                    ) : (
                      <Ionicons name="barbell" size={24} color="#888" />
                    )}
                  </View>

                  <View style={styles.exerciseTextColumn}>
                    <Text style={styles.exerciseTitleText} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <View style={styles.levelRow}>
                      <Ionicons name="fitness-outline" size={14} color="#888" style={{ marginRight: 4 }} />
                      <Text style={styles.levelText}>
                        {getIntensityLevel(item.met_value)} · {item.equipment.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.exerciseRightLabels}>
                    <View style={[styles.pillTag, { backgroundColor: tagBg }]}>
                      <Text style={[styles.pillTagText, { color: tagColor }]}>
                        {item.body_part.toUpperCase()}
                      </Text>
                    </View>
                    <Text style={[styles.metLevelText, { color: metColor }]}>
                      {item.met_value} MET
                    </Text>
                  </View>
                </Pressable>
              );
            })
          ) : (
            <View style={styles.restDayContainer}>
              <Text style={styles.restDayTitle}>Rest Day 🧘</Text>
              <Text style={styles.restDaySubtitle}>
                No workout logged. A recovery session or light stretching fits this day perfectly.
              </Text>
            </View>
          )}

          {selectedDayEvents.length > 0 && (
            <View style={styles.detailEventsBlock}>
              <Text style={styles.subHeaderLabel}>Scheduled Days</Text>
              {selectedDayEvents.map((ev) => (
                <View key={ev.event_id} style={styles.eventRowCard}>
                  <View style={styles.eventTypeRow}>
                    <Text style={styles.eventCardType}>
                      {ev.event_type.toUpperCase()}
                    </Text>
                    {ev.ai_scheduled ? (
                      <Ionicons
                        name="sparkles"
                        size={12}
                        color={Colors.text.info}
                        style={styles.aiSparkle}
                      />
                    ) : null}
                  </View>
                  <Pressable
                    style={styles.removeEventBtn}
                    onPress={() => handleDeleteEvent(ev.event_id!)}
                  >
                    <Text style={styles.removeEventBtnText}>Remove</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        <GlassView
          glassEffectStyle="clear"
          tintColor={hexToRgba(selectedDayColor, 0.15)}
          style={[styles.detailHeaderBanner, { paddingTop: insets.top > 0 ? insets.top + 8 : 16 }]}
        >
          <View style={styles.headerTitleRow}>
            <Pressable
              style={styles.backBtn}
              onPress={() => setCurrentView('timeline')}
            >
              <Ionicons name="chevron-back" size={24} color="#1A1A1A" />
            </Pressable>
            <Text style={styles.headerMonthText}>{displayMonth}</Text>
            <View style={{ width: 24 }} />
          </View>

          <FlatList
            ref={dayListRef}
            data={infiniteDays}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalWeekContainer}
            keyExtractor={(item) => item.toISOString()}
            getItemLayout={(data, index) => ({ length: 52, offset: 52 * index, index })}
            onScrollToIndexFailed={(info) => {
              dayListRef.current?.scrollToOffset({
                offset: info.highestMeasuredFrameIndex * 52,
                animated: false,
              });
              setTimeout(() => {
                dayListRef.current?.scrollToIndex({
                  index: info.index,
                  animated: true,
                  viewPosition: 0.5,
                });
              }, 60);
            }}
            onScroll={onScroll}
            scrollEventThrottle={16}
            renderItem={({ item }) => {
              const dateStr = item.toISOString().split('T')[0];
              const isSelected = dateStr === selectedDate;
              const hasWorkout = trainedMuscles.some((m) => m.date === dateStr);

              if (isSelected) {
                const isTransparent = selectedDayColor === 'transparent';
                return (
                  <View
                    style={[
                      styles.selectedPillWrapper,
                      {
                        backgroundColor: isTransparent
                          ? 'rgba(0, 0, 0, 0.08)'
                          : selectedDayColor,
                        borderWidth: isTransparent ? 1 : 0,
                        borderColor: isTransparent ? '#D0D0D0' : 'transparent',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.selectedPillText,
                        { color: isTransparent ? '#1A1A1A' : '#FFFFFF' },
                      ]}
                    >
                      {formatStripDay(item)}
                    </Text>
                  </View>
                );
              }

              return (
                <Pressable
                  style={styles.unselectedDayBtn}
                  onPress={() => setSelectedDate(dateStr)}
                >
                  <Text style={styles.unselectedDayText}>{item.getDate()}</Text>
                  {hasWorkout && (
                    <View style={styles.unselectedDayDot} />
                  )}
                </Pressable>
              );
            }}
          />
        </GlassView>
      </View>
    );
  };

  // Render Calendar Timeline View (calendar 1.png style)
  const renderTimelineView = () => {
    return (
      <View style={{ flex: 1, backgroundColor: '#F4F7FA' }}>
        <View style={[styles.timelineHeader, { paddingTop: insets.top > 0 ? insets.top + 8 : 12 }]}>
          <View style={styles.yearSelectorRow}>
            <Pressable
              onPress={() => setSelectedYear((y) => y - 1)}
              style={styles.yearArrowBtn}
            >
              <Ionicons name="chevron-back" size={20} color="#1A1A1A" />
            </Pressable>
            <Text style={styles.selectedYearText}>{selectedYear}</Text>
            <Pressable
              onPress={() => setSelectedYear((y) => y + 1)}
              style={styles.yearArrowBtn}
            >
              <Ionicons name="chevron-forward" size={20} color="#1A1A1A" />
            </Pressable>
          </View>
          <Text style={styles.timelineHeadingText}>Calendar Timeline</Text>
        </View>

        <ScrollView style={styles.timelineScrollView} contentContainerStyle={{ paddingBottom: 40 }}>
          {MONTH_NAMES.map((monthName, monthIdx) => {
            const slots = getMonthSlots(selectedYear, monthIdx);
            const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

            return (
              <View key={monthIdx} style={styles.monthCard}>
                <Text style={styles.monthNameText}>{monthName}</Text>
                
                <View style={styles.weekHeadersRow}>
                  {daysOfWeek.map((dayLabel, idx) => (
                    <Text key={idx} style={styles.weekHeaderCell}>
                      {dayLabel}
                    </Text>
                  ))}
                </View>

                <View style={styles.daysGridWrap}>
                  {slots.map((slot, sIdx) => {
                    if (slot.day === null || slot.dateStr === null) {
                      return <View key={sIdx} style={styles.dayGridCell} />;
                    }

                    const trainedRow = trainedMuscles.find(
                      (m) => m.date === slot.dateStr
                    );

                    if (trainedRow) {
                      const colorKey = getMuscleColorKey(trainedRow.body_part);
                      const activeColor = MuscleColor[colorKey];

                      return (
                        <Pressable
                          key={sIdx}
                          style={styles.dayGridCell}
                          onPress={() => {
                            setSelectedDate(slot.dateStr!);
                            setCurrentView('detail');
                          }}
                        >
                          <View
                            style={[
                              styles.activeDayCircle,
                              { backgroundColor: activeColor },
                            ]}
                          >
                            <Text style={styles.activeDayText}>{slot.day}</Text>
                          </View>
                        </Pressable>
                      );
                    }

                    return (
                      <Pressable
                        key={sIdx}
                        style={styles.dayGridCell}
                        onPress={() => {
                          setSelectedDate(slot.dateStr!);
                          setCurrentView('detail');
                        }}
                      >
                        <Text style={styles.inactiveDayText}>{slot.day}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={styles.mainContainer}>
      {currentView === 'detail' ? renderDetailView() : renderTimelineView()}
      {loading && (
        <View style={styles.spinnerOverlay}>
          <ActivityIndicator size="large" color="#1A1A1A" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  // Day Detail View styles
  detailHeaderBanner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingBottom: 20,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    overflow: 'hidden',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  backBtn: {
    padding: 4,
  },
  headerMonthText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  horizontalWeekContainer: {
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  selectedPillWrapper: {
    backgroundColor: '#A8E040', // lime green selected pill background
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 6,
  },
  selectedPillText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  unselectedDayBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unselectedDayText: {
    color: '#333333',
    fontWeight: '600',
    fontSize: 15,
  },
  unselectedDayDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#888',
    marginTop: 4,
  },
  detailContentScroll: {
    flex: 1,
  },
  longPressHint: {
    fontSize: 11,
    color: '#888888',
    textAlign: 'center',
    marginBottom: 16,
    fontStyle: 'italic',
  },
  exerciseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseThumbContainer: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  exerciseThumb: {
    width: '100%',
    height: '100%',
  },
  exerciseTextColumn: {
    flex: 1,
    paddingLeft: 12,
    justifyContent: 'center',
  },
  exerciseTitleText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 6,
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  levelText: {
    fontSize: 12,
    color: '#666666',
  },
  exerciseRightLabels: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 60,
    paddingVertical: 2,
  },
  pillTag: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  pillTagText: {
    fontSize: 10,
    fontWeight: '700',
  },
  metLevelText: {
    fontSize: 12,
    fontWeight: '700',
  },
  restDayContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  restDayTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 6,
  },
  restDaySubtitle: {
    fontSize: 13,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 18,
  },
  detailEventsBlock: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 16,
  },
  subHeaderLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#888888',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  eventRowCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  eventCardType: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  eventTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  aiSparkle: {
    marginLeft: 4,
  },
  removeEventBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    backgroundColor: '#F5F5F5',
  },
  removeEventBtnText: {
    fontSize: 11,
    color: '#F44336',
    fontWeight: '600',
  },
  schedulePanelCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 16,
  },
  scheduleButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scheduleBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  scheduleBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },

  // Calendar Timeline View styles
  timelineHeader: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  yearSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  yearArrowBtn: {
    padding: 4,
  },
  selectedYearText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginHorizontal: 10,
  },
  timelineHeadingText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#888888',
  },
  timelineScrollView: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  monthCard: {
    backgroundColor: '#EDEDF0', // Gray block background for months cards
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  monthNameText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  weekHeadersRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  weekHeaderCell: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: '#666666',
  },
  daysGridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayGridCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
  },
  inactiveDayText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333333',
  },
  activeDayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeDayText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  spinnerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
