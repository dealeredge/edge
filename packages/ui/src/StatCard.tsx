import { Box, Card, CardContent, Typography, useTheme, type SxProps } from '@mui/material';
import type { ReactNode } from 'react';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  trend?: {
    value: number;
    direction: 'up' | 'down' | 'neutral';
  };
  sx?: SxProps;
}

/**
 * Statistical card for displaying KPIs and metrics
 */
export function StatCard({ title, value, subtitle, icon, trend, sx }: StatCardProps) {
  const theme = useTheme();

  const getTrendColor = () => {
    if (!trend) return 'inherit';
    switch (trend.direction) {
      case 'up':
        return theme.palette.success.main;
      case 'down':
        return theme.palette.error.main;
      default:
        return theme.palette.text.secondary;
    }
  };

  const getTrendSymbol = () => {
    if (!trend) return '';
    switch (trend.direction) {
      case 'up':
        return '↑';
      case 'down':
        return '↓';
      default:
        return '→';
    }
  };

  return (
    <Card sx={{ height: '100%', ...sx }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" component="div" fontWeight="bold">
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {subtitle}
              </Typography>
            )}
            {trend && (
              <Typography
                variant="body2"
                sx={{ mt: 1, color: getTrendColor(), fontWeight: 500 }}
              >
                {getTrendSymbol()} {Math.abs(trend.value)}%
              </Typography>
            )}
          </Box>
          {icon && (
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                backgroundColor: theme.palette.primary.main + '15',
                color: theme.palette.primary.main,
              }}
            >
              {icon}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
