import { useState } from "react";

import CancelIcon from "@mui/icons-material/Cancel";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import LockIcon from "@mui/icons-material/Lock";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import SendIcon from "@mui/icons-material/Send";
import { Box, IconButton, Tooltip } from "@mui/material";

import { DealershipStatus } from "@/types/dealership";

import { ApproveDialog } from "../approve-dialog";
import { ConfirmationDialog } from "../confirmation-dialog";
import { EditDialog } from "../edit-dialog";

interface DealershipActionsProps {
  id: string;
  status: DealershipStatus;
  onSuccess?: () => void;
  dealershipName: string;
}

export const DealershipActions = ({
  id,
  status,
  onSuccess,
  dealershipName,
}: DealershipActionsProps) => {
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<
    "reject" | "block" | "unblock" | "resend-invite" | "delete"
  >("reject");

  const handleConfirmAction = (action: typeof confirmAction) => {
    setConfirmAction(action);
    setConfirmDialogOpen(true);
  };

  const handleEditClose = () => {
    setEditDialogOpen(false);
  };

  const renderActionButtons = () => {
    switch (status) {
      case "PENDING_APPROVAL":
        return (
          <>
            <Tooltip title="Approve dealership" arrow>
              <IconButton
                size="small"
                onClick={() => setApproveDialogOpen(true)}
                sx={{
                  color: "success.main",
                  "&:hover": {
                    color: "success.dark",
                  },
                }}
              >
                <CheckCircleIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Reject dealership" arrow>
              <IconButton
                size="small"
                onClick={() => handleConfirmAction("reject")}
                sx={{
                  color: "error.main",
                  "&:hover": {
                    color: "error.dark",
                  },
                }}
              >
                <CancelIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </>
        );
      case "REJECTED":
        return (
          <>
            <Tooltip title="Edit dealership" arrow>
              <IconButton
                size="small"
                onClick={() => setEditDialogOpen(true)}
                sx={{
                  color: "text.secondary",
                  "&:hover": {
                    color: "primary.main",
                  },
                }}
              >
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Approve dealership" arrow>
              <IconButton
                size="small"
                onClick={() => setApproveDialogOpen(true)}
                sx={{
                  color: "success.main",
                  "&:hover": {
                    color: "success.dark",
                  },
                }}
              >
                <CheckCircleIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete dealership" arrow>
              <IconButton
                size="small"
                onClick={() => handleConfirmAction("delete")}
                sx={{
                  color: "error.main",
                  "&:hover": {
                    color: "error.dark",
                  },
                }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </>
        );
      case "APPROVED":
        return (
          <>
            <Tooltip title="Edit dealership" arrow>
              <IconButton
                size="small"
                onClick={() => setEditDialogOpen(true)}
                sx={{
                  color: "text.secondary",
                  "&:hover": {
                    color: "primary.main",
                  },
                }}
              >
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Block dealership" arrow>
              <IconButton
                size="small"
                onClick={() => handleConfirmAction("block")}
                sx={{
                  color: "error.main",
                  "&:hover": {
                    color: "error.dark",
                  },
                }}
              >
                <LockIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Resend activation email" arrow>
              <IconButton
                size="small"
                onClick={() => handleConfirmAction("resend-invite")}
                sx={{
                  color: "primary.main",
                  "&:hover": {
                    color: "primary.dark",
                  },
                }}
              >
                <SendIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </>
        );
      case "BLOCKED":
        return (
          <>
            <Tooltip title="Edit dealership" arrow>
              <IconButton
                size="small"
                onClick={() => setEditDialogOpen(true)}
                sx={{
                  color: "text.secondary",
                  "&:hover": {
                    color: "primary.main",
                  },
                }}
              >
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Unblock dealership" arrow>
              <IconButton
                size="small"
                onClick={() => handleConfirmAction("unblock")}
                sx={{
                  color: "success.main",
                  "&:hover": {
                    color: "success.dark",
                  },
                }}
              >
                <LockOpenIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete dealership" arrow>
              <IconButton
                size="small"
                onClick={() => handleConfirmAction("delete")}
                sx={{
                  color: "error.main",
                  "&:hover": {
                    color: "error.dark",
                  },
                }}
              >
                <DeleteIcon fontSize="small" />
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

      <ApproveDialog
        id={id}
        open={approveDialogOpen}
        onClose={() => setApproveDialogOpen(false)}
        onSuccess={onSuccess}
        dealershipName={dealershipName}
      />

      <ConfirmationDialog
        id={id}
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        onSuccess={onSuccess}
        dealershipName={dealershipName}
        action={confirmAction}
      />

      <EditDialog
        open={editDialogOpen}
        onClose={handleEditClose}
        onSuccess={() => {
          handleEditClose();
          onSuccess?.();
        }}
        dealershipId={id}
      />
    </Box>
  );
};
