import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDb } from '../db';
import { useUser } from '../context/UserContext';
import { calcSessionCalories } from '../utils/calorieEngine';
import { WorkoutLog, LogDetail } from '../types';

export interface CompletedNeat {
  activity_name: string;
  duration_mins: number;
  met_value: number;
  kcal: number;
  completed_at: string;
}

export function useDashboard() {
  const { state: { user } } = useUser();
  const [eee, setEee] = useState(0);
  const [neat, setNeat] = useState(0);
  const [completedNeats, setCompletedNeats] = useState<CompletedNeat[]>([]);
  const [weeklyCalories, setWeeklyCalories] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    if (!user || user.user_id === undefined) return;
    const userId = user.user_id;
    setLoading(true);
    try {
      const db = await getDb();
      const todayStr = new Date().toISOString().split('T')[0];

      // 1. Fetch today's workout logs
      const todayLogs = await db.getAllAsync<WorkoutLog>(
        `SELECT * FROM workout_logs 
         WHERE user_id = ? AND date = ? AND status = 'completed'`,
        [userId, todayStr]
      );

      let todayEee = 0;
      for (const log of todayLogs) {
        if (log.log_id === undefined) continue;
        const details = await db.getAllAsync<LogDetail & { met_value: number }>(
          `SELECT ld.*, e.met_value 
           FROM log_details ld
           JOIN exercises e ON ld.exercise_id = e.exercise_id
           WHERE ld.log_id = ?`,
          [log.log_id]
        );
        const exercises = details.map(d => ({
          met: d.met_value ?? 3.5,
          duration_mins: d.duration_mins ?? 0,
          hr_exercise: d.heart_rate_avg ?? undefined,
        }));
        todayEee += calcSessionCalories(exercises, {
          weight_kg: user.weight_kg,
          height_cm: user.height_cm,
          age: user.age,
          sex: user.sex,
          resting_hr: user.resting_hr ?? undefined,
        });
      }
      setEee(Math.round(todayEee));

      // 2. Fetch completed NEAT activities from AsyncStorage
      const neatKey = `neat_completed_${userId}_${todayStr}`;
      const neatData = await AsyncStorage.getItem(neatKey);
      const parsedNeats: CompletedNeat[] = neatData ? JSON.parse(neatData) : [];
      setCompletedNeats(parsedNeats);
      const totalNeatKcal = parsedNeats.reduce((sum, item) => sum + item.kcal, 0);
      setNeat(Math.round(totalNeatKcal));

      // 3. Fetch past 7 days calories
      const past7DaysCal: number[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];

        const dayLogs = await db.getAllAsync<WorkoutLog>(
          `SELECT * FROM workout_logs 
           WHERE user_id = ? AND date = ? AND status = 'completed'`,
          [userId, dateStr]
        );

        let dayCal = 0;
        for (const log of dayLogs) {
          if (log.log_id === undefined) continue;
          const details = await db.getAllAsync<LogDetail & { met_value: number }>(
            `SELECT ld.*, e.met_value 
             FROM log_details ld
             JOIN exercises e ON ld.exercise_id = e.exercise_id
             WHERE ld.log_id = ?`,
            [log.log_id]
          );
          const exercises = details.map(d => ({
            met: d.met_value ?? 3.5,
            duration_mins: d.duration_mins ?? 0,
            hr_exercise: d.heart_rate_avg ?? undefined,
          }));
          dayCal += calcSessionCalories(exercises, {
            weight_kg: user.weight_kg,
            height_cm: user.height_cm,
            age: user.age,
            sex: user.sex,
            resting_hr: user.resting_hr ?? undefined,
          });
        }
        past7DaysCal.push(Math.round(dayCal));
      }
      setWeeklyCalories(past7DaysCal);
    } catch (e) {
      console.error('Error fetching dashboard data:', e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const addNeatActivity = useCallback(async (activityName: string, metValue: number, durationMins: number) => {
    if (!user) return;
    const todayStr = new Date().toISOString().split('T')[0];
    const kcal = metValue * user.weight_kg * (durationMins / 60);

    const neatKey = `neat_completed_${user.user_id}_${todayStr}`;
    const neatData = await AsyncStorage.getItem(neatKey);
    const parsedNeats: CompletedNeat[] = neatData ? JSON.parse(neatData) : [];

    const newItem: CompletedNeat = {
      activity_name: activityName,
      duration_mins: durationMins,
      met_value: metValue,
      kcal: Math.round(kcal * 10) / 10,
      completed_at: new Date().toISOString(),
    };

    const updated = [...parsedNeats, newItem];
    await AsyncStorage.setItem(neatKey, JSON.stringify(updated));
    setCompletedNeats(updated);
    const totalNeatKcal = updated.reduce((sum, item) => sum + item.kcal, 0);
    setNeat(Math.round(totalNeatKcal));
  }, [user]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return {
    eee,
    neat,
    completedNeats,
    weeklyCalories,
    loading,
    refresh: fetchDashboardData,
    addNeatActivity,
  };
}
