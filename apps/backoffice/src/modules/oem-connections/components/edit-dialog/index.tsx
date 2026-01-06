// EditDialog component for OEM Connections module. Used to edit existing connections in a dialog.
import { useState } from "react";

import CloseIcon from "@mui/icons-material/Close";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Button,
  IconButton,
} from "@mui/material";

import { useCustomMutation, useNotification } from "@refinedev/core";

import { OemConnection } from "@/types/oem-connection";

import {
  OemConnectionForm,
  OemConnectionFormData,
} from "../oem-connection-form";
import { styles } from "./styles";

export interface EditDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialValues: Partial<OemConnection>;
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

  const handleSubmit = async (data: OemConnectionFormData) => {
    setIsSubmitting(true);

    try {
      await mutate(
        {
          url: `/oem-connections/${initialValues.id}`,
          method: "put",
          values: {
            username: data.username,
            password: data.password,
            metadata: data.metadata,
          },
        },
        {
          onSuccess: () => {
            const oemName = initialValues.oemName || "Unknown OEM";
            const dealershipName =
              (initialValues as any).dealershipName || "Unknown Dealership";

            openNotification?.({
              type: "success",
              message: `Updated ${oemName} OEM portal connection for ${dealershipName}`,
              description: "The OEM connection has been updated.",
            });
            onSuccess?.();
            onClose();
          },
          onError: (error) => {
            openNotification?.({
              type: "error",
              message: "Failed to update OEM connection",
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
        message: "Failed to update OEM connection",
        description:
          "Please try again or contact support if the issue persists.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: styles.dialog,
      }}
    >
      <DialogTitle sx={styles.dialogTitle}>
        Edit OEM Connection
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={styles.closeButton}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={styles.dialogContent}>
        <OemConnectionForm
          onSubmit={handleSubmit}
          oemOptions={[
            {
              id: initialValues.oemId || "",
              name: initialValues.oemName || "",
            },
          ]}
          dealershipOptions={[
            {
              id: initialValues.dealershipId || "",
              name: (initialValues as any).dealershipName || "",
            },
          ]}
          initialValues={initialValues}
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
          onClick={() => {
            // Trigger form submission
            const form = document.querySelector("form");
            if (form) {
              form.dispatchEvent(new Event("submit", { bubbles: true }));
            }
          }}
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

export * from "./index";
