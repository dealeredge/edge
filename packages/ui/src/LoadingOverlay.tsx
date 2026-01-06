import { Backdrop, CircularProgress, Typography, Box } from '@mui/material';

export interface LoadingOverlayProps {
  open: boolean;
  message?: string;
}

/**
 * Full-screen loading overlay
 */
export function LoadingOverlay({ open, message }: LoadingOverlayProps) {
  return (
    <Backdrop
      open={open}
      sx={{
        color: '#fff',
        zIndex: (theme) => theme.zIndex.drawer + 1,
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <CircularProgress color="inherit" />
      {message && (
        <Box>
          <Typography variant="body1">{message}</Typography>
        </Box>
      )}
    </Backdrop>
  );
}
