import { useState, useCallback } from 'react';
import { getDb } from '../db';
import { useUser } from '../context/UserContext';
import { LogDetail, WorkoutLog } from '../types';
import { resolveCalories } from '../utils/calorieEngine';

export interface LogDetailInput {
  exercise_id: string;
  met_value: number;
  actual_sets?: number;
  actual_reps?: number;
  weight_kg?: number;
  duration_mins: number;
  heart_rate_avg?: number;
  perceived_exertion?: number;
  sort_order: number;
}

export interface LiveCalorieSummary {
  total_kcal: number;
  by_exercise: Array<{ exercise_id: string; kcal: number }>;
}

export function useWorkoutLog() {
  const { state: { user } } = useUser();
  const [saving, setSaving] = useState(false);

  /**
   * Computes live calorie total from current log detail inputs.
   * Called as each exercise is added — does not write to DB.
   */
  const computeLiveCalories = useCallback(
    (details: LogDetailInput[]): LiveCalorieSummary => {
      if (!user) return { total_kcal: 0, by_exercise: [] };

      const by_exercise = details.map((d) => {
        const result = resolveCalories({
          met: d.met_value,
          weight_kg: user.weight_kg,
          duration_mins: d.duration_mins,
          height_cm: user.height_cm,
          age: user.age,
          sex: user.sex,
          hr_exercise: d.heart_rate_avg,
          hr_rest: user.resting_hr ?? undefined,
        });
        return { exercise_id: d.exercise_id, kcal: result.kcal };
      });

      const total_kcal = Math.round(
        by_exercise.reduce((sum, e) => sum + e.kcal, 0)
      );

      return { total_kcal, by_exercise };
    },
    [user]
  );

  /**
   * Saves the completed workout log and all detail rows.
   * Returns the new log_id for use in session summary.
   */
  const saveWorkoutLog = useCallback(
    async (
      details: LogDetailInput[],
      options: {
        routine_id?: number;
        session_notes?: string;
        status?: 'completed' | 'partial';
        date?: string;
      } = {}
    ): Promise<number> => {
      if (!user?.user_id) throw new Error('No user logged in');
      setSaving(true);

      try {
        const db = await getDb();
        const logDate = options.date ?? new Date().toISOString().split('T')[0];

        // Insert workout_log row
        const logResult = await db.runAsync(
          `INSERT INTO workout_logs (user_id, routine_id, date, status, session_notes)
           VALUES (?, ?, ?, ?, ?)`,
          [
            user.user_id,
            options.routine_id ?? null,
            logDate,
            options.status ?? 'completed',
            options.session_notes ?? null,
          ]
        );

        const log_id = logResult.lastInsertRowId;

        // Insert log_detail rows
        for (const detail of details) {
          await db.runAsync(
            `INSERT INTO log_details
              (log_id, exercise_id, actual_sets, actual_reps, weight_kg,
               duration_mins, heart_rate_avg, perceived_exertion, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              log_id,
              detail.exercise_id,
              detail.actual_sets ?? null,
              detail.actual_reps ?? null,
              detail.weight_kg ?? null,
              detail.duration_mins,
              detail.heart_rate_avg ?? null,
              detail.perceived_exertion ?? null,
              detail.sort_order,
            ]
          );
        }

        return log_id;
      } finally {
        setSaving(false);
      }
    },
    [user]
  );

  return { computeLiveCalories, saveWorkoutLog, saving };
}
