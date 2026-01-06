/**
 * Spacing scale (in pixels)
 * Based on 8px grid system
 */
export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
} as const;

/**
 * Component-specific spacing
 */
export const componentSpacing = {
  card: {
    padding: 24,
    gap: 16,
  },
  form: {
    gap: 16,
    fieldGap: 8,
  },
  list: {
    itemGap: 8,
    sectionGap: 24,
  },
  page: {
    paddingX: 24,
    paddingY: 32,
    gap: 24,
  },
} as const;
