// CreateDialog component for OEM Connections module. Used to create new connections in a dialog.
import { useState } from "react";

import CloseIcon from "@mui/icons-material/Close";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Button,
  IconButton,
  Alert,
} from "@mui/material";

import { useCustomMutation, useNotification } from "@refinedev/core";
import { useAutocomplete } from "@refinedev/mui";

import {
  OemConnectionForm,
  OemConnectionFormData,
} from "../oem-connection-form";
import { styles } from "./styles";

export interface CreateDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  loading?: boolean;
}

export const CreateDialog = ({
  open,
  onClose,
  onSuccess,
  loading = false,
}: CreateDialogProps) => {
  const { open: openNotification } = useNotification();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDealershipId, setSelectedDealershipId] = useState<
    string | null
  >(null);

  // Fetch OEMs with autocomplete
  const {
    autocompleteProps: oemAutocompleteProps,
    queryResult: { isLoading: isLoadingOems },
  } = useAutocomplete({
    resource: "oems",
    pagination: {
      pageSize: 100,
    },
    queryOptions: {
      enabled: open,
    },
  });

  // Fetch Dealerships with autocomplete and server-side search
  const {
    autocompleteProps: dealershipAutocompleteProps,
    queryResult: { isLoading: isLoadingDealerships },
  } = useAutocomplete({
    resource: "dealerships",
    pagination: {
      pageSize: 100, // Respect API limit
    },
    onSearch: (value) => [
      {
        field: "name",
        operator: "contains",
        value,
      },
    ],
    debounce: 300,
    queryOptions: {
      enabled: open,
    },
  });

  const { mutate } = useCustomMutation();

  const handleDealershipChange = (dealershipId: string) => {
    setSelectedDealershipId(dealershipId);
  };

  const handleClose = () => {
    setSelectedDealershipId(null);
    onClose();
  };

  const handleSubmit = async (data: OemConnectionFormData) => {
    setIsSubmitting(true);

    try {
      const selectedDealership = dealershipAutocompleteProps.options.find(
        (d: any) => d.id === data.dealershipId
      );
      const selectedOem = oemAutocompleteProps.options.find(
        (o: any) => o.id === data.oemId
      );

      await mutate(
        {
          url: "/oem-connections",
          method: "post",
          values: data,
        },
        {
          onSuccess: () => {
            const dealershipName =
              selectedDealership?.name || "Unknown Dealership";
            const oemName = selectedOem?.name || "Unknown OEM";

            openNotification?.({
              type: "success",
              message: `Created ${oemName} OEM portal connection for ${dealershipName}`,
              description:
                "The OEM connection has been created and is ready to use.",
            });
            setSelectedDealershipId(null);
            onSuccess?.();
            onClose();
          },
          onError: (error) => {
            openNotification?.({
              type: "error",
              message: "Failed to create OEM connection",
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
        message: "Failed to create OEM connection",
        description:
          "Please try again or contact support if the issue persists.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get dealership options from autocomplete
  const dealershipOptions = dealershipAutocompleteProps.options || [];

  // Filter OEMs based on selected dealership
  const oemOptions = (() => {
    if (!selectedDealershipId) {
      // If no dealership selected, return all OEMs from autocomplete
      return oemAutocompleteProps.options || [];
    }

    // Find selected dealership
    const selectedDealership = dealershipOptions.find(
      (d: any) => d.id === selectedDealershipId
    );

    // Return only OEMs associated with the selected dealership
    if (selectedDealership?.oems) {
      return selectedDealership.oems.map((oem: any) => ({
        id: oem.id,
        name: oem.name,
      }));
    }

    return [];
  })();

  const isLoading = isLoadingOems || isLoadingDealerships;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: styles.dialog,
      }}
    >
      <DialogTitle sx={styles.dialogTitle}>
        Create OEM Connection
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={styles.closeButton}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={styles.dialogContent}>
        {isLoading ? (
          <Alert severity="info" sx={{ mb: 2 }}>
            Loading available options...
          </Alert>
        ) : (
          <OemConnectionForm
            onSubmit={handleSubmit}
            oemOptions={oemOptions}
            dealershipOptions={dealershipOptions}
            dealershipAutocompleteProps={dealershipAutocompleteProps}
            mode="create"
            loading={isSubmitting}
            hideSubmitButton
            onDealershipChange={handleDealershipChange}
          />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={isSubmitting}>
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
          {isSubmitting ? "Creating..." : "Create Connection"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export * from "./index";
