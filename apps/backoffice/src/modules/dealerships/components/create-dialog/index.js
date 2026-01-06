import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, } from "@mui/material";
import { useCustomMutation, useNotification } from "@refinedev/core";
import { DealershipForm } from "../dealership-form";
import { styles } from "./styles";
export const CreateDialog = ({ open, onClose, onSuccess, }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { open: openNotification } = useNotification();
    const { mutate } = useCustomMutation();
    const handleSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            await mutate({
                url: "/dealerships",
                method: "post",
                values: data,
            }, {
                onSuccess: () => {
                    openNotification?.({
                        type: "success",
                        message: "Dealership created successfully",
                        description: "The dealership has been created and is pending approval",
                    });
                    onSuccess?.();
                    onClose();
                },
                onError: (error) => {
                    openNotification?.({
                        type: "error",
                        message: "Failed to create dealership",
                        description: error.message ||
                            "Please try again or contact support if the issue persists",
                    });
                },
            });
        }
        catch (error) {
            openNotification?.({
                type: "error",
                message: "Failed to create dealership",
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
    return (_jsxs(Dialog, { open: open, onClose: onClose, maxWidth: "md", fullWidth: true, PaperProps: {
            sx: styles.dialog,
        }, children: [_jsxs(DialogTitle, { sx: styles.dialogTitle, children: ["Create Dealership", _jsx(IconButton, { "aria-label": "close", onClick: onClose, sx: styles.closeButton, children: _jsx(CloseIcon, {}) })] }), _jsx(DialogContent, { dividers: true, sx: styles.dialogContent, children: _jsx(DealershipForm, { onSubmit: handleSubmit, mode: "create", loading: isSubmitting, hideSubmitButton: true }) }), _jsxs(DialogActions, { sx: styles.dialogActions, children: [_jsx(Button, { onClick: onClose, disabled: isSubmitting, children: "Cancel" }), _jsx(Button, { onClick: handleFormSubmit, variant: "contained", disabled: isSubmitting, children: isSubmitting ? "Creating..." : "Create Dealership" })] })] }));
};
