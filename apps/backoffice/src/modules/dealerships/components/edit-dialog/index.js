import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, Alert, } from "@mui/material";
import { useOne, useCustomMutation, useNotification } from "@refinedev/core";
import { DealershipForm } from "../dealership-form";
import { styles } from "./styles";
export const EditDialog = ({ open, onClose, onSuccess, dealershipId, }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { open: openNotification } = useNotification();
    const { mutate } = useCustomMutation();
    const { data, refetch } = useOne({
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
    const handleSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            await mutate({
                url: `/dealerships/${dealershipId}`,
                method: "patch",
                values: data,
            }, {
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
                        description: error.message ||
                            "Please try again or contact support if the issue persists",
                    });
                },
            });
        }
        catch (error) {
            openNotification?.({
                type: "error",
                message: "Failed to update dealership",
                description: "Please try again or contact support if the issue persists",
            });
        }
        finally {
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
    return (_jsxs(Dialog, { open: open, onClose: onClose, maxWidth: "md", fullWidth: true, PaperProps: {
            sx: styles.dialog,
        }, children: [_jsxs(DialogTitle, { sx: styles.dialogTitle, children: [isPendingApproval ? "View Dealership" : "Edit Dealership", _jsx(IconButton, { "aria-label": "close", onClick: onClose, sx: styles.closeButton, children: _jsx(CloseIcon, {}) })] }), _jsxs(DialogContent, { dividers: true, sx: styles.dialogContent, children: [isPendingApproval && (_jsx(Alert, { severity: "info", sx: { mb: 2 }, children: "This dealership is pending approval. Editing is not allowed until it's approved." })), _jsx(DealershipForm, { initialValues: {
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
                        }, onSubmit: handleSubmit, mode: "edit", loading: isSubmitting, hideSubmitButton: true })] }), _jsxs(DialogActions, { sx: styles.dialogActions, children: [_jsx(Button, { onClick: onClose, disabled: isSubmitting, children: "Cancel" }), !isPendingApproval && (_jsx(Button, { onClick: handleFormSubmit, variant: "contained", disabled: isSubmitting, children: isSubmitting ? "Saving..." : "Save Changes" }))] })] }));
};
