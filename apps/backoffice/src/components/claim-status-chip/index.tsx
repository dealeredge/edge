import { useState } from "react";

import {
  HourglassEmpty,
  Warning,
  CheckCircle as CheckIcon,
  Cached as CachedIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Info as InfoIcon,
  Close as CloseIcon,
  WarningAmber as WarningAmberIcon,
} from "@mui/icons-material";
import {
  Chip,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Stack,
  IconButton,
} from "@mui/material";

import { getStatusLabel, getStatusConfig } from "@/utils/status-utils";

interface ClaimStatusChipProps {
  value: string;
  userRole?: string;
  claimId?: string;
  rejectionRiskData?: {
    riskLevel: string;
    reason: string;
    description?: string;
  };
  onClick?: () => void;
  size?: "small" | "medium";
}

// Status icon mapping
const STATUS_ICONS = {
  PENDING: HourglassEmpty,
  REJECTION_RISK: Warning,
  READY_TO_SEND: CheckIcon,
  IN_PROGRESS: CachedIcon,
  APPROVED: ThumbUpIcon,
  REJECTED: ThumbDownIcon,
} as const;

// Status descriptions for different statuses
const STATUS_DESCRIPTIONS = {
  PENDING: {
    title: "Pending Review",
    description:
      "This claim is waiting to be reviewed and processed. It has been submitted but has not yet been sent to the OEM.",
  },
  REJECTION_RISK: {
    title: "Needs Review",
    description:
      "This claim has been identified as having a high risk of rejection by the OEM. Please review the details and take corrective action before proceeding.",
  },
  READY_TO_SEND: {
    title: "Ready to Send",
    description:
      "This claim has been reviewed and approved for submission to the OEM. It is ready to be sent through the dealer portal.",
  },
  IN_PROGRESS: {
    title: "In Progress",
    description:
      "This claim has been submitted to the OEM and is currently being processed. Please wait for the OEM's response.",
  },
  APPROVED: {
    title: "Approved",
    description:
      "This claim has been approved by the OEM. The warranty coverage has been confirmed and the claim is complete.",
  },
  REJECTED: {
    title: "Rejected",
    description:
      "This claim has been rejected by the OEM. Please review the rejection reason and consider resubmitting with corrections if applicable.",
  },
} as const;

export const ClaimStatusChip = ({
  value,
  userRole,
  claimId,
  rejectionRiskData,
  onClick,
  size = "small",
}: ClaimStatusChipProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);

  const label = getStatusLabel(value, userRole);
  const colorConfig = getStatusConfig(value);
  const StatusIcon = STATUS_ICONS[value as keyof typeof STATUS_ICONS];
  const statusInfo =
    STATUS_DESCRIPTIONS[value as keyof typeof STATUS_DESCRIPTIONS];

  const handleChipClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (onClick) {
      onClick();
    } else {
      setDialogOpen(true);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  const isNeedsReview = value === "REJECTION_RISK";

  // Create enhanced label for needs review status
  const getEnhancedLabel = () => {
    return isNeedsReview ? "Needs Review" : label;
  };

  return (
    <>
      <Tooltip title={`Click for more information about ${label}`} arrow>
        <Chip
          icon={StatusIcon ? <StatusIcon sx={{ fontSize: 16 }} /> : undefined}
          label={getEnhancedLabel()}
          size={size}
          onClick={handleChipClick}
          sx={{
            fontWeight: 500,
            backgroundColor: colorConfig.bg,
            color: colorConfig.color,
            borderRadius: 2,
            cursor: "pointer",
            transition: "background-color 0.2s ease-in-out",
            boxShadow: "none",
            "&:hover": {
              backgroundColor: (theme) =>
                theme.palette.mode === "dark"
                  ? theme.palette.action.hover
                  : colorConfig.bg,
              filter: (theme) =>
                theme.palette.mode === "dark"
                  ? "brightness(1.2)"
                  : "brightness(0.9)",
              boxShadow: "none",
            },
            "& .MuiChip-icon": {
              color: colorConfig.color,
            },
          }}
        />
      </Tooltip>

      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        maxWidth="sm"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              borderRadius: 2,
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            pb: 2,
            px: 3,
            pt: 3,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            {StatusIcon && (
              <StatusIcon
                sx={{ color: colorConfig.color, fontSize: "1.5rem" }}
              />
            )}
            <Typography variant="h6">
              {isNeedsReview ? "Review Required" : statusInfo?.title || label}
            </Typography>
          </Box>
          <IconButton
            onClick={handleDialogClose}
            sx={{
              color: "text.secondary",
              "&:hover": {
                color: "text.primary",
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ px: 3, py: 0 }}>
          {isNeedsReview && rejectionRiskData ? (
            <>
              <Typography
                variant="body1"
                sx={{ mb: 3, color: "text.primary", lineHeight: 1.6 }}
              >
                The claim {claimId ? <strong>#{claimId}</strong> : ""} has been
                flagged for review, our AI checklist has detected your claim is
                in{" "}
                <Box
                  component="span"
                  sx={{
                    fontWeight: 700,
                    color:
                      rejectionRiskData.riskLevel === "HIGH"
                        ? "error.main"
                        : rejectionRiskData.riskLevel === "MEDIUM"
                          ? "warning.main"
                          : "success.main",
                  }}
                >
                  {rejectionRiskData.riskLevel.toLowerCase()}
                </Box>{" "}
                risk of rejection.
              </Typography>

              <Typography
                variant="body1"
                sx={{ mb: 3, color: "text.primary", lineHeight: 1.6 }}
              >
                The motive is the following:{" "}
                <strong>{rejectionRiskData.reason}</strong>
              </Typography>

              <Typography
                variant="body1"
                sx={{ mb: 2, color: "text.primary", lineHeight: 1.6 }}
              >
                Ensure to take action before proceeding, this way you won't lose
                a chance to get the claim approved.
              </Typography>
            </>
          ) : (
            <Typography
              variant="body1"
              sx={{ mb: 2, color: "text.primary", lineHeight: 1.6 }}
            >
              {claimId && statusInfo?.description ? (
                <>
                  Claim <strong>#{claimId}</strong>{" "}
                  {statusInfo.description
                    .replace(/^This claim\s*/i, "")
                    .toLowerCase()}
                </>
              ) : (
                statusInfo?.description || "Status information not available."
              )}
            </Typography>
          )}
        </DialogContent>

        <DialogActions
          sx={{
            px: 3,
            py: 2,
            gap: 1,
            justifyContent: "flex-end",
          }}
        >
          <Button onClick={handleDialogClose} variant="contained" size="medium">
            Understood
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
