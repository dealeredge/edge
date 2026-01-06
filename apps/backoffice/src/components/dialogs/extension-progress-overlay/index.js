import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Extension Progress Overlay Component
 * PayPal-style minimal overlay showing claim processing progress
 * Uses MUI components with DealerEdge brand colors
 */
import { useEffect, useState } from "react";
import { Backdrop, Box, LinearProgress, Typography, } from "@mui/material";
import { CheckCircle as CheckCircleIcon, Cancel as CancelIcon, Warning as WarningIcon, } from "@mui/icons-material";
import { WorkflowStage } from "../../../types/extension";
/**
 * Get humanized message based on current stage and claim metadata
 */
const getHumanizedMessage = (stage, oemName, claimMetadata) => {
    const vehicleInfo = claimMetadata?.year && claimMetadata?.make && claimMetadata?.model
        ? `${claimMetadata.year} ${claimMetadata.make} ${claimMetadata.model}`
        : "your vehicle";
    const roInfo = claimMetadata?.roNumber
        ? `RO #${claimMetadata.roNumber}`
        : "your claim";
    if (!stage) {
        return `Processing ${roInfo}...`;
    }
    switch (stage) {
        case WorkflowStage.LOGIN:
            return `Signing in to ${oemName} portal...`;
        case WorkflowStage.OTP_VERIFICATION:
            return `Completing security verification...`;
        case WorkflowStage.DEALER_SELECTION:
            return `Setting up your dealership...`;
        case WorkflowStage.NAVIGATE_TO_CLAIMS:
            return `Navigating to warranty claims...`;
        case WorkflowStage.CREATE_NEW_CLAIM:
            return `Creating claim for ${vehicleInfo}...`;
        case WorkflowStage.FILL_CLAIM_FORM:
            return `Filling claim details for ${roInfo}...`;
        case WorkflowStage.AWAIT_USER_SUBMIT:
            return `Ready for your review in ${oemName} portal`;
        default:
            return `Processing ${roInfo}...`;
    }
};
export const ExtensionProgressOverlay = ({ workflowManager, onClose, onCancel }) => {
    const [currentStage, setCurrentStage] = useState(null);
    const [isCancelling, setIsCancelling] = useState(false);
    useEffect(() => {
        console.log("[ExtensionProgressOverlay] Component mounted", {
            correlationId: workflowManager.getState().correlationId,
            claimId: workflowManager.getState().claimId,
        });
        // Listen to workflow events
        const handleStageStarted = (data) => {
            console.log("[ExtensionProgressOverlay] Stage started:", data.stage);
            const stage = data.stage;
            setCurrentStage(stage);
        };
        const handleStageFailed = (data) => {
            if (!data.willRetry) {
                // Workflow failed - auto-close after delay
                setTimeout(() => {
                    onClose?.();
                }, 3000);
            }
        };
        const handleWorkflowCompleted = (_data) => {
            // Auto-close overlay after successful completion
            setTimeout(() => {
                onClose?.();
            }, 2000);
        };
        const handleWorkflowCancelled = () => {
            // Auto-close overlay after cancellation
            setTimeout(() => {
                onClose?.();
            }, 1000);
        };
        // Register listeners
        workflowManager.on("stageStarted", handleStageStarted);
        workflowManager.on("stageFailed", handleStageFailed);
        workflowManager.on("workflowCompleted", handleWorkflowCompleted);
        workflowManager.on("workflowCancelled", handleWorkflowCancelled);
        // Initialize with current state
        const state = workflowManager.getState();
        if (state.currentStage) {
            setCurrentStage(state.currentStage);
        }
        // Cleanup
        return () => {
            console.log("[ExtensionProgressOverlay] Component unmounting");
            workflowManager.off("stageStarted", handleStageStarted);
            workflowManager.off("stageFailed", handleStageFailed);
            workflowManager.off("workflowCompleted", handleWorkflowCompleted);
            workflowManager.off("workflowCancelled", handleWorkflowCancelled);
        };
    }, [workflowManager, onClose]);
    const state = workflowManager.getState();
    // Get status for rendering
    const isCompleted = state.overallStatus === "completed";
    const isFailed = state.overallStatus === "failed";
    const isCancelled = state.overallStatus === "cancelled";
    // Handle cancel click - direct cancel without confirmation
    const handleCancelClick = async () => {
        setIsCancelling(true);
        try {
            if (onCancel) {
                onCancel();
            }
        }
        catch (error) {
            console.error("[ExtensionProgressOverlay] Error cancelling:", error);
            setIsCancelling(false);
        }
    };
    // Get humanized message for current state
    const humanizedMessage = getHumanizedMessage(currentStage, state.oemName, state.claimMetadata);
    console.log("[ExtensionProgressOverlay] Rendering overlay", {
        currentStage,
        overallStatus: state.overallStatus,
        isVisible: true,
    });
    // DealerEdge brand color
    const dealerEdgeTeal = "#007FA3";
    // Status-specific content
    const getStatusContent = () => {
        if (isCompleted) {
            return (_jsxs(_Fragment, { children: [_jsx(CheckCircleIcon, { sx: { fontSize: 48, color: "#4CAF50", mb: 2 } }), _jsx(Typography, { variant: "h6", sx: { color: "#FFFFFF", fontWeight: 500 }, children: "Claim submitted successfully!" })] }));
        }
        if (isFailed) {
            return (_jsxs(_Fragment, { children: [_jsx(CancelIcon, { sx: { fontSize: 48, color: "#F44336", mb: 2 } }), _jsx(Typography, { variant: "h6", sx: { color: "#FFFFFF", fontWeight: 500 }, children: "Something went wrong. Please try again." })] }));
        }
        if (isCancelled) {
            return (_jsxs(_Fragment, { children: [_jsx(WarningIcon, { sx: { fontSize: 48, color: "#FF9800", mb: 2 } }), _jsx(Typography, { variant: "h6", sx: { color: "#FFFFFF", fontWeight: 500 }, children: "Process cancelled" })] }));
        }
        // Running state
        return (_jsxs(_Fragment, { children: [_jsx(Typography, { variant: "h6", sx: {
                        color: "#FFFFFF",
                        fontWeight: 500,
                        mb: 3,
                        textAlign: "center",
                    }, children: humanizedMessage }), _jsx(LinearProgress, { sx: {
                        width: 280,
                        height: 4,
                        borderRadius: 2,
                        mb: 4,
                        backgroundColor: "rgba(255, 255, 255, 0.3)",
                        "& .MuiLinearProgress-bar": {
                            backgroundColor: dealerEdgeTeal,
                        },
                    } }), _jsx(Typography, { component: "span", onClick: handleCancelClick, sx: {
                        color: dealerEdgeTeal,
                        fontSize: "0.875rem",
                        cursor: isCancelling ? "default" : "pointer",
                        textDecoration: "underline",
                        "&:hover": {
                            color: "#00A3D1",
                        },
                    }, children: isCancelling ? "Cancelling..." : "Cancel" })] }));
    };
    return (_jsx(Backdrop, { open: true, sx: {
            zIndex: (theme) => theme.zIndex.modal + 100,
            backgroundColor: "rgba(0, 0, 0, 0.7)",
        }, children: _jsxs(Box, { sx: {
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                animation: "fadeIn 0.3s ease-out",
                "@keyframes fadeIn": {
                    from: {
                        opacity: 0,
                    },
                    to: {
                        opacity: 1,
                    },
                },
            }, children: [_jsx(Box, { sx: { mb: 4 }, children: _jsx("img", { alt: "DealerEdge", src: "/logo.png", style: {
                            height: 40,
                        } }) }), getStatusContent()] }) }));
};
