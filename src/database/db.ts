export const DATABASE_NAME = 'estuda-offline.db';

export type AppMode = 'professor' | 'student';
export type AppTheme = 'dark' | 'light';

export const SETTINGS_KEYS = {
  mode: 'mode',
  theme: 'theme',
  demoSeeded: 'demo_seeded',
  publicSeeded: 'public_seeded_v1',
} as const;
