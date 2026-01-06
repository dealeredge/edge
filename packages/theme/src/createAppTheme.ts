import { createTheme, responsiveFontSizes, type Theme } from '@mui/material';

import { colors } from './tokens/colors';
import { typography } from './tokens/typography';

export type ThemeMode = 'light' | 'dark';

/**
 * Create a themed MUI theme instance
 */
export function createAppTheme(mode: ThemeMode): Theme {
  const isDark = mode === 'dark';

  let theme = createTheme({
    palette: {
      mode,
      primary: colors.primary,
      secondary: colors.secondary,
      success: colors.success,
      warning: colors.warning,
      error: colors.error,
      info: colors.info,
      background: isDark ? colors.background.dark : colors.background.light,
      text: isDark ? colors.text.dark : colors.text.light,
      divider: isDark ? colors.divider.dark : colors.divider.light,
    },
    typography,
    shape: {
      borderRadius: 8,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
          },
        },
        defaultProps: {
          disableElevation: true,
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 12,
          },
        },
        defaultProps: {
          elevation: 0,
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 600,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 500,
          },
        },
      },
      MuiInputBase: {
        styleOverrides: {
          root: {
            borderRadius: 8,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
          },
        },
      },
    },
  });

  theme = responsiveFontSizes(theme);

  return theme;
}

/**
 * Pre-built light theme
 */
export const lightTheme = createAppTheme('light');

/**
 * Pre-built dark theme
 */
export const darkTheme = createAppTheme('dark');
