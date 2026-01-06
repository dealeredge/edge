import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Checkbox from '@mui/material/Checkbox';
import ErrorIcon from '@mui/icons-material/Error';
import SkipNextIcon from '@mui/icons-material/SkipNext';
import { colors } from '../theme';
import type { StageState } from '../App';

interface StageItemProps {
  stage: string;
  label: string;
  required: boolean;
  state: StageState;
}

export default function StageItem({ label, required, state }: StageItemProps) {
  const { status, message } = state;

  // Get status indicator - uses MUI Checkbox for pending/completed states
  const getStatusIndicator = () => {
    switch (status) {
      case 'completed':
        return (
          <Checkbox
            checked={true}
            disabled
            size="small"
            sx={{
              color: colors.status.completed.main,
              '&.Mui-checked': { color: colors.status.completed.main },
              '&.Mui-disabled': { color: colors.status.completed.main },
              padding: 0,
            }}
          />
        );
      case 'failed':
        return <ErrorIcon sx={{ color: colors.status.failed.main, fontSize: 20 }} />;
      case 'in_progress':
        return <CircularProgress size={18} thickness={4} sx={{ color: colors.status.inProgress.main }} />;
      case 'skipped':
        return <SkipNextIcon sx={{ color: colors.status.skipped.main, fontSize: 20 }} />;
      default:
        return (
          <Checkbox
            checked={false}
            disabled
            size="small"
            sx={{
              color: colors.status.pending.main,
              '&.Mui-disabled': { color: colors.status.pending.main },
              padding: 0,
            }}
          />
        );
    }
  };

  // Get background color based on status
  const getBackgroundColor = () => {
    switch (status) {
      case 'completed':
        return colors.status.completed.bg;
      case 'failed':
        return colors.status.failed.bg;
      case 'in_progress':
        return colors.status.inProgress.bg;
      case 'skipped':
        return colors.status.skipped.bg;
      default:
        return colors.status.pending.bg;
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        padding: '10px 12px',
        marginBottom: '8px',
        backgroundColor: getBackgroundColor(),
        borderRadius: 1,
        transition: 'all 0.2s ease',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {getStatusIndicator()}
        <Typography
          variant="body1"
          sx={{
            fontWeight: 500,
            color: colors.text.primary,
            fontSize: '0.8125rem',
          }}
        >
          {label}
          {required && <span style={{ color: colors.status.failed.main, marginLeft: 2 }}>*</span>}
        </Typography>
      </Box>
      {message && status === 'failed' && (
        <Typography
          variant="caption"
          sx={{
            marginLeft: '28px',
            marginTop: '4px',
            color: colors.text.secondary,
          }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );
}
