import { FC, useState } from "react";

import {
  ThumbDown as RejectIcon,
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
  TextField,
  IconButton,
} from "@mui/material";

import { STATUS_COLORS } from "@/constants/colors";

interface ClaimRejectDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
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

export const ClaimRejectDialog: FC<ClaimRejectDialogProps> = ({
  open,
  onClose,
  onConfirm,
  isSubmitting,
  claimData,
}) => {
  const [reason, setReason] = useState("");

  const handleClose = () => {
    if (!isSubmitting) {
      setReason("");
      onClose();
    }
  };

  const handleConfirm = () => {
    if (reason.trim()) {
      onConfirm(reason.trim());
    }
  };

  const isReasonValid = reason.trim().length >= 10;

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
          <RejectIcon
            sx={{ color: STATUS_COLORS.REJECTED.main, fontSize: 24 }}
          />
          <Typography variant="h6" component="span">
            Reject Claim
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
          sx={{ mb: 2, fontSize: "1rem", lineHeight: 1.6 }}
        >
          Are you sure you want to reject this claim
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
          ? Please provide a clear explanation as this decision cannot be
          undone.
        </Typography>

        <TextField
          fullWidth
          multiline
          rows={4}
          label="Rejection reason"
          placeholder="Explain why this claim cannot be approved..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          disabled={isSubmitting}
          required
          error={reason.length > 0 && !isReasonValid}
          helperText={
            reason.length > 0 && !isReasonValid
              ? "Please provide a detailed explanation (minimum 10 characters)"
              : "This explanation will be sent to the dealership"
          }
        />
      </DialogContent>

      <DialogActions sx={styles.dialogActions}>
        <Button onClick={handleClose} disabled={isSubmitting} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleConfirm}
          disabled={isSubmitting || !isReasonValid}
          variant="contained"
          sx={{
            backgroundColor: STATUS_COLORS.REJECTED.main,
            "&:hover": {
              backgroundColor: STATUS_COLORS.REJECTED.main,
              filter: "brightness(0.9)",
            },
          }}
          startIcon={
            isSubmitting ? <CircularProgress size={16} /> : <RejectIcon />
          }
        >
          {isSubmitting ? "Rejecting..." : "Reject Claim"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
