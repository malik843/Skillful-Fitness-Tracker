/**
 * 4px base grid spacing scale.
 * Usage: padding: Spacing[4], gap: Spacing[3]
 */
export const Spacing = {
  1:  4,
  2:  8,
  3:  12,
  4:  16,
  5:  20,
  6:  24,
  7:  28,
  8:  32,
  10: 40,
  12: 48,
  16: 64,
} as const;

/**
 * Border radius scale.
 */
export const Radius = {
  sm:   6,
  md:   10,
  lg:   12,
  xl:   16,
  pill: 999,
} as const;

/**
 * Standard component heights.
 */
export const Height = {
  inputField:   52,
  buttonLarge:  52,
  buttonMedium: 44,
  buttonSmall:  36,
  tabBar:       56,
  navHeader:    56,
  exerciseCard: 88,
  calendarDay:  44,
} as const;
