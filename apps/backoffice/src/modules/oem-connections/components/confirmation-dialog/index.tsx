// ConfirmationDialog component for OEM Connections module. Used to confirm delete actions.
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from "@mui/material";

import { styles } from "./styles";

export interface ConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading?: boolean;
  message?: string;
}

export const ConfirmationDialog = ({
  open,
  onClose,
  onConfirm,
  loading = false,
  message = "Are you sure you want to delete this OEM connection? This action cannot be undone.",
}: ConfirmationDialogProps) => (
  <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
    <DialogTitle sx={styles.title}>Delete OEM Connection</DialogTitle>
    <DialogContent>
      <DialogContentText>{message}</DialogContentText>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose} color="secondary" disabled={loading}>
        Cancel
      </Button>
      <Button
        onClick={onConfirm}
        color="error"
        variant="contained"
        disabled={loading}
      >
        Delete
      </Button>
    </DialogActions>
  </Dialog>
);

export * from "./index";
