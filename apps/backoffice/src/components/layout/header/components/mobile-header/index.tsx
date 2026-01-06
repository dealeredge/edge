import React, { useContext, useState } from "react";

import {
  DarkMode,
  LightMode,
  Logout,
  Menu as MenuIcon,
  Notifications,
  Person,
} from "@mui/icons-material";
import AppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
import Badge from "@mui/material/Badge";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";

import {
  useActiveAuthProvider,
  useGetIdentity,
  useLogout,
  useResource,
  useTranslate,
  useWarnAboutChange,
  useGo,
} from "@refinedev/core";
import { useThemedLayoutContext } from "@refinedev/mui";

import { ColorModeContext } from "../../../../../contexts/color-mode";
import { useNotificationBadge } from "../../../../../hooks/notifications";
import {
  stringAvatar,
  canSeeProfileMenu,
  canSeeNotifications,
  isAdmin,
} from "../../../../../utils";
import { LogoutConfirmationDialog } from "../../../../dialogs/logout-confirmation-dialog";
import { NotificationBell } from "../../../../notifications";
import { styles } from "./styles";

// Helper function to format role names for display
const formatRoleName = (roleName: string): string => {
  return roleName
    .replace(/_/g, " ")
    .split(" ")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ")
    .replace(/^(Dealer Edge|Dealership)\s+/, "");
};

export interface MobileHeaderProps {
  sticky?: boolean;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({ sticky }) => {
  const { mode, setMode } = useContext(ColorModeContext);
  const { setMobileSiderOpen } = useThemedLayoutContext();
  const authProvider = useActiveAuthProvider();
  const { data: user } = useGetIdentity({
    v3LegacyAuthProviderCompatible: Boolean(authProvider?.isLegacy),
  });
  const { unreadCount } = useNotificationBadge(canSeeNotifications(user?.role));

  const { resource } = useResource();
  const t = useTranslate();
  const { warnWhen, setWarnWhen } = useWarnAboutChange();
  const { mutate: mutateLogout } = useLogout({
    v3LegacyAuthProviderCompatible: Boolean(authProvider?.isLegacy),
  });
  const go = useGo();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const open = Boolean(anchorEl);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleHamburgerClick = () => {
    setMobileSiderOpen(true);
  };

  const handleToggleMode = () => {
    setMode();
    handleMenuClose();
  };

  const handleProfileClick = () => {
    handleMenuClose();
    go({ to: "/profile" });
  };

  const handleLogout = () => {
    handleMenuClose();
    if (warnWhen) {
      const confirm = window.confirm(
        t(
          "warnWhenUnsavedChanges",
          "Are you sure you want to leave? You have unsaved changes."
        )
      );

      if (confirm) {
        setWarnWhen(false);
        setLogoutDialogOpen(true);
      }
    } else {
      setLogoutDialogOpen(true);
    }
  };

  const handleLogoutConfirm = () => {
    mutateLogout();
    setLogoutDialogOpen(false);
  };

  const handleLogoutCancel = () => {
    setLogoutDialogOpen(false);
  };

  return (
    <AppBar
      position={sticky ? "sticky" : "relative"}
      color="transparent"
      elevation={0}
      sx={styles.appBar}
    >
      <Toolbar>
        {/* Hamburger menu button */}
        <IconButton
          color="inherit"
          aria-label="open drawer"
          edge="start"
          onClick={handleHamburgerClick}
          sx={styles.hamburgerButton}
        >
          <MenuIcon />
        </IconButton>

        {/* Page title */}
        <Typography variant="h6" component="h1" sx={styles.title}>
          {resource?.name}
        </Typography>

        {/* Notifications bell */}
        {canSeeNotifications(user?.role) && <NotificationBell />}

        {/* User avatar and menu */}
        <Stack
          direction="row"
          alignItems="center"
          gap="8px"
          onClick={handleMenuClick}
          sx={styles.avatarButton}
        >
          <Avatar
            src={user?.avatar}
            alt={user?.name}
            sx={styles.avatar}
            {...stringAvatar(user?.name)}
          />
          <Stack direction="column" spacing={0}>
            {user?.name && (
              <Typography variant="subtitle2" data-testid="header-user-name">
                {user?.name}
              </Typography>
            )}
            {(user?.dealershipName || user?.role) && (
              <Typography variant="caption" color="text.secondary">
                {user?.dealershipName && user?.role
                  ? `${user.dealershipName} • ${formatRoleName(user.role)}`
                  : user?.dealershipName ||
                    (user?.role &&
                      (isAdmin(user.role)
                        ? `DealerEdge • ${formatRoleName(user.role)}`
                        : formatRoleName(user.role)))}
              </Typography>
            )}
          </Stack>
        </Stack>

        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleMenuClose}
          onClick={handleMenuClose}
          slotProps={{
            paper: {
              sx: styles.menuPaper,
            },
          }}
          transformOrigin={{ horizontal: "right", vertical: "top" }}
          anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        >
          {canSeeProfileMenu(user?.role) && (
            <>
              <MenuItem onClick={handleProfileClick}>
                <ListItemIcon>
                  <Person fontSize="small" />
                </ListItemIcon>
                <ListItemText>Profile</ListItemText>
              </MenuItem>
              <Divider />
              <MenuItem>
                <ListItemIcon>
                  <Badge
                    badgeContent={unreadCount}
                    color="warning"
                    overlap="circular"
                  >
                    <Notifications fontSize="small" />
                  </Badge>
                </ListItemIcon>
                <ListItemText>Notifications</ListItemText>
              </MenuItem>
            </>
          )}

          <MenuItem onClick={handleToggleMode}>
            <ListItemIcon>
              {mode === "dark" ? (
                <LightMode fontSize="small" />
              ) : (
                <DarkMode fontSize="small" />
              )}
            </ListItemIcon>
            <ListItemText>
              {mode === "dark" ? "Light Mode" : "Dark Mode"}
            </ListItemText>
          </MenuItem>

          <Divider />

          <MenuItem onClick={handleLogout}>
            <ListItemIcon>
              <Logout fontSize="small" />
            </ListItemIcon>
            <ListItemText>{t("buttons.logout", "Logout")}</ListItemText>
          </MenuItem>
        </Menu>
      </Toolbar>
      <LogoutConfirmationDialog
        open={logoutDialogOpen}
        onClose={handleLogoutCancel}
        onConfirm={handleLogoutConfirm}
      />
    </AppBar>
  );
};
