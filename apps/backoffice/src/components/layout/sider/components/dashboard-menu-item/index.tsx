import React from "react";

import Dashboard from "@mui/icons-material/Dashboard";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Tooltip from "@mui/material/Tooltip";

import { CanAccess } from "@refinedev/core";

import { styles } from "../../styles";
import { getIconStyles } from "../../utils";

export interface DashboardMenuItemProps {
  isSelected: boolean;
  isCollapsed: boolean;
  onItemClick: () => void;
  Link: any;
  translate: (key: string, fallback: string) => string;
}

export const DashboardMenuItem: React.FC<DashboardMenuItemProps> = ({
  isSelected,
  isCollapsed,
  onItemClick,
  Link,
  translate,
}) => (
  <CanAccess resource="dashboard" action="list">
    <Tooltip
      title={translate("dashboard.title", "Dashboard")}
      placement="right"
      disableHoverListener={!isCollapsed}
      arrow
    >
      <ListItemButton
        LinkComponent={Link}
        href="/"
        selected={isSelected}
        onClick={onItemClick}
        sx={{
          ...styles.dashboardButton,
          ...(isSelected ? styles.selectedMenuItem : styles.defaultMenuItem),
        }}
      >
        <ListItemIcon
          sx={{
            ...styles.dashboardIcon,
            ...getIconStyles(isCollapsed),
          }}
        >
          <Dashboard />
        </ListItemIcon>
        <ListItemText
          primary={translate("dashboard.title", "Dashboard")}
          slotProps={{
            primary: styles.menuItemText,
          }}
        />
      </ListItemButton>
    </Tooltip>
  </CanAccess>
);
