import {
  Sync as SyncIcon,
  Warning as WarningIcon,
  Close as CloseIcon,
  Error as ErrorIcon,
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
  Alert,
} from "@mui/material";

interface ClaimsProcessDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  progress?: number;
  isPolling?: boolean;
  timeRemaining?: number;
  estimatedCompletion?: Date | null;
  hasActiveJobs?: boolean;
  pollingError?: string | null;
}

export const ClaimsProcessDialog = ({
  open,
  onClose,
  onConfirm,
  isLoading = false,
  progress = 0,
  isPolling = false,
  timeRemaining = 0,
  estimatedCompletion,
  hasActiveJobs = false,
  pollingError,
}: ClaimsProcessDialogProps) => {
  const handleClose = () => {
    if (!isLoading) {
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
        sx: {
          borderRadius: 3,
          boxShadow: "0px 8px 32px rgba(0, 0, 0, 0.12)",
        },
      }}
    >
      <DialogTitle
        sx={{
          pb: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <WarningIcon color="warning" sx={{ fontSize: 24 }} />
          <Typography variant="h6" component="span">
            Sync All Claims
          </Typography>
        </Box>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={{
            position: "absolute",
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
          disabled={isLoading}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 1, pb: 2 }}>
        <Typography
          variant="body1"
          sx={{ mb: 2, fontSize: "1rem", lineHeight: 1.6 }}
        >
          Are you sure you want to trigger manual sync for all claims across all
          dealerships?
        </Typography>

        <Alert severity="warning" sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            This action will:
          </Typography>
          <Typography variant="body2" component="ul" sx={{ mt: 1, pl: 2 }}>
            <li>Sync claims from all active dealerships</li>
            <li>Analyze the last 60 days of claims data</li>
            <li>
              Queue background jobs that may take several minutes to complete
            </li>
            <li>Sync with external systems and update claim statuses</li>
          </Typography>
        </Alert>

        <Typography variant="body2" color="text.secondary">
          This is a system-wide operation that should only be used when
          automatic sync needs to be manually triggered.
          {isPolling || hasActiveJobs
            ? " The sync is currently running in the background."
            : " The sync will run in the background and you will be notified when jobs are queued successfully."}
        </Typography>

        {pollingError && (
          <Alert severity="error" sx={{ mt: 2, fontSize: "0.875rem" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <ErrorIcon sx={{ fontSize: 16 }} />
              <Typography variant="body2">{pollingError}</Typography>
            </Box>
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, pt: 0 }}>
        <Button
          onClick={handleClose}
          disabled={isLoading && !isPolling}
          color="inherit"
        >
          {isPolling || hasActiveJobs ? "Close" : "Cancel"}
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={isLoading || isPolling || hasActiveJobs}
          color="primary"
          startIcon={
            isLoading || isPolling || hasActiveJobs ? (
              <CircularProgress size={16} />
            ) : (
              <SyncIcon />
            )
          }
        >
          {isPolling || hasActiveJobs
            ? "Processing..."
            : isLoading
              ? "Starting..."
              : "Sync All Claims"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
