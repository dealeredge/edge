import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, Typography, Alert, } from "@mui/material";
import { useCustomMutation, useNotification } from "@refinedev/core";
import { styles } from "./styles";
export const ConfirmationDialog = ({ id, open, onClose, onSuccess, dealershipName, action, }) => {
    const [errorMessage, setErrorMessage] = useState(null);
    const { open: openNotification } = useNotification();
    const { mutate, isLoading } = useCustomMutation();
    useEffect(() => {
        if (open) {
            setErrorMessage(null);
        }
    }, [open]);
    const handleConfirm = async () => {
        try {
            let endpoint = "";
            let method = "patch";
            switch (action) {
                case "reject":
                    endpoint = `/dealerships/${id}/reject`;
                    break;
                case "block":
                    endpoint = `/dealerships/${id}/block`;
                    break;
                case "unblock":
                    endpoint = `/dealerships/${id}/unblock`;
                    break;
                case "resend-invite":
                    endpoint = `/dealerships/${id}/invite`;
                    break;
                case "delete":
                    endpoint = `/dealerships/${id}`;
                    method = "delete";
                    break;
            }
            await mutate({
                url: endpoint,
                method,
                values: {},
            }, {
                onSuccess: () => {
                    const actionText = {
                        reject: "has been rejected",
                        block: "has been blocked",
                        unblock: "has been unblocked",
                        "resend-invite": "activation email has been sent",
                        delete: "has been permanently deleted",
                    }[action];
                    const description = {
                        reject: "The dealership will need to update their information before they can be approved again",
                        block: "The dealership's access to the platform has been blocked. They will not be able to log in until unblocked",
                        unblock: "The dealership's access to the platform has been restored. They can now log in again",
                        "resend-invite": "A new activation email has been sent to the dealership's administrator",
                        delete: "The dealership and all associated data have been permanently deleted from the system",
                    }[action];
                    const notificationType = action === "unblock" || action === "resend-invite"
                        ? "success"
                        : "success";
                    openNotification?.({
                        type: notificationType,
                        message: `Dealership "${dealershipName}" ${actionText}`,
                        description,
                    });
                    onSuccess?.();
                    onClose();
                },
                onError: (error) => {
                    setErrorMessage(error.message || "An error occurred. Please try again.");
                },
            });
        }
        catch (error) {
            setErrorMessage("An error occurred. Please try again.");
        }
    };
    const getDialogTitle = () => {
        switch (action) {
            case "reject":
                return `Reject Dealership ${dealershipName}`;
            case "block":
                return `Block Dealership ${dealershipName}`;
            case "unblock":
                return `Unblock Dealership ${dealershipName}`;
            case "resend-invite":
                return `Resend activation link for ${dealershipName}`;
            case "delete":
                return `Delete Dealership ${dealershipName}`;
            default:
                return "";
        }
    };
    const getDialogMessage = () => {
        switch (action) {
            case "reject":
                return "The dealership will need to update their information before they can be approved again.";
            case "block":
                return "This will prevent them from accessing the platform until they are unblocked.";
            case "unblock":
                return "This will restore their access to the platform.";
            case "resend-invite":
                return "This will send a new activation email. The previous activation link will be invalidated.";
            case "delete":
                return "This action cannot be undone and will remove all associated data, including claims, connections, and history.";
            default:
                return "";
        }
    };
    const getConfirmButtonText = () => {
        switch (action) {
            case "reject":
                return "Reject";
            case "block":
                return "Block";
            case "unblock":
                return "Unblock";
            case "resend-invite":
                return "Resend";
            case "delete":
                return "Delete";
            default:
                return "Confirm";
        }
    };
    const getConfirmButtonColor = () => {
        switch (action) {
            case "reject":
            case "block":
            case "delete":
                return "error";
            case "unblock":
                return "success";
            default:
                return "primary";
        }
    };
    return (_jsxs(Dialog, { open: open, onClose: onClose, maxWidth: "sm", fullWidth: true, PaperProps: {
            sx: styles.dialog,
        }, children: [_jsxs(DialogTitle, { sx: styles.dialogTitle, children: [getDialogTitle(), _jsx(IconButton, { "aria-label": "close", onClick: onClose, sx: styles.closeButton, children: _jsx(CloseIcon, {}) })] }), _jsxs(DialogContent, { sx: styles.dialogContent, children: [errorMessage && (_jsx(Alert, { severity: "error", sx: { mb: 2 }, children: errorMessage })), _jsxs(Typography, { children: ["Are you sure you want to proceed? ", getDialogMessage()] })] }), _jsxs(DialogActions, { sx: styles.dialogActions, children: [_jsx(Button, { onClick: onClose, children: "Cancel" }), _jsx(Button, { variant: "contained", color: getConfirmButtonColor(), onClick: handleConfirm, disabled: isLoading, children: getConfirmButtonText() })] })] }));
};
