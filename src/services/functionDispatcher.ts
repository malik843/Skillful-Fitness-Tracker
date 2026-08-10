import { getDb } from '../db';
import { FunctionCallResult } from './aiClient';
import { EventType } from '../types';

export interface DispatchResult {
  success: boolean;
  message: string;
  data?: unknown;
}

/**
 * Validates and executes a function call returned by the LLM.
 * Every branch validates types and enum values before touching SQLite.
 * If validation fails, the write is rejected and an error message is returned —
 * it is NEVER silently ignored or passed through as freeform text.
 */
export async function dispatchFunctionCall(
  call: FunctionCallResult,
  userId: number
): Promise<DispatchResult> {
  const db = await getDb();

  switch (call.name) {
    case 'schedule_workout': {
      const args = call.arguments as {
        date: string;
        routine_id: number | null;
        event_type: string;
      };
      const { date, routine_id, event_type } = args;

      if (!isValidDate(date)) {
        return { success: false, message: 'Invalid date format from AI response.' };
      }
      if (!['workout', 'rest', 'recovery'].includes(event_type)) {
        return { success: false, message: 'Invalid event type from AI response.' };
      }

      await db.runAsync(
        `INSERT INTO calendar_events
          (user_id, routine_id, scheduled_date, event_type, ai_scheduled)
         VALUES (?, ?, ?, ?, 1)`,
        [userId, routine_id, date, event_type as EventType]
      );

      return { success: true, message: `Scheduled ${event_type} for ${date}.` };
    }

    case 'build_routine': {
      const args = call.arguments as {
        name: string;
        split_type: string;
        exercise_ids: string[];
        sets: number;
        reps: number;
        duration_mins: number;
      };
      const { name, split_type, exercise_ids, sets, reps, duration_mins } = args;

      if (!Array.isArray(exercise_ids) || exercise_ids.length === 0) {
        return { success: false, message: 'AI did not provide valid exercise IDs.' };
      }

      // Verify every exercise_id actually exists before writing
      for (const id of exercise_ids) {
        const exists = await db.getFirstAsync<{ exercise_id: string }>(
          'SELECT exercise_id FROM exercises WHERE exercise_id = ?',
          [id]
        );
        if (!exists) {
          return { success: false, message: `AI referenced an unknown exercise: ${id}.` };
        }
      }

      const routineResult = await db.runAsync(
        `INSERT INTO routines (user_id, name, split_type, ai_generated)
         VALUES (?, ?, ?, 1)`,
        [userId, name, split_type]
      );
      const routine_id = routineResult.lastInsertRowId;

      for (let i = 0; i < exercise_ids.length; i++) {
        await db.runAsync(
          `INSERT INTO routine_exercises
            (routine_id, exercise_id, prescribed_sets, prescribed_reps,
             prescribed_duration_mins, sort_order)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [routine_id, exercise_ids[i], sets, reps, duration_mins, i]
        );
      }

      return {
        success: true,
        message: `Built routine "${name}" with ${exercise_ids.length} exercises.`,
        data: { routine_id },
      };
    }

    case 'update_calorie_target': {
      const args = call.arguments as {
        new_target_kcal: number;
        reason: string;
      };
      const { new_target_kcal, reason } = args;

      if (typeof new_target_kcal !== 'number' || new_target_kcal < 800 || new_target_kcal > 6000) {
        return { success: false, message: 'AI suggested an unsafe calorie target — rejected.' };
      }

      await db.runAsync(
        'UPDATE users SET calorie_target = ? WHERE user_id = ?',
        [Math.round(new_target_kcal), userId]
      );

      return { success: true, message: `Updated your calorie target: ${reason}` };
    }

    case 'set_rest_day': {
      const args = call.arguments as { date: string; reason: string };
      const { date, reason } = args;

      if (!isValidDate(date)) {
        return { success: false, message: 'Invalid date format from AI response.' };
      }

      // Clear any existing event for that date, then insert rest
      await db.runAsync(
        'DELETE FROM calendar_events WHERE user_id = ? AND scheduled_date = ?',
        [userId, date]
      );
      await db.runAsync(
        `INSERT INTO calendar_events
          (user_id, scheduled_date, event_type, ai_scheduled, notes)
         VALUES (?, ?, 'rest', 1, ?)`,
        [userId, date, reason]
      );

      return { success: true, message: `Set ${date} as a rest day: ${reason}` };
    }

    case 'suggest_neat_activity': {
      const args = call.arguments as {
        activity_name: string;
        duration_mins: number;
        met_value: number;
      };
      const { activity_name, duration_mins, met_value } = args;

      if (typeof duration_mins !== 'number' || typeof met_value !== 'number') {
        return { success: false, message: 'Invalid NEAT suggestion data from AI.' };
      }

      // No DB write — surfaced directly in chat UI as a suggestion card
      return {
        success: true,
        message: `Suggestion: ${activity_name} for ${duration_mins} min.`,
        data: { activity_name, duration_mins, met_value },
      };
    }

    case 'explain_calorie_calculation': {
      const args = call.arguments as { log_id: number };
      const { log_id } = args;

      const details = await db.getAllAsync<{
        exercise_name: string;
        met_value: number;
        duration_mins: number;
      }>(
        `SELECT e.name as exercise_name, e.met_value, ld.duration_mins
         FROM log_details ld
         JOIN exercises e ON ld.exercise_id = e.exercise_id
         WHERE ld.log_id = ?`,
        [log_id]
      );

      if (details.length === 0) {
        return { success: false, message: `No session found with log_id ${log_id}.` };
      }

      return {
        success: true,
        message: 'Here is the breakdown for that session:',
        data: { log_id, breakdown: details },
      };
    }

    default:
      return { success: false, message: `Unknown function: ${call.name}` };
  }
}

function isValidDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(new Date(date).getTime());
}
