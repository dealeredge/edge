import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import LinkIcon from "@mui/icons-material/Link";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import { Box, IconButton, Tooltip } from "@mui/material";
import { ConfirmationDialog } from "../confirmation-dialog";
export const DMSActions = ({ id, isIntegrated, onSuccess, dmsName, }) => {
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [confirmAction, setConfirmAction] = useState("integrate");
    const handleConfirmAction = (action) => {
        setConfirmAction(action);
        setConfirmDialogOpen(true);
    };
    const renderActionButtons = () => {
        if (isIntegrated) {
            return (_jsx(Tooltip, { title: "Disable integration", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("unintegrate"), sx: {
                        color: "error.main",
                        "&:hover": {
                            color: "error.dark",
                        },
                    }, children: _jsx(LinkOffIcon, { fontSize: "small" }) }) }));
        }
        else {
            return (_jsx(Tooltip, { title: "Enable integration", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => handleConfirmAction("integrate"), sx: {
                        color: "success.main",
                        "&:hover": {
                            color: "success.dark",
                        },
                    }, children: _jsx(LinkIcon, { fontSize: "small" }) }) }));
        }
    };
    return (_jsxs(Box, { sx: { display: "flex", gap: 1, justifyContent: "flex-end" }, children: [renderActionButtons(), _jsx(ConfirmationDialog, { id: id, open: confirmDialogOpen, onClose: () => setConfirmDialogOpen(false), onSuccess: onSuccess, dmsName: dmsName, action: confirmAction })] }));
};
