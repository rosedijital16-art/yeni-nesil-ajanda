import { StyleSheet } from 'react-native';

export const colors = {
  bg: '#F6F3EE',
  surface: '#FFFFFF',
  fill: '#ECE8E1',
  line: '#E4DFD7',
  ink: '#1F1A2B',
  muted: '#6F6A7A',
  accent: '#5B3CC4',
  accentTint: '#ECE7FA',
  rose: '#D9466F',
  roseTint: '#FBE7ED',
  success: '#23895B',
  successTint: '#E1F2E9',
  danger: '#C23A3A',
  onAccent: '#FFFFFF',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, x3: 32, x4: 40 };

export const radius = { sm: 12, lg: 20, pill: 999 };

export const shadow = {
  boxShadow: '0px 6px 18px rgba(31, 26, 43, 0.07)',
} as const;

export const type = StyleSheet.create({
  largeTitle: { fontSize: 34, fontWeight: '700', letterSpacing: -0.8, color: colors.ink },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5, color: colors.ink },
  headline: { fontSize: 20, fontWeight: '600', letterSpacing: -0.3, color: colors.ink },
  body: { fontSize: 17, color: colors.ink },
  bodyStrong: { fontSize: 17, fontWeight: '600', color: colors.ink },
  callout: { fontSize: 15, color: colors.muted, lineHeight: 21 },
  caption: { fontSize: 13, color: colors.muted },
  eyebrow: { fontSize: 15, fontWeight: '600', color: colors.muted },
  num: { fontVariant: ['tabular-nums'] },
});
