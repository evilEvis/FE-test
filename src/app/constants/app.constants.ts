export const APP_CONSTANTS = {
  STORAGE_KEYS: {
    ARTICLES: 'articles',
    ANNOTATIONS: 'annotations',
    THEME: 'theme'
  },
  MAX_TITLE_LENGTH: 100,
  TOOLTIP_DELAY: 300,
  ANIMATION_DURATION: 300,
  DEBOUNCE_DELAY: 300
} as const;

export const COLORS = [
  { name: 'Фиолетовый', value: '#6366f1', gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)' },
  { name: 'Синий', value: '#3b82f6', gradient: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)' },
  { name: 'Зеленый', value: '#10b981', gradient: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' },
  { name: 'Желтый', value: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)' },
  { name: 'Розовый', value: '#ec489a', gradient: 'linear-gradient(135deg, #ec489a 0%, #f472b6 100%)' },
  { name: 'Красный', value: '#ef4444', gradient: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)' }
];
