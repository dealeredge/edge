import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// ConfirmationDialog component for OEM Connections module. Used to confirm delete actions.
import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button, } from "@mui/material";
import { styles } from "./styles";
export const ConfirmationDialog = ({ open, onClose, onConfirm, loading = false, message = "Are you sure you want to delete this OEM connection? This action cannot be undone.", }) => (_jsxs(Dialog, { open: open, onClose: onClose, fullWidth: true, maxWidth: "xs", children: [_jsx(DialogTitle, { sx: styles.title, children: "Delete OEM Connection" }), _jsx(DialogContent, { children: _jsx(DialogContentText, { children: message }) }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: onClose, color: "secondary", disabled: loading, children: "Cancel" }), _jsx(Button, { onClick: onConfirm, color: "error", variant: "contained", disabled: loading, children: "Delete" })] })] }));
export * from "./index";
