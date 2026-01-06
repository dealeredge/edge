import { Chip } from "@mui/material";

interface ClaimStatusBadgeProps {
  status: string;
  size?: "small" | "medium";
}

export const ClaimStatusBadge = ({
  status,
  size = "small",
}: ClaimStatusBadgeProps) => {
  const config: Record<string, { label: string; color: string; bg: string }> = {
    PENDING: { label: "Pending", color: "#757575", bg: "#F5F5F5" },
    APPROVED: { label: "Approved", color: "#219653", bg: "#E3FCEC" },
    REJECTED: { label: "Rejected", color: "#D32F2F", bg: "#FFEBEE" },
    REJECTION_RISK: {
      label: "Rejection risk",
      color: "#FF9800",
      bg: "#FFF8E1",
    },
    READY_TO_SEND: { label: "Ready to send", color: "#2196F3", bg: "#E3F2FD" },
  };

  const c = config[status] || {
    label: status,
    color: "#616161",
    bg: "#F5F5F5",
  };

  return (
    <Chip
      label={c.label}
      size={size}
      sx={{
        fontWeight: 500,
        backgroundColor: c.bg,
        color: c.color,
        borderRadius: 2,
      }}
    />
  );
};
