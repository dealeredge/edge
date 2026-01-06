import React, { useState } from "react";

import { Notifications } from "@mui/icons-material";
import { Badge, IconButton, Tooltip } from "@mui/material";

import { useNotificationBadge } from "@/hooks/notifications";

import { NotificationPanel } from "../notification-panel";
import { styles } from "./styles";

export interface NotificationBellProps {
  disabled?: boolean;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({
  disabled = false,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { unreadCount, isLoading } = useNotificationBadge(!disabled);

  const isOpen = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    if (!disabled) {
      setAnchorEl(event.currentTarget);
    }
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <>
      <Tooltip title="Notifications">
        <IconButton
          color="default"
          onClick={handleClick}
          disabled={disabled || isLoading}
          aria-label="notifications"
          aria-describedby={isOpen ? "notification-panel" : undefined}
        >
          <Badge
            badgeContent={unreadCount}
            color="warning"
            overlap="circular"
            sx={styles.notificationBadge}
            max={99}
          >
            <Notifications />
          </Badge>
        </IconButton>
      </Tooltip>

      <NotificationPanel
        anchorEl={anchorEl}
        open={isOpen}
        onClose={handleClose}
      />
    </>
  );
};

export default NotificationBell;
