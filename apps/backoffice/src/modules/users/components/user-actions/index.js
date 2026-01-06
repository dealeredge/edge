import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import DeleteIcon from "@mui/icons-material/Delete";
import LockIcon from "@mui/icons-material/Lock";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import SendIcon from "@mui/icons-material/Send";
import { Box, IconButton, Tooltip } from "@mui/material";
import { ConfirmationDialog } from "../confirmation-dialog";
export const UserActions = ({ id, status, onSuccess, userName, }) => {
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [confirmAction, setConfirmAction] = useState("block");
    const handleConfirmAction = (action) => {
        setConfirmAction(action);
        setConfirmDialogOpen(true);
    };
    const renderActionButtons = () => {
        switch (status) {
            case "PENDING":
                return (_jsxs(_Fragment, { children: [_jsx(Tooltip, { title: "Resend invite", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("resend-invite"), sx: {
                                    color: "primary.main",
                                    "&:hover": { color: "primary.dark" },
                                }, children: _jsx(SendIcon, { fontSize: "small" }) }) }), _jsx(Tooltip, { title: "Delete user", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("delete"), sx: { color: "error.main", "&:hover": { color: "error.dark" } }, children: _jsx(DeleteIcon, { fontSize: "small" }) }) })] }));
            case "ACTIVE":
                return (_jsx(_Fragment, { children: _jsx(Tooltip, { title: "Block user", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("block"), sx: { color: "error.main", "&:hover": { color: "error.dark" } }, children: _jsx(LockIcon, { fontSize: "small" }) }) }) }));
            case "BLOCKED":
                return (_jsxs(_Fragment, { children: [_jsx(Tooltip, { title: "Unblock user", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("unblock"), sx: {
                                    color: "success.main",
                                    "&:hover": { color: "success.dark" },
                                }, children: _jsx(LockOpenIcon, { fontSize: "small" }) }) }), _jsx(Tooltip, { title: "Delete user", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("delete"), sx: { color: "error.main", "&:hover": { color: "error.dark" } }, children: _jsx(DeleteIcon, { fontSize: "small" }) }) })] }));
            case "INACTIVE":
                return (_jsx(_Fragment, { children: _jsx(Tooltip, { title: "Restore user", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("unblock"), sx: {
                                color: "success.main",
                                "&:hover": { color: "success.dark" },
                            }, children: _jsx(LockOpenIcon, { fontSize: "small" }) }) }) }));
            default:
                return null;
        }
    };
    return (_jsxs(Box, { sx: { display: "flex", gap: 1, justifyContent: "flex-end" }, children: [renderActionButtons(), _jsx(ConfirmationDialog, { id: id, open: confirmDialogOpen, onClose: () => setConfirmDialogOpen(false), onSuccess: onSuccess, userName: userName, action: confirmAction })] }));
};
