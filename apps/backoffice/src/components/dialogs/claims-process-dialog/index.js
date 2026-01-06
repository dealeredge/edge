import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Sync as SyncIcon, Warning as WarningIcon, Close as CloseIcon, Error as ErrorIcon, } from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, IconButton, CircularProgress, Alert, } from "@mui/material";
export const ClaimsProcessDialog = ({ open, onClose, onConfirm, isLoading = false, progress = 0, isPolling = false, timeRemaining = 0, estimatedCompletion, hasActiveJobs = false, pollingError, }) => {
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
                }, children: [_jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [_jsx(WarningIcon, { color: "warning", sx: { fontSize: 24 } }), _jsx(Typography, { variant: "h6", component: "span", children: "Sync All Claims" })] }), _jsx(IconButton, { "aria-label": "close", onClick: handleClose, sx: {
                            position: "absolute",
                            right: 8,
                            top: 8,
                            color: (theme) => theme.palette.grey[500],
                        }, disabled: isLoading, children: _jsx(CloseIcon, {}) })] }), _jsxs(DialogContent, { sx: { pt: 1, pb: 2 }, children: [_jsx(Typography, { variant: "body1", sx: { mb: 2, fontSize: "1rem", lineHeight: 1.6 }, children: "Are you sure you want to trigger manual sync for all claims across all dealerships?" }), _jsxs(Alert, { severity: "warning", sx: { mb: 2 }, children: [_jsx(Typography, { variant: "body2", sx: { fontWeight: 500 }, children: "This action will:" }), _jsxs(Typography, { variant: "body2", component: "ul", sx: { mt: 1, pl: 2 }, children: [_jsx("li", { children: "Sync claims from all active dealerships" }), _jsx("li", { children: "Analyze the last 60 days of claims data" }), _jsx("li", { children: "Queue background jobs that may take several minutes to complete" }), _jsx("li", { children: "Sync with external systems and update claim statuses" })] })] }), _jsxs(Typography, { variant: "body2", color: "text.secondary", children: ["This is a system-wide operation that should only be used when automatic sync needs to be manually triggered.", isPolling || hasActiveJobs
                                ? " The sync is currently running in the background."
                                : " The sync will run in the background and you will be notified when jobs are queued successfully."] }), pollingError && (_jsx(Alert, { severity: "error", sx: { mt: 2, fontSize: "0.875rem" }, children: _jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 0.5 }, children: [_jsx(ErrorIcon, { sx: { fontSize: 16 } }), _jsx(Typography, { variant: "body2", children: pollingError })] }) }))] }), _jsxs(DialogActions, { sx: { px: 3, pb: 3, pt: 0 }, children: [_jsx(Button, { onClick: handleClose, disabled: isLoading && !isPolling, color: "inherit", children: isPolling || hasActiveJobs ? "Close" : "Cancel" }), _jsx(Button, { variant: "contained", onClick: handleConfirm, disabled: isLoading || isPolling || hasActiveJobs, color: "primary", startIcon: isLoading || isPolling || hasActiveJobs ? (_jsx(CircularProgress, { size: 16 })) : (_jsx(SyncIcon, {})), children: isPolling || hasActiveJobs
                            ? "Processing..."
                            : isLoading
                                ? "Starting..."
                                : "Sync All Claims" })] })] }));
};
