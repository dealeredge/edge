import React from "react";

import { Box, Typography, Button } from "@mui/material";

import { styles } from "./styles";

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  containerSx?: object;
  iconSx?: object;
  titleSx?: object;
  descriptionSx?: object;
  actionTitle?: string;
  onAction?: () => void;
  actionButtonSx?: object;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  containerSx = {},
  iconSx = {},
  titleSx = {},
  descriptionSx = {},
  actionTitle,
  onAction,
  actionButtonSx = {},
}) => (
  <Box sx={{ ...styles.container, ...containerSx }}>
    {React.cloneElement(icon as any, {
      sx: { ...styles.icon, ...iconSx },
    })}
    <Typography variant="h6" sx={{ ...styles.title, ...titleSx }}>
      {title}
    </Typography>
    <Typography
      variant="body2"
      sx={{ ...styles.description, ...descriptionSx }}
    >
      {description}
    </Typography>
    {actionTitle && onAction && (
      <Button
        variant="contained"
        color="primary"
        sx={{ ...styles.actionButton, ...actionButtonSx }}
        onClick={onAction}
      >
        {actionTitle}
      </Button>
    )}
  </Box>
);
