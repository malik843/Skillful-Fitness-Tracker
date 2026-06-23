import { Platform } from 'react-native';

/**
 * Font family resolver.
 * iOS: SF Compact Rounded (loaded from assets/fonts/)
 * Android: Nunito via @expo-google-fonts/nunito
 */
export const FontFamily = {
  regular:  Platform.OS === 'ios' ? 'SFCompactRounded-Regular'  : 'Nunito_400Regular',
  semibold: Platform.OS === 'ios' ? 'SFCompactRounded-Semibold' : 'Nunito_600SemiBold',
  bold:     Platform.OS === 'ios' ? 'SFCompactRounded-Bold'     : 'Nunito_700Bold',
} as const;

/**
 * Type scale.
 * Mirrors the style guide hierarchy exactly:
 * Display → Heading → Body → Caption → Button
 */
export const FontSize = {
  display1: 40,
  display2: 36,
  display3: 32,
  display4: 28,
  display5: 24,
  display6: 22,
  heading1: 20,
  heading2: 18,
  heading3: 16,
  heading4: 15,
  heading5: 14,
  heading6: 13,
  bodyXL:   18,
  bodyL:    16,
  bodyM:    15,
  bodyS:    14,
  bodyXS:   13,
  caption:  12,
  subtitle: 11,
  buttonL:  17,
  buttonM:  15,
  buttonS:  13,
} as const;

/**
 * Line heights paired to font sizes.
 * 1.4× multiplier for body text, 1.2× for display/heading.
 */
export const LineHeight = {
  display1: 48,
  display2: 44,
  display3: 40,
  display4: 36,
  display5: 30,
  display6: 28,
  heading1: 26,
  heading2: 24,
  heading3: 22,
  heading4: 20,
  heading5: 19,
  heading6: 18,
  bodyXL:   26,
  bodyL:    24,
  bodyM:    22,
  bodyS:    20,
  bodyXS:   19,
  caption:  18,
  subtitle: 16,
} as const;

/**
 * Pre-composed text style presets.
 * Import and spread into StyleSheet definitions:
 *   style={[TextPreset.heading1, { color: Colors.text.heading }]}
 */
export const TextPreset = {
  display1: { fontFamily: FontFamily.bold,     fontSize: FontSize.display1, lineHeight: LineHeight.display1 },
  display2: { fontFamily: FontFamily.bold,     fontSize: FontSize.display2, lineHeight: LineHeight.display2 },
  display3: { fontFamily: FontFamily.bold,     fontSize: FontSize.display3, lineHeight: LineHeight.display3 },
  display4: { fontFamily: FontFamily.bold,     fontSize: FontSize.display4, lineHeight: LineHeight.display4 },
  display5: { fontFamily: FontFamily.semibold, fontSize: FontSize.display5, lineHeight: LineHeight.display5 },
  display6: { fontFamily: FontFamily.semibold, fontSize: FontSize.display6, lineHeight: LineHeight.display6 },
  heading1: { fontFamily: FontFamily.bold,     fontSize: FontSize.heading1, lineHeight: LineHeight.heading1 },
  heading2: { fontFamily: FontFamily.semibold, fontSize: FontSize.heading2, lineHeight: LineHeight.heading2 },
  heading3: { fontFamily: FontFamily.semibold, fontSize: FontSize.heading3, lineHeight: LineHeight.heading3 },
  heading4: { fontFamily: FontFamily.semibold, fontSize: FontSize.heading4, lineHeight: LineHeight.heading4 },
  heading5: { fontFamily: FontFamily.regular,  fontSize: FontSize.heading5, lineHeight: LineHeight.heading5 },
  heading6: { fontFamily: FontFamily.regular,  fontSize: FontSize.heading6, lineHeight: LineHeight.heading6 },
  bodyXL:   { fontFamily: FontFamily.regular,  fontSize: FontSize.bodyXL,   lineHeight: LineHeight.bodyXL   },
  bodyL:    { fontFamily: FontFamily.regular,  fontSize: FontSize.bodyL,    lineHeight: LineHeight.bodyL    },
  bodyM:    { fontFamily: FontFamily.regular,  fontSize: FontSize.bodyM,    lineHeight: LineHeight.bodyM    },
  bodyS:    { fontFamily: FontFamily.regular,  fontSize: FontSize.bodyS,    lineHeight: LineHeight.bodyS    },
  bodyXS:   { fontFamily: FontFamily.regular,  fontSize: FontSize.bodyXS,   lineHeight: LineHeight.bodyXS   },
  caption:  { fontFamily: FontFamily.regular,  fontSize: FontSize.caption,  lineHeight: LineHeight.caption  },
  subtitle: { fontFamily: FontFamily.semibold, fontSize: FontSize.subtitle, lineHeight: LineHeight.subtitle },
  buttonL:  { fontFamily: FontFamily.semibold, fontSize: FontSize.buttonL  },
  buttonM:  { fontFamily: FontFamily.semibold, fontSize: FontSize.buttonM  },
  buttonS:  { fontFamily: FontFamily.semibold, fontSize: FontSize.buttonS  },
} as const;
