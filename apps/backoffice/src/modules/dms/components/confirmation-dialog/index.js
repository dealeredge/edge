import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, Typography, Alert, } from "@mui/material";
import { useCustomMutation, useNotification } from "@refinedev/core";
import { styles } from "./styles";
export const ConfirmationDialog = ({ id, open, onClose, onSuccess, dmsName, action, }) => {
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
            const endpoint = action === "integrate"
                ? `/dms/${id}/integrate`
                : `/dms/${id}/unintegrate`;
            await mutate({
                url: endpoint,
                method: "post",
                values: {},
            }, {
                onSuccess: () => {
                    const actionText = action === "integrate"
                        ? "has been marked as integrated"
                        : "integration has been disabled";
                    const description = action === "integrate"
                        ? "The DMS can now sync data for dealerships using it"
                        : "The DMS can no longer sync data for dealerships";
                    openNotification?.({
                        type: "success",
                        message: `DMS "${dmsName}" ${actionText}`,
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
        return action === "integrate"
            ? `Enable Integration for ${dmsName}`
            : `Disable Integration for ${dmsName}`;
    };
    const getDialogMessage = () => {
        return action === "integrate"
            ? "Enabling integration for this DMS will allow the platform to sync data for dealerships using it. Do you want to continue?"
            : "Disabling integration for this DMS will prevent the platform from syncing data for dealerships using it. Do you want to continue?";
    };
    const getConfirmButtonText = () => {
        return action === "integrate"
            ? "Enable Integration"
            : "Disable Integration";
    };
    const getConfirmButtonColor = () => {
        return action === "integrate" ? "success" : "error";
    };
    return (_jsxs(Dialog, { open: open, onClose: onClose, maxWidth: "sm", fullWidth: true, PaperProps: {
            sx: styles.dialog,
        }, children: [_jsxs(DialogTitle, { sx: styles.dialogTitle, children: [getDialogTitle(), _jsx(IconButton, { "aria-label": "close", onClick: onClose, sx: styles.closeButton, children: _jsx(CloseIcon, {}) })] }), _jsxs(DialogContent, { sx: styles.dialogContent, children: [errorMessage && (_jsx(Alert, { severity: "error", sx: { mb: 2 }, children: errorMessage })), _jsx(Typography, { children: getDialogMessage() })] }), _jsxs(DialogActions, { sx: styles.dialogActions, children: [_jsx(Button, { onClick: onClose, children: "Cancel" }), _jsx(Button, { variant: "contained", color: getConfirmButtonColor(), onClick: handleConfirm, disabled: isLoading, children: getConfirmButtonText() })] })] }));
};
