import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { ThumbUp as ApproveIcon, Close as CloseIcon, } from "@mui/icons-material";
import { Dialog, DialogActions, DialogContent, DialogTitle, Button, CircularProgress, Typography, Box, IconButton, } from "@mui/material";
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
export const ClaimApproveDialog = ({ open, onClose, onConfirm, isSubmitting, claimData, }) => {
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
        }, children: [_jsxs(DialogTitle, { sx: styles.dialogTitle, children: [_jsxs(Box, { sx: styles.titleIcon, children: [_jsx(ApproveIcon, { sx: { color: STATUS_COLORS.APPROVED.main, fontSize: 24 } }), _jsx(Typography, { variant: "h6", component: "span", children: "Approve Claim" })] }), _jsx(IconButton, { "aria-label": "close", onClick: handleClose, sx: styles.closeButton, disabled: isSubmitting, children: _jsx(CloseIcon, {}) })] }), _jsx(DialogContent, { sx: styles.dialogContent, children: _jsxs(Typography, { variant: "body1", sx: { mb: 1, fontSize: "1rem", lineHeight: 1.6 }, children: ["Are you sure you want to approve this claim", claimData ? (_jsxs(_Fragment, { children: [" ", "for", " ", _jsx("strong", { children: claimData.year && claimData.model
                                        ? `${claimData.year} ${claimData.model}`
                                        : claimData.model || "this vehicle" }), claimData.r0Number ? (_jsxs(_Fragment, { children: [" ", "(", _jsxs("strong", { children: ["RO #", claimData.r0Number] }), ")"] })) : (""), claimData.oemName ? ` from ${claimData.oemName}` : ""] })) : (""), "? Once approved, the dealership will receive immediate confirmation and this decision cannot be undone."] }) }), _jsxs(DialogActions, { sx: styles.dialogActions, children: [_jsx(Button, { onClick: handleClose, disabled: isSubmitting, color: "inherit", children: "Cancel" }), _jsx(Button, { variant: "contained", onClick: handleConfirm, disabled: isSubmitting, sx: {
                            backgroundColor: STATUS_COLORS.APPROVED.main,
                            "&:hover": {
                                backgroundColor: STATUS_COLORS.APPROVED.main,
                                filter: "brightness(0.9)",
                            },
                        }, startIcon: isSubmitting ? _jsx(CircularProgress, { size: 16 }) : _jsx(ApproveIcon, {}), children: isSubmitting ? "Approving..." : "Approve Claim" })] })] }));
};
