export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  primarySoft: string;
  border: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  heart: string;
  imagePlaceholder: string;
  tabBar: string;
  statusBarStyle: 'dark' | 'light';
}

export const lightColors: ThemeColors = {
  background: '#F6F5F1',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  text: '#12151C',
  textSecondary: '#3E4451',
  textMuted: '#6E7585',
  primary: '#D94E1F',
  primaryText: '#FFFFFF',
  primarySoft: '#FBEAE3',
  border: '#E5E2DA',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  success: '#15803D',
  successSoft: '#DCFCE7',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  heart: '#E11D48',
  imagePlaceholder: '#E5E2DA',
  tabBar: '#FFFFFF',
  statusBarStyle: 'dark',
};

export const darkColors: ThemeColors = {
  background: '#060911',
  surface: '#0D1320',
  surfaceElevated: '#141C2E',
  text: '#F3F5F9',
  textSecondary: '#C5CCD9',
  textMuted: '#7D879B',
  primary: '#FF7847',
  primaryText: '#060911',
  primarySoft: '#2B1813',
  border: '#1B2436',
  danger: '#F87171',
  dangerSoft: '#3B1216',
  success: '#4ADE80',
  successSoft: '#0B2B1A',
  warning: '#FBBF24',
  warningSoft: '#332208',
  heart: '#FB7185',
  imagePlaceholder: '#141C2E',
  tabBar: '#0A0F1A',
  statusBarStyle: 'light',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, lineHeight: 34 },
  h2: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28 },
  title: { fontSize: 17, fontWeight: '600' as const, lineHeight: 23 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
  label: { fontSize: 13, fontWeight: '600' as const, lineHeight: 18 },
} as const;
