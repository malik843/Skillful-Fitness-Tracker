import { getDb } from '../db';
import { User, WorkoutLog, LogDetail, CalendarEvent } from '../types';
import { calcSessionCalories } from '../utils/calorieEngine';
import { getRecoveryState, MuscleRecoveryState } from '../utils/recoveryEngine';

export interface SessionSummary {
  log_id: number;
  date: string;
  status: string;
  total_kcal: number;
  met_hours: number;
  muscle_groups: string[];
}

export interface ContextPayload {
  user: Pick<User, 'age' | 'weight_kg' | 'height_cm' | 'sex' | 'goal_type' | 'calorie_target' | 'resting_hr' | 'rmr_kcal'>;
  recent_sessions: SessionSummary[];        // Last 7 days
  recovery_states: MuscleRecoveryState[];   // All muscle groups
  todays_events: CalendarEvent[];
  week_summary: {
    total_kcal: number;
    total_met_hours: number;
    sessions_completed: number;
    calorie_deficit_surplus: number | null; // null if no calorie_target set
  };
}

const ALL_BODY_PARTS = [
  'chest', 'back', 'shoulders', 'upper arms',
  'lower arms', 'upper legs', 'lower legs', 'waist', 'cardio',
];

/**
 * Builds the full context payload for the AI agent.
 * Called before every LLM request in Phase 4.
 *
 * All calories are computed here — the LLM receives numbers, not formulas.
 */
export async function buildContextPayload(): Promise<ContextPayload> {
  const db = await getDb();

  // 1. Load user profile
  const user = await db.getFirstAsync<User>('SELECT * FROM users LIMIT 1');
  if (!user) throw new Error('No user profile found. Onboarding must be completed first.');

  // 2. Last 7 days of workout logs + details
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];

  const recentLogs = await db.getAllAsync<WorkoutLog>(
    `SELECT * FROM workout_logs
     WHERE user_id = ? AND date >= ? AND status = 'completed'
     ORDER BY date DESC`,
    [user.user_id!, sevenDaysAgo]
  );

  // 3. For each log, compute session calories and MET-hours
  const recent_sessions: SessionSummary[] = [];

  for (const log of recentLogs) {
    const details = await db.getAllAsync<LogDetail & { met_value: number; body_part: string }>(
      `SELECT ld.*, e.met_value, e.body_part
       FROM log_details ld
       JOIN exercises e ON ld.exercise_id = e.exercise_id
       WHERE ld.log_id = ?`,
      [log.log_id!]
    );

    const exercises = details.map((d) => ({
      met: d.met_value ?? 3.5,
      duration_mins: d.duration_mins ?? 0,
      hr_exercise: d.heart_rate_avg ?? undefined,
    }));

    const total_kcal = calcSessionCalories(exercises, {
      weight_kg: user.weight_kg,
      height_cm: user.height_cm,
      age: user.age,
      sex: user.sex,
      resting_hr: user.resting_hr ?? undefined,
    });

    const met_hours = details.reduce(
      (sum, d) => sum + (d.met_value ?? 3.5) * ((d.duration_mins ?? 0) / 60),
      0
    );

    const muscle_groups = [...new Set(details.map((d) => d.body_part))];

    recent_sessions.push({
      log_id: log.log_id!,
      date: log.date,
      status: log.status,
      total_kcal: Math.round(total_kcal),
      met_hours: Math.round(met_hours * 100) / 100,
      muscle_groups,
    });
  }

  // 4. Recovery states — find last trained date per muscle group
  const recovery_states: MuscleRecoveryState[] = [];

  for (const bodyPart of ALL_BODY_PARTS) {
    const lastRow = await db.getFirstAsync<{ date: string }>(
      `SELECT wl.date FROM log_details ld
       JOIN exercises e ON ld.exercise_id = e.exercise_id
       JOIN workout_logs wl ON ld.log_id = wl.log_id
       WHERE e.body_part = ? AND wl.status = 'completed'
       ORDER BY wl.date DESC LIMIT 1`,
      [bodyPart]
    );
    recovery_states.push(getRecoveryState(bodyPart, lastRow?.date ?? null));
  }

  // 5. Today's calendar events
  const today = new Date().toISOString().split('T')[0];
  const todays_events = await db.getAllAsync<CalendarEvent>(
    'SELECT * FROM calendar_events WHERE user_id = ? AND scheduled_date = ?',
    [user.user_id!, today]
  );

  // 6. Week summary
  const total_kcal = recent_sessions.reduce((s, r) => s + r.total_kcal, 0);
  const total_met_hours = recent_sessions.reduce((s, r) => s + r.met_hours, 0);
  const calorie_deficit_surplus = user.calorie_target
    ? total_kcal - user.calorie_target * 7
    : null;

  return {
    user: {
      age: user.age,
      weight_kg: user.weight_kg,
      height_cm: user.height_cm,
      sex: user.sex,
      goal_type: user.goal_type,
      calorie_target: user.calorie_target,
      resting_hr: user.resting_hr,
      rmr_kcal: user.rmr_kcal,
    },
    recent_sessions,
    recovery_states,
    todays_events,
    week_summary: {
      total_kcal: Math.round(total_kcal),
      total_met_hours: Math.round(total_met_hours * 100) / 100,
      sessions_completed: recent_sessions.length,
      calorie_deficit_surplus,
    },
  };
}
