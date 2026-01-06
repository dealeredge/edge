import { createTheme } from '@mui/material/styles';

// DealerEdge brand colors
export const colors = {
  primary: '#00A1C0',        // DealerEdge Teal (brand)
  primaryDark: '#007FA3',    // Darker teal for accents

  // Status colors matching DealerEdge frontend
  status: {
    pending: { main: '#6b7280', bg: '#f9fafb' },
    inProgress: { main: '#3b82f6', bg: '#dbeafe' },
    completed: { main: '#16a34a', bg: '#dcfce7' },
    failed: { main: '#dc2626', bg: '#fee2e2' },
    warning: { main: '#f59e0b', bg: '#fef3c7' },
    skipped: { main: '#9ca3af', bg: '#f3f4f6' },  // Gray for optional skipped stages
  },

  // Background colors
  background: {
    paper: '#ffffff',
    default: '#fafafa',
  },

  // Text colors
  text: {
    primary: '#1f2937',
    secondary: '#6b7280',
  },
};

// DealerEdge theme for MUI components
export const theme = createTheme({
  palette: {
    primary: {
      main: colors.primary,
      dark: colors.primaryDark,
    },
    success: {
      main: colors.status.completed.main,
    },
    error: {
      main: colors.status.failed.main,
    },
    warning: {
      main: colors.status.warning.main,
    },
    info: {
      main: colors.status.inProgress.main,
    },
    grey: {
      500: colors.status.pending.main,
    },
    background: {
      paper: colors.background.paper,
      default: colors.background.default,
    },
    text: {
      primary: colors.text.primary,
      secondary: colors.text.secondary,
    },
  },
  typography: {
    fontFamily: '"Nunito Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    h6: {
      fontWeight: 600,
      fontSize: '1rem',
    },
    body1: {
      fontSize: '0.875rem',
    },
    body2: {
      fontSize: '0.75rem',
    },
    caption: {
      fontSize: '0.6875rem',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          height: 6,
        },
        bar: {
          borderRadius: 4,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          padding: 6,
        },
      },
    },
  },
});
