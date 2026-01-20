// Color theme constants for Ayo Pukul Aku app
// Red and White color scheme with accessibility considerations

export const Colors = {
  // Primary Red Colors
  primary: '#dc2626', // Red 600 - Main brand color
  primaryDark: '#991b1b', // Red 800 - Darker variant
  primaryLight: '#f87171', // Red 400 - Lighter variant
  primaryAccent: '#ef4444', // Red 500 - Accent red

  // White and Light Colors
  white: '#ffffff',
  lightGray: '#f8fafc', // Slate 50 - Very light background
  gray: '#e2e8f0', // Slate 200 - Light gray for borders
  mediumGray: '#94a3b8', // Slate 400 - Text on light backgrounds

  // Dark Colors for Text and Icons
  dark: '#1e293b', // Slate 800 - Primary text
  darkGray: '#475569', // Slate 600 - Secondary text
  black: '#0f172a', // Slate 900 - Headers and important text

  // Status Colors
  success: '#16a34a', // Green 600
  warning: '#d97706', // Amber 600
  error: '#dc2626', // Red 600 - Same as primary
  info: '#2563eb', // Blue 600

  // Background Colors
  background: '#ffffff',
  cardBackground: '#ffffff',
  modalBackground: 'rgba(15, 23, 42, 0.5)', // Semi-transparent dark

  // Border Colors
  border: '#e2e8f0',
  focusBorder: '#dc2626',

  // Shadow
  shadow: '#000000',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

export const FontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const FontWeights = {
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const Shadows = {
  small: {
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  medium: {
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  large: {
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
} as const;

export const Theme = {
  colors: Colors,
  spacing: Spacing,
  borderRadius: BorderRadius,
  fontSizes: FontSizes,
  fontWeights: FontWeights,
  shadows: Shadows,
} as const;

export type ThemeType = typeof Theme;