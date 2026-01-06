import { useEffect, useState } from "react";

import CloseIcon from "@mui/icons-material/Close";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
  Alert,
} from "@mui/material";

import { useCustomMutation, useNotification } from "@refinedev/core";

import { styles } from "./styles";

interface ConfirmationDialogProps {
  id: string;
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  oemBrandName: string;
  action: "integrate" | "unintegrate";
}

export const ConfirmationDialog = ({
  id,
  open,
  onClose,
  onSuccess,
  oemBrandName,
  action,
}: ConfirmationDialogProps) => {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { open: openNotification } = useNotification();

  const { mutate, isLoading } = useCustomMutation();

  useEffect(() => {
    if (open) {
      setErrorMessage(null);
    }
  }, [open]);

  const handleConfirm = async () => {
    try {
      const endpoint =
        action === "integrate"
          ? `/oems/${id}/integrate`
          : `/oems/${id}/unintegrate`;

      await mutate(
        {
          url: endpoint,
          method: "post",
          values: {},
        },
        {
          onSuccess: () => {
            const actionText =
              action === "integrate"
                ? "has been marked as integrated"
                : "integration has been disabled";

            const description =
              action === "integrate"
                ? "The OEM brand can now sync data for dealerships associated with it"
                : "The OEM brand can no longer sync data for dealerships";

            openNotification?.({
              type: "success",
              message: `OEM brand "${oemBrandName}" ${actionText}`,
              description,
            });
            onSuccess?.();
            onClose();
          },
          onError: (error) => {
            setErrorMessage(
              error.message || "An error occurred. Please try again."
            );
          },
        }
      );
    } catch (error) {
      setErrorMessage("An error occurred. Please try again.");
    }
  };

  const getDialogTitle = () => {
    return action === "integrate"
      ? `Enable Integration for ${oemBrandName}`
      : `Disable Integration for ${oemBrandName}`;
  };

  const getDialogMessage = () => {
    return action === "integrate"
      ? "Enabling integration for this OEM brand will allow the platform to sync data for dealerships associated with it. Do you want to continue?"
      : "Disabling integration for this OEM brand will prevent the platform from syncing data for dealerships associated with it. Do you want to continue?";
  };

  const getConfirmButtonText = () => {
    return action === "integrate"
      ? "Enable Integration"
      : "Disable Integration";
  };

  const getConfirmButtonColor = () => {
    return action === "integrate" ? "success" : "error";
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: styles.dialog,
      }}
    >
      <DialogTitle sx={styles.dialogTitle}>
        {getDialogTitle()}
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={styles.closeButton}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={styles.dialogContent}>
        {errorMessage && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMessage}
          </Alert>
        )}
        <Typography>{getDialogMessage()}</Typography>
      </DialogContent>
      <DialogActions sx={styles.dialogActions}>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          color={getConfirmButtonColor()}
          onClick={handleConfirm}
          disabled={isLoading}
        >
          {getConfirmButtonText()}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
