import {
  Sync as SyncIcon,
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

interface ClaimSyncDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  claimData?: {
    r0Number: string;
    vin: string;
    model: string;
    year?: string;
    oemName?: string;
    status: string;
    updatedAt: string;
  };
}

export const ClaimSyncDialog = ({
  open,
  onClose,
  onConfirm,
  isLoading = false,
  claimData,
}: ClaimSyncDialogProps) => {
  if (!claimData) return null;

  const canSync =
    new Date().getTime() - new Date(claimData.updatedAt).getTime() >=
    2 * 60 * 1000;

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
          <WarningIcon color="primary" sx={{ fontSize: 24 }} />
          <Typography variant="h6" component="span">
            Sync Claim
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
          sx={{ mb: 1, fontSize: "1rem", lineHeight: 1.6 }}
        >
          Are you sure you want to sync this claim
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
              {claimData.oemName ? ` with ${claimData.oemName}` : ""}
            </>
          ) : (
            ""
          )}
          ? This will sync with your DMS to fetch the latest RO information and
          update the claim if changes are detected.
        </Typography>
        {!canSync && (
          <Typography variant="body2" color="warning.main" sx={{ mt: 2 }}>
            ⚠️ Claims can only be synced once every 2 minutes. Please wait
            before syncing again.
          </Typography>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, pt: 0 }}>
        <Button onClick={handleClose} disabled={isLoading} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={isLoading || !canSync}
          color="primary"
          startIcon={isLoading ? <CircularProgress size={16} /> : <SyncIcon />}
        >
          {isLoading ? "Syncing..." : "Sync Claim"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
