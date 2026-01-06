import React, { useState } from "react";

import { Apps } from "@mui/icons-material";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Tooltip from "@mui/material/Tooltip";

import packageJson from "../../../../../../package.json";
import { VersionInfoDialog } from "../../../../dialogs/version-info-dialog";
import { styles } from "../../styles";
import { getIconStyles } from "../../utils";

export interface VersionIndicatorProps {
  isCollapsed: boolean;
}

export const VersionIndicator: React.FC<VersionIndicatorProps> = ({
  isCollapsed,
}) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const versionText = `v${packageJson.version}`;

  const handleClick = () => {
    setDialogOpen(true);
  };

  const handleClose = () => {
    setDialogOpen(false);
  };

  return (
    <>
      <Tooltip
        title={isCollapsed ? "Click to view version info" : versionText}
        placement="right"
        disableHoverListener={!isCollapsed}
        arrow
      >
        <ListItemButton
          onClick={handleClick}
          sx={[
            styles.menuItemButton,
            styles.menuItemButtonRegular,
            styles.defaultMenuItem,
            {
              cursor: "pointer",
              "&:hover": {
                backgroundColor: "action.hover",
              },
            },
          ]}
        >
          <ListItemIcon sx={getIconStyles(isCollapsed)}>
            <Apps />
          </ListItemIcon>
          <ListItemText
            primary={versionText}
            slotProps={{
              primary: styles.menuItemText,
            }}
          />
        </ListItemButton>
      </Tooltip>
      <VersionInfoDialog open={dialogOpen} onClose={handleClose} />
    </>
  );
};
