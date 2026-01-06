import { useState, useEffect } from "react";

import {
  Extension as ExtensionIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckCircleIcon,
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
  CircularProgress,
  Alert,
  IconButton,
} from "@mui/material";

import {
  getBrowserType,
  getInstallationInstructions,
  openExtensionStore,
  checkExtensionWithRetry,
} from "@/utils/extension-utils";

import { styles } from "./styles";

interface ExtensionInstallDialogProps {
  open: boolean;
  onClose: () => void;
  onExtensionReady: () => void;
  claimData?: any;
}

export const ExtensionInstallDialog = ({
  open,
  onClose,
  onExtensionReady,
  claimData,
}: ExtensionInstallDialogProps) => {
  const [isChecking, setIsChecking] = useState(false);
  const [extensionInstalled, setExtensionInstalled] = useState(false);
  const [checkAttempts, setCheckAttempts] = useState(0);

  const browserType = getBrowserType();
  const browserName = {
    chrome: "Chrome",
    firefox: "Firefox",
    edge: "Microsoft Edge",
    unknown: "Browser",
  }[browserType];

  const instructions = getInstallationInstructions();

  const handleInstallClick = () => {
    openExtensionStore();
    // Start checking for extension after a delay
    setTimeout(() => {
      handleCheckExtension();
    }, 3000);
  };

  const handleCheckExtension = async () => {
    setIsChecking(true);
    setCheckAttempts((prev) => prev + 1);

    try {
      const isInstalled = await checkExtensionWithRetry(3, 1500);

      if (isInstalled) {
        setExtensionInstalled(true);
        setTimeout(() => {
          onExtensionReady();
          onClose();
        }, 1500);
      } else {
        // Show message if multiple attempts failed
        if (checkAttempts >= 2) {
          // Extension still not detected after multiple checks
        }
      }
    } catch (error) {
      console.error("Error checking extension:", error);
    } finally {
      setIsChecking(false);
    }
  };

  const handleClose = () => {
    setExtensionInstalled(false);
    setCheckAttempts(0);
    onClose();
  };

  // Reset state when dialog opens
  useEffect(() => {
    if (open) {
      setExtensionInstalled(false);
      setCheckAttempts(0);
      setIsChecking(false);
    }
  }, [open]);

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
          <ExtensionIcon color="primary" sx={{ fontSize: 24 }} />
          <Typography variant="h6" component="span">
            Extension Required
          </Typography>
        </Box>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={styles.closeButton}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={styles.dialogContent}>
        {!extensionInstalled ? (
          <>
            {checkAttempts === 0 && (
              <>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  To send claims directly from DealerEdge, you need to install
                  our browser extension.
                </Typography>
                <Alert severity="info" sx={{ mb: 1 }}>
                  <Typography variant="body2">
                    <strong>Installation Steps:</strong>
                    <br />
                    {instructions}
                  </Typography>
                </Alert>
              </>
            )}
            {checkAttempts > 0 && !isChecking && (
              <Alert
                severity={checkAttempts >= 3 ? "warning" : "info"}
                sx={{ mb: 1 }}
              >
                {checkAttempts >= 3
                  ? "Extension not detected yet. Make sure you've installed it and refreshed the page if needed."
                  : "Extension not detected. After installation, click 'Check Again' or refresh the page."}
              </Alert>
            )}
            {isChecking && (
              <Box sx={styles.checkingContainer}>
                <CircularProgress size={20} />
                <Typography variant="body2" color="text.secondary">
                  Checking for extension...
                </Typography>
              </Box>
            )}
          </>
        ) : (
          <Box sx={styles.statusContainer}>
            <CheckCircleIcon color="success" sx={{ fontSize: 48 }} />
            <Typography variant="h6" color="success.main">
              Extension Installed!
            </Typography>
            <Typography variant="body2" color="text.secondary">
              The extension is now ready. Proceeding to send the claim...
            </Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={styles.dialogActions}>
        {!extensionInstalled ? (
          <>
            <Button onClick={handleClose} disabled={isChecking}>
              Cancel
            </Button>

            {checkAttempts === 0 ? (
              <Button
                variant="contained"
                onClick={handleInstallClick}
                startIcon={<DownloadIcon />}
                disabled={isChecking}
              >
                Install Extension
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleCheckExtension}
                startIcon={
                  isChecking ? <CircularProgress size={16} /> : <RefreshIcon />
                }
                disabled={isChecking}
              >
                {isChecking ? "Checking..." : "Check Again"}
              </Button>
            )}
          </>
        ) : (
          <Button
            variant="contained"
            onClick={() => {
              onExtensionReady();
              onClose();
            }}
            startIcon={<CheckCircleIcon />}
          >
            Continue
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
