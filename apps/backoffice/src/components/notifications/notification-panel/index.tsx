import React, { useState, useCallback, useRef, useEffect } from "react";

import { MarkEmailRead } from "@mui/icons-material";
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  List,
  Popover,
  Tab,
  Tabs,
  Typography,
  Alert,
} from "@mui/material";

import {
  useInfiniteNotifications,
  useMarkAllAsRead,
} from "@/hooks/notifications";

import { NotificationItem } from "../notification-item";
import { styles } from "./styles";

export interface NotificationPanelProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
}

type TabValue = "all" | "unread";

export const NotificationPanel: React.FC<NotificationPanelProps> = ({
  anchorEl,
  open,
  onClose,
}) => {
  const [currentTab, setCurrentTab] = useState<TabValue>("all");
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const {
    notifications,
    total,
    isLoading,
    isLoadingMore,
    hasNextPage,
    loadMore,
    error,
  } = useInfiniteNotifications({
    limit: 10,
    filters: currentTab === "unread" ? { isRead: false } : {},
    enabled: open, // Only fetch when panel is open
  });

  // Get counts for tab labels - only fetch when panel is open
  const { total: allNotificationsCount } = useInfiniteNotifications({
    limit: 1, // We only need the total count, not the actual data
    filters: {}, // All notifications
    enabled: open,
  });

  const { total: unreadNotificationsCount } = useInfiniteNotifications({
    limit: 1, // We only need the total count, not the actual data
    filters: { isRead: false }, // Only unread notifications
    enabled: open,
  });

  const { markAllAsRead, isLoading: isMarkingAllAsRead } = useMarkAllAsRead();

  const handleTabChange = (_: React.SyntheticEvent, newValue: TabValue) => {
    setCurrentTab(newValue);
  };

  const handleMarkAllAsRead = useCallback(() => {
    markAllAsRead();
  }, [markAllAsRead]);

  // Scroll detection for infinite loading
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container || isLoadingMore || !hasNextPage) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    const scrollThreshold = 50; // Trigger load more when 50px from bottom
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;

    if (distanceFromBottom < scrollThreshold) {
      loadMore();
    }
  }, [isLoadingMore, hasNextPage, loadMore]);

  // Add scroll listener
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
      return () => container.removeEventListener("scroll", handleScroll);
    }
  }, [handleScroll]);

  // Reset to "All" tab when panel closes
  useEffect(() => {
    if (!open) {
      setCurrentTab("all");
    }
  }, [open]);

  // For "unread" tab, the API should only return unread notifications
  // For "all" tab, we count unread notifications client-side
  const unreadCount =
    currentTab === "unread"
      ? total
      : notifications.filter((n) => !n.isRead).length;
  const hasUnreadNotifications = unreadCount > 0;

  return (
    <Popover
      id="notification-panel"
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "right",
      }}
      transformOrigin={{
        vertical: "top",
        horizontal: "right",
      }}
      slotProps={{
        paper: {
          sx: styles.paper,
        },
      }}
    >
      <Box sx={styles.container}>
        {/* Header */}
        <Box sx={styles.header}>
          <Typography variant="h6" sx={styles.title}>
            Notifications
          </Typography>
          {hasUnreadNotifications && (
            <Button
              size="small"
              startIcon={<MarkEmailRead />}
              onClick={handleMarkAllAsRead}
              disabled={isMarkingAllAsRead}
              sx={styles.markAllButton}
            >
              {isMarkingAllAsRead ? "Marking..." : "Mark all as read"}
            </Button>
          )}
        </Box>

        <Divider />

        {/* Tabs */}
        <Box sx={styles.tabsContainer}>
          <Tabs
            value={currentTab}
            onChange={handleTabChange}
            sx={styles.tabs}
            indicatorColor="primary"
          >
            <Tab
              label={`All${allNotificationsCount > 0 ? ` (${allNotificationsCount})` : ""}`}
              value="all"
              sx={styles.tab}
            />
            <Tab
              label={`Unread${unreadNotificationsCount > 0 ? ` (${unreadNotificationsCount})` : ""}`}
              value="unread"
              sx={styles.tab}
            />
          </Tabs>
        </Box>

        <Divider />

        {/* Content */}
        <Box ref={scrollContainerRef} sx={styles.content}>
          {isLoading ? (
            <Box sx={styles.loadingContainer}>
              <CircularProgress size={24} />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Loading notifications...
              </Typography>
            </Box>
          ) : error ? (
            <Alert severity="error" sx={styles.errorAlert}>
              Failed to load notifications. Please try again.
            </Alert>
          ) : notifications.length === 0 ? (
            <Box sx={styles.emptyContainer}>
              <Typography variant="body2" color="text.secondary">
                {currentTab === "unread"
                  ? "No unread notifications"
                  : "No notifications yet"}
              </Typography>
            </Box>
          ) : (
            <>
              <List sx={styles.list}>
                {notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onPanelClose={onClose}
                  />
                ))}
              </List>

              {/* Load More Button */}
              {hasNextPage && (
                <>
                  <Divider />
                  <Box sx={styles.footer}>
                    <Button
                      fullWidth
                      variant="text"
                      size="small"
                      onClick={loadMore}
                      disabled={isLoadingMore}
                      sx={styles.viewAllButton}
                    >
                      {isLoadingMore ? (
                        <>
                          <CircularProgress size={16} sx={{ mr: 1 }} />
                          Loading more...
                        </>
                      ) : (
                        `Load more notifications`
                      )}
                    </Button>
                  </Box>
                </>
              )}
            </>
          )}
        </Box>
      </Box>
    </Popover>
  );
};

export default NotificationPanel;
