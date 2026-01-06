import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { Apps } from "@mui/icons-material";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Tooltip from "@mui/material/Tooltip";
import packageJson from "../../../../../../package.json";
import { VersionInfoDialog } from "../../../../dialogs/version-info-dialog";
import { styles } from "../../styles";
import { getIconStyles } from "../../utils";
export const VersionIndicator = ({ isCollapsed, }) => {
    const [dialogOpen, setDialogOpen] = useState(false);
    const versionText = `v${packageJson.version}`;
    const handleClick = () => {
        setDialogOpen(true);
    };
    const handleClose = () => {
        setDialogOpen(false);
    };
    return (_jsxs(_Fragment, { children: [_jsx(Tooltip, { title: isCollapsed ? "Click to view version info" : versionText, placement: "right", disableHoverListener: !isCollapsed, arrow: true, children: _jsxs(ListItemButton, { onClick: handleClick, sx: [
                        styles.menuItemButton,
                        styles.menuItemButtonRegular,
                        styles.defaultMenuItem,
                        {
                            cursor: "pointer",
                            "&:hover": {
                                backgroundColor: "action.hover",
                            },
                        },
                    ], children: [_jsx(ListItemIcon, { sx: getIconStyles(isCollapsed), children: _jsx(Apps, {}) }), _jsx(ListItemText, { primary: versionText, slotProps: {
                                primary: styles.menuItemText,
                            } })] }) }), _jsx(VersionInfoDialog, { open: dialogOpen, onClose: handleClose })] }));
};
