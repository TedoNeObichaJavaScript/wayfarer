import { Platform, TextStyle } from 'react-native';
import { DefaultTheme, Theme } from '@react-navigation/native';

/** Design tokens: a warm "paper journal" palette with a deep forest accent. */
export const colors = {
  background: '#F6F1E9',
  surface: '#FFFFFF',
  surfaceMuted: '#EFE8DC',
  border: '#E2D9CA',
  text: '#1E2A2B',
  textSecondary: '#56656A',
  textMuted: '#8B9599',
  primary: '#1F5E4E',
  primaryPressed: '#174A3D',
  primarySoft: '#DCEAE4',
  accent: '#D9663F',
  accentSoft: '#F8E2D8',
  star: '#E3A62F',
  danger: '#B83B2A',
  dangerSoft: '#F6DEDA',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(15, 22, 23, 0.55)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

/** Serif display face gives headings a journal feel without bundling a font. */
const displayFamily = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });

export const typography = {
  display: { fontFamily: displayFamily, fontSize: 32, fontWeight: '700', color: colors.text },
  title: { fontFamily: displayFamily, fontSize: 24, fontWeight: '700', color: colors.text },
  heading: { fontSize: 18, fontWeight: '700', color: colors.text },
  body: { fontSize: 16, lineHeight: 23, color: colors.text },
  label: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
  caption: { fontSize: 13, color: colors.textMuted },
} satisfies Record<string, TextStyle>;

export const shadow = Platform.select({
  ios: {
    shadowColor: '#3A2E1F',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  default: { elevation: 2 },
});

export const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    border: colors.border,
    notification: colors.accent,
  },
};
