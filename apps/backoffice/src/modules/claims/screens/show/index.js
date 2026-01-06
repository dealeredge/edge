import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { ArrowBack, Send as SendIcon, ThumbUp as ApproveIcon, ThumbDown as RejectIcon, } from "@mui/icons-material";
import { Box, Typography, Tabs, Tab, Paper, Stack, Button, CircularProgress, IconButton, Tooltip, } from "@mui/material";
import { useGetIdentity, useShow, useCustomMutation, useNotification, } from "@refinedev/core";
import { ClaimStatusChip } from "@/components/claim-status-chip";
import { ClaimApproveDialog } from "@/components/dialogs/claim-approve-dialog";
import { ClaimRejectDialog } from "@/components/dialogs/claim-reject-dialog";
import { ClaimSubmitDialog } from "@/components/dialogs/claim-submit-dialog";
import { ExtensionInstallDialog } from "@/components/dialogs/extension-install-dialog";
import { ExtensionProgressOverlay } from "@/components/dialogs/extension-progress-overlay";
import { isExtensionAvailable, sendClaimWithOemConnection, cancelWorkflow, } from "@/utils/extension-utils";
import { isWorkflowError, isWorkflowCancelledError, } from "@/types/extension";
import { isAdmin, isDealershipUser, isSuperAdmin, isStaffAdmin, } from "@/utils/role-utils";
import { getStatusLabel } from "@/utils/status-utils";
import { RepairOrderInfo, Documentation, VehicleInformation, ServiceDetails, PartsPricing, AttachmentsTab, RejectionRisks, } from "../../components/claim-detail-tabs";
import { CollaborationSection, useCollaborationVisibility, } from "../../components/collaboration-section";
import { useParams, useNavigate, useSearchParams } from "react-router";
export const ClaimsShow = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { data: identity } = useGetIdentity();
    const { queryResult, isLoading } = useShow({ resource: "claims", id });
    // Check for tab query parameter
    const tabParam = searchParams.get("tab");
    const tabNumber = tabParam ? parseInt(tabParam, 10) : 0;
    // Validate tab range (0-6 for all tabs including attachments and rejection risks)
    const initialTab = tabNumber >= 0 && tabNumber <= 6 ? tabNumber : 0;
    const [tab, setTab] = useState(initialTab);
    // Check if collaboration section should be visible
    const { shouldShowCollaboration } = useCollaborationVisibility(id);
    // Dialog and state management - same as claims list
    const [extensionDialogOpen, setExtensionDialogOpen] = useState(false);
    const [pendingClaimData, setPendingClaimData] = useState(null);
    const [isSendingClaim, setIsSendingClaim] = useState(false);
    const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
    const [approveDialogOpen, setApproveDialogOpen] = useState(false);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [isApprovingClaim, setIsApprovingClaim] = useState(false);
    const [isRejectingClaim, setIsRejectingClaim] = useState(false);
    // Extension progress overlay state
    const [workflowManager, setWorkflowManager] = useState(null);
    const [showProgressOverlay, setShowProgressOverlay] = useState(false);
    const { open: openNotification } = useNotification();
    const { mutate: updateClaim } = useCustomMutation();
    const { mutate: approveClaim } = useCustomMutation();
    const { mutate: rejectClaim } = useCustomMutation();
    const handleTabChange = (_, newValue) => setTab(newValue);
    const claim = queryResult?.data?.data;
    // Listen for global workflow events (emitted by WorkflowManager)
    // Note: workflowCompleted, workflowError, and workflowCancelled are now handled
    // by the Promise-based sendClaimWithOemConnection (try/catch pattern)
    // We only keep stageStarted for progress overlay updates
    useEffect(() => {
        console.log("[ClaimsShow] Setting up workflow event listeners");
        const handleStageStarted = (event) => {
            const customEvent = event;
            const { workflowManager: manager } = customEvent.detail;
            console.log("[ClaimsShow] Stage started event received", {
                stage: customEvent.detail.data?.stage,
                hasManager: !!manager,
                currentManagerSet: !!workflowManager,
            });
            // Update workflow manager reference if needed (for overlay progress tracking)
            if (!workflowManager && manager) {
                setWorkflowManager(manager);
            }
        };
        window.addEventListener("stageStarted", handleStageStarted);
        return () => {
            window.removeEventListener("stageStarted", handleStageStarted);
        };
    }, [workflowManager]);
    // Send button logic - same as claims list
    const handleSendClaim = async () => {
        if (!claim)
            return;
        try {
            // For both admin and dealership users: Show confirmation dialog first
            if (isAdmin(identity?.role)) {
                // DealerEdge admin users: Show extension confirmation dialog
                setSubmitDialogOpen(true);
            }
            else if (isDealershipUser(identity?.role)) {
                // Dealership users: Show confirmation dialog
                handleDealershipSend();
            }
        }
        catch (error) {
            console.error("Error in handleSendClaim:", error);
            setIsSendingClaim(false);
        }
    };
    const handleAdminSend = async () => {
        if (!claim)
            return;
        try {
            // Check if extension is available
            const extensionAvailable = await isExtensionAvailable();
            if (!extensionAvailable) {
                // Store claim data and open installation dialog
                setPendingClaimData(claim);
                setExtensionDialogOpen(true);
                // Close the submit dialog since we're opening extension dialog
                setSubmitDialogOpen(false);
                setIsSendingClaim(false);
                return;
            }
            // Extension is available, send the claim
            await sendClaimViaExtension(claim);
            // Close the submit dialog after successful submission
            setSubmitDialogOpen(false);
            setIsSendingClaim(false);
        }
        catch (error) {
            console.error("Error in admin send:", error);
            // Close the submit dialog on error
            setSubmitDialogOpen(false);
            setIsSendingClaim(false);
        }
    };
    const handleDealershipSend = () => {
        // Show confirmation dialog instead of immediately sending
        setSubmitDialogOpen(true);
    };
    const handleConfirmSubmit = async () => {
        if (!claim)
            return;
        // Set loading state only when actually submitting
        setIsSendingClaim(true);
        try {
            // Check user role to determine submission method
            if (isAdmin(identity?.role)) {
                // DealerEdge admin users: Use browser extension
                await handleAdminSend();
            }
            else if (isDealershipUser(identity?.role)) {
                // Dealership users: Update status to READY_TO_SEND
                updateClaim({
                    url: `/claims/${claim.id}`,
                    method: "patch",
                    values: {
                        status: "READY_TO_SEND",
                    },
                }, {
                    onSuccess: () => {
                        openNotification?.({
                            type: "success",
                            message: "Claim status updated",
                            description: "The claim is now ready to be sent by DealerEdge staff.",
                        });
                        queryResult?.refetch(); // Refetch claim details
                        setSubmitDialogOpen(false);
                        setIsSendingClaim(false);
                    },
                    onError: (error) => {
                        openNotification?.({
                            type: "error",
                            message: "Failed to update claim status",
                            description: error.message || "Please try again or contact support.",
                        });
                        setSubmitDialogOpen(false);
                        setIsSendingClaim(false);
                    },
                });
            }
        }
        catch (error) {
            console.error("Error in claim submission:", error);
            setSubmitDialogOpen(false);
            setIsSendingClaim(false);
        }
    };
    const handleCancelSubmit = () => {
        setSubmitDialogOpen(false);
        // Don't need to reset isSendingClaim here since it shouldn't be set yet
    };
    const sendClaimViaExtension = async (claimData) => {
        console.log("[ClaimsShow] Starting claim submission via extension", {
            claimId: claimData.id,
            oemName: claimData.oem?.name,
        });
        try {
            // Use the new Promise-based sendClaimWithOemConnection
            // It will reject on cancellation or error, resolve on success
            const result = await sendClaimWithOemConnection(claimData, 
            // Callback to receive workflow manager when workflow starts (for UI progress)
            (workflowResult) => {
                console.log("[ClaimsShow] Workflow started callback", {
                    hasWorkflowManager: !!workflowResult.workflowManager,
                    tabId: workflowResult.tabId,
                });
                setWorkflowManager(workflowResult.workflowManager);
                setShowProgressOverlay(true);
                setSubmitDialogOpen(false);
            });
            // Success - workflow completed successfully
            console.log("[ClaimsShow] Claim sent successfully via extension:", result);
            openNotification?.({
                type: "success",
                message: "Claim submitted successfully",
                description: result.confirmationNumber
                    ? `Confirmation: ${result.confirmationNumber}`
                    : "Claim has been sent to the OEM portal",
            });
            // Refresh the claim details
            await queryResult?.refetch();
        }
        catch (error) {
            console.log("[ClaimsShow] sendClaimWithOemConnection error:", error);
            // Check if this is a typed WorkflowError
            if (isWorkflowError(error)) {
                if (isWorkflowCancelledError(error)) {
                    // User cancelled - show warning notification
                    console.log("[ClaimsShow] Workflow cancelled by user:", error.reason);
                    openNotification?.({
                        type: "warning",
                        message: "Submission Stopped",
                        description: "You've cancelled the claim submission. The OEM portal window has been closed.",
                    });
                }
                else {
                    // Workflow failed - show error notification
                    console.error("[ClaimsShow] Workflow failed:", error.message);
                    openNotification?.({
                        type: "error",
                        message: "Failed to submit claim",
                        description: error.message || "Please check the extension and try again",
                    });
                }
            }
            else {
                // Unexpected error
                console.error("[ClaimsShow] Unexpected error:", error);
                openNotification?.({
                    type: "error",
                    message: "Extension error",
                    description: error instanceof Error ? error.message : "Unknown error occurred",
                });
            }
        }
        finally {
            // Clean up state
            setIsSendingClaim(false);
            setShowProgressOverlay(false);
            setWorkflowManager(null);
        }
    };
    const handleExtensionReady = async () => {
        if (pendingClaimData) {
            await sendClaimViaExtension(pendingClaimData);
            setPendingClaimData(null);
        }
    };
    const handleExtensionDialogClose = () => {
        setExtensionDialogOpen(false);
        setPendingClaimData(null);
        setIsSendingClaim(false);
    };
    // Helper function to determine if send button should be hidden or disabled
    const getSendButtonDisabled = () => {
        if (!claim)
            return true;
        if (isAdmin(identity?.role)) {
            // DealerEdge admin users: Can send READY_TO_SEND and PENDING (for super admin and staff admin)
            if (claim.status === "READY_TO_SEND") {
                return false;
            }
            // Super admin and staff admin can also send PENDING claims
            if ((isSuperAdmin(identity?.role) || isStaffAdmin(identity?.role)) &&
                claim.status === "PENDING") {
                return false;
            }
            return true;
        }
        else if (isDealershipUser(identity?.role)) {
            // Dealership users: Can send PENDING or REJECTION_RISK claims
            return !["PENDING", "REJECTION_RISK"].includes(claim.status);
        }
        return true; // Disable by default if role not recognized
    };
    // Helper function to determine if send button should be visible
    const shouldShowSendButton = () => {
        if (!claim)
            return false;
        // Hide button for final statuses
        const finalStatuses = ["APPROVED", "REJECTED", "IN_PROGRESS"];
        if (finalStatuses.includes(claim.status)) {
            return false;
        }
        // For dealership users, also hide if already sent to READY_TO_SEND
        if (isDealershipUser(identity?.role) && claim.status === "READY_TO_SEND") {
            return false;
        }
        return true;
    };
    // Helper function to get appropriate tooltip text
    const getSendButtonTooltip = () => {
        if (!claim)
            return "Send";
        if (isSendingClaim) {
            return isAdmin(identity?.role) ? "Sending..." : "Updating...";
        }
        const statusLabel = getStatusLabel(claim.status, identity?.role);
        if (isAdmin(identity?.role)) {
            // DealerEdge admin users
            if (claim.status === "READY_TO_SEND") {
                return "Send claim via browser extension";
            }
            // Super admin and staff admin can send PENDING claims
            if ((isSuperAdmin(identity?.role) || isStaffAdmin(identity?.role)) &&
                claim.status === "PENDING") {
                return "Submit pending claim to OEM";
            }
            return `Claim must be ${statusLabel.toLowerCase()}`;
        }
        else if (isDealershipUser(identity?.role)) {
            // Dealership users
            if (claim.status === "PENDING") {
                return "Submit claim";
            }
            else if (claim.status === "REJECTION_RISK") {
                return "Override risk and send claim";
            }
            else if (claim.status === "READY_TO_SEND") {
                return "Already sending to OEM";
            }
            else if (claim.status === "IN_PROGRESS") {
                return "Claim is being processed by OEM";
            }
            else if (claim.status === "APPROVED") {
                return "Claim already approved";
            }
            else if (claim.status === "REJECTED") {
                return "Claim was rejected";
            }
            return "Cannot send this claim";
        }
        return "Send"; // Default fallback
    };
    const handleBackClick = () => {
        navigate("/claims");
    };
    // Approve claim handlers
    const handleApproveClick = () => {
        setApproveDialogOpen(true);
    };
    const handleConfirmApprove = async () => {
        if (!claim)
            return;
        setIsApprovingClaim(true);
        try {
            approveClaim({
                url: `/claims/${claim.id}/approve`,
                method: "patch",
                values: {},
            }, {
                onSuccess: () => {
                    openNotification?.({
                        type: "success",
                        message: "Claim approved successfully",
                        description: "The claim has been approved and the dealership has been notified.",
                    });
                    queryResult?.refetch();
                    setApproveDialogOpen(false);
                    setIsApprovingClaim(false);
                },
                onError: (error) => {
                    openNotification?.({
                        type: "error",
                        message: "Failed to approve claim",
                        description: error?.message || "Please try again or contact support.",
                    });
                    setApproveDialogOpen(false);
                    setIsApprovingClaim(false);
                },
            });
        }
        catch (error) {
            console.error("Error in handleConfirmApprove:", error);
            setApproveDialogOpen(false);
            setIsApprovingClaim(false);
        }
    };
    const handleCancelApprove = () => {
        setApproveDialogOpen(false);
    };
    // Reject claim handlers
    const handleRejectClick = () => {
        setRejectDialogOpen(true);
    };
    const handleConfirmReject = async (reason) => {
        if (!claim)
            return;
        setIsRejectingClaim(true);
        try {
            rejectClaim({
                url: `/claims/${claim.id}/reject`,
                method: "patch",
                values: { reason },
            }, {
                onSuccess: () => {
                    openNotification?.({
                        type: "success",
                        message: "Claim rejected successfully",
                        description: "The claim has been rejected and the dealership has been notified.",
                    });
                    queryResult?.refetch();
                    setRejectDialogOpen(false);
                    setIsRejectingClaim(false);
                },
                onError: (error) => {
                    openNotification?.({
                        type: "error",
                        message: "Failed to reject claim",
                        description: error?.message || "Please try again or contact support.",
                    });
                    setRejectDialogOpen(false);
                    setIsRejectingClaim(false);
                },
            });
        }
        catch (error) {
            console.error("Error in handleConfirmReject:", error);
            setRejectDialogOpen(false);
            setIsRejectingClaim(false);
        }
    };
    const handleCancelReject = () => {
        setRejectDialogOpen(false);
    };
    if (isLoading) {
        return (_jsx(Box, { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", children: _jsx(CircularProgress, {}) }));
    }
    if (!claim) {
        return _jsx(Typography, { children: "No claim found." });
    }
    return (_jsxs(Box, { children: [_jsxs(Stack, { direction: "row", alignItems: "center", spacing: 2, sx: { mb: 2 }, children: [_jsx(IconButton, { onClick: handleBackClick, sx: { mr: 1 }, children: _jsx(ArrowBack, {}) }), _jsx(Typography, { variant: "h5", sx: { fontWeight: 700 }, children: claim?.r0Number ? `RO #${claim.r0Number}` : "Claim detail" }), _jsx(ClaimStatusChip, { value: claim.status, userRole: identity?.role, claimId: claim.r0Number || claim.id, rejectionRiskData: claim.status === "REJECTION_RISK" &&
                            (claim.rejectionRiskLevel || claim.rejectionRiskMotive)
                            ? {
                                riskLevel: claim.rejectionRiskLevel || "HIGH",
                                reason: claim.rejectionRiskMotive || "Risk assessment pending",
                                description: claim.rejectionRiskMotive,
                            }
                            : undefined, size: "medium" }), _jsx(Box, { sx: { flexGrow: 1 } }), (isSuperAdmin(identity?.role) || isStaffAdmin(identity?.role)) &&
                        claim.status === "IN_PROGRESS" && (_jsxs(Stack, { direction: "row", spacing: 1, children: [_jsx(Tooltip, { title: "Approve claim", arrow: true, children: _jsx("span", { children: _jsx(Button, { variant: "contained", color: "success", startIcon: isApprovingClaim ? (_jsx(CircularProgress, { size: 16 })) : (_jsx(ApproveIcon, {})), onClick: handleApproveClick, disabled: isApprovingClaim || isRejectingClaim, children: isApprovingClaim ? "Approving..." : "Approve" }) }) }), _jsx(Tooltip, { title: "Reject claim", arrow: true, children: _jsx("span", { children: _jsx(Button, { variant: "contained", color: "error", startIcon: isRejectingClaim ? (_jsx(CircularProgress, { size: 16 })) : (_jsx(RejectIcon, {})), onClick: handleRejectClick, disabled: isApprovingClaim || isRejectingClaim, children: isRejectingClaim ? "Rejecting..." : "Reject" }) }) })] })), shouldShowSendButton() && claim.status !== "IN_PROGRESS" && (_jsx(Tooltip, { title: getSendButtonTooltip(), arrow: true, children: _jsx("span", { children: _jsx(Button, { variant: "contained", startIcon: isSendingClaim ? _jsx(CircularProgress, { size: 16 }) : _jsx(SendIcon, {}), onClick: handleSendClaim, disabled: getSendButtonDisabled() || isSendingClaim, children: isSendingClaim ? "Sending..." : "Send" }) }) }))] }), _jsxs(Paper, { sx: {
                    p: 3,
                    mb: 3,
                    boxShadow: "none",
                    border: "1px solid",
                    borderColor: "divider",
                }, children: [_jsxs(Tabs, { value: tab, onChange: handleTabChange, sx: { mb: 3 }, children: [_jsx(Tab, { label: "Repair Order Info" }), _jsx(Tab, { label: "Documentation" }), _jsx(Tab, { label: "Vehicle Information" }), _jsx(Tab, { label: "Service Details" }), _jsx(Tab, { label: "Parts & Pricing" }), _jsx(Tab, { label: "Attachments" }), _jsx(Tab, { label: "Rejection Risks" })] }), _jsxs(Box, { sx: { mt: 3 }, children: [tab === 0 && _jsx(RepairOrderInfo, { claim: claim || {} }), tab === 1 && _jsx(Documentation, { claim: claim || {} }), tab === 2 && _jsx(VehicleInformation, { claim: claim || {} }), tab === 3 && _jsx(ServiceDetails, { claim: claim || {} }), tab === 4 && _jsx(PartsPricing, { claim: claim || {} }), tab === 5 && _jsx(AttachmentsTab, { claim: claim || {} }), tab === 6 && _jsx(RejectionRisks, { claim: claim || {} })] })] }), shouldShowCollaboration && (_jsx(Paper, { sx: {
                    p: 3,
                    boxShadow: "none",
                    border: "1px solid",
                    borderColor: "divider",
                }, children: _jsx(CollaborationSection, { claimId: id, claim: claim }) })), _jsx(ExtensionInstallDialog, { open: extensionDialogOpen, onClose: handleExtensionDialogClose, onExtensionReady: handleExtensionReady, claimData: pendingClaimData }), _jsx(ClaimSubmitDialog, { open: submitDialogOpen, onClose: handleCancelSubmit, onConfirm: handleConfirmSubmit, isSubmitting: isSendingClaim, isAdminMode: isAdmin(identity?.role), claimData: claim
                    ? {
                        r0Number: claim.r0Number,
                        vin: claim.vin,
                        model: claim.model,
                        year: claim.year,
                        oemName: claim.oem?.name,
                    }
                    : undefined }), _jsx(ClaimApproveDialog, { open: approveDialogOpen, onClose: handleCancelApprove, onConfirm: handleConfirmApprove, isSubmitting: isApprovingClaim, claimData: claim
                    ? {
                        r0Number: claim.r0Number,
                        vin: claim.vin,
                        model: claim.model,
                        year: claim.year,
                        oemName: claim.oem?.name,
                        amount: claim.amount,
                    }
                    : undefined }), _jsx(ClaimRejectDialog, { open: rejectDialogOpen, onClose: handleCancelReject, onConfirm: handleConfirmReject, isSubmitting: isRejectingClaim, claimData: claim
                    ? {
                        r0Number: claim.r0Number,
                        vin: claim.vin,
                        model: claim.model,
                        year: claim.year,
                        oemName: claim.oem?.name,
                        amount: claim.amount,
                    }
                    : undefined }), showProgressOverlay && workflowManager && (_jsxs(_Fragment, { children: [console.log("[ClaimsShow] Rendering ExtensionProgressOverlay", {
                        showProgressOverlay,
                        hasWorkflowManager: !!workflowManager,
                    }), _jsx(ExtensionProgressOverlay, { workflowManager: workflowManager, onClose: () => {
                            console.log("[ClaimsShow] Closing overlay");
                            setShowProgressOverlay(false);
                            setWorkflowManager(null);
                        }, onFocusTab: () => {
                            // Focus the extension tab if available
                            const state = workflowManager.getState();
                            if (state.tabId) {
                                // This will be handled by the extension - just notify
                                window.postMessage({
                                    type: "DEALEREDGE_FRONTEND_FOCUS_TAB",
                                    tabId: state.tabId,
                                }, "*");
                            }
                        }, onCancel: async () => {
                            // Cancel workflow and close OEM portal tab
                            // The cancelWorkflow triggers workflowCancelled event which causes
                            // the Promise in sendClaimWithOemConnection to reject.
                            // The catch block in sendClaimViaExtension handles the notification and cleanup.
                            const state = workflowManager.getState();
                            console.log("[ClaimsShow] Cancelling workflow", {
                                correlationId: state.correlationId,
                            });
                            const result = await cancelWorkflow(state.correlationId, "User cancelled from frontend");
                            // Only show error if cancelWorkflow itself failed (not the workflow)
                            if (!result.success && !result.tabClosed) {
                                openNotification?.({
                                    type: "error",
                                    message: "Failed to cancel",
                                    description: result.error ||
                                        "Could not cancel the process. Please try closing the OEM portal window manually.",
                                });
                            }
                            // Success case: workflowCancelled event is emitted, Promise rejects,
                            // catch block in sendClaimViaExtension shows notification and cleans up state
                        } })] }))] }));
};
