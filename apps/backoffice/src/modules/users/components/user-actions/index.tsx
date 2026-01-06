import { useState } from "react";

import DeleteIcon from "@mui/icons-material/Delete";
import LockIcon from "@mui/icons-material/Lock";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import SendIcon from "@mui/icons-material/Send";
import { Box, IconButton, Tooltip } from "@mui/material";

import { ConfirmationDialog } from "../confirmation-dialog";
import { UserStatus } from "../status-chip";

interface UserActionsProps {
  id: string;
  status: UserStatus;
  onSuccess?: () => void;
  userName: string;
}

export const UserActions = ({
  id,
  status,
  onSuccess,
  userName,
}: UserActionsProps) => {
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<
    "block" | "unblock" | "resend-invite" | "delete"
  >("block");

  const handleConfirmAction = (action: typeof confirmAction) => {
    setConfirmAction(action);
    setConfirmDialogOpen(true);
  };

  const renderActionButtons = () => {
    switch (status) {
      case "PENDING":
        return (
          <>
            <Tooltip title="Resend invite" arrow>
              <IconButton
                size="small"
                onClick={() => handleConfirmAction("resend-invite")}
                sx={{
                  color: "primary.main",
                  "&:hover": { color: "primary.dark" },
                }}
              >
                <SendIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete user" arrow>
              <IconButton
                size="small"
                onClick={() => handleConfirmAction("delete")}
                sx={{ color: "error.main", "&:hover": { color: "error.dark" } }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </>
        );
      case "ACTIVE":
        return (
          <>
            <Tooltip title="Block user" arrow>
              <IconButton
                size="small"
                onClick={() => handleConfirmAction("block")}
                sx={{ color: "error.main", "&:hover": { color: "error.dark" } }}
              >
                <LockIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </>
        );
      case "BLOCKED":
        return (
          <>
            <Tooltip title="Unblock user" arrow>
              <IconButton
                size="small"
                onClick={() => handleConfirmAction("unblock")}
                sx={{
                  color: "success.main",
                  "&:hover": { color: "success.dark" },
                }}
              >
                <LockOpenIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete user" arrow>
              <IconButton
                size="small"
                onClick={() => handleConfirmAction("delete")}
                sx={{ color: "error.main", "&:hover": { color: "error.dark" } }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </>
        );
      case "INACTIVE":
        return (
          <>
            <Tooltip title="Restore user" arrow>
              <IconButton
                size="small"
                onClick={() => handleConfirmAction("unblock")}
                sx={{
                  color: "success.main",
                  "&:hover": { color: "success.dark" },
                }}
              >
                <LockOpenIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
      {renderActionButtons()}
      <ConfirmationDialog
        id={id}
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        onSuccess={onSuccess}
        userName={userName}
        action={confirmAction}
      />
    </Box>
  );
};
