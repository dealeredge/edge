import React from "react";

import ListOutlined from "@mui/icons-material/ListOutlined";
import Box from "@mui/material/Box";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Tooltip from "@mui/material/Tooltip";

import { CanAccess, type ITreeMenu } from "@refinedev/core";

import { styles } from "../../styles";
import { getIconStyles, getMenuItemStyles } from "../../utils";

export interface RegularMenuItemProps {
  menuItem: ITreeMenu;
  isSelected: boolean;
  isCollapsed: boolean;
  onItemClick: () => void;
  Link: any;
}

export const RegularMenuItem: React.FC<RegularMenuItemProps> = ({
  menuItem,
  isSelected,
  isCollapsed,
  onItemClick,
  Link,
}) => {
  const { icon, label, name, key } = menuItem;
  const itemKey = key || "/";

  return (
    <CanAccess
      key={itemKey}
      resource={name}
      action="list"
      params={{ resource: menuItem }}
    >
      <Tooltip
        title={label ?? name}
        placement="right"
        disableHoverListener={!isCollapsed}
        arrow
      >
        <Box>
          <Link
            to={itemKey}
            style={{
              textDecoration: "none",
              color: "inherit",
              display: "block",
              width: "100%",
            }}
          >
            <ListItemButton
              selected={isSelected}
              onClick={onItemClick}
              sx={getMenuItemStyles(isSelected)}
            >
              <ListItemIcon sx={getIconStyles(isCollapsed)}>
                {icon ?? <ListOutlined />}
              </ListItemIcon>
              <ListItemText
                primary={label}
                slotProps={{
                  primary: styles.menuItemText,
                }}
              />
            </ListItemButton>
          </Link>
        </Box>
      </Tooltip>
    </CanAccess>
  );
};
