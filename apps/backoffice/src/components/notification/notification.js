import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloseIcon from "@mui/icons-material/Close";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { styles } from "./styles";
export const Notification = ({ title, message, onClose, }) => {
    return (_jsx(Box, { sx: styles.container, children: _jsxs(Box, { sx: styles.notification, children: [_jsx(Box, { sx: styles.iconWrapper, children: _jsx(CheckCircleIcon, {}) }), _jsxs(Box, { sx: styles.content, children: [_jsx(Typography, { variant: "subtitle1", sx: styles.title, children: title }), _jsx(Typography, { variant: "body2", sx: styles.message, children: message })] }), _jsx(IconButton, { onClick: onClose, sx: styles.closeButton, children: _jsx(CloseIcon, { fontSize: "small" }) })] }) }));
};
export const UndoableNotification = ({ closeToast, cancelMutation, message, }) => {
    return (_jsxs(Box, { sx: styles.undoableNotification, children: [_jsx(Typography, { variant: "body2", sx: styles.message, children: message }), _jsx(Button, { variant: "text", size: "small", onClick: () => {
                    cancelMutation?.();
                    closeToast?.();
                }, sx: styles.undoButton, children: "Undo" })] }));
};
