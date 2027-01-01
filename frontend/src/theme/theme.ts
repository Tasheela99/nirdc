import { createTheme, ThemeOptions } from '@mui/material/styles';

// Dynamic MUI Theme generator for NIRDC Logo Theme (Light & Dark mode)
export const getMuiTheme = (mode: 'light' | 'dark' = 'light') => {
  const isDark = mode === 'dark';

  const themeColors = {
    primary: {
      main: isDark ? '#B84B82' : '#7B1E4A',
      light: isDark ? '#E082B2' : '#9C3872',
      dark: isDark ? '#8C2963' : '#561037',
      contrastText: '#ffffff',
    },
    secondary: {
      main: isDark ? '#FA8046' : '#E66127',       // Vibrant Swirl Orange
      light: '#FA8046',
      dark: '#B83A00',
      contrastText: '#ffffff',
    },
    error: {
      main: isDark ? '#F87171' : '#DC2626',
      light: '#f44336',
      dark: '#c62828',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#F2B705',                           // Swirl Gold Accent
      light: '#FAD154',
      dark: '#B88A00',
      contrastText: '#ffffff',
    },
    info: {
      main: isDark ? '#60A5FA' : '#1976D2',
      light: '#2196f3',
      dark: '#1565c0',
      contrastText: '#ffffff',
    },
    success: {
      main: isDark ? '#34D399' : '#2E7D32',
      light: '#4caf50',
      dark: '#1b5e20',
      contrastText: '#ffffff',
    },
    background: {
      default: isDark ? '#0B1120' : '#F5F6F8',
      paper: isDark ? '#111827' : '#FFFFFF',
    },
    text: {
      primary: isDark ? '#F1F5F9' : '#0F172A',
      secondary: isDark ? '#94A3B8' : '#475569',
    },
    divider: isDark ? '#334155' : '#E5E7EB',
  };

  const themeOptions: ThemeOptions = {
    palette: {
      mode,
      ...themeColors,
    },
    typography: {
      // Follows the active language font (English / Sinhala / Tamil) — see --font-app in index.css
      fontFamily: 'var(--font-app)',
      h1: {
        fontSize: '2.5rem',
        fontWeight: 700,
        color: themeColors.text.primary,
        letterSpacing: '-0.02em',
      },
      h2: {
        fontSize: '2rem',
        fontWeight: 700,
        color: themeColors.text.primary,
        letterSpacing: '-0.01em',
      },
      h3: {
        fontSize: '1.75rem',
        fontWeight: 600,
        color: themeColors.text.primary,
      },
      h4: {
        fontSize: '1.5rem',
        fontWeight: 600,
        color: themeColors.text.primary,
      },
      h5: {
        fontSize: '1.25rem',
        fontWeight: 600,
        color: themeColors.text.primary,
      },
      h6: {
        fontSize: '1rem',
        fontWeight: 600,
        color: themeColors.text.primary,
      },
      body1: {
        fontSize: '1rem',
        color: themeColors.text.primary,
        lineHeight: 1.7,
      },
      body2: {
        fontSize: '0.875rem',
        color: themeColors.text.secondary,
        lineHeight: 1.6,
      },
      button: {
        textTransform: 'none',
        fontWeight: 600,
      },
    },
    spacing: 8,
    shape: {
      borderRadius: 10,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            textTransform: 'none',
            fontWeight: 600,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontWeight: 600,
          },
        },
      },
    },
  };

  return createTheme(themeOptions);
};

export const theme = getMuiTheme('light');
export const themeColorValues = {
  primary: { main: '#6B1D4A', light: '#8C2963', dark: '#4C1333' },
  secondary: { main: '#E66127', light: '#FA8046', dark: '#B83A00' },
};

export const statusColors: Record<string, { backgroundColor: string; color: string }> = {
  approved: { backgroundColor: '#e8f5e9', color: '#2e7d32' },
  rejected: { backgroundColor: '#ffebee', color: '#d32f2f' },
  pending: { backgroundColor: '#fff3e0', color: '#ed6c02' },
  draft: { backgroundColor: '#f5f5f5', color: '#757575' },
  submitted: { backgroundColor: '#e3f2fd', color: '#1976d2' },
  under_review: { backgroundColor: '#f3e5f5', color: '#9c27b0' },
  APPROVED: { backgroundColor: '#e8f5e9', color: '#2e7d32' },
  REJECTED: { backgroundColor: '#ffebee', color: '#d32f2f' },
  PENDING: { backgroundColor: '#fff3e0', color: '#ed6c02' },
  DRAFT: { backgroundColor: '#f5f5f5', color: '#757575' },
  SUBMITTED: { backgroundColor: '#e3f2fd', color: '#1976d2' },
  UNDER_REVIEW: { backgroundColor: '#f3e5f5', color: '#9c27b0' },
};

export default theme;
