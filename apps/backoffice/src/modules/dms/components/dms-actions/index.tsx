import { useState } from "react";

import LinkIcon from "@mui/icons-material/Link";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import { Box, IconButton, Tooltip } from "@mui/material";

import { ConfirmationDialog } from "../confirmation-dialog";

interface DMSActionsProps {
  id: string;
  isIntegrated: boolean;
  onSuccess?: () => void;
  dmsName: string;
}

export const DMSActions = ({
  id,
  isIntegrated,
  onSuccess,
  dmsName,
}: DMSActionsProps) => {
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<
    "integrate" | "unintegrate"
  >("integrate");

  const handleConfirmAction = (action: typeof confirmAction) => {
    setConfirmAction(action);
    setConfirmDialogOpen(true);
  };

  const renderActionButtons = () => {
    if (isIntegrated) {
      return (
        <Tooltip title="Disable integration" arrow>
          <IconButton
            size="small"
            onClick={() => handleConfirmAction("unintegrate")}
            sx={{
              color: "error.main",
              "&:hover": {
                color: "error.dark",
              },
            }}
          >
            <LinkOffIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      );
    } else {
      return (
        <Tooltip title="Enable integration" arrow>
          <IconButton
            size="small"
            onClick={() => handleConfirmAction("integrate")}
            sx={{
              color: "success.main",
              "&:hover": {
                color: "success.dark",
              },
            }}
          >
            <LinkIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      );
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
        dmsName={dmsName}
        action={confirmAction}
      />
    </Box>
  );
};
