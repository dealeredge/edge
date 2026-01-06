import React, { useState } from "react";

import {
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  AccountCircle as AccountCircleIcon,
  Edit as EditIcon,
} from "@mui/icons-material";
import {
  Box,
  Typography,
  Paper,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Alert,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Tooltip,
  CircularProgress,
} from "@mui/material";

import { useNotification, useCustomMutation } from "@refinedev/core";

import { format } from "date-fns";

interface RejectionRisk {
  id: string;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  motive: string;
  description: string | null;
  isResolved: boolean;
  detectedAt: string;
  resolvedAt: string | null;
  resolvedBy: string | null;
  resolvedByUser?: {
    name: string;
    email: string;
  };
}

interface RejectionRisksProps {
  claim: any;
}

export const RejectionRisks: React.FC<RejectionRisksProps> = ({ claim }) => {
  // Get rejection risks directly from claim object
  const risks: RejectionRisk[] = Array.isArray(claim?.rejectionRisks)
    ? claim.rejectionRisks
    : [];

  const [selectedRisk, setSelectedRisk] = useState<RejectionRisk | null>(null);
  const [resolveDialogOpen, setResolveDialogOpen] = useState(false);
  const [resolveAllDialogOpen, setResolveAllDialogOpen] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [isResolving, setIsResolving] = useState(false);
  const [isResolvingAll, setIsResolvingAll] = useState(false);

  const { open: openNotification } = useNotification();
  const { mutate: resolveRisk } = useCustomMutation();

  const handleResolveClick = (risk: RejectionRisk) => {
    setSelectedRisk(risk);
    setResolveDialogOpen(true);
    setResolutionNotes("");
  };

  const handleResolveConfirm = async () => {
    if (!selectedRisk) return;

    setIsResolving(true);
    try {
      resolveRisk(
        {
          url: `/claims/${claim.id}/rejection-risks/${selectedRisk.id}/resolve`,
          method: "patch",
          values: {
            notes: resolutionNotes,
          },
        },
        {
          onSuccess: () => {
            openNotification({
              type: "success",
              message: "Risk resolved successfully",
              description: "The rejection risk has been marked as resolved.",
            });
            setResolveDialogOpen(false);
            // Note: Risks will be refreshed when claim is refetched by parent component
          },
          onError: (error: any) => {
            openNotification({
              type: "error",
              message: "Failed to resolve risk",
              description:
                error?.message || "An error occurred while resolving the risk.",
            });
          },
        }
      );
    } finally {
      setIsResolving(false);
    }
  };

  const handleResolveAllClick = () => {
    setResolveAllDialogOpen(true);
    setResolutionNotes("");
  };

  const handleResolveAllConfirm = async () => {
    setIsResolvingAll(true);
    try {
      resolveRisk(
        {
          url: `/claims/${claim.id}/rejection-risks/resolve-all`,
          method: "patch",
          values: {
            notes: resolutionNotes,
          },
        },
        {
          onSuccess: () => {
            openNotification({
              type: "success",
              message: "All risks resolved successfully",
              description: "All rejection risks have been marked as resolved.",
            });
            setResolveAllDialogOpen(false);
            // Note: Risks will be refreshed when claim is refetched by parent component
          },
          onError: (error: any) => {
            openNotification({
              type: "error",
              message: "Failed to resolve all risks",
              description:
                error?.message ||
                "An error occurred while resolving the risks.",
            });
          },
        }
      );
    } finally {
      setIsResolvingAll(false);
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case "LOW":
        return "info";
      case "MEDIUM":
        return "warning";
      case "HIGH":
        return "error";
      case "CRITICAL":
        return "error";
      default:
        return "default";
    }
  };

  const getRiskLevelIcon = (level: string) => {
    switch (level) {
      case "LOW":
        return <InfoIcon color="info" />;
      case "MEDIUM":
        return <WarningIcon color="warning" />;
      case "HIGH":
        return <ErrorIcon color="error" />;
      case "CRITICAL":
        return <ErrorIcon color="error" />;
      default:
        return <InfoIcon />;
    }
  };

  const activeRisks = risks.filter((risk) => !risk.isResolved);
  const resolvedRisks = risks.filter((risk) => risk.isResolved);

  return (
    <Box>
      {/* Current Claim Status Risk Alert */}
      {claim.status === "REJECTION_RISK" && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom>
            This claim has been flagged with rejection risks
          </Typography>
          {claim.rejectionRiskMotive && (
            <Typography variant="body2">
              Primary reason: {claim.rejectionRiskMotive}
            </Typography>
          )}
        </Alert>
      )}

      {/* Risks List */}
      {risks.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center", boxShadow: "none" }}>
          <CheckCircleIcon
            sx={{ fontSize: 64, color: "success.main", mb: 2 }}
          />
          <Typography variant="h6" gutterBottom>
            No Rejection Risks Detected
          </Typography>
          <Typography variant="body2" color="text.secondary">
            This claim has no AI-detected rejection risks
          </Typography>
        </Paper>
      ) : (
        <>
          {/* Active Risks */}
          {activeRisks.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Active Risks ({activeRisks.length})
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleResolveAllClick}
                  disabled={activeRisks.length === 0}
                >
                  Mark All as Resolved
                </Button>
              </Box>
              <Paper>
                <List>
                  {activeRisks.map((risk, index) => (
                    <React.Fragment key={risk.id}>
                      <ListItem>
                        <ListItemIcon>
                          {getRiskLevelIcon(risk.riskLevel)}
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <Typography variant="subtitle1">
                                {risk.motive}
                              </Typography>
                              <Chip
                                label={risk.riskLevel}
                                size="small"
                                color={getRiskLevelColor(risk.riskLevel) as any}
                              />
                            </Box>
                          }
                          secondary={
                            <Box>
                              {risk.description && (
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{ mb: 0.5 }}
                                >
                                  {risk.description}
                                </Typography>
                              )}
                              <Stack
                                direction="row"
                                spacing={2}
                                alignItems="center"
                              >
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.5,
                                  }}
                                >
                                  <ScheduleIcon
                                    fontSize="small"
                                    color="action"
                                  />
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    Detected:{" "}
                                    {format(
                                      new Date(risk.detectedAt),
                                      "MMM dd, yyyy HH:mm"
                                    )}
                                  </Typography>
                                </Box>
                              </Stack>
                            </Box>
                          }
                        />
                        <Tooltip title="Resolve this risk">
                          <IconButton
                            size="small"
                            onClick={() => handleResolveClick(risk)}
                            color="primary"
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                      </ListItem>
                      {index < activeRisks.length - 1 && (
                        <Box sx={{ borderBottom: 1, borderColor: "divider" }} />
                      )}
                    </React.Fragment>
                  ))}
                </List>
              </Paper>
            </Box>
          )}

          {/* Resolved Risks */}
          {resolvedRisks.length > 0 && (
            <Box>
              <Typography
                variant="subtitle1"
                gutterBottom
                sx={{ fontWeight: 600 }}
              >
                Resolved Risks ({resolvedRisks.length})
              </Typography>
              <Paper sx={{ backgroundColor: "action.hover" }}>
                <List>
                  {resolvedRisks.map((risk, index) => (
                    <React.Fragment key={risk.id}>
                      <ListItem>
                        <ListItemIcon>
                          <CheckCircleIcon color="success" />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <Typography
                                variant="subtitle1"
                                sx={{
                                  textDecoration: "line-through",
                                  color: "text.secondary",
                                }}
                              >
                                {risk.motive}
                              </Typography>
                              <Chip
                                label="RESOLVED"
                                size="small"
                                color="success"
                              />
                            </Box>
                          }
                          secondary={
                            <Box>
                              {risk.description && (
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{ mb: 0.5 }}
                                >
                                  {risk.description}
                                </Typography>
                              )}
                              <Stack
                                direction="row"
                                spacing={2}
                                alignItems="center"
                              >
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.5,
                                  }}
                                >
                                  <CheckCircleIcon
                                    fontSize="small"
                                    color="success"
                                  />
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    Resolved:{" "}
                                    {risk.resolvedAt &&
                                      format(
                                        new Date(risk.resolvedAt),
                                        "MMM dd, yyyy HH:mm"
                                      )}
                                  </Typography>
                                </Box>
                                {risk.resolvedByUser && (
                                  <Box
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 0.5,
                                    }}
                                  >
                                    <AccountCircleIcon
                                      fontSize="small"
                                      color="action"
                                    />
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                    >
                                      By: {risk.resolvedByUser.name}
                                    </Typography>
                                  </Box>
                                )}
                              </Stack>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < resolvedRisks.length - 1 && (
                        <Box sx={{ borderBottom: 1, borderColor: "divider" }} />
                      )}
                    </React.Fragment>
                  ))}
                </List>
              </Paper>
            </Box>
          )}
        </>
      )}

      {/* Resolve Risk Dialog */}
      <Dialog
        open={resolveDialogOpen}
        onClose={() => setResolveDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Resolve Rejection Risk</DialogTitle>
        <DialogContent>
          {selectedRisk && (
            <Box>
              <Alert
                severity={getRiskLevelColor(selectedRisk.riskLevel) as any}
                sx={{ mb: 2 }}
              >
                <Typography variant="subtitle2" gutterBottom>
                  {selectedRisk.motive}
                </Typography>
                {selectedRisk.description && (
                  <Typography variant="body2">
                    {selectedRisk.description}
                  </Typography>
                )}
              </Alert>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Resolution Notes"
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Describe how this risk was addressed..."
                helperText="Optional: Add notes about how this risk was resolved"
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setResolveDialogOpen(false)}
            disabled={isResolving}
          >
            Cancel
          </Button>
          <Button
            onClick={handleResolveConfirm}
            variant="contained"
            color="primary"
            disabled={isResolving}
            startIcon={isResolving && <CircularProgress size={16} />}
          >
            {isResolving ? "Resolving..." : "Mark as Resolved"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Resolve All Risks Dialog */}
      <Dialog
        open={resolveAllDialogOpen}
        onClose={() => setResolveAllDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Resolve All Rejection Risks</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              You are about to mark all {activeRisks.length} active risk(s) as
              resolved.
            </Typography>
            <Typography variant="body2">
              This action will resolve all current rejection risks for this
              claim.
            </Typography>
          </Alert>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Resolution Notes"
            value={resolutionNotes}
            onChange={(e) => setResolutionNotes(e.target.value)}
            placeholder="Describe how these risks were addressed..."
            helperText="Optional: Add notes about how these risks were resolved"
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setResolveAllDialogOpen(false)}
            disabled={isResolvingAll}
          >
            Cancel
          </Button>
          <Button
            onClick={handleResolveAllConfirm}
            variant="contained"
            color="primary"
            disabled={isResolvingAll}
            startIcon={isResolvingAll && <CircularProgress size={16} />}
          >
            {isResolvingAll ? "Resolving All..." : "Mark All as Resolved"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
