import React, { useState } from "react";

import {
  Comment,
  Flag,
  Info,
  Notifications as NotificationIcon,
  Update,
  Settings,
  Payment,
} from "@mui/icons-material";
import {
  Box,
  Chip,
  ListItem,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";

import { useMarkAsRead, useNotificationBadge } from "@/hooks/notifications";

import { styles } from "./styles";

import { Notification, NotificationType } from "@/types";
import { useNavigate } from "react-router";

export interface NotificationItemProps {
  notification: Notification;
  onDelete?: (id: string) => void;
  onPanelClose?: () => void;
}

const getNotificationIcon = (type: NotificationType) => {
  const iconMap = {
    [NotificationType.NEW_COMMENT]: <Comment color="primary" />,
    [NotificationType.STATUS_UPDATE]: <Update color="primary" />,
    [NotificationType.MAINTENANCE]: <Settings color="primary" />,
    [NotificationType.AUDIT_FLAG]: <Flag color="primary" />,
    [NotificationType.COMMENT_MENTION]: <NotificationIcon color="primary" />,
  };

  return iconMap[type] || <Info color="primary" />;
};

const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInMinutes < 1) return "Just now";
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  if (diffInHours < 24) return `${diffInHours}h ago`;
  if (diffInDays < 7) return `${diffInDays}d ago`;

  return date.toLocaleDateString();
};

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onDelete,
  onPanelClose,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { markAsRead, isLoading } = useMarkAsRead();
  const { refetch: refetchBadge } = useNotificationBadge();
  const navigate = useNavigate();

  const isMenuOpen = Boolean(anchorEl);
  const isNew = !notification.isRead;

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMarkAsRead = () => {
    if (!notification.isRead) {
      markAsRead(notification.id);
      // Force immediate badge refresh as backup
      setTimeout(() => refetchBadge(), 200);
      setTimeout(() => refetchBadge(), 1000);
    }
    handleMenuClose();
  };

  const handleDelete = () => {
    onDelete?.(notification.id);
    handleMenuClose();
  };

  const handleNotificationClick = () => {
    if (!notification.isRead && !isLoading) {
      markAsRead(notification.id);
      // Force immediate badge refresh as backup
      setTimeout(() => refetchBadge(), 200);
      setTimeout(() => refetchBadge(), 1000);
    }

    // Handle navigation based on notification action
    if (notification.action) {
      switch (notification.action.type) {
        case "navigate":
          if (notification.action.route) {
            navigate(notification.action.route, {
              state: notification.action.params,
            });
          }
          break;
        case "external":
          if (notification.action.url) {
            window.open(notification.action.url, "_blank");
          }
          break;
        // 'modal' type could be handled here if needed in the future
      }
    }

    onPanelClose?.();
  };

  return (
    <ListItem
      onClick={handleNotificationClick}
      sx={{
        ...styles.listItem,
        ...(isNew ? styles.unreadItem : styles.readItem),
      }}
    >
      <ListItemIcon sx={styles.iconContainer}>
        {getNotificationIcon(notification.type)}
      </ListItemIcon>

      <ListItemText
        primary={
          <Box sx={styles.headerContainer}>
            <Typography
              variant="subtitle2"
              sx={{
                ...styles.title,
                ...(isNew ? styles.unreadTitle : {}),
              }}
            >
              {notification.title}
            </Typography>
            {isNew && (
              <Chip
                label="New"
                size="small"
                color="warning"
                sx={styles.newChip}
              />
            )}
          </Box>
        }
        secondary={
          <Box>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={styles.description}
            >
              {notification.description}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={styles.timestamp}
            >
              {formatRelativeTime(notification.createdAt)}
            </Typography>
          </Box>
        }
      />
      <Menu
        anchorEl={anchorEl}
        open={isMenuOpen}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        {!notification.isRead && (
          <MenuItem onClick={handleMarkAsRead} disabled={isLoading}>
            Mark as read
          </MenuItem>
        )}
        {onDelete && <MenuItem onClick={handleDelete}>Delete</MenuItem>}
      </Menu>
    </ListItem>
  );
};

export default NotificationItem;
