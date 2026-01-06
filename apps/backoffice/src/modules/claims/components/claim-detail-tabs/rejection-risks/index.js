import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useState } from "react";
import { Warning as WarningIcon, Error as ErrorIcon, Info as InfoIcon, CheckCircle as CheckCircleIcon, Schedule as ScheduleIcon, AccountCircle as AccountCircleIcon, Edit as EditIcon, } from "@mui/icons-material";
import { Box, Typography, Paper, Chip, List, ListItem, ListItemIcon, ListItemText, Stack, Alert, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, IconButton, Tooltip, CircularProgress, } from "@mui/material";
import { useNotification, useCustomMutation } from "@refinedev/core";
import { format } from "date-fns";
export const RejectionRisks = ({ claim }) => {
    // Get rejection risks directly from claim object
    const risks = Array.isArray(claim?.rejectionRisks)
        ? claim.rejectionRisks
        : [];
    const [selectedRisk, setSelectedRisk] = useState(null);
    const [resolveDialogOpen, setResolveDialogOpen] = useState(false);
    const [resolveAllDialogOpen, setResolveAllDialogOpen] = useState(false);
    const [resolutionNotes, setResolutionNotes] = useState("");
    const [isResolving, setIsResolving] = useState(false);
    const [isResolvingAll, setIsResolvingAll] = useState(false);
    const { open: openNotification } = useNotification();
    const { mutate: resolveRisk } = useCustomMutation();
    const handleResolveClick = (risk) => {
        setSelectedRisk(risk);
        setResolveDialogOpen(true);
        setResolutionNotes("");
    };
    const handleResolveConfirm = async () => {
        if (!selectedRisk)
            return;
        setIsResolving(true);
        try {
            resolveRisk({
                url: `/claims/${claim.id}/rejection-risks/${selectedRisk.id}/resolve`,
                method: "patch",
                values: {
                    notes: resolutionNotes,
                },
            }, {
                onSuccess: () => {
                    openNotification({
                        type: "success",
                        message: "Risk resolved successfully",
                        description: "The rejection risk has been marked as resolved.",
                    });
                    setResolveDialogOpen(false);
                    // Note: Risks will be refreshed when claim is refetched by parent component
                },
                onError: (error) => {
                    openNotification({
                        type: "error",
                        message: "Failed to resolve risk",
                        description: error?.message || "An error occurred while resolving the risk.",
                    });
                },
            });
        }
        finally {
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
            resolveRisk({
                url: `/claims/${claim.id}/rejection-risks/resolve-all`,
                method: "patch",
                values: {
                    notes: resolutionNotes,
                },
            }, {
                onSuccess: () => {
                    openNotification({
                        type: "success",
                        message: "All risks resolved successfully",
                        description: "All rejection risks have been marked as resolved.",
                    });
                    setResolveAllDialogOpen(false);
                    // Note: Risks will be refreshed when claim is refetched by parent component
                },
                onError: (error) => {
                    openNotification({
                        type: "error",
                        message: "Failed to resolve all risks",
                        description: error?.message ||
                            "An error occurred while resolving the risks.",
                    });
                },
            });
        }
        finally {
            setIsResolvingAll(false);
        }
    };
    const getRiskLevelColor = (level) => {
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
    const getRiskLevelIcon = (level) => {
        switch (level) {
            case "LOW":
                return _jsx(InfoIcon, { color: "info" });
            case "MEDIUM":
                return _jsx(WarningIcon, { color: "warning" });
            case "HIGH":
                return _jsx(ErrorIcon, { color: "error" });
            case "CRITICAL":
                return _jsx(ErrorIcon, { color: "error" });
            default:
                return _jsx(InfoIcon, {});
        }
    };
    const activeRisks = risks.filter((risk) => !risk.isResolved);
    const resolvedRisks = risks.filter((risk) => risk.isResolved);
    return (_jsxs(Box, { children: [claim.status === "REJECTION_RISK" && (_jsxs(Alert, { severity: "warning", sx: { mb: 3 }, children: [_jsx(Typography, { variant: "subtitle2", gutterBottom: true, children: "This claim has been flagged with rejection risks" }), claim.rejectionRiskMotive && (_jsxs(Typography, { variant: "body2", children: ["Primary reason: ", claim.rejectionRiskMotive] }))] })), risks.length === 0 ? (_jsxs(Paper, { sx: { p: 4, textAlign: "center", boxShadow: "none" }, children: [_jsx(CheckCircleIcon, { sx: { fontSize: 64, color: "success.main", mb: 2 } }), _jsx(Typography, { variant: "h6", gutterBottom: true, children: "No Rejection Risks Detected" }), _jsx(Typography, { variant: "body2", color: "text.secondary", children: "This claim has no AI-detected rejection risks" })] })) : (_jsxs(_Fragment, { children: [activeRisks.length > 0 && (_jsxs(Box, { sx: { mb: 3 }, children: [_jsxs(Box, { sx: {
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    mb: 2,
                                }, children: [_jsxs(Typography, { variant: "subtitle1", sx: { fontWeight: 600 }, children: ["Active Risks (", activeRisks.length, ")"] }), _jsx(Button, { variant: "outlined", size: "small", onClick: handleResolveAllClick, disabled: activeRisks.length === 0, children: "Mark All as Resolved" })] }), _jsx(Paper, { children: _jsx(List, { children: activeRisks.map((risk, index) => (_jsxs(React.Fragment, { children: [_jsxs(ListItem, { children: [_jsx(ListItemIcon, { children: getRiskLevelIcon(risk.riskLevel) }), _jsx(ListItemText, { primary: _jsxs(Box, { sx: {
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: 1,
                                                            }, children: [_jsx(Typography, { variant: "subtitle1", children: risk.motive }), _jsx(Chip, { label: risk.riskLevel, size: "small", color: getRiskLevelColor(risk.riskLevel) })] }), secondary: _jsxs(Box, { children: [risk.description && (_jsx(Typography, { variant: "body2", color: "text.secondary", sx: { mb: 0.5 }, children: risk.description })), _jsx(Stack, { direction: "row", spacing: 2, alignItems: "center", children: _jsxs(Box, { sx: {
                                                                            display: "flex",
                                                                            alignItems: "center",
                                                                            gap: 0.5,
                                                                        }, children: [_jsx(ScheduleIcon, { fontSize: "small", color: "action" }), _jsxs(Typography, { variant: "caption", color: "text.secondary", children: ["Detected:", " ", format(new Date(risk.detectedAt), "MMM dd, yyyy HH:mm")] })] }) })] }) }), _jsx(Tooltip, { title: "Resolve this risk", children: _jsx(IconButton, { size: "small", onClick: () => handleResolveClick(risk), color: "primary", children: _jsx(EditIcon, {}) }) })] }), index < activeRisks.length - 1 && (_jsx(Box, { sx: { borderBottom: 1, borderColor: "divider" } }))] }, risk.id))) }) })] })), resolvedRisks.length > 0 && (_jsxs(Box, { children: [_jsxs(Typography, { variant: "subtitle1", gutterBottom: true, sx: { fontWeight: 600 }, children: ["Resolved Risks (", resolvedRisks.length, ")"] }), _jsx(Paper, { sx: { backgroundColor: "action.hover" }, children: _jsx(List, { children: resolvedRisks.map((risk, index) => (_jsxs(React.Fragment, { children: [_jsxs(ListItem, { children: [_jsx(ListItemIcon, { children: _jsx(CheckCircleIcon, { color: "success" }) }), _jsx(ListItemText, { primary: _jsxs(Box, { sx: {
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: 1,
                                                            }, children: [_jsx(Typography, { variant: "subtitle1", sx: {
                                                                        textDecoration: "line-through",
                                                                        color: "text.secondary",
                                                                    }, children: risk.motive }), _jsx(Chip, { label: "RESOLVED", size: "small", color: "success" })] }), secondary: _jsxs(Box, { children: [risk.description && (_jsx(Typography, { variant: "body2", color: "text.secondary", sx: { mb: 0.5 }, children: risk.description })), _jsxs(Stack, { direction: "row", spacing: 2, alignItems: "center", children: [_jsxs(Box, { sx: {
                                                                                display: "flex",
                                                                                alignItems: "center",
                                                                                gap: 0.5,
                                                                            }, children: [_jsx(CheckCircleIcon, { fontSize: "small", color: "success" }), _jsxs(Typography, { variant: "caption", color: "text.secondary", children: ["Resolved:", " ", risk.resolvedAt &&
                                                                                            format(new Date(risk.resolvedAt), "MMM dd, yyyy HH:mm")] })] }), risk.resolvedByUser && (_jsxs(Box, { sx: {
                                                                                display: "flex",
                                                                                alignItems: "center",
                                                                                gap: 0.5,
                                                                            }, children: [_jsx(AccountCircleIcon, { fontSize: "small", color: "action" }), _jsxs(Typography, { variant: "caption", color: "text.secondary", children: ["By: ", risk.resolvedByUser.name] })] }))] })] }) })] }), index < resolvedRisks.length - 1 && (_jsx(Box, { sx: { borderBottom: 1, borderColor: "divider" } }))] }, risk.id))) }) })] }))] })), _jsxs(Dialog, { open: resolveDialogOpen, onClose: () => setResolveDialogOpen(false), maxWidth: "sm", fullWidth: true, children: [_jsx(DialogTitle, { children: "Resolve Rejection Risk" }), _jsx(DialogContent, { children: selectedRisk && (_jsxs(Box, { children: [_jsxs(Alert, { severity: getRiskLevelColor(selectedRisk.riskLevel), sx: { mb: 2 }, children: [_jsx(Typography, { variant: "subtitle2", gutterBottom: true, children: selectedRisk.motive }), selectedRisk.description && (_jsx(Typography, { variant: "body2", children: selectedRisk.description }))] }), _jsx(TextField, { fullWidth: true, multiline: true, rows: 4, label: "Resolution Notes", value: resolutionNotes, onChange: (e) => setResolutionNotes(e.target.value), placeholder: "Describe how this risk was addressed...", helperText: "Optional: Add notes about how this risk was resolved" })] })) }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setResolveDialogOpen(false), disabled: isResolving, children: "Cancel" }), _jsx(Button, { onClick: handleResolveConfirm, variant: "contained", color: "primary", disabled: isResolving, startIcon: isResolving && _jsx(CircularProgress, { size: 16 }), children: isResolving ? "Resolving..." : "Mark as Resolved" })] })] }), _jsxs(Dialog, { open: resolveAllDialogOpen, onClose: () => setResolveAllDialogOpen(false), maxWidth: "sm", fullWidth: true, children: [_jsx(DialogTitle, { children: "Resolve All Rejection Risks" }), _jsxs(DialogContent, { children: [_jsxs(Alert, { severity: "warning", sx: { mb: 2 }, children: [_jsxs(Typography, { variant: "subtitle2", gutterBottom: true, children: ["You are about to mark all ", activeRisks.length, " active risk(s) as resolved."] }), _jsx(Typography, { variant: "body2", children: "This action will resolve all current rejection risks for this claim." })] }), _jsx(TextField, { fullWidth: true, multiline: true, rows: 4, label: "Resolution Notes", value: resolutionNotes, onChange: (e) => setResolutionNotes(e.target.value), placeholder: "Describe how these risks were addressed...", helperText: "Optional: Add notes about how these risks were resolved" })] }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setResolveAllDialogOpen(false), disabled: isResolvingAll, children: "Cancel" }), _jsx(Button, { onClick: handleResolveAllConfirm, variant: "contained", color: "primary", disabled: isResolvingAll, startIcon: isResolvingAll && _jsx(CircularProgress, { size: 16 }), children: isResolvingAll ? "Resolving All..." : "Mark All as Resolved" })] })] })] }));
};
