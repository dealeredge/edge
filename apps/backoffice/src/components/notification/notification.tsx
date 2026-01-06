import React, { FC } from "react";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloseIcon from "@mui/icons-material/Close";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";

import { styles } from "./styles";

export interface NotificationProps {
  title: string;
  message: string;
  onClose: () => void;
}

export const Notification: React.FC<NotificationProps> = ({
  title,
  message,
  onClose,
}) => {
  return (
    <Box sx={styles.container}>
      <Box sx={styles.notification}>
        <Box sx={styles.iconWrapper}>
          <CheckCircleIcon />
        </Box>
        <Box sx={styles.content}>
          <Typography variant="subtitle1" sx={styles.title}>
            {title}
          </Typography>
          <Typography variant="body2" sx={styles.message}>
            {message}
          </Typography>
        </Box>
        <IconButton onClick={onClose} sx={styles.closeButton}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );
};

interface UndoableNotificationProps {
  message: string;
  cancelMutation?: () => void;
  closeToast?: () => void;
}

export const UndoableNotification: FC<UndoableNotificationProps> = ({
  closeToast,
  cancelMutation,
  message,
}) => {
  return (
    <Box sx={styles.undoableNotification}>
      <Typography variant="body2" sx={styles.message}>
        {message}
      </Typography>
      <Button
        variant="text"
        size="small"
        onClick={() => {
          cancelMutation?.();
          closeToast?.();
        }}
        sx={styles.undoButton}
      >
        Undo
      </Button>
    </Box>
  );
};
