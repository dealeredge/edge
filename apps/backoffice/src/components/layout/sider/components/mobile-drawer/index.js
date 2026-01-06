import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import { useGetIdentity } from "@refinedev/core";
import { canSeeFooterItems } from "../../../../../utils";
import Logo from "../../../logo";
import { styles } from "../../styles";
import { FooterItems } from "../footer-items";
import { MenuList } from "../menu-list";
export const MobileDrawer = ({ isOpen, onClose, drawerWidth, isCollapsed, hasDashboard, isDashboardSelected, menuItems, selectedKey, onItemClick, Link, translate, }) => {
    const { data: identity, isLoading } = useGetIdentity();
    if (isLoading) {
        return null;
    }
    return (_jsx(Drawer, { variant: "temporary", elevation: 2, open: isOpen, onClose: onClose, ModalProps: {
            keepMounted: true, // Better open performance on mobile
        }, sx: {
            ...styles.temporaryDrawer,
            "& .MuiDrawer-paper": {
                ...styles.temporaryDrawer["& .MuiDrawer-paper"],
                display: "flex",
                flexDirection: "column",
                height: "100%",
            },
        }, children: _jsxs(Box, { sx: {
                width: drawerWidth,
                display: "flex",
                flexDirection: "column",
                height: "100%",
            }, children: [_jsx(Box, { sx: styles.mobileDrawerBox, children: _jsx(Logo, { collapsed: isCollapsed }) }), _jsx(Box, { sx: { flexGrow: 1, overflowY: "auto" }, children: _jsx(MenuList, { hasDashboard: hasDashboard, isDashboardSelected: isDashboardSelected, menuItems: menuItems, selectedKey: selectedKey, isCollapsed: false, onItemClick: onItemClick, Link: Link, translate: translate }) }), canSeeFooterItems(identity?.role) && (_jsx(FooterItems, { isCollapsed: false }))] }) }));
};
