import React from "react";

import { Article, Help, Security } from "@mui/icons-material";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Tooltip from "@mui/material/Tooltip";

import { styles } from "../../styles";
import { getIconStyles } from "../../utils";
import { VersionIndicator } from "../version-indicator";

export interface FooterItemsProps {
  isCollapsed: boolean;
  supportEmail?: string;
  termsUrl?: string;
  privacyUrl?: string;
}

export const FooterItems: React.FC<FooterItemsProps> = ({
  isCollapsed,
  supportEmail = import.meta.env.VITE_SUPPORT_EMAIL || "support@dealeredge.io",
  termsUrl = import.meta.env.VITE_TERMS_URL || "https://dealeredge.io/terms",
  privacyUrl = import.meta.env.VITE_PRIVACY_URL ||
    "https://dealeredge.io/privacy",
}) => (
  <Box sx={styles.footerContainer}>
    <Divider sx={styles.footerDivider} />
    <List disablePadding>
      {/* Support */}
      <Tooltip
        title="Support"
        placement="right"
        disableHoverListener={!isCollapsed}
        arrow
      >
        <ListItemButton
          component="a"
          href={`mailto:${supportEmail}`}
          sx={[
            styles.menuItemButton,
            styles.menuItemButtonRegular,
            styles.defaultMenuItem,
          ]}
        >
          <ListItemIcon sx={getIconStyles(isCollapsed)}>
            <Help />
          </ListItemIcon>
          <ListItemText
            primary="Support"
            slotProps={{
              primary: styles.menuItemText,
            }}
          />
        </ListItemButton>
      </Tooltip>

      {/* Terms & Conditions */}
      <Tooltip
        title="Terms & Conditions"
        placement="right"
        disableHoverListener={!isCollapsed}
        arrow
      >
        <ListItemButton
          component="a"
          href={termsUrl}
          target="_blank"
          rel="noopener noreferrer"
          sx={[
            styles.menuItemButton,
            styles.menuItemButtonRegular,
            styles.defaultMenuItem,
          ]}
        >
          <ListItemIcon sx={getIconStyles(isCollapsed)}>
            <Article />
          </ListItemIcon>
          <ListItemText
            primary="Terms & conditions"
            slotProps={{
              primary: styles.menuItemText,
            }}
          />
        </ListItemButton>
      </Tooltip>

      {/* Privacy Policy */}
      <Tooltip
        title="Privacy Policy"
        placement="right"
        disableHoverListener={!isCollapsed}
        arrow
      >
        <ListItemButton
          component="a"
          href={privacyUrl}
          target="_blank"
          rel="noopener noreferrer"
          sx={[
            styles.menuItemButton,
            styles.menuItemButtonRegular,
            styles.defaultMenuItem,
          ]}
        >
          <ListItemIcon sx={getIconStyles(isCollapsed)}>
            <Security />
          </ListItemIcon>
          <ListItemText
            primary="Privacy policy"
            slotProps={{
              primary: styles.menuItemText,
            }}
          />
        </ListItemButton>
      </Tooltip>
    </List>

    {/* Version Indicator */}
    <Divider sx={styles.footerDivider} />
    <List disablePadding>
      <VersionIndicator isCollapsed={isCollapsed} />
    </List>
  </Box>
);
