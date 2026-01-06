import { Chip, type ChipProps } from '@mui/material';

import { ClaimStatus, CLAIM_STATUS_COLORS, CLAIM_STATUS_LABELS } from '@dealeredge/shared';

export interface StatusBadgeProps extends Omit<ChipProps, 'label' | 'color'> {
  status: ClaimStatus;
}

/**
 * Status badge component for displaying claim status
 */
export function StatusBadge({ status, ...props }: StatusBadgeProps) {
  const label = CLAIM_STATUS_LABELS[status];
  const color = CLAIM_STATUS_COLORS[status];

  return (
    <Chip
      label={label}
      size="small"
      sx={{
        backgroundColor: color + '20',
        color: color,
        fontWeight: 600,
        borderRadius: 1,
      }}
      {...props}
    />
  );
}
