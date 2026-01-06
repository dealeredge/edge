import { useState } from "react";

import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { Box, IconButton, Tooltip } from "@mui/material";

import { useCustomMutation, useNotification } from "@refinedev/core";

import { ConfirmationDialog } from "../confirmation-dialog";
import { EditDialog } from "../edit-dialog";
import { styles } from "./styles";

interface OemConnectionActionsProps {
  id: string;
  onSuccess?: () => void;
  connection: any; // Full connection object for edit dialog
}

export const OemConnectionActions = ({
  id,
  onSuccess,
  connection,
}: OemConnectionActionsProps) => {
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const { open: openNotification } = useNotification();

  const { mutate: deleteMutation } = useCustomMutation();

  const handleDelete = () => {
    deleteMutation(
      {
        url: `/oem-connections/${id}`,
        method: "delete",
        values: {},
      },
      {
        onSuccess: () => {
          const dealershipName =
            connection.dealershipName || "Unknown Dealership";
          const oemName = connection.oemName || "Unknown OEM";

          openNotification?.({
            type: "success",
            message: `Deleted ${oemName} OEM portal connection for ${dealershipName}`,
            description: "The OEM connection has been deleted.",
          });
          onSuccess?.();
          setConfirmDialogOpen(false);
        },
        onError: (error) => {
          openNotification?.({
            type: "error",
            message: "Failed to delete OEM connection",
            description:
              error.message ||
              "Please try again or contact support if the issue persists.",
          });
        },
      }
    );
  };

  const handleEditClose = () => {
    setEditDialogOpen(false);
  };

  return (
    <Box sx={styles.container}>
      <Tooltip title="Edit OEM connection" arrow>
        <IconButton
          size="small"
          onClick={() => setEditDialogOpen(true)}
          sx={styles.editButton}
        >
          <EditIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <Tooltip title="Delete OEM connection" arrow>
        <IconButton
          size="small"
          onClick={() => setConfirmDialogOpen(true)}
          sx={styles.deleteButton}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <ConfirmationDialog
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this OEM connection? This action cannot be undone."
      />

      <EditDialog
        open={editDialogOpen}
        onClose={handleEditClose}
        onSuccess={() => {
          handleEditClose();
          onSuccess?.();
        }}
        initialValues={connection}
      />
    </Box>
  );
};
