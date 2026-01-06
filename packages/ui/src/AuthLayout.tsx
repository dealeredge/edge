import { Box, Container, Paper, Typography, type SxProps } from '@mui/material';
import type { ReactNode } from 'react';

export interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  logo?: ReactNode;
  sx?: SxProps;
}

/**
 * Layout wrapper for authentication pages (login, register, reset password)
 */
export function AuthLayout({ children, title, subtitle, logo, sx }: AuthLayoutProps) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'background.default',
        py: 4,
        ...sx,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 3,
            border: 1,
            borderColor: 'divider',
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            {logo && <Box sx={{ mb: 2 }}>{logo}</Box>}
            {title && (
              <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography variant="body1" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          {children}
        </Paper>
      </Container>
    </Box>
  );
}
