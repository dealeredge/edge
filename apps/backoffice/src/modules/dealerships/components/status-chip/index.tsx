import { Chip, Tooltip, tooltipClasses } from "@mui/material";

import { DealershipStatus } from "@/types/dealership";

type StatusType = DealershipStatus | "ACTIVE";

interface StatusConfig {
  label: string;
  tooltip: string;
  sx: {
    backgroundColor: string;
    color: string;
  };
}

type StatusConfigMap = Record<StatusType, StatusConfig>;

const statusConfig: StatusConfigMap = {
  [DealershipStatus.PENDING_APPROVAL]: {
    label: "Pending",
    tooltip: "Dealership is pending approval",
    sx: {
      backgroundColor: "#FFF8E1",
      color: "#FF9800",
    },
  },
  [DealershipStatus.APPROVED]: {
    label: "Approved",
    tooltip: "Dealership has been approved and can access the platform",
    sx: {
      backgroundColor: "#E8F5E9",
      color: "#2E7D32",
    },
  },
  [DealershipStatus.REJECTED]: {
    label: "Rejected",
    tooltip:
      "Dealership has been rejected and needs to update their information",
    sx: {
      backgroundColor: "#FFEBEE",
      color: "#D32F2F",
    },
  },
  [DealershipStatus.BLOCKED]: {
    label: "Blocked",
    tooltip: "Dealership access has been blocked",
    sx: {
      backgroundColor: "#FFEBEE",
      color: "#D32F2F",
    },
  },
  ACTIVE: {
    label: "Active",
    tooltip: "Dealership is active and can access the platform",
    sx: {
      backgroundColor: "#E3FCEC",
      color: "#219653",
    },
  },
};

export interface DealershipStatusChipProps {
  value: StatusType;
}

export const DealershipStatusChip = ({
  value,
}: DealershipStatusChipProps): JSX.Element => {
  const config = statusConfig[value] ?? {
    label: value,
    tooltip: value,
    sx: {
      backgroundColor: "#F5F5F5",
      color: "#616161",
    },
  };

  return (
    <Tooltip
      title={config.tooltip}
      arrow
      sx={{
        [`& .${tooltipClasses.arrow}`]: {
          color: "rgba(97, 97, 97, 0.9)",
        },
        [`& .${tooltipClasses.tooltip}`]: {
          textAlign: "center",
        },
      }}
    >
      <Chip
        label={config.label}
        size="small"
        sx={{
          fontWeight: 500,
          ...config.sx,
        }}
      />
    </Tooltip>
  );
};
