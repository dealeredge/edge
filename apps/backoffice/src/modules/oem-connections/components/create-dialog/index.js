import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// CreateDialog component for OEM Connections module. Used to create new connections in a dialog.
import { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { Dialog, DialogContent, DialogTitle, DialogActions, Button, IconButton, Alert, } from "@mui/material";
import { useCustomMutation, useNotification } from "@refinedev/core";
import { useAutocomplete } from "@refinedev/mui";
import { OemConnectionForm, } from "../oem-connection-form";
import { styles } from "./styles";
export const CreateDialog = ({ open, onClose, onSuccess, loading = false, }) => {
    const { open: openNotification } = useNotification();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedDealershipId, setSelectedDealershipId] = useState(null);
    // Fetch OEMs with autocomplete
    const { autocompleteProps: oemAutocompleteProps, queryResult: { isLoading: isLoadingOems }, } = useAutocomplete({
        resource: "oems",
        pagination: {
            pageSize: 100,
        },
        queryOptions: {
            enabled: open,
        },
    });
    // Fetch Dealerships with autocomplete and server-side search
    const { autocompleteProps: dealershipAutocompleteProps, queryResult: { isLoading: isLoadingDealerships }, } = useAutocomplete({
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
    const handleDealershipChange = (dealershipId) => {
        setSelectedDealershipId(dealershipId);
    };
    const handleClose = () => {
        setSelectedDealershipId(null);
        onClose();
    };
    const handleSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            const selectedDealership = dealershipAutocompleteProps.options.find((d) => d.id === data.dealershipId);
            const selectedOem = oemAutocompleteProps.options.find((o) => o.id === data.oemId);
            await mutate({
                url: "/oem-connections",
                method: "post",
                values: data,
            }, {
                onSuccess: () => {
                    const dealershipName = selectedDealership?.name || "Unknown Dealership";
                    const oemName = selectedOem?.name || "Unknown OEM";
                    openNotification?.({
                        type: "success",
                        message: `Created ${oemName} OEM portal connection for ${dealershipName}`,
                        description: "The OEM connection has been created and is ready to use.",
                    });
                    setSelectedDealershipId(null);
                    onSuccess?.();
                    onClose();
                },
                onError: (error) => {
                    openNotification?.({
                        type: "error",
                        message: "Failed to create OEM connection",
                        description: error.message ||
                            "Please try again or contact support if the issue persists.",
                    });
                },
            });
        }
        catch (error) {
            openNotification?.({
                type: "error",
                message: "Failed to create OEM connection",
                description: "Please try again or contact support if the issue persists.",
            });
        }
        finally {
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
        const selectedDealership = dealershipOptions.find((d) => d.id === selectedDealershipId);
        // Return only OEMs associated with the selected dealership
        if (selectedDealership?.oems) {
            return selectedDealership.oems.map((oem) => ({
                id: oem.id,
                name: oem.name,
            }));
        }
        return [];
    })();
    const isLoading = isLoadingOems || isLoadingDealerships;
    return (_jsxs(Dialog, { open: open, onClose: handleClose, fullWidth: true, maxWidth: "sm", PaperProps: {
            sx: styles.dialog,
        }, children: [_jsxs(DialogTitle, { sx: styles.dialogTitle, children: ["Create OEM Connection", _jsx(IconButton, { "aria-label": "close", onClick: handleClose, sx: styles.closeButton, children: _jsx(CloseIcon, {}) })] }), _jsx(DialogContent, { dividers: true, sx: styles.dialogContent, children: isLoading ? (_jsx(Alert, { severity: "info", sx: { mb: 2 }, children: "Loading available options..." })) : (_jsx(OemConnectionForm, { onSubmit: handleSubmit, oemOptions: oemOptions, dealershipOptions: dealershipOptions, dealershipAutocompleteProps: dealershipAutocompleteProps, mode: "create", loading: isSubmitting, hideSubmitButton: true, onDealershipChange: handleDealershipChange })) }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: handleClose, disabled: isSubmitting, children: "Cancel" }), _jsx(Button, { onClick: () => {
                            // Trigger form submission
                            const form = document.querySelector("form");
                            if (form) {
                                form.dispatchEvent(new Event("submit", { bubbles: true }));
                            }
                        }, variant: "contained", color: "primary", disabled: isSubmitting, children: isSubmitting ? "Creating..." : "Create Connection" })] })] }));
};
export * from "./index";
