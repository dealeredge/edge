import { FC } from "react";

import {
  Archive as ArchiveIcon,
  Unarchive as UnarchiveIcon,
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

interface ClaimArchiveDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isSubmitting: boolean;
  isUnarchive?: boolean;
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

export const ClaimArchiveDialog: FC<ClaimArchiveDialogProps> = ({
  open,
  onClose,
  onConfirm,
  isSubmitting,
  isUnarchive = false,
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

  const Icon = isUnarchive ? UnarchiveIcon : ArchiveIcon;
  const action = isUnarchive ? "unarchive" : "archive";
  const actionCapitalized = isUnarchive ? "Unarchive" : "Archive";
  const actionPastTense = isUnarchive ? "unarchived" : "archived";
  const actionIngForm = isUnarchive ? "Unarchiving" : "Archiving";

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
          <Icon
            sx={{ color: STATUS_COLORS.ARCHIVED.main, fontSize: 24 }}
          />
          <Typography variant="h6" component="span">
            {actionCapitalized} Claim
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
          Are you sure you want to {action} this claim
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
              {claimData.amount ? (
                <>
                  {" "}
                  with amount{" "}
                  <strong>
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "USD",
                    }).format(claimData.amount)}
                  </strong>
                </>
              ) : (
                ""
              )}
            </>
          ) : (
            ""
          )}
          ?
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 1 }}
        >
          {isUnarchive
            ? "Once unarchived, this claim will appear in the default claims list again."
            : "Archived claims are hidden from the default list view but can be viewed by enabling the \"Include archived\" filter."}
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
            backgroundColor: STATUS_COLORS.ARCHIVED.main,
            "&:hover": {
              backgroundColor: STATUS_COLORS.ARCHIVED.dark,
            },
          }}
          startIcon={
            isSubmitting ? <CircularProgress size={16} /> : <Icon />
          }
        >
          {isSubmitting ? `${actionIngForm}...` : `${actionCapitalized} Claim`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
