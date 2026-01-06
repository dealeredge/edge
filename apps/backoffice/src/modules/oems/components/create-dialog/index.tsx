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

import { OEMBrandForm } from "../oem-brand-form";
import { styles } from "./styles";

import { CreateOEMBrandData } from "@/types";

interface CreateDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const CreateDialog = ({
  open,
  onClose,
  onSuccess,
}: CreateDialogProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { open: openNotification } = useNotification();
  const { mutate } = useCustomMutation();

  const handleSubmit = async (data: CreateOEMBrandData) => {
    setIsSubmitting(true);

    try {
      await mutate(
        {
          url: "/oems",
          method: "post",
          values: data,
        },
        {
          onSuccess: () => {
            openNotification?.({
              type: "success",
              message: "OEM brand created successfully",
              description: `The OEM brand "${data.name}" has been created with its portal information.`,
            });
            onSuccess?.();
            onClose();
          },
          onError: (error) => {
            openNotification?.({
              type: "error",
              message: "Failed to create OEM brand",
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
        message: "Failed to create OEM brand",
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
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={styles.dialogTitle}>
        Create New OEM Brand
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={styles.closeButton}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <OEMBrandForm
          onSubmit={handleSubmit}
          mode="create"
          loading={isSubmitting}
          hideSubmitButton
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          onClick={handleFormSubmit}
          variant="contained"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating..." : "Create OEM Brand"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
