import React, { useContext, useState } from "react";

import { DarkMode, LightMode, Logout, Person } from "@mui/icons-material";
import AppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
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
  CanAccess,
  useActiveAuthProvider,
  useGetIdentity,
  useLogout,
  useResource,
  useTranslate,
  useWarnAboutChange,
  useGo,
} from "@refinedev/core";

import { ColorModeContext } from "../../../../../contexts/color-mode";
import {
  stringAvatar,
  canSeeNotifications,
  canSeeProfileMenu,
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

export interface DesktopHeaderProps {
  sticky?: boolean;
}

export const DesktopHeader: React.FC<DesktopHeaderProps> = ({ sticky }) => {
  const { mode, setMode } = useContext(ColorModeContext);
  const authProvider = useActiveAuthProvider();
  const { data: user } = useGetIdentity({
    v3LegacyAuthProviderCompatible: Boolean(authProvider?.isLegacy),
  });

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

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleClose();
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

  const handleProfileClick = () => {
    handleClose();
    go({ to: "/profile" });
  };

  return (
    <AppBar
      position={sticky ? "sticky" : "relative"}
      color="transparent"
      elevation={0}
      sx={styles.appBar}
    >
      <Toolbar>
        <Stack
          direction="row"
          width="100%"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography variant="h4" sx={styles.title}>
            {resource?.name}
          </Typography>
          <Stack
            direction="row"
            gap="16px"
            alignItems="center"
            justifyContent="center"
          >
            <Stack direction="row" alignItems="center" gap="8px">
              {canSeeNotifications(user?.role) && <NotificationBell />}

              <Tooltip title={mode === "dark" ? "Light Mode" : "Dark Mode"}>
                <IconButton
                  color="default"
                  onClick={() => {
                    setMode();
                  }}
                >
                  {mode === "dark" ? <LightMode /> : <DarkMode />}
                </IconButton>
              </Tooltip>
            </Stack>
            <Stack
              direction="row"
              alignItems="center"
              gap="8px"
              onClick={handleClick}
              sx={styles.userSection}
            >
              <Avatar
                src={user?.avatar}
                alt={user?.name}
                sx={styles.avatar}
                {...stringAvatar(user?.name)}
              />
              <Stack direction="column" spacing={0}>
                {user?.name && (
                  <Typography
                    variant="subtitle2"
                    data-testid="header-user-name"
                  >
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
              onClose={handleClose}
              onClick={handleClose}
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
                </>
              )}
              <MenuItem onClick={handleLogout}>
                <ListItemIcon>
                  <Logout fontSize="small" />
                </ListItemIcon>
                <ListItemText>{t("buttons.logout", "Logout")}</ListItemText>
              </MenuItem>
            </Menu>
          </Stack>
        </Stack>
      </Toolbar>
      <LogoutConfirmationDialog
        open={logoutDialogOpen}
        onClose={handleLogoutCancel}
        onConfirm={handleLogoutConfirm}
      />
    </AppBar>
  );
};
