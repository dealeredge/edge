import {
  Warning as WarningIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  IconButton,
  CircularProgress,
} from "@mui/material";

import { styles } from "./styles";

interface ClaimSubmitDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isSubmitting?: boolean;
  isAdminMode?: boolean;
  claimData?: {
    r0Number?: string;
    vin?: string;
    model?: string;
    year?: string;
    oemName?: string;
  };
}

export const ClaimSubmitDialog = ({
  open,
  onClose,
  onConfirm,
  isSubmitting = false,
  isAdminMode = false,
  claimData,
}: ClaimSubmitDialogProps) => {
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
          <WarningIcon color="warning" sx={{ fontSize: 24 }} />
          <Typography variant="h6" component="span">
            Submit Claim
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
          Are you sure you want to {isAdminMode ? "send" : "submit"} this claim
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
              {claimData.oemName ? ` to ${claimData.oemName}` : ""}
            </>
          ) : (
            ""
          )}
          ?{" "}
          {isAdminMode ? (
            <>
              The extension will open the {claimData?.oemName || "OEM"} portal
              in a new window and automatically submit the claim. Please ensure
              you are logged in to the portal.
            </>
          ) : (
            <>
              Once submitted, the claim will be ready to be sent by DealerEdge
              staff and no further edits will be allowed.
            </>
          )}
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
          color="warning"
          startIcon={
            isSubmitting ? <CircularProgress size={16} /> : <WarningIcon />
          }
        >
          {isSubmitting
            ? isAdminMode
              ? "Sending..."
              : "Submitting..."
            : isAdminMode
              ? "Send Claim"
              : "Submit Claim"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
