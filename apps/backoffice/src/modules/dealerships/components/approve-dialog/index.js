import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, Typography, TextField, } from "@mui/material";
import { useCustomMutation, useNotification } from "@refinedev/core";
import { styles } from "./styles";
export const ApproveDialog = ({ id, open, onClose, onSuccess, dealershipName, }) => {
    const [externalId, setExternalId] = useState("");
    const [externalIdError, setExternalIdError] = useState(false);
    const { open: openNotification } = useNotification();
    const { mutate, isLoading } = useCustomMutation();
    const handleConfirm = () => {
        if (!externalId.trim()) {
            setExternalIdError(true);
            return;
        }
        setExternalIdError(false);
        mutate({
            url: `/dealerships/${id}/approve`,
            method: "patch",
            values: {
                externalId: externalId.trim(),
            },
        }, {
            onSuccess: () => {
                openNotification?.({
                    type: "success",
                    message: `Dealership "${dealershipName}" approved successfully`,
                    description: "The dealership has been approved and can now access the platform",
                });
                onSuccess?.();
                onClose();
            },
            onError: (error) => {
                openNotification?.({
                    type: "error",
                    message: error.message ||
                        `Failed to approve dealership "${dealershipName}"`,
                    description: "Please try again or contact support if the issue persists",
                });
            },
        });
    };
    const handleClose = () => {
        setExternalId("");
        setExternalIdError(false);
        onClose();
    };
    return (_jsxs(Dialog, { open: open, onClose: handleClose, maxWidth: "sm", fullWidth: true, PaperProps: {
            sx: styles.dialog,
        }, children: [_jsxs(DialogTitle, { sx: styles.dialogTitle, children: ["Approve Dealership ", dealershipName, _jsx(IconButton, { "aria-label": "close", onClick: handleClose, sx: styles.closeButton, children: _jsx(CloseIcon, {}) })] }), _jsxs(DialogContent, { sx: styles.dialogContent, children: [_jsx(Typography, { sx: { mb: 2 }, children: "Please provide the Motive Retail ID to complete the approval process." }), _jsx(TextField, { autoFocus: true, margin: "dense", label: "Motive Retail ID", type: "text", fullWidth: true, value: externalId, onChange: (e) => {
                            setExternalId(e.target.value);
                            setExternalIdError(false);
                        }, required: true, error: externalIdError, helperText: externalIdError
                            ? "Motive Retail ID is required"
                            : "Please contact Motive Retail to obtain this ID", placeholder: "Enter the Motive Retail ID", size: "small" })] }), _jsxs(DialogActions, { sx: styles.dialogActions, children: [_jsx(Button, { onClick: handleClose, children: "Cancel" }), _jsx(Button, { onClick: handleConfirm, color: "success", variant: "contained", disabled: isLoading || !externalId.trim(), children: "Approve" })] })] }));
};
