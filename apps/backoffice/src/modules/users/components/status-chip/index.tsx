import { Chip } from "@mui/material";

export type UserStatus = "PENDING" | "ACTIVE" | "BLOCKED" | "INACTIVE";

const statusConfig: Record<
  UserStatus,
  { label: string; color: string; bg: string }
> = {
  PENDING: {
    label: "Pending",
    color: "#FFA500",
    bg: "#FFF8E1",
  },
  ACTIVE: {
    label: "Active",
    color: "#219653",
    bg: "#E3FCEC",
  },
  BLOCKED: {
    label: "Blocked",
    color: "#D32F2F",
    bg: "#FFEBEE",
  },
  INACTIVE: {
    label: "Inactive",
    color: "#757575",
    bg: "#F5F5F5",
  },
};

export const StatusChip = ({ value }: { value: UserStatus }) => {
  const config = statusConfig[value] || {
    label: value,
    color: "#616161",
    bg: "#F5F5F5",
  };
  return (
    <Chip
      label={config.label}
      size="small"
      sx={{
        fontWeight: 500,
        backgroundColor: config.bg,
        color: config.color,
      }}
    />
  );
};
