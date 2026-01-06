import React from "react";

import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";

import Logo from "../../../logo";
import { styles } from "../../styles";

export interface DesktopDrawerHeaderProps {
  isCollapsed: boolean;
  onToggleCollapsed: () => void;
}

export const DesktopDrawerHeader: React.FC<DesktopDrawerHeaderProps> = ({
  isCollapsed,
  onToggleCollapsed,
}) => (
  <Paper
    elevation={0}
    sx={{
      ...styles.headerPaper,
      ...(isCollapsed
        ? styles.headerPaperCollapsed
        : styles.headerPaperExpanded),
    }}
  >
    <Logo collapsed={isCollapsed} />
    <IconButton
      size="small"
      onClick={onToggleCollapsed}
      sx={styles.chevronButton}
    >
      {isCollapsed ? <ChevronRight /> : <ChevronLeft />}
    </IconButton>
  </Paper>
);
