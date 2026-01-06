import React from "react";

import CloseIcon from "@mui/icons-material/Close";
import InfoIcon from "@mui/icons-material/Info";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
  Box,
  Chip,
} from "@mui/material";

import packageJson from "../../../../package.json";
import { styles } from "./styles";

interface VersionInfoDialogProps {
  open: boolean;
  onClose: () => void;
}

export const VersionInfoDialog = ({
  open,
  onClose,
}: VersionInfoDialogProps) => {
  const versionFeatures = [
    "Dashboard and analytics",
    "Vehicle management system",
    "Customer management",
    "Sales tracking",
    "Inventory management",
    "User authentication & authorization",
    "Reports and data export",
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: "0px 8px 32px rgba(0, 0, 0, 0.12)",
        },
      }}
    >
      <DialogTitle
        sx={{
          pb: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <InfoIcon color="primary" sx={{ fontSize: 24 }} />
          <Typography variant="h6" component="span">
            About this version
          </Typography>
        </Box>
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: "absolute",
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={styles.dialogContent}>
        <Typography variant="body1" sx={styles.description}>
          <strong>DealerEdge v{packageJson.version}</strong> includes the
          following features and fixes:
        </Typography>

        <Box sx={styles.versionInfo}>
          <Typography variant="subtitle2" sx={styles.versionLabel}>
            Application Version
          </Typography>
          <Typography variant="body2" sx={styles.versionValue}>
            v{packageJson.version}
          </Typography>
          <Typography variant="caption" sx={styles.buildInfo}>
            Build: {import.meta.env.MODE || "development"}
          </Typography>
        </Box>

        <Box sx={styles.featuresContainer}>
          {versionFeatures.map((feature, index) => (
            <Typography key={index} variant="body2" sx={styles.featureItem}>
              • {feature}
            </Typography>
          ))}
        </Box>
      </DialogContent>
      <DialogActions sx={styles.dialogActions}>
        <Button onClick={onClose} color="inherit">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};
