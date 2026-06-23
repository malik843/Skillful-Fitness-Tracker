/**
 * MUSCLE GROUP COLOR MAP
 * Source: ActiveLife style guide — Colors.png
 * These are the cognitive anchors of the entire UI.
 * Used in: calendar dots, exercise tags, workout detail card headers,
 *          filter chips, recovery heatmap, dashboard segments.
 *
 * Keys match ExerciseDB `bodyPart` field values (lowercase).
 */
export const MuscleColor = {
  chest:     '#A8E040',   // Lime green
  back:      '#7B68A0',   // Muted purple
  shoulders: '#E8D070',   // Warm yellow/gold
  arms:      '#D4604A',   // Burnt orange-red  (covers upper arms + lower arms)
  legs:      '#007E96',   // Deep teal         (covers upper legs)
  calves:    '#E83A5A',   // Vibrant pink-red  (covers lower legs)
  core:      '#C08888',   // Dusty rose        (covers waist)
  cardio:    '#5B8CFF',   // Blue              (cardio catch-all)
  default:   '#AAAAAA',   // Gray              (unknown / unmatched)
} as const;

export type MuscleColorKey = keyof typeof MuscleColor;

/**
 * Muscle color at 15% opacity — used for tag backgrounds.
 * Usage: backgroundColor: MuscleColorAlpha[key]
 */
export const MuscleColorAlpha: Record<MuscleColorKey, string> = {
  chest:     '#A8E04026',
  back:      '#7B68A026',
  shoulders: '#E8D07026',
  arms:      '#D4604A26',
  legs:      '#007E9626',
  calves:    '#E83A5A26',
  core:      '#C0888826',
  cardio:    '#5B8CFF26',
  default:   '#AAAAAA26',
};

/**
 * SEMANTIC UI PALETTE
 * Covers text, backgrounds, borders, and state colors.
 */
export const Colors = {
  text: {
    heading:     '#1A1A1A',
    body:        '#333333',
    muted:       '#888888',
    placeholder: '#AAAAAA',
    inverse:     '#FFFFFF',
    primary:     '#E8704A',   // Brand orange — used for MET labels, accent text
    success:     '#4CAF50',
    danger:      '#F44336',
    warning:     '#FF9800',
    info:        '#2196F3',
  },
  background: {
    screen:  '#F8F8F8',
    card:    '#FFFFFF',
    input:   '#F5F5F5',
    overlay: 'rgba(0,0,0,0.4)',
  },
  border: {
    default: '#E0E0E0',
    light:   '#F0F0F0',
    focus:   '#1A1A1A',
  },
  ui: {
    primary:     '#1A1A1A',   // Primary CTA, active states
    tabActive:   '#1A1A1A',
    tabInactive: '#AAAAAA',
    tabBorder:   '#E8E8E8',
    metLabel:    '#E8704A',   // Consistent MET level color across all screens
  },
  intensity: {
    light:    '#4CAF50',
    moderate: '#FF9800',
    vigorous: '#F44336',
  },
} as const;
