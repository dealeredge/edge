import { useState } from "react";

import CloseIcon from "@mui/icons-material/Close";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
  TextField,
} from "@mui/material";

import { useCustomMutation, useNotification } from "@refinedev/core";

import { styles } from "./styles";

interface ApproveDialogProps {
  id: string;
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  dealershipName: string;
}

export const ApproveDialog = ({
  id,
  open,
  onClose,
  onSuccess,
  dealershipName,
}: ApproveDialogProps) => {
  const [externalId, setExternalId] = useState("");
  const [externalIdError, setExternalIdError] = useState(false);
  const { open: openNotification } = useNotification();
  const { mutate, isLoading } = useCustomMutation();

  const handleConfirm = () => {
    if (!externalId.trim()) {
      setExternalIdError(true);
      return;
    }

    setExternalIdError(false);

    mutate(
      {
        url: `/dealerships/${id}/approve`,
        method: "patch",
        values: {
          externalId: externalId.trim(),
        },
      },
      {
        onSuccess: () => {
          openNotification?.({
            type: "success",
            message: `Dealership "${dealershipName}" approved successfully`,
            description:
              "The dealership has been approved and can now access the platform",
          });
          onSuccess?.();
          onClose();
        },
        onError: (error) => {
          openNotification?.({
            type: "error",
            message:
              error.message ||
              `Failed to approve dealership "${dealershipName}"`,
            description:
              "Please try again or contact support if the issue persists",
          });
        },
      }
    );
  };

  const handleClose = () => {
    setExternalId("");
    setExternalIdError(false);
    onClose();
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
        Approve Dealership {dealershipName}
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={styles.closeButton}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={styles.dialogContent}>
        <Typography sx={{ mb: 2 }}>
          Please provide the Motive Retail ID to complete the approval process.
        </Typography>
        <TextField
          autoFocus
          margin="dense"
          label="Motive Retail ID"
          type="text"
          fullWidth
          value={externalId}
          onChange={(e) => {
            setExternalId(e.target.value);
            setExternalIdError(false);
          }}
          required
          error={externalIdError}
          helperText={
            externalIdError
              ? "Motive Retail ID is required"
              : "Please contact Motive Retail to obtain this ID"
          }
          placeholder="Enter the Motive Retail ID"
          size="small"
        />
      </DialogContent>
      <DialogActions sx={styles.dialogActions}>
        <Button onClick={handleClose}>Cancel</Button>
        <Button
          onClick={handleConfirm}
          color="success"
          variant="contained"
          disabled={isLoading || !externalId.trim()}
        >
          Approve
        </Button>
      </DialogActions>
    </Dialog>
  );
};
