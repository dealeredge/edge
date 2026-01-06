import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Sync as SyncIcon, Warning as WarningIcon, Close as CloseIcon, } from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, IconButton, CircularProgress, } from "@mui/material";
export const ClaimSyncDialog = ({ open, onClose, onConfirm, isLoading = false, claimData, }) => {
    if (!claimData)
        return null;
    const canSync = new Date().getTime() - new Date(claimData.updatedAt).getTime() >=
        2 * 60 * 1000;
    const handleClose = () => {
        if (!isLoading) {
            onClose();
        }
    };
    const handleConfirm = () => {
        onConfirm();
    };
    return (_jsxs(Dialog, { open: open, onClose: handleClose, maxWidth: "sm", fullWidth: true, PaperProps: {
            sx: {
                borderRadius: 3,
                boxShadow: "0px 8px 32px rgba(0, 0, 0, 0.12)",
            },
        }, children: [_jsxs(DialogTitle, { sx: {
                    pb: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                }, children: [_jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [_jsx(WarningIcon, { color: "primary", sx: { fontSize: 24 } }), _jsx(Typography, { variant: "h6", component: "span", children: "Sync Claim" })] }), _jsx(IconButton, { "aria-label": "close", onClick: handleClose, sx: {
                            position: "absolute",
                            right: 8,
                            top: 8,
                            color: (theme) => theme.palette.grey[500],
                        }, disabled: isLoading, children: _jsx(CloseIcon, {}) })] }), _jsxs(DialogContent, { sx: { pt: 1, pb: 2 }, children: [_jsxs(Typography, { variant: "body1", sx: { mb: 1, fontSize: "1rem", lineHeight: 1.6 }, children: ["Are you sure you want to sync this claim", claimData ? (_jsxs(_Fragment, { children: [" ", "for", " ", _jsx("strong", { children: claimData.year && claimData.model
                                            ? `${claimData.year} ${claimData.model}`
                                            : claimData.model || "this vehicle" }), claimData.r0Number ? (_jsxs(_Fragment, { children: [" ", "(", _jsxs("strong", { children: ["RO #", claimData.r0Number] }), ")"] })) : (""), claimData.oemName ? ` with ${claimData.oemName}` : ""] })) : (""), "? This will sync with your DMS to fetch the latest RO information and update the claim if changes are detected."] }), !canSync && (_jsx(Typography, { variant: "body2", color: "warning.main", sx: { mt: 2 }, children: "\u26A0\uFE0F Claims can only be synced once every 2 minutes. Please wait before syncing again." }))] }), _jsxs(DialogActions, { sx: { px: 3, pb: 3, pt: 0 }, children: [_jsx(Button, { onClick: handleClose, disabled: isLoading, color: "inherit", children: "Cancel" }), _jsx(Button, { variant: "contained", onClick: handleConfirm, disabled: isLoading || !canSync, color: "primary", startIcon: isLoading ? _jsx(CircularProgress, { size: 16 }) : _jsx(SyncIcon, {}), children: isLoading ? "Syncing..." : "Sync Claim" })] })] }));
};
