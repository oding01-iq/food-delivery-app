// Design tokens. Values marked PROVISIONAL must be replaced with the designer's
// exported tokens before the internal-testing gate.
export const colors = {
  brand: '#F4590B', // PROVISIONAL
  brandPressed: '#C94A08',
  brandSoft: '#FDECE3',
  ink: '#17130F',
  inkMuted: '#6B6259',
  line: '#E6DED6',
  surface: '#FFFFFF',
  surfaceAlt: '#FBF9F7',
  success: '#1C7C4A',
  warning: '#A8620A',
  danger: '#B3261E',
  onBrand: '#FFFFFF',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

export const typography = {
  display: { fontSize: 26, lineHeight: 32, fontWeight: '700' },
  title: { fontSize: 19, lineHeight: 25, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' },
} as const;

export type Theme = {
  colors: typeof colors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
};

export const theme: Theme = { colors, spacing, radius, typography };
