import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import CancelIcon from "@mui/icons-material/Cancel";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import LockIcon from "@mui/icons-material/Lock";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import SendIcon from "@mui/icons-material/Send";
import { Box, IconButton, Tooltip } from "@mui/material";
import { ApproveDialog } from "../approve-dialog";
import { ConfirmationDialog } from "../confirmation-dialog";
import { EditDialog } from "../edit-dialog";
export const DealershipActions = ({ id, status, onSuccess, dealershipName, }) => {
    const [approveDialogOpen, setApproveDialogOpen] = useState(false);
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [confirmAction, setConfirmAction] = useState("reject");
    const handleConfirmAction = (action) => {
        setConfirmAction(action);
        setConfirmDialogOpen(true);
    };
    const handleEditClose = () => {
        setEditDialogOpen(false);
    };
    const renderActionButtons = () => {
        switch (status) {
            case "PENDING_APPROVAL":
                return (_jsxs(_Fragment, { children: [_jsx(Tooltip, { title: "Approve dealership", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => setApproveDialogOpen(true), sx: {
                                    color: "success.main",
                                    "&:hover": {
                                        color: "success.dark",
                                    },
                                }, children: _jsx(CheckCircleIcon, { fontSize: "small" }) }) }), _jsx(Tooltip, { title: "Reject dealership", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("reject"), sx: {
                                    color: "error.main",
                                    "&:hover": {
                                        color: "error.dark",
                                    },
                                }, children: _jsx(CancelIcon, { fontSize: "small" }) }) })] }));
            case "REJECTED":
                return (_jsxs(_Fragment, { children: [_jsx(Tooltip, { title: "Edit dealership", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => setEditDialogOpen(true), sx: {
                                    color: "text.secondary",
                                    "&:hover": {
                                        color: "primary.main",
                                    },
                                }, children: _jsx(EditIcon, { fontSize: "small" }) }) }), _jsx(Tooltip, { title: "Approve dealership", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => setApproveDialogOpen(true), sx: {
                                    color: "success.main",
                                    "&:hover": {
                                        color: "success.dark",
                                    },
                                }, children: _jsx(CheckCircleIcon, { fontSize: "small" }) }) }), _jsx(Tooltip, { title: "Delete dealership", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("delete"), sx: {
                                    color: "error.main",
                                    "&:hover": {
                                        color: "error.dark",
                                    },
                                }, children: _jsx(DeleteIcon, { fontSize: "small" }) }) })] }));
            case "APPROVED":
                return (_jsxs(_Fragment, { children: [_jsx(Tooltip, { title: "Edit dealership", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => setEditDialogOpen(true), sx: {
                                    color: "text.secondary",
                                    "&:hover": {
                                        color: "primary.main",
                                    },
                                }, children: _jsx(EditIcon, { fontSize: "small" }) }) }), _jsx(Tooltip, { title: "Block dealership", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("block"), sx: {
                                    color: "error.main",
                                    "&:hover": {
                                        color: "error.dark",
                                    },
                                }, children: _jsx(LockIcon, { fontSize: "small" }) }) }), _jsx(Tooltip, { title: "Resend activation email", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("resend-invite"), sx: {
                                    color: "primary.main",
                                    "&:hover": {
                                        color: "primary.dark",
                                    },
                                }, children: _jsx(SendIcon, { fontSize: "small" }) }) })] }));
            case "BLOCKED":
                return (_jsxs(_Fragment, { children: [_jsx(Tooltip, { title: "Edit dealership", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => setEditDialogOpen(true), sx: {
                                    color: "text.secondary",
                                    "&:hover": {
                                        color: "primary.main",
                                    },
                                }, children: _jsx(EditIcon, { fontSize: "small" }) }) }), _jsx(Tooltip, { title: "Unblock dealership", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("unblock"), sx: {
                                    color: "success.main",
                                    "&:hover": {
                                        color: "success.dark",
                                    },
                                }, children: _jsx(LockOpenIcon, { fontSize: "small" }) }) }), _jsx(Tooltip, { title: "Delete dealership", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("delete"), sx: {
                                    color: "error.main",
                                    "&:hover": {
                                        color: "error.dark",
                                    },
                                }, children: _jsx(DeleteIcon, { fontSize: "small" }) }) })] }));
            default:
                return null;
        }
    };
    return (_jsxs(Box, { sx: { display: "flex", gap: 1, justifyContent: "flex-end" }, children: [renderActionButtons(), _jsx(ApproveDialog, { id: id, open: approveDialogOpen, onClose: () => setApproveDialogOpen(false), onSuccess: onSuccess, dealershipName: dealershipName }), _jsx(ConfirmationDialog, { id: id, open: confirmDialogOpen, onClose: () => setConfirmDialogOpen(false), onSuccess: onSuccess, dealershipName: dealershipName, action: confirmAction }), _jsx(EditDialog, { open: editDialogOpen, onClose: handleEditClose, onSuccess: () => {
                    handleEditClose();
                    onSuccess?.();
                }, dealershipId: id })] }));
};
