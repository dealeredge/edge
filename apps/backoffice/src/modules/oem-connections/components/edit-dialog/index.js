import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// EditDialog component for OEM Connections module. Used to edit existing connections in a dialog.
import { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { Dialog, DialogContent, DialogTitle, DialogActions, Button, IconButton, } from "@mui/material";
import { useCustomMutation, useNotification } from "@refinedev/core";
import { OemConnectionForm, } from "../oem-connection-form";
import { styles } from "./styles";
export const EditDialog = ({ open, onClose, onSuccess, initialValues, loading = false, }) => {
    const { open: openNotification } = useNotification();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { mutate } = useCustomMutation();
    const handleSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            await mutate({
                url: `/oem-connections/${initialValues.id}`,
                method: "put",
                values: {
                    username: data.username,
                    password: data.password,
                    metadata: data.metadata,
                },
            }, {
                onSuccess: () => {
                    const oemName = initialValues.oemName || "Unknown OEM";
                    const dealershipName = initialValues.dealershipName || "Unknown Dealership";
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
                        description: error.message ||
                            "Please try again or contact support if the issue persists.",
                    });
                },
            });
        }
        catch (error) {
            openNotification?.({
                type: "error",
                message: "Failed to update OEM connection",
                description: "Please try again or contact support if the issue persists.",
            });
        }
        finally {
            setIsSubmitting(false);
        }
    };
    return (_jsxs(Dialog, { open: open, onClose: onClose, fullWidth: true, maxWidth: "sm", PaperProps: {
            sx: styles.dialog,
        }, children: [_jsxs(DialogTitle, { sx: styles.dialogTitle, children: ["Edit OEM Connection", _jsx(IconButton, { "aria-label": "close", onClick: onClose, sx: styles.closeButton, children: _jsx(CloseIcon, {}) })] }), _jsx(DialogContent, { dividers: true, sx: styles.dialogContent, children: _jsx(OemConnectionForm, { onSubmit: handleSubmit, oemOptions: [
                        {
                            id: initialValues.oemId || "",
                            name: initialValues.oemName || "",
                        },
                    ], dealershipOptions: [
                        {
                            id: initialValues.dealershipId || "",
                            name: initialValues.dealershipName || "",
                        },
                    ], initialValues: initialValues, mode: "edit", loading: isSubmitting, hideSubmitButton: true }) }), _jsxs(DialogActions, { sx: styles.dialogActions, children: [_jsx(Button, { onClick: onClose, disabled: isSubmitting, children: "Cancel" }), _jsx(Button, { onClick: () => {
                            // Trigger form submission
                            const form = document.querySelector("form");
                            if (form) {
                                form.dispatchEvent(new Event("submit", { bubbles: true }));
                            }
                        }, variant: "contained", color: "primary", disabled: isSubmitting, children: isSubmitting ? "Saving..." : "Save Changes" })] })] }));
};
export * from "./index";
