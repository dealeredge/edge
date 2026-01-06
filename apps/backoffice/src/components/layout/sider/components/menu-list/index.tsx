import React from "react";

import List from "@mui/material/List";

import { type ITreeMenu } from "@refinedev/core";

import { styles } from "../../styles";
import { DashboardMenuItem } from "../dashboard-menu-item";
import { RegularMenuItem } from "../regular-menu-item";

export interface MenuListProps {
  hasDashboard: boolean;
  isDashboardSelected: boolean;
  menuItems: ITreeMenu[];
  selectedKey: string;
  isCollapsed: boolean;
  onItemClick: () => void;
  Link: any;
  translate: (key: string, fallback: string) => string;
}

export const MenuList: React.FC<MenuListProps> = ({
  hasDashboard,
  isDashboardSelected,
  menuItems,
  selectedKey,
  isCollapsed,
  onItemClick,
  Link,
  translate,
}) => (
  <List disablePadding sx={styles.menuList}>
    {/* Dashboard menu item */}
    {hasDashboard && (
      <DashboardMenuItem
        isSelected={isDashboardSelected}
        isCollapsed={isCollapsed}
        onItemClick={onItemClick}
        Link={Link}
        translate={translate}
      />
    )}

    {/* Regular menu items */}
    {menuItems.map((menuItem: ITreeMenu) => {
      const itemKey = menuItem.key || "/";
      const isSelected = itemKey === selectedKey;

      return (
        <RegularMenuItem
          key={itemKey}
          menuItem={menuItem}
          isSelected={isSelected}
          isCollapsed={isCollapsed}
          onItemClick={onItemClick}
          Link={Link}
        />
      );
    })}
  </List>
);
