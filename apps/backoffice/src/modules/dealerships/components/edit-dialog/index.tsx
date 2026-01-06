import { useEffect, useState } from "react";

import CloseIcon from "@mui/icons-material/Close";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Alert,
} from "@mui/material";

import { useOne, useCustomMutation, useNotification } from "@refinedev/core";

import { DealershipData, OEMData } from "@/types/dealership";

import { DealershipForm, DealershipFormData } from "../dealership-form";
import { styles } from "./styles";

interface EditDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  dealershipId: string;
}

interface ExtendedDealershipData extends DealershipData {
  dmsId: string;
  phone?: string;
  email?: string;
  oems: OEMData[];
}

export const EditDialog: React.FC<EditDialogProps> = ({
  open,
  onClose,
  onSuccess,
  dealershipId,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { open: openNotification } = useNotification();
  const { mutate } = useCustomMutation();

  const { data, refetch } = useOne<ExtendedDealershipData>({
    resource: "dealerships",
    id: dealershipId,
    queryOptions: {
      enabled: open,
    },
  });

  const dealership = data?.data;
  const isPendingApproval = dealership?.status === "PENDING_APPROVAL";

  useEffect(() => {
    refetch();
  }, []);

  const handleSubmit = async (data: DealershipFormData) => {
    setIsSubmitting(true);

    try {
      await mutate(
        {
          url: `/dealerships/${dealershipId}`,
          method: "patch",
          values: data,
        },
        {
          onSuccess: async () => {
            openNotification?.({
              type: "success",
              message: "Dealership updated successfully",
              description: "The dealership information has been updated",
            });

            onClose();

            await onSuccess?.();
            await refetch();
          },
          onError: (error) => {
            openNotification?.({
              type: "error",
              message: "Failed to update dealership",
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
        message: "Failed to update dealership",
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

  if (!dealership) {
    return null;
  }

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
        {isPendingApproval ? "View Dealership" : "Edit Dealership"}
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={styles.closeButton}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={styles.dialogContent}>
        {isPendingApproval && (
          <Alert severity="info" sx={{ mb: 2 }}>
            This dealership is pending approval. Editing is not allowed until
            it's approved.
          </Alert>
        )}
        <DealershipForm
          initialValues={{
            dmsId: dealership.dmsId,
            name: dealership.name,
            location: dealership.location,
            oemIds: dealership.oems.map((oem) => oem.id),
            adminUser: {
              id: dealership.adminUser.id,
              email: dealership.adminUser.email,
              lastName: dealership.adminUser.lastName,
              firstName: dealership.adminUser.firstName,
              phoneNumber: dealership.adminUser.phoneNumber,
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
        {!isPendingApproval && (
          <Button
            onClick={handleFormSubmit}
            variant="contained"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
