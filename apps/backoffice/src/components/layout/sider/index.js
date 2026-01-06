import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import Box from "@mui/material/Box";
import { useLink, useMenu, useRefineContext, useTranslate, } from "@refinedev/core";
import { useThemedLayoutContext } from "@refinedev/mui";
import { DesktopDrawer } from "./components/desktop-drawer";
import { MobileDrawer } from "./components/mobile-drawer";
import { styles } from "./styles";
import { getDrawerWidth } from "./utils";
export const ThemedSiderV2 = () => {
    // Extract layout context values
    const { siderCollapsed, setSiderCollapsed, mobileSiderOpen, setMobileSiderOpen, } = useThemedLayoutContext();
    const Link = useLink();
    const { hasDashboard } = useRefineContext();
    const translate = useTranslate();
    const { menuItems, selectedKey } = useMenu();
    // Calculate derived values
    const drawerWidth = getDrawerWidth(siderCollapsed);
    const isDashboardSelected = selectedKey === "/";
    // Event handlers
    const handleMenuItemClick = () => {
        setMobileSiderOpen(false);
    };
    const handleToggleCollapsed = () => {
        setSiderCollapsed(!siderCollapsed);
    };
    const handleMobileDrawerClose = () => {
        setMobileSiderOpen(false);
    };
    return (_jsxs(_Fragment, { children: [_jsx(Box, { sx: {
                    ...styles.drawerPlaceholder,
                    width: { xs: drawerWidth },
                } }), _jsxs(Box, { component: "nav", sx: {
                    ...styles.navigation,
                    width: { sm: drawerWidth },
                }, children: [_jsx(MobileDrawer, { isOpen: mobileSiderOpen, onClose: handleMobileDrawerClose, drawerWidth: drawerWidth, isCollapsed: siderCollapsed, hasDashboard: hasDashboard, isDashboardSelected: isDashboardSelected, menuItems: menuItems, selectedKey: selectedKey, onItemClick: handleMenuItemClick, Link: Link, translate: translate }), _jsx(DesktopDrawer, { drawerWidth: drawerWidth, isCollapsed: siderCollapsed, onToggleCollapsed: handleToggleCollapsed, hasDashboard: hasDashboard, isDashboardSelected: isDashboardSelected, menuItems: menuItems, selectedKey: selectedKey, onItemClick: handleMenuItemClick, Link: Link, translate: translate })] })] }));
};
