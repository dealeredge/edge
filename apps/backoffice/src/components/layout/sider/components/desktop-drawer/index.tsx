import React from "react";

import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";

import { type ITreeMenu, useGetIdentity } from "@refinedev/core";

import { UserIdentity } from "../../../../../types/users";
import { canSeeFooterItems, canSeeAppVersion } from "../../../../../utils";
import { styles } from "../../styles";
import { DesktopDrawerHeader } from "../desktop-drawer-header";
import { FooterItems } from "../footer-items";
import { MenuList } from "../menu-list";
import { VersionIndicator } from "../version-indicator";

export interface DesktopDrawerProps {
  drawerWidth: number;
  isCollapsed: boolean;
  onToggleCollapsed: () => void;
  hasDashboard: boolean;
  isDashboardSelected: boolean;
  menuItems: ITreeMenu[];
  selectedKey: string;
  onItemClick: () => void;
  Link: any;
  translate: (key: string, fallback: string) => string;
}

export const DesktopDrawer: React.FC<DesktopDrawerProps> = ({
  drawerWidth,
  isCollapsed,
  onToggleCollapsed,
  hasDashboard,
  isDashboardSelected,
  menuItems,
  selectedKey,
  onItemClick,
  Link,
  translate,
}) => {
  const { data: identity, isLoading } = useGetIdentity<UserIdentity>();

  if (isLoading) {
    return null;
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        ...styles.permanentDrawer,
        "& .MuiDrawer-paper": {
          ...styles.permanentDrawer["& .MuiDrawer-paper"],
          width: drawerWidth,
          display: "flex",
          flexDirection: "column",
        },
      }}
      open
    >
      {/* Header with logo and collapse button */}
      <DesktopDrawerHeader
        isCollapsed={isCollapsed}
        onToggleCollapsed={onToggleCollapsed}
      />

      {/* Menu content */}
      <Box sx={styles.drawerContent}>
        <MenuList
          hasDashboard={hasDashboard}
          isDashboardSelected={isDashboardSelected}
          menuItems={menuItems}
          selectedKey={selectedKey}
          isCollapsed={isCollapsed}
          onItemClick={onItemClick}
          Link={Link}
          translate={translate}
        />
      </Box>

      {/* Footer items */}
      {canSeeFooterItems(identity?.role) && (
        <FooterItems isCollapsed={isCollapsed} />
      )}

      {/* Version for admin users (when footer items are not shown) */}
      {!canSeeFooterItems(identity?.role) &&
        canSeeAppVersion(identity?.role) && (
          <Box sx={styles.footerContainer}>
            <Divider sx={styles.footerDivider} />
            <List disablePadding>
              <VersionIndicator isCollapsed={isCollapsed} />
            </List>
          </Box>
        )}
    </Drawer>
  );
};
