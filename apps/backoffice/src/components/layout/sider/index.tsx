import React from "react";

import Box from "@mui/material/Box";

import {
  useLink,
  useMenu,
  useRefineContext,
  useTranslate,
} from "@refinedev/core";
import { useThemedLayoutContext } from "@refinedev/mui";

import { DesktopDrawer } from "./components/desktop-drawer";
import { MobileDrawer } from "./components/mobile-drawer";
import { styles } from "./styles";
import { getDrawerWidth } from "./utils";

export const ThemedSiderV2: React.FC = () => {
  // Extract layout context values
  const {
    siderCollapsed,
    setSiderCollapsed,
    mobileSiderOpen,
    setMobileSiderOpen,
  } = useThemedLayoutContext();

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

  return (
    <>
      {/* Placeholder for layout spacing */}
      <Box
        sx={{
          ...styles.drawerPlaceholder,
          width: { xs: drawerWidth },
        }}
      />

      {/* Main navigation container */}
      <Box
        component="nav"
        sx={{
          ...styles.navigation,
          width: { sm: drawerWidth },
        }}
      >
        {/* Mobile drawer (temporary) */}
        <MobileDrawer
          isOpen={mobileSiderOpen}
          onClose={handleMobileDrawerClose}
          drawerWidth={drawerWidth}
          isCollapsed={siderCollapsed}
          hasDashboard={hasDashboard}
          isDashboardSelected={isDashboardSelected}
          menuItems={menuItems}
          selectedKey={selectedKey}
          onItemClick={handleMenuItemClick}
          Link={Link}
          translate={translate}
        />

        {/* Desktop drawer (permanent) */}
        <DesktopDrawer
          drawerWidth={drawerWidth}
          isCollapsed={siderCollapsed}
          onToggleCollapsed={handleToggleCollapsed}
          hasDashboard={hasDashboard}
          isDashboardSelected={isDashboardSelected}
          menuItems={menuItems}
          selectedKey={selectedKey}
          onItemClick={handleMenuItemClick}
          Link={Link}
          translate={translate}
        />
      </Box>
    </>
  );
};
