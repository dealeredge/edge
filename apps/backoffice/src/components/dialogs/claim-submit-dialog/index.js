import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Warning as WarningIcon, Close as CloseIcon, } from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, IconButton, CircularProgress, } from "@mui/material";
import { styles } from "./styles";
export const ClaimSubmitDialog = ({ open, onClose, onConfirm, isSubmitting = false, isAdminMode = false, claimData, }) => {
    const handleClose = () => {
        if (!isSubmitting) {
            onClose();
        }
    };
    const handleConfirm = () => {
        onConfirm();
    };
    return (_jsxs(Dialog, { open: open, onClose: handleClose, maxWidth: "sm", fullWidth: true, PaperProps: {
            sx: styles.dialog,
        }, children: [_jsxs(DialogTitle, { sx: styles.dialogTitle, children: [_jsxs(Box, { sx: styles.titleIcon, children: [_jsx(WarningIcon, { color: "warning", sx: { fontSize: 24 } }), _jsx(Typography, { variant: "h6", component: "span", children: "Submit Claim" })] }), _jsx(IconButton, { "aria-label": "close", onClick: handleClose, sx: styles.closeButton, disabled: isSubmitting, children: _jsx(CloseIcon, {}) })] }), _jsx(DialogContent, { sx: styles.dialogContent, children: _jsxs(Typography, { variant: "body1", sx: { mb: 1, fontSize: "1rem", lineHeight: 1.6 }, children: ["Are you sure you want to ", isAdminMode ? "send" : "submit", " this claim", claimData ? (_jsxs(_Fragment, { children: [" ", "for", " ", _jsx("strong", { children: claimData.year && claimData.model
                                        ? `${claimData.year} ${claimData.model}`
                                        : claimData.model || "this vehicle" }), claimData.r0Number ? (_jsxs(_Fragment, { children: [" ", "(", _jsxs("strong", { children: ["RO #", claimData.r0Number] }), ")"] })) : (""), claimData.oemName ? ` to ${claimData.oemName}` : ""] })) : (""), "?", " ", isAdminMode ? (_jsxs(_Fragment, { children: ["The extension will open the ", claimData?.oemName || "OEM", " portal in a new window and automatically submit the claim. Please ensure you are logged in to the portal."] })) : (_jsx(_Fragment, { children: "Once submitted, the claim will be ready to be sent by DealerEdge staff and no further edits will be allowed." }))] }) }), _jsxs(DialogActions, { sx: styles.dialogActions, children: [_jsx(Button, { onClick: handleClose, disabled: isSubmitting, color: "inherit", children: "Cancel" }), _jsx(Button, { variant: "contained", onClick: handleConfirm, disabled: isSubmitting, color: "warning", startIcon: isSubmitting ? _jsx(CircularProgress, { size: 16 }) : _jsx(WarningIcon, {}), children: isSubmitting
                            ? isAdminMode
                                ? "Sending..."
                                : "Submitting..."
                            : isAdminMode
                                ? "Send Claim"
                                : "Submit Claim" })] })] }));
};
