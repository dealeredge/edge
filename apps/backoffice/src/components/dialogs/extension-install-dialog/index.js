import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { Extension as ExtensionIcon, Download as DownloadIcon, Refresh as RefreshIcon, CheckCircle as CheckCircleIcon, Close as CloseIcon, } from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, CircularProgress, Alert, IconButton, } from "@mui/material";
import { getBrowserType, getInstallationInstructions, openExtensionStore, checkExtensionWithRetry, } from "@/utils/extension-utils";
import { styles } from "./styles";
export const ExtensionInstallDialog = ({ open, onClose, onExtensionReady, claimData, }) => {
    const [isChecking, setIsChecking] = useState(false);
    const [extensionInstalled, setExtensionInstalled] = useState(false);
    const [checkAttempts, setCheckAttempts] = useState(0);
    const browserType = getBrowserType();
    const browserName = {
        chrome: "Chrome",
        firefox: "Firefox",
        edge: "Microsoft Edge",
        unknown: "Browser",
    }[browserType];
    const instructions = getInstallationInstructions();
    const handleInstallClick = () => {
        openExtensionStore();
        // Start checking for extension after a delay
        setTimeout(() => {
            handleCheckExtension();
        }, 3000);
    };
    const handleCheckExtension = async () => {
        setIsChecking(true);
        setCheckAttempts((prev) => prev + 1);
        try {
            const isInstalled = await checkExtensionWithRetry(3, 1500);
            if (isInstalled) {
                setExtensionInstalled(true);
                setTimeout(() => {
                    onExtensionReady();
                    onClose();
                }, 1500);
            }
            else {
                // Show message if multiple attempts failed
                if (checkAttempts >= 2) {
                    // Extension still not detected after multiple checks
                }
            }
        }
        catch (error) {
            console.error("Error checking extension:", error);
        }
        finally {
            setIsChecking(false);
        }
    };
    const handleClose = () => {
        setExtensionInstalled(false);
        setCheckAttempts(0);
        onClose();
    };
    // Reset state when dialog opens
    useEffect(() => {
        if (open) {
            setExtensionInstalled(false);
            setCheckAttempts(0);
            setIsChecking(false);
        }
    }, [open]);
    return (_jsxs(Dialog, { open: open, onClose: handleClose, maxWidth: "sm", fullWidth: true, PaperProps: {
            sx: styles.dialog,
        }, children: [_jsxs(DialogTitle, { sx: styles.dialogTitle, children: [_jsxs(Box, { sx: styles.titleIcon, children: [_jsx(ExtensionIcon, { color: "primary", sx: { fontSize: 24 } }), _jsx(Typography, { variant: "h6", component: "span", children: "Extension Required" })] }), _jsx(IconButton, { "aria-label": "close", onClick: handleClose, sx: styles.closeButton, children: _jsx(CloseIcon, {}) })] }), _jsx(DialogContent, { sx: styles.dialogContent, children: !extensionInstalled ? (_jsxs(_Fragment, { children: [checkAttempts === 0 && (_jsxs(_Fragment, { children: [_jsx(Typography, { variant: "body1", sx: { mb: 1 }, children: "To send claims directly from DealerEdge, you need to install our browser extension." }), _jsx(Alert, { severity: "info", sx: { mb: 1 }, children: _jsxs(Typography, { variant: "body2", children: [_jsx("strong", { children: "Installation Steps:" }), _jsx("br", {}), instructions] }) })] })), checkAttempts > 0 && !isChecking && (_jsx(Alert, { severity: checkAttempts >= 3 ? "warning" : "info", sx: { mb: 1 }, children: checkAttempts >= 3
                                ? "Extension not detected yet. Make sure you've installed it and refreshed the page if needed."
                                : "Extension not detected. After installation, click 'Check Again' or refresh the page." })), isChecking && (_jsxs(Box, { sx: styles.checkingContainer, children: [_jsx(CircularProgress, { size: 20 }), _jsx(Typography, { variant: "body2", color: "text.secondary", children: "Checking for extension..." })] }))] })) : (_jsxs(Box, { sx: styles.statusContainer, children: [_jsx(CheckCircleIcon, { color: "success", sx: { fontSize: 48 } }), _jsx(Typography, { variant: "h6", color: "success.main", children: "Extension Installed!" }), _jsx(Typography, { variant: "body2", color: "text.secondary", children: "The extension is now ready. Proceeding to send the claim..." })] })) }), _jsx(DialogActions, { sx: styles.dialogActions, children: !extensionInstalled ? (_jsxs(_Fragment, { children: [_jsx(Button, { onClick: handleClose, disabled: isChecking, children: "Cancel" }), checkAttempts === 0 ? (_jsx(Button, { variant: "contained", onClick: handleInstallClick, startIcon: _jsx(DownloadIcon, {}), disabled: isChecking, children: "Install Extension" })) : (_jsx(Button, { variant: "contained", onClick: handleCheckExtension, startIcon: isChecking ? _jsx(CircularProgress, { size: 16 }) : _jsx(RefreshIcon, {}), disabled: isChecking, children: isChecking ? "Checking..." : "Check Again" }))] })) : (_jsx(Button, { variant: "contained", onClick: () => {
                        onExtensionReady();
                        onClose();
                    }, startIcon: _jsx(CheckCircleIcon, {}), children: "Continue" })) })] }));
};
