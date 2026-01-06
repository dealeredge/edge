import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import CloseIcon from "@mui/icons-material/Close";
import InfoIcon from "@mui/icons-material/Info";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, Typography, Box, } from "@mui/material";
import packageJson from "../../../../package.json";
import { styles } from "./styles";
export const VersionInfoDialog = ({ open, onClose, }) => {
    const versionFeatures = [
        "Dashboard and analytics",
        "Vehicle management system",
        "Customer management",
        "Sales tracking",
        "Inventory management",
        "User authentication & authorization",
        "Reports and data export",
    ];
    return (_jsxs(Dialog, { open: open, onClose: onClose, maxWidth: "sm", fullWidth: true, PaperProps: {
            sx: {
                borderRadius: 3,
                boxShadow: "0px 8px 32px rgba(0, 0, 0, 0.12)",
            },
        }, children: [_jsxs(DialogTitle, { sx: {
                    pb: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                }, children: [_jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [_jsx(InfoIcon, { color: "primary", sx: { fontSize: 24 } }), _jsx(Typography, { variant: "h6", component: "span", children: "About this version" })] }), _jsx(IconButton, { "aria-label": "close", onClick: onClose, sx: {
                            position: "absolute",
                            right: 8,
                            top: 8,
                            color: (theme) => theme.palette.grey[500],
                        }, children: _jsx(CloseIcon, {}) })] }), _jsxs(DialogContent, { sx: styles.dialogContent, children: [_jsxs(Typography, { variant: "body1", sx: styles.description, children: [_jsxs("strong", { children: ["DealerEdge v", packageJson.version] }), " includes the following features and fixes:"] }), _jsxs(Box, { sx: styles.versionInfo, children: [_jsx(Typography, { variant: "subtitle2", sx: styles.versionLabel, children: "Application Version" }), _jsxs(Typography, { variant: "body2", sx: styles.versionValue, children: ["v", packageJson.version] }), _jsxs(Typography, { variant: "caption", sx: styles.buildInfo, children: ["Build: ", import.meta.env.MODE || "development"] })] }), _jsx(Box, { sx: styles.featuresContainer, children: versionFeatures.map((feature, index) => (_jsxs(Typography, { variant: "body2", sx: styles.featureItem, children: ["\u2022 ", feature] }, index))) })] }), _jsx(DialogActions, { sx: styles.dialogActions, children: _jsx(Button, { onClick: onClose, color: "inherit", children: "Close" }) })] }));
};
