import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import EditIcon from "@mui/icons-material/Edit";
import LinkIcon from "@mui/icons-material/Link";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import { Box, IconButton, Tooltip } from "@mui/material";
import { ConfirmationDialog } from "../confirmation-dialog";
import { EditDialog } from "../edit-dialog";
export const OEMBrandActions = ({ id, isIntegrated, onSuccess, oemBrandName, oemBrandData, }) => {
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [confirmAction, setConfirmAction] = useState("integrate");
    const handleConfirmAction = (action) => {
        setConfirmAction(action);
        setConfirmDialogOpen(true);
    };
    const renderActionButtons = () => {
        return (_jsxs(_Fragment, { children: [_jsx(Tooltip, { title: "Edit OEM brand", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => setEditDialogOpen(true), children: _jsx(EditIcon, { fontSize: "small" }) }) }), isIntegrated ? (_jsx(Tooltip, { title: "Disable integration", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("unintegrate"), sx: {
                            color: "error.main",
                            "&:hover": {
                                color: "error.dark",
                            },
                        }, children: _jsx(LinkOffIcon, { fontSize: "small" }) }) })) : (_jsx(Tooltip, { title: "Enable integration", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("integrate"), sx: {
                            color: "success.main",
                            "&:hover": {
                                color: "success.dark",
                            },
                        }, children: _jsx(LinkIcon, { fontSize: "small" }) }) }))] }));
    };
    return (_jsxs(Box, { sx: { display: "flex", gap: 1, justifyContent: "flex-end" }, children: [renderActionButtons(), _jsx(ConfirmationDialog, { id: id, open: confirmDialogOpen, onClose: () => setConfirmDialogOpen(false), onSuccess: onSuccess, oemBrandName: oemBrandName, action: confirmAction }), _jsx(EditDialog, { open: editDialogOpen, onClose: () => setEditDialogOpen(false), onSuccess: onSuccess, initialValues: oemBrandData })] }));
};
