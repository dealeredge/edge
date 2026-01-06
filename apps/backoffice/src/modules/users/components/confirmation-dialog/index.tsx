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
  userName: string;
  action: "block" | "unblock" | "resend-invite" | "delete";
}

export const ConfirmationDialog = ({
  id,
  open,
  onClose,
  onSuccess,
  userName,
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
      let endpoint = "";
      let method: "patch" | "delete" = "patch";
      switch (action) {
        case "block":
          endpoint = `/users/${id}/block`;
          break;
        case "unblock":
          endpoint = `/users/${id}/unblock`;
          break;
        case "resend-invite":
          endpoint = `/users/${id}/invite`;
          break;
        case "delete":
          endpoint = `/users/${id}`;
          method = "delete";
          break;
      }
      await mutate(
        {
          url: endpoint,
          method,
          values: {},
        },
        {
          onSuccess: () => {
            const actionText = {
              block: "has been blocked",
              unblock: "has been unblocked",
              "resend-invite": "invite email has been sent",
              delete: "has been permanently deleted",
            }[action];
            const description = {
              block: "The user will not be able to log in until unblocked.",
              unblock: "The user's access to the platform has been restored.",
              "resend-invite": "A new invite email has been sent to the user.",
              delete:
                "The user and all associated data have been permanently deleted from the system.",
            }[action];
            openNotification?.({
              type: "success",
              message: `User \"${userName}\" ${actionText}`,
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
    switch (action) {
      case "block":
        return `Block User ${userName}`;
      case "unblock":
        return `Unblock User ${userName}`;
      case "resend-invite":
        return `Resend invite for ${userName}`;
      case "delete":
        return `Delete User ${userName}`;
      default:
        return "";
    }
  };

  const getDialogMessage = () => {
    switch (action) {
      case "block":
        return "This will prevent them from accessing the platform until they are unblocked.";
      case "unblock":
        return "This will restore their access to the platform.";
      case "resend-invite":
        return "This will send a new invite email. The previous invite link will be invalidated.";
      case "delete":
        return "This action cannot be undone and will remove all associated data, including claims, connections, and history.";
      default:
        return "";
    }
  };

  const getConfirmButtonText = () => {
    switch (action) {
      case "block":
        return "Block";
      case "unblock":
        return "Unblock";
      case "resend-invite":
        return "Resend";
      case "delete":
        return "Delete";
      default:
        return "Confirm";
    }
  };

  const getConfirmButtonColor = () => {
    switch (action) {
      case "block":
      case "delete":
        return "error";
      case "unblock":
        return "success";
      default:
        return "primary";
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: styles.dialog }}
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
        <Typography>
          Are you sure you want to proceed? {getDialogMessage()}
        </Typography>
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
