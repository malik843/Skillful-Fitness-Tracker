export const CREATE_TABLES_SQL = [

  `CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    age INTEGER NOT NULL,
    weight_kg REAL NOT NULL,
    height_cm REAL NOT NULL,
    sex TEXT NOT NULL CHECK(sex IN ('male', 'female')),
    resting_hr INTEGER,
    goal_type TEXT NOT NULL CHECK(goal_type IN ('fat_loss', 'muscle_gain', 'endurance', 'general')),
    calorie_target INTEGER,
    rmr_kcal REAL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,

  `CREATE TABLE IF NOT EXISTS exercises (
    exercise_id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    body_part TEXT NOT NULL,
    target_muscle TEXT NOT NULL,
    secondary_muscles TEXT,
    equipment TEXT NOT NULL,
    image_url TEXT,
    image_url_360 TEXT,
    video_url TEXT,
    overview TEXT,
    instructions TEXT,
    exercise_tips TEXT,
    exercise_type TEXT,
    met_value REAL,
    intensity_category TEXT CHECK(intensity_category IN ('light', 'moderate', 'vigorous')),
    seeded_at TEXT,
    detail_fetched_at TEXT
  )`,


  `CREATE TABLE IF NOT EXISTS routines (
    routine_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(user_id),
    name TEXT NOT NULL,
    split_type TEXT,
    ai_generated INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,

  `CREATE TABLE IF NOT EXISTS routine_exercises (
    routine_ex_id INTEGER PRIMARY KEY AUTOINCREMENT,
    routine_id INTEGER NOT NULL REFERENCES routines(routine_id),
    exercise_id TEXT NOT NULL REFERENCES exercises(exercise_id),
    prescribed_sets INTEGER,
    prescribed_reps INTEGER,
    prescribed_duration_mins REAL,
    sort_order INTEGER NOT NULL DEFAULT 0
  )`,

  `CREATE TABLE IF NOT EXISTS workout_logs (
    log_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(user_id),
    routine_id INTEGER REFERENCES routines(routine_id),
    date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'completed' CHECK(status IN ('completed', 'skipped', 'partial')),
    session_notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,

  `CREATE TABLE IF NOT EXISTS log_details (
    detail_id INTEGER PRIMARY KEY AUTOINCREMENT,
    log_id INTEGER NOT NULL REFERENCES workout_logs(log_id),
    exercise_id TEXT NOT NULL REFERENCES exercises(exercise_id),
    actual_sets INTEGER,
    actual_reps INTEGER,
    weight_kg REAL,
    duration_mins REAL,
    heart_rate_avg INTEGER,
    perceived_exertion INTEGER CHECK(perceived_exertion BETWEEN 1 AND 10),
    sort_order INTEGER NOT NULL DEFAULT 0
  )`,

  `CREATE TABLE IF NOT EXISTS calendar_events (
    event_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(user_id),
    routine_id INTEGER REFERENCES routines(routine_id),
    scheduled_date TEXT NOT NULL,
    event_type TEXT NOT NULL CHECK(event_type IN ('workout', 'rest', 'recovery')),
    ai_scheduled INTEGER NOT NULL DEFAULT 0,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,

];
