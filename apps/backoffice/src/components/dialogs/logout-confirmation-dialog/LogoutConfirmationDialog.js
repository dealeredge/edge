import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import LogoutIcon from "@mui/icons-material/Logout";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, Typography, Alert, Box, } from "@mui/material";
import { useTranslate } from "@refinedev/core";
import { styles } from "./styles";
export const LogoutConfirmationDialog = ({ open, onClose, onConfirm, isLoading = false, }) => {
    const t = useTranslate();
    const [errorMessage, setErrorMessage] = useState(null);
    const handleConfirm = () => {
        try {
            setErrorMessage(null);
            onConfirm();
        }
        catch (error) {
            setErrorMessage("An error occurred while logging out. Please try again.");
        }
    };
    const handleClose = () => {
        if (!isLoading) {
            setErrorMessage(null);
            onClose();
        }
    };
    return (_jsxs(Dialog, { open: open, onClose: handleClose, maxWidth: "sm", fullWidth: true, PaperProps: { sx: styles.dialog }, children: [_jsxs(DialogTitle, { sx: styles.dialogTitle, children: [_jsxs(Box, { sx: styles.titleContainer, children: [_jsx(LogoutIcon, { sx: styles.titleIcon }), t("dialogs.logout.title", "Confirm Logout")] }), _jsx(IconButton, { "aria-label": "close", onClick: handleClose, sx: styles.closeButton, disabled: isLoading, children: _jsx(CloseIcon, {}) })] }), _jsxs(DialogContent, { sx: styles.dialogContent, children: [errorMessage && (_jsx(Alert, { severity: "error", sx: { mb: 2 }, children: errorMessage })), _jsx(Typography, { variant: "body1", sx: styles.message, children: t("dialogs.logout.message", "Are you sure you want to log out? This will end your current session and clear all stored preferences for security.") })] }), _jsxs(DialogActions, { sx: styles.dialogActions, children: [_jsx(Button, { onClick: handleClose, disabled: isLoading, children: t("buttons.cancel", "Cancel") }), _jsx(Button, { variant: "contained", color: "error", onClick: handleConfirm, disabled: isLoading, startIcon: _jsx(LogoutIcon, {}), children: t("buttons.logout", "Logout") })] })] }));
};
