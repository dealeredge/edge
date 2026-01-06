import { FC } from "react";

import {
  ThumbUp as ApproveIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  CircularProgress,
  Typography,
  Box,
  IconButton,
} from "@mui/material";

import { STATUS_COLORS } from "@/constants/colors";

interface ClaimApproveDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isSubmitting: boolean;
  claimData?: {
    r0Number?: string;
    vin?: string;
    model?: string;
    year?: number;
    oemName?: string;
    amount?: number;
  };
}

const styles = {
  dialog: {
    borderRadius: 1,
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
  },
  dialogTitle: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    pb: 1.5,
    px: 2,
  },
  closeButton: {
    color: "text.secondary",
    "&:hover": {
      color: "text.primary",
    },
  },
  dialogContent: {
    px: 2,
    py: 2,
  },
  dialogActions: {
    px: 2,
    py: 1.5,
    gap: 1,
    justifyContent: "flex-end",
  },
  titleIcon: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
  },
};

export const ClaimApproveDialog: FC<ClaimApproveDialogProps> = ({
  open,
  onClose,
  onConfirm,
  isSubmitting,
  claimData,
}) => {
  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  const handleConfirm = () => {
    onConfirm();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: styles.dialog,
      }}
    >
      <DialogTitle sx={styles.dialogTitle}>
        <Box sx={styles.titleIcon}>
          <ApproveIcon
            sx={{ color: STATUS_COLORS.APPROVED.main, fontSize: 24 }}
          />
          <Typography variant="h6" component="span">
            Approve Claim
          </Typography>
        </Box>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={styles.closeButton}
          disabled={isSubmitting}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={styles.dialogContent}>
        <Typography
          variant="body1"
          sx={{ mb: 1, fontSize: "1rem", lineHeight: 1.6 }}
        >
          Are you sure you want to approve this claim
          {claimData ? (
            <>
              {" "}
              for{" "}
              <strong>
                {claimData.year && claimData.model
                  ? `${claimData.year} ${claimData.model}`
                  : claimData.model || "this vehicle"}
              </strong>
              {claimData.r0Number ? (
                <>
                  {" "}
                  (<strong>RO #{claimData.r0Number}</strong>)
                </>
              ) : (
                ""
              )}
              {claimData.oemName ? ` from ${claimData.oemName}` : ""}
            </>
          ) : (
            ""
          )}
          ? Once approved, the dealership will receive immediate confirmation
          and this decision cannot be undone.
        </Typography>
      </DialogContent>

      <DialogActions sx={styles.dialogActions}>
        <Button onClick={handleClose} disabled={isSubmitting} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={isSubmitting}
          sx={{
            backgroundColor: STATUS_COLORS.APPROVED.main,
            "&:hover": {
              backgroundColor: STATUS_COLORS.APPROVED.main,
              filter: "brightness(0.9)",
            },
          }}
          startIcon={
            isSubmitting ? <CircularProgress size={16} /> : <ApproveIcon />
          }
        >
          {isSubmitting ? "Approving..." : "Approve Claim"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
