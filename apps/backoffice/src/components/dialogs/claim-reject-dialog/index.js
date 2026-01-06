import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { ThumbDown as RejectIcon, Close as CloseIcon, } from "@mui/icons-material";
import { Dialog, DialogActions, DialogContent, DialogTitle, Button, CircularProgress, Typography, Box, TextField, IconButton, } from "@mui/material";
import { STATUS_COLORS } from "@/constants/colors";
const styles = {
    dialog: {
        borderRadius: 1,
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
    },
    dialogTitle: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        pb: 1.5,
        px: 2,
    },
    closeButton: {
        color: "text.secondary",
        "&:hover": {
            color: "text.primary",
        },
    },
    dialogContent: {
        px: 2,
        py: 2,
    },
    dialogActions: {
        px: 2,
        py: 1.5,
        gap: 1,
        justifyContent: "flex-end",
    },
    titleIcon: {
        display: "flex",
        alignItems: "center",
        gap: 1.5,
    },
};
export const ClaimRejectDialog = ({ open, onClose, onConfirm, isSubmitting, claimData, }) => {
    const [reason, setReason] = useState("");
    const handleClose = () => {
        if (!isSubmitting) {
            setReason("");
            onClose();
        }
    };
    const handleConfirm = () => {
        if (reason.trim()) {
            onConfirm(reason.trim());
        }
    };
    const isReasonValid = reason.trim().length >= 10;
    return (_jsxs(Dialog, { open: open, onClose: handleClose, maxWidth: "sm", fullWidth: true, PaperProps: {
            sx: styles.dialog,
        }, children: [_jsxs(DialogTitle, { sx: styles.dialogTitle, children: [_jsxs(Box, { sx: styles.titleIcon, children: [_jsx(RejectIcon, { sx: { color: STATUS_COLORS.REJECTED.main, fontSize: 24 } }), _jsx(Typography, { variant: "h6", component: "span", children: "Reject Claim" })] }), _jsx(IconButton, { "aria-label": "close", onClick: handleClose, sx: styles.closeButton, disabled: isSubmitting, children: _jsx(CloseIcon, {}) })] }), _jsxs(DialogContent, { sx: styles.dialogContent, children: [_jsxs(Typography, { variant: "body1", sx: { mb: 2, fontSize: "1rem", lineHeight: 1.6 }, children: ["Are you sure you want to reject this claim", claimData ? (_jsxs(_Fragment, { children: [" ", "for", " ", _jsx("strong", { children: claimData.year && claimData.model
                                            ? `${claimData.year} ${claimData.model}`
                                            : claimData.model || "this vehicle" }), claimData.r0Number ? (_jsxs(_Fragment, { children: [" ", "(", _jsxs("strong", { children: ["RO #", claimData.r0Number] }), ")"] })) : (""), claimData.oemName ? ` from ${claimData.oemName}` : ""] })) : (""), "? Please provide a clear explanation as this decision cannot be undone."] }), _jsx(TextField, { fullWidth: true, multiline: true, rows: 4, label: "Rejection reason", placeholder: "Explain why this claim cannot be approved...", value: reason, onChange: (e) => setReason(e.target.value), disabled: isSubmitting, required: true, error: reason.length > 0 && !isReasonValid, helperText: reason.length > 0 && !isReasonValid
                            ? "Please provide a detailed explanation (minimum 10 characters)"
                            : "This explanation will be sent to the dealership" })] }), _jsxs(DialogActions, { sx: styles.dialogActions, children: [_jsx(Button, { onClick: handleClose, disabled: isSubmitting, color: "inherit", children: "Cancel" }), _jsx(Button, { onClick: handleConfirm, disabled: isSubmitting || !isReasonValid, variant: "contained", sx: {
                            backgroundColor: STATUS_COLORS.REJECTED.main,
                            "&:hover": {
                                backgroundColor: STATUS_COLORS.REJECTED.main,
                                filter: "brightness(0.9)",
                            },
                        }, startIcon: isSubmitting ? _jsx(CircularProgress, { size: 16 }) : _jsx(RejectIcon, {}), children: isSubmitting ? "Rejecting..." : "Reject Claim" })] })] }));
};
