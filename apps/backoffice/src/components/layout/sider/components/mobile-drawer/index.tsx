import React from "react";

import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";

import { type ITreeMenu, useGetIdentity } from "@refinedev/core";

import { UserIdentity } from "../../../../../types/users";
import { canSeeFooterItems } from "../../../../../utils";
import Logo from "../../../logo";
import { styles } from "../../styles";
import { FooterItems } from "../footer-items";
import { MenuList } from "../menu-list";

export interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  drawerWidth: number;
  isCollapsed: boolean;
  hasDashboard: boolean;
  isDashboardSelected: boolean;
  menuItems: ITreeMenu[];
  selectedKey: string;
  onItemClick: () => void;
  Link: any;
  translate: (key: string, fallback: string) => string;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({
  isOpen,
  onClose,
  drawerWidth,
  isCollapsed,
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
      variant="temporary"
      elevation={2}
      open={isOpen}
      onClose={onClose}
      ModalProps={{
        keepMounted: true, // Better open performance on mobile
      }}
      sx={{
        ...styles.temporaryDrawer,
        "& .MuiDrawer-paper": {
          ...styles.temporaryDrawer["& .MuiDrawer-paper"],
          display: "flex",
          flexDirection: "column",
          height: "100%",
        },
      }}
    >
      <Box
        sx={{
          width: drawerWidth,
          display: "flex",
          flexDirection: "column",
          height: "100%",
        }}
      >
        <Box sx={styles.mobileDrawerBox}>
          <Logo collapsed={isCollapsed} />
        </Box>
        <Box sx={{ flexGrow: 1, overflowY: "auto" }}>
          <MenuList
            hasDashboard={hasDashboard}
            isDashboardSelected={isDashboardSelected}
            menuItems={menuItems}
            selectedKey={selectedKey}
            isCollapsed={false}
            onItemClick={onItemClick}
            Link={Link}
            translate={translate}
          />
        </Box>
        {/* Footer items */}
        {canSeeFooterItems(identity?.role) && (
          <FooterItems isCollapsed={false} />
        )}
      </Box>
    </Drawer>
  );
};
