/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    background: '#FFF8F5',
    card: '#F7ECE7',
    text: '#4A3A37',
    textSecondary: '#7C6C68',

    primary: '#C97C7C',
    primaryGlow: 'rgba(201,124,124,0.15)',

    accent: '#B76E79',
    accentGlow: 'rgba(183,110,121,0.12)',
  },

  dark: {
    background: '#211918',
    card: '#2D2422',
    text: '#FFF7F5',
    textSecondary: '#D4C5C0',

    primary: '#E39A9A',
    primaryGlow: 'rgba(227,154,154,0.18)',

    accent: '#D88B8B',
    accentGlow: 'rgba(216,139,139,0.15)',
  },
};

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
  sans: 'ui-rounded',
  rounded: 'ui-rounded',
  serif: 'ui-serif',
  mono: 'ui-monospace',
},
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
