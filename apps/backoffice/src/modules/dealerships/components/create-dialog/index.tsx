import { useState } from "react";

import CloseIcon from "@mui/icons-material/Close";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
} from "@mui/material";

import { useCustomMutation, useNotification } from "@refinedev/core";

import { DealershipForm, DealershipFormData } from "../dealership-form";
import { styles } from "./styles";

interface CreateDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const CreateDialog: React.FC<CreateDialogProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { open: openNotification } = useNotification();
  const { mutate } = useCustomMutation();

  const handleSubmit = async (data: DealershipFormData) => {
    setIsSubmitting(true);

    try {
      await mutate(
        {
          url: "/dealerships",
          method: "post",
          values: data,
        },
        {
          onSuccess: () => {
            openNotification?.({
              type: "success",
              message: "Dealership created successfully",
              description:
                "The dealership has been created and is pending approval",
            });
            onSuccess?.();
            onClose();
          },
          onError: (error) => {
            openNotification?.({
              type: "error",
              message: "Failed to create dealership",
              description:
                error.message ||
                "Please try again or contact support if the issue persists",
            });
          },
        }
      );
    } catch (error) {
      openNotification?.({
        type: "error",
        message: "Failed to create dealership",
        description:
          "Please try again or contact support if the issue persists",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = () => {
    // Trigger form submission
    const form = document.querySelector("form");
    if (form) {
      form.dispatchEvent(new Event("submit", { bubbles: true }));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: styles.dialog,
      }}
    >
      <DialogTitle sx={styles.dialogTitle}>
        Create Dealership
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={styles.closeButton}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={styles.dialogContent}>
        <DealershipForm
          onSubmit={handleSubmit}
          mode="create"
          loading={isSubmitting}
          hideSubmitButton
        />
      </DialogContent>
      <DialogActions sx={styles.dialogActions}>
        <Button onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          onClick={handleFormSubmit}
          variant="contained"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating..." : "Create Dealership"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
