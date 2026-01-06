import { useState } from "react";

import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
} from "@mui/material";

import { useCustomMutation, useNotification } from "@refinedev/core";

import { OEMBrandForm } from "../oem-brand-form";
import { styles } from "./styles";

import { CreateOEMBrandData, OEMBrandData } from "@/types";

export interface EditDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialValues: OEMBrandData;
  loading?: boolean;
}

export const EditDialog = ({
  open,
  onClose,
  onSuccess,
  initialValues,
  loading = false,
}: EditDialogProps) => {
  const { open: openNotification } = useNotification();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { mutate } = useCustomMutation();

  const handleSubmit = async (data: CreateOEMBrandData) => {
    setIsSubmitting(true);

    try {
      await mutate(
        {
          url: `/oems/${initialValues.id}`,
          method: "put",
          values: data,
        },
        {
          onSuccess: () => {
            openNotification?.({
              type: "success",
              message: `Updated ${data.name} OEM brand`,
              description:
                "The OEM brand and portal information have been updated successfully.",
            });
            onSuccess?.();
            onClose();
          },
          onError: (error) => {
            openNotification?.({
              type: "error",
              message: "Failed to update OEM brand",
              description:
                error.message ||
                "Please try again or contact support if the issue persists.",
            });
          },
        }
      );
    } catch (error) {
      openNotification?.({
        type: "error",
        message: "Failed to update OEM brand",
        description:
          "Please try again or contact support if the issue persists.",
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
        Edit OEM Brand
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={styles.closeButton}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={styles.dialogContent}>
        <OEMBrandForm
          initialValues={{
            name: initialValues.name,
            internalName: initialValues.internalName,
            description: initialValues.description || "",
            portal: {
              name: initialValues.portal?.name || "",
              internalName: initialValues.portal?.internalName || "",
              description: initialValues.portal?.description || "",
              baseUrl: initialValues.portal?.baseUrl || "",
              authUrl: initialValues.portal?.authUrl || "",
              claimsUrl: initialValues.portal?.claimsUrl || "",
              requiresVPN: initialValues.portal?.requiresVPN || false,
              requiresOTP: initialValues.portal?.requiresOTP || false,
            },
          }}
          onSubmit={handleSubmit}
          mode="edit"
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
          color="primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
