import { useState } from "react";

import CloseIcon from "@mui/icons-material/Close";
import LogoutIcon from "@mui/icons-material/Logout";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
  Alert,
  Box,
} from "@mui/material";

import { useTranslate } from "@refinedev/core";

import { styles } from "./styles";

interface LogoutConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

export const LogoutConfirmationDialog = ({
  open,
  onClose,
  onConfirm,
  isLoading = false,
}: LogoutConfirmationDialogProps) => {
  const t = useTranslate();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleConfirm = () => {
    try {
      setErrorMessage(null);
      onConfirm();
    } catch (error) {
      setErrorMessage("An error occurred while logging out. Please try again.");
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setErrorMessage(null);
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: styles.dialog }}
    >
      <DialogTitle sx={styles.dialogTitle}>
        <Box sx={styles.titleContainer}>
          <LogoutIcon sx={styles.titleIcon} />
          {t("dialogs.logout.title", "Confirm Logout")}
        </Box>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={styles.closeButton}
          disabled={isLoading}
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
        <Typography variant="body1" sx={styles.message}>
          {t(
            "dialogs.logout.message",
            "Are you sure you want to log out? This will end your current session and clear all stored preferences for security."
          )}
        </Typography>
      </DialogContent>
      <DialogActions sx={styles.dialogActions}>
        <Button onClick={handleClose} disabled={isLoading}>
          {t("buttons.cancel", "Cancel")}
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={handleConfirm}
          disabled={isLoading}
          startIcon={<LogoutIcon />}
        >
          {t("buttons.logout", "Logout")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
