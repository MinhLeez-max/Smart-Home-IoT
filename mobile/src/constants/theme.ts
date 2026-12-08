
export const COLORS = {
    primary: '#106F5B',
    primaryDark: '#105744',
    primaryLight: '#E0F0E8',

    background: '#F3F6F3',
    subtle: '#E9F0EB',
    deep: '#102C27',
    deepMuted: '#BBD1C5',
    surface: '#FFFFFF',

    text: '#132C28',
    textSecondary: '#516760',
    textLight: '#71837B',

    border: '#DCE6E0',

    success: '#16A34A',
    successLight: '#DCFCE7',

    warning: '#F59E0B',
    warningLight: '#FEF3C7',

    danger: '#DC2626',
    dangerLight: '#FEE2E2',

    temperature: '#EA580C',
    humidity: '#0EA5E9',
    sunlight: '#EAB308',
    soil: '#16A34A',

    white: '#FFFFFF',
    black: '#000000',
};

export const SPACING = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

export const RADIUS = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 999,
};

export const FONT_SIZE = {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    title: 32,
};

export const SCREEN_CONTENT = {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 28,
    gap: 16,
} as const;

export const PANEL = {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 18,
} as const;
