/**
 * DealerEdge brand colors
 */
export const colors = {
  // Primary brand color
  primary: {
    main: '#00A1C0',
    light: '#33B3CC',
    dark: '#007086',
    contrastText: '#FFFFFF',
  },

  // Secondary color
  secondary: {
    main: '#6B7280',
    light: '#9CA3AF',
    dark: '#4B5563',
    contrastText: '#FFFFFF',
  },

  // Success
  success: {
    main: '#66BB6A',
    light: '#81C784',
    dark: '#388E3C',
    contrastText: '#FFFFFF',
  },

  // Warning
  warning: {
    main: '#FFA726',
    light: '#FFB74D',
    dark: '#F57C00',
    contrastText: '#000000',
  },

  // Error
  error: {
    main: '#EF5350',
    light: '#E57373',
    dark: '#D32F2F',
    contrastText: '#FFFFFF',
  },

  // Info
  info: {
    main: '#42A5F5',
    light: '#64B5F6',
    dark: '#1E88E5',
    contrastText: '#FFFFFF',
  },

  // Background colors
  background: {
    light: {
      default: '#FAFAFA',
      paper: '#FFFFFF',
    },
    dark: {
      default: '#181A20',
      paper: '#23272F',
    },
  },

  // Text colors
  text: {
    light: {
      primary: '#1F2937',
      secondary: '#6B7280',
      disabled: '#9CA3AF',
    },
    dark: {
      primary: '#FFFFFF',
      secondary: '#B0B3B8',
      disabled: '#6B7280',
    },
  },

  // Divider
  divider: {
    light: '#E5E7EB',
    dark: '#374151',
  },
} as const;

/**
 * Claim status colors
 */
export const statusColors = {
  pending: '#FFA726',
  inProgress: '#42A5F5',
  approved: '#66BB6A',
  rejected: '#EF5350',
  rejectionRisk: '#FF7043',
  readyToSend: '#AB47BC',
} as const;

/**
 * Chart colors
 */
export const chartColors = [
  '#00A1C0',
  '#66BB6A',
  '#FFA726',
  '#EF5350',
  '#AB47BC',
  '#42A5F5',
  '#FF7043',
  '#26C6DA',
] as const;
