import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Dashboard from "@mui/icons-material/Dashboard";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Tooltip from "@mui/material/Tooltip";
import { CanAccess } from "@refinedev/core";
import { styles } from "../../styles";
import { getIconStyles } from "../../utils";
export const DashboardMenuItem = ({ isSelected, isCollapsed, onItemClick, Link, translate, }) => (_jsx(CanAccess, { resource: "dashboard", action: "list", children: _jsx(Tooltip, { title: translate("dashboard.title", "Dashboard"), placement: "right", disableHoverListener: !isCollapsed, arrow: true, children: _jsxs(ListItemButton, { LinkComponent: Link, href: "/", selected: isSelected, onClick: onItemClick, sx: {
                ...styles.dashboardButton,
                ...(isSelected ? styles.selectedMenuItem : styles.defaultMenuItem),
            }, children: [_jsx(ListItemIcon, { sx: {
                        ...styles.dashboardIcon,
                        ...getIconStyles(isCollapsed),
                    }, children: _jsx(Dashboard, {}) }), _jsx(ListItemText, { primary: translate("dashboard.title", "Dashboard"), slotProps: {
                        primary: styles.menuItemText,
                    } })] }) }) }));
