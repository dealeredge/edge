import { jsx as _jsx } from "react/jsx-runtime";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import { UndoableNotification } from "./notification";
import { toast } from "react-toastify";
const NotificationContent = ({ type, message, }) => {
    return (_jsx(Box, { sx: { width: "100%", minWidth: "300px" }, children: _jsx(Alert, { variant: "standard", severity: type, sx: {
                width: "100%",
                "& .MuiAlert-message": {
                    width: "100%",
                    textAlign: "right",
                },
                "& .MuiAlert-icon": {
                    padding: "7px 0",
                },
            }, children: message }) }));
};
export const toastNotificationProvider = {
    open: ({ message, key, type, cancelMutation, undoableTimeout }) => {
        const toastType = type === "progress" ? "info" : type;
        const toastId = key || String(Date.now());
        if (type === "progress") {
            if (toast.isActive(toastId)) {
                toast.update(toastId, {
                    progress: undoableTimeout && (undoableTimeout / 10) * 2,
                    render: (_jsx(UndoableNotification, { message: message, cancelMutation: cancelMutation })),
                    type: "default",
                    className: "progress-toast",
                    position: "bottom-right",
                });
            }
            else {
                toast(_jsx(UndoableNotification, { message: message, cancelMutation: cancelMutation }), {
                    toastId,
                    updateId: toastId,
                    closeOnClick: false,
                    closeButton: false,
                    autoClose: false,
                    progress: undoableTimeout && (undoableTimeout / 10) * 2,
                    className: "progress-toast",
                    position: "bottom-right",
                });
            }
        }
        else {
            const content = (_jsx(NotificationContent, { type: toastType, message: message }));
            if (toast.isActive(toastId)) {
                toast.update(toastId, {
                    render: content,
                    type: toastType,
                    className: `${toastType}-toast`,
                    position: "bottom-right",
                });
            }
            else {
                toast(content, {
                    toastId,
                    type: toastType,
                    position: "bottom-right",
                    autoClose: 3000,
                    hideProgressBar: true,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    className: `${toastType}-toast`,
                });
            }
        }
    },
    close: (key) => {
        if (key) {
            toast.dismiss(key);
        }
    },
};
