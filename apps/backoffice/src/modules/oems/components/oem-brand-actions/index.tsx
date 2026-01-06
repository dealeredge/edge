import { useState } from "react";

import EditIcon from "@mui/icons-material/Edit";
import LinkIcon from "@mui/icons-material/Link";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import { Box, IconButton, Tooltip } from "@mui/material";

import { ConfirmationDialog } from "../confirmation-dialog";
import { EditDialog } from "../edit-dialog";

import { OEMBrandData } from "@/types";

interface OEMBrandActionsProps {
  id: string;
  isIntegrated: boolean;
  onSuccess?: () => void;
  oemBrandName: string;
  oemBrandData: OEMBrandData;
}

export const OEMBrandActions = ({
  id,
  isIntegrated,
  onSuccess,
  oemBrandName,
  oemBrandData,
}: OEMBrandActionsProps) => {
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<
    "integrate" | "unintegrate"
  >("integrate");

  const handleConfirmAction = (action: typeof confirmAction) => {
    setConfirmAction(action);
    setConfirmDialogOpen(true);
  };

  const renderActionButtons = () => {
    return (
      <>
        <Tooltip title="Edit OEM brand" arrow>
          <IconButton size="small" onClick={() => setEditDialogOpen(true)}>
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        {isIntegrated ? (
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
        ) : (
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
        )}
      </>
    );
  };

  return (
    <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
      {renderActionButtons()}

      <ConfirmationDialog
        id={id}
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        onSuccess={onSuccess}
        oemBrandName={oemBrandName}
        action={confirmAction}
      />

      <EditDialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        onSuccess={onSuccess}
        initialValues={oemBrandData}
      />
    </Box>
  );
};
