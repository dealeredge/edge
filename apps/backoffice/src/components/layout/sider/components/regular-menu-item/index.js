import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import ListOutlined from "@mui/icons-material/ListOutlined";
import Box from "@mui/material/Box";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Tooltip from "@mui/material/Tooltip";
import { CanAccess } from "@refinedev/core";
import { styles } from "../../styles";
import { getIconStyles, getMenuItemStyles } from "../../utils";
export const RegularMenuItem = ({ menuItem, isSelected, isCollapsed, onItemClick, Link, }) => {
    const { icon, label, name, key } = menuItem;
    const itemKey = key || "/";
    return (_jsx(CanAccess, { resource: name, action: "list", params: { resource: menuItem }, children: _jsx(Tooltip, { title: label ?? name, placement: "right", disableHoverListener: !isCollapsed, arrow: true, children: _jsx(Box, { children: _jsx(Link, { to: itemKey, style: {
                        textDecoration: "none",
                        color: "inherit",
                        display: "block",
                        width: "100%",
                    }, children: _jsxs(ListItemButton, { selected: isSelected, onClick: onItemClick, sx: getMenuItemStyles(isSelected), children: [_jsx(ListItemIcon, { sx: getIconStyles(isCollapsed), children: icon ?? _jsx(ListOutlined, {}) }), _jsx(ListItemText, { primary: label, slotProps: {
                                    primary: styles.menuItemText,
                                } })] }) }) }) }) }, itemKey));
};
