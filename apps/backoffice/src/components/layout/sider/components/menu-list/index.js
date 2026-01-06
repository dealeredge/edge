import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import List from "@mui/material/List";
import { styles } from "../../styles";
import { DashboardMenuItem } from "../dashboard-menu-item";
import { RegularMenuItem } from "../regular-menu-item";
export const MenuList = ({ hasDashboard, isDashboardSelected, menuItems, selectedKey, isCollapsed, onItemClick, Link, translate, }) => (_jsxs(List, { disablePadding: true, sx: styles.menuList, children: [hasDashboard && (_jsx(DashboardMenuItem, { isSelected: isDashboardSelected, isCollapsed: isCollapsed, onItemClick: onItemClick, Link: Link, translate: translate })), menuItems.map((menuItem) => {
            const itemKey = menuItem.key || "/";
            const isSelected = itemKey === selectedKey;
            return (_jsx(RegularMenuItem, { menuItem: menuItem, isSelected: isSelected, isCollapsed: isCollapsed, onItemClick: onItemClick, Link: Link }, itemKey));
        })] }));
