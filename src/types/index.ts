export type Sex = 'male' | 'female';
export type GoalType = 'fat_loss' | 'muscle_gain' | 'endurance' | 'general';
export type IntensityCategory = 'light' | 'moderate' | 'vigorous';
export type EventType = 'workout' | 'rest' | 'recovery';
export type WorkoutStatus = 'completed' | 'skipped' | 'partial';

export interface User {
  user_id?: number;
  age: number;
  weight_kg: number;
  height_cm: number;
  sex: Sex;
  resting_hr?: number;
  goal_type: GoalType;
  calorie_target?: number;
  rmr_kcal?: number;
  created_at?: string;
}

export interface Exercise {
  exercise_id: string;
  name: string;
  body_part: string;           // normalized: first bodyParts element, lowercased
  target_muscle: string;       // normalized: first targetMuscles element, lowercased
  secondary_muscles?: string;  // JSON stringified array
  equipment: string;           // normalized: first equipments element, lowercased
  image_url?: string;          // replaces gif_url — .webp CDN URL
  image_url_360?: string;      // thumbnail resolution
  video_url?: string;          // .mp4 CDN URL
  overview?: string;           // exercise description
  instructions?: string;       // JSON stringified array
  exercise_tips?: string;      // JSON stringified array
  exercise_type?: string;      // e.g. "STRENGTH", "CARDIO"
  met_value?: number;
  intensity_category?: IntensityCategory;
  seeded_at?: string;
  detail_fetched_at?: string;
}

export interface Routine {
  routine_id?: number;
  user_id: number;
  name: string;
  split_type?: string;
  ai_generated: boolean;
  created_at?: string;
}

export interface RoutineExercise {
  routine_ex_id?: number;
  routine_id: number;
  exercise_id: string;
  prescribed_sets?: number;
  prescribed_reps?: number;
  prescribed_duration_mins?: number;
  sort_order: number;
}

export interface WorkoutLog {
  log_id?: number;
  user_id: number;
  routine_id?: number;
  date: string;
  status: WorkoutStatus;
  session_notes?: string;
  created_at?: string;
}

export interface LogDetail {
  detail_id?: number;
  log_id: number;
  exercise_id: string;
  actual_sets?: number;
  actual_reps?: number;
  weight_kg?: number;
  duration_mins?: number;
  heart_rate_avg?: number;
  perceived_exertion?: number;
  sort_order: number;
}

export interface CalendarEvent {
  event_id?: number;
  user_id: number;
  routine_id?: number;
  scheduled_date: string;
  event_type: EventType;
  ai_scheduled: boolean;
  notes?: string;
  created_at?: string;
}

export type OnboardingData = Pick<User,
  'age' | 'weight_kg' | 'height_cm' | 'sex' |
  'resting_hr' | 'goal_type' | 'calorie_target'
>;
