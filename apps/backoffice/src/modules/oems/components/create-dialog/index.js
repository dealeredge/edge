import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, } from "@mui/material";
import { useCustomMutation, useNotification } from "@refinedev/core";
import { OEMBrandForm } from "../oem-brand-form";
import { styles } from "./styles";
export const CreateDialog = ({ open, onClose, onSuccess, }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { open: openNotification } = useNotification();
    const { mutate } = useCustomMutation();
    const handleSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            await mutate({
                url: "/oems",
                method: "post",
                values: data,
            }, {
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
                        description: error.message ||
                            "Please try again or contact support if the issue persists",
                    });
                },
            });
        }
        catch (error) {
            openNotification?.({
                type: "error",
                message: "Failed to create OEM brand",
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
    return (_jsxs(Dialog, { open: open, onClose: onClose, maxWidth: "md", fullWidth: true, children: [_jsxs(DialogTitle, { sx: styles.dialogTitle, children: ["Create New OEM Brand", _jsx(IconButton, { "aria-label": "close", onClick: onClose, sx: styles.closeButton, children: _jsx(CloseIcon, {}) })] }), _jsx(DialogContent, { dividers: true, children: _jsx(OEMBrandForm, { onSubmit: handleSubmit, mode: "create", loading: isSubmitting, hideSubmitButton: true }) }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: onClose, disabled: isSubmitting, children: "Cancel" }), _jsx(Button, { onClick: handleFormSubmit, variant: "contained", disabled: isSubmitting, children: isSubmitting ? "Creating..." : "Create OEM Brand" })] })] }));
};
