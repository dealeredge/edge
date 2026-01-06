import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import { useGetIdentity } from "@refinedev/core";
import { canSeeFooterItems, canSeeAppVersion } from "../../../../../utils";
import { styles } from "../../styles";
import { DesktopDrawerHeader } from "../desktop-drawer-header";
import { FooterItems } from "../footer-items";
import { MenuList } from "../menu-list";
import { VersionIndicator } from "../version-indicator";
export const DesktopDrawer = ({ drawerWidth, isCollapsed, onToggleCollapsed, hasDashboard, isDashboardSelected, menuItems, selectedKey, onItemClick, Link, translate, }) => {
    const { data: identity, isLoading } = useGetIdentity();
    if (isLoading) {
        return null;
    }
    return (_jsxs(Drawer, { variant: "permanent", sx: {
            ...styles.permanentDrawer,
            "& .MuiDrawer-paper": {
                ...styles.permanentDrawer["& .MuiDrawer-paper"],
                width: drawerWidth,
                display: "flex",
                flexDirection: "column",
            },
        }, open: true, children: [_jsx(DesktopDrawerHeader, { isCollapsed: isCollapsed, onToggleCollapsed: onToggleCollapsed }), _jsx(Box, { sx: styles.drawerContent, children: _jsx(MenuList, { hasDashboard: hasDashboard, isDashboardSelected: isDashboardSelected, menuItems: menuItems, selectedKey: selectedKey, isCollapsed: isCollapsed, onItemClick: onItemClick, Link: Link, translate: translate }) }), canSeeFooterItems(identity?.role) && (_jsx(FooterItems, { isCollapsed: isCollapsed })), !canSeeFooterItems(identity?.role) &&
                canSeeAppVersion(identity?.role) && (_jsxs(Box, { sx: styles.footerContainer, children: [_jsx(Divider, { sx: styles.footerDivider }), _jsx(List, { disablePadding: true, children: _jsx(VersionIndicator, { isCollapsed: isCollapsed }) })] }))] }));
};
