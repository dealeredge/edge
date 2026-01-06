import { DRAWER_WIDTH_COLLAPSED, DRAWER_WIDTH_EXPANDED } from "./constants";
import { styles } from "./styles";
export const getDrawerWidth = (isCollapsed) => {
    return isCollapsed ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH_EXPANDED;
};
export const getMenuItemStyles = (isSelected) => ({
    ...styles.menuItemButton,
    ...styles.menuItemButtonRegular,
    ...styles.regularMenuItem,
    ...(isSelected ? styles.selectedMenuItem : styles.defaultMenuItem),
});
export const getIconStyles = (isCollapsed) => ({
    ...styles.menuItemIcon,
    ...(isCollapsed ? styles.menuItemIconCollapsed : styles.menuItemIconExpanded),
});
