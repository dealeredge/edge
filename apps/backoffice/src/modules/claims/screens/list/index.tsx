import { ChangeEvent, useState, useEffect } from "react";

import {
  Send as SendIcon,
  Search as SearchIcon,
  WarningAmber as WarningAmberIcon,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Error as ErrorIcon,
  HourglassEmpty,
  Description,
  Sync as SyncIcon,
  AttachFile as AttachFileIcon,
  ThumbUp as ApproveIcon,
  ThumbDown as RejectIcon,
  Archive as ArchiveIcon,
  Unarchive as UnarchiveIcon,
} from "@mui/icons-material";
import {
  Box,
  TextField,
  InputAdornment,
  Typography,
  Stack,
  IconButton,
  Grid,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete,
  LinearProgress,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import Avatar from "@mui/material/Avatar";
import Tooltip from "@mui/material/Tooltip";
import { DataGrid, GridColDef } from "@mui/x-data-grid";

import {
  useGetIdentity,
  useCustomMutation,
  useNotification,
  useGo,
} from "@refinedev/core";
import { useDataGrid } from "@refinedev/mui";

import { ClaimStatusChip } from "@/components/claim-status-chip";
import { ClaimApproveDialog } from "@/components/dialogs/claim-approve-dialog";
import { ClaimArchiveDialog } from "@/components/dialogs/claim-archive-dialog";
import { ClaimAttachmentsDialog } from "@/components/dialogs/claim-attachments-dialog";
import { ClaimRejectDialog } from "@/components/dialogs/claim-reject-dialog";
import { ClaimSubmitDialog } from "@/components/dialogs/claim-submit-dialog";
import { ClaimSyncDialog } from "@/components/dialogs/claim-sync-dialog";
import { ClaimsProcessDialog } from "@/components/dialogs/claims-process-dialog";
import { ExtensionInstallDialog } from "@/components/dialogs/extension-install-dialog";
import { ExtensionProgressOverlay } from "@/components/dialogs/extension-progress-overlay";
import { EmptyState } from "@/components/empty-state";
import { CreatedAt } from "@/components/fields";

import { useJobPolling } from "@/hooks/useJobPolling";

import {
  isExtensionAvailable,
  sendClaimWithOemConnection,
  cancelWorkflow,
  SendClaimWithOemConnectionResult,
} from "@/utils/extension-utils";
import { WorkflowManager } from "@/utils/extension-workflow";
import {
  isWorkflowError,
  isWorkflowCancelledError,
} from "@/types/extension";
import {
  isAdmin,
  isDealershipUser,
  isSuperAdmin,
  isStaffAdmin,
  canArchiveClaims,
} from "@/utils/role-utils";
import { getStatusLabel, getStatusLabelsForRole } from "@/utils/status-utils";

import { ClaimsStats } from "@/types/claims-stats";
import { UserIdentity } from "@/types/users";

import { STATUS_COLORS } from "@/constants/colors";

import { styles } from "./styles";

export const ClaimsList = () => {
  const go = useGo();
  const [searchValue, setSearchValue] = useState("");
  const { dataGridProps, setFilters, tableQuery } = useDataGrid<any>({
    pagination: { pageSize: 25 },
    queryOptions: { refetchOnWindowFocus: true },
  });
  const [extensionDialogOpen, setExtensionDialogOpen] = useState(false);
  const [pendingClaimData, setPendingClaimData] = useState<any>(null);
  const [isSendingClaim, setIsSendingClaim] = useState<string | null>(null);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [claimToSubmit, setClaimToSubmit] = useState<any>(null);

  // Extension progress overlay state
  const [workflowManager, setWorkflowManager] =
    useState<WorkflowManager | null>(null);
  const [showProgressOverlay, setShowProgressOverlay] = useState(false);

  const [isSyncingClaim, setIsSyncingClaim] = useState<string | null>(null);
  const [syncDialogOpen, setSyncDialogOpen] = useState(false);
  const [claimToSync, setClaimToSync] = useState<any>(null);
  const [claimsStats, setClaimsStats] = useState<ClaimsStats | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [oemFilter, setOemFilter] = useState<string>("");
  const [dealershipFilter, setDealershipFilter] = useState<string>("");
  const [availableOEMs, setAvailableOEMs] = useState<any[]>([]);
  const [availableDealerships, setAvailableDealerships] = useState<any[]>([]);
  const [attachmentsDialogOpen, setAttachmentsDialogOpen] = useState(false);
  const [selectedClaimForAttachments, setSelectedClaimForAttachments] =
    useState<any>(null);
  const [processDialogOpen, setProcessDialogOpen] = useState(false);
  const [isProcessingAllClaims, setIsProcessingAllClaims] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [claimToApprove, setClaimToApprove] = useState<any>(null);
  const [claimToReject, setClaimToReject] = useState<any>(null);
  const [isApprovingClaim, setIsApprovingClaim] = useState<string | null>(null);
  const [isRejectingClaim, setIsRejectingClaim] = useState<string | null>(null);
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
  const [claimToArchive, setClaimToArchive] = useState<any>(null);
  const [isArchivingClaim, setIsArchivingClaim] = useState<string | null>(null);
  const [includeArchivedClaims, setIncludeArchivedClaims] = useState(false);
  const { data: identity } = useGetIdentity<UserIdentity>();

  // --- Mutation hooks (must be defined before useEffect) ---
  const { open: openNotification } = useNotification();
  const { mutate: updateClaim } = useCustomMutation();
  const { mutate: syncClaim } = useCustomMutation();
  const { mutate: processAllClaims } = useCustomMutation();
  const { mutate: fetchClaimsStats } = useCustomMutation();
  const { mutate: fetchOEMs } = useCustomMutation();
  const { mutate: fetchDealerships } = useCustomMutation();
  const { mutate: approveClaim } = useCustomMutation();
  const { mutate: rejectClaim } = useCustomMutation();
  const { mutate: archiveClaim } = useCustomMutation();

  // Job polling for claims processing
  const {
    isPolling,
    progress, // Not used in simplified UI but kept for compatibility
    error: pollingError,
    startPolling,
    stopPolling,
    hasActiveJobs,
    timeRemaining, // Not used in simplified UI but kept for compatibility
    estimatedCompletion,
  } = useJobPolling({
    onComplete: (result) => {
      openNotification?.({
        type: "success",
        message: "Claims processing completed successfully!",
        description: `All ${result.summary.total} job(s) completed.`,
      });
      setProcessDialogOpen(false);
      setIsProcessingAllClaims(false);
      tableQuery.refetch(); // Refresh the claims list
    },
    onError: (error, result) => {
      openNotification?.({
        type: "error",
        message: "Claims processing failed",
        description: error,
      });
      setProcessDialogOpen(false);
      setIsProcessingAllClaims(false);
    },
    onTimeout: () => {
      openNotification?.({
        type: "error",
        message: "Claims processing timeout",
        description:
          "Processing is taking longer than expected. Please check the status manually.",
      });
      setProcessDialogOpen(false);
      setIsProcessingAllClaims(false);
    },
  });

  // --- Summary calculations (fallback to current table data if API fails) ---
  const rows = dataGridProps?.rows || [];
  const fallbackTotalAmount = rows.reduce((sum, r) => sum + (r.amount || 0), 0);
  const fallbackPendingAmount = rows
    .filter((r) => r.status === "PENDING")
    .reduce((sum, r) => sum + (r.amount || 0), 0);
  const fallbackApprovedAmount = rows
    .filter((r) => r.status === "APPROVED")
    .reduce((sum, r) => sum + (r.amount || 0), 0);
  const fallbackRejectedAmount = rows
    .filter((r) => r.status === "REJECTED")
    .reduce((sum, r) => sum + (r.amount || 0), 0);

  // Use API data if available, otherwise fallback to table data
  const totalAmount = claimsStats?.total.amount ?? fallbackTotalAmount;
  const pendingAmount = claimsStats?.pending.amount ?? fallbackPendingAmount;
  const approvedAmount = claimsStats?.approved.amount ?? fallbackApprovedAmount;
  const rejectedAmount = claimsStats?.rejected.amount ?? fallbackRejectedAmount;

  // Get growth percentages from API data
  const totalGrowth = claimsStats?.total.growthPercentage ?? 0;
  const pendingGrowth = claimsStats?.pending.growthPercentage ?? 0;
  const approvedGrowth = claimsStats?.approved.growthPercentage ?? 0;
  const rejectedGrowth = claimsStats?.rejected.growthPercentage ?? 0;

  // --- Fetch claims statistics ---
  useEffect(() => {
    const fetchStats = () => {
      fetchClaimsStats(
        {
          url: "/analytics/claims-stats",
          method: "get",
        },
        {
          onSuccess: (data: any) => {
            setClaimsStats(data?.data);
          },
          onError: (error) => {
            console.error("Error fetching claims stats:", error);
            // Keep showing the fallback data if API fails
          },
        }
      );
    };

    fetchStats();

    // Refetch when table data changes
    if (tableQuery?.data) {
      fetchStats();
    }
  }, [fetchClaimsStats, tableQuery?.data]);

  // --- Automatic polling every minute ---
  useEffect(() => {
    const interval = setInterval(() => {
      if (tableQuery?.refetch) {
        tableQuery.refetch();
      }
    }, 60000); // 60 seconds = 1 minute

    return () => clearInterval(interval);
  }, [tableQuery]);

  // --- Fetch filter options ---
  useEffect(() => {
    // Fetch OEMs
    fetchOEMs(
      {
        url: "/oems",
        method: "get",
      },
      {
        onSuccess: (data: any) => {
          const oemsArray = data?.data?.data || data?.data || [];
          const sortedOEMs = oemsArray.sort((a: any, b: any) =>
            (a.name || "").localeCompare(b.name || "")
          );
          setAvailableOEMs(sortedOEMs);
        },
        onError: (error) => {
          console.error("Error fetching OEMs:", error);
        },
      }
    );

    // Fetch dealerships (only for admin users)
    if (isAdmin(identity?.role)) {
      fetchDealerships(
        {
          url: "/dealerships",
          method: "get",
        },
        {
          onSuccess: (data: any) => {
            const dealershipData = data?.data?.data || data?.data || [];
            const dealershipsArray = Array.isArray(dealershipData)
              ? dealershipData.sort((a: any, b: any) =>
                  (a.name || "").localeCompare(b.name || "")
                )
              : [];
            setAvailableDealerships(dealershipsArray);
          },
          onError: (error) => {
            console.error("Error fetching dealerships:", error);
          },
        }
      );
    }
  }, [fetchOEMs, fetchDealerships, identity?.role]);

  // Listen for global workflow events (emitted by WorkflowManager)
  // Note: workflowCompleted, workflowError, and workflowCancelled are now handled
  // by the Promise-based sendClaimWithOemConnection (try/catch pattern)
  // We only keep stageStarted for progress overlay updates
  useEffect(() => {
    const handleStageStarted = (event: Event) => {
      const customEvent = event as CustomEvent;
      const { workflowManager: manager } = customEvent.detail;

      console.log("[ClaimsList] Stage started event received", {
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

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchValue(value);
    updateFilters(value, statusFilter, oemFilter, dealershipFilter, includeArchivedClaims);
  };

  const updateFilters = (
    search: string,
    status: string,
    oem: string,
    dealership: string,
    includeArchived: boolean = false
  ) => {
    const filters: any[] = [];

    if (search.trim()) {
      filters.push({
        field: "r0Number",
        operator: "contains",
        value: search.trim(),
      });
    }

    if (status) {
      filters.push({
        field: "status",
        operator: "eq",
        value: status,
      });
    }

    if (oem) {
      filters.push({
        field: "oemId",
        operator: "eq",
        value: oem,
      });
    }

    if (dealership && isAdmin(identity?.role)) {
      filters.push({
        field: "dealershipId",
        operator: "eq",
        value: dealership,
      });
    }

    if (includeArchived && canArchiveClaims(identity?.role)) {
      filters.push({
        field: "includeArchived",
        operator: "eq",
        value: true,
      });
    }

    setFilters(filters);
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    updateFilters(searchValue, value, oemFilter, dealershipFilter, includeArchivedClaims);
  };

  const handleOEMFilterChange = (value: string) => {
    setOemFilter(value);
    updateFilters(searchValue, statusFilter, value, dealershipFilter, includeArchivedClaims);
  };

  const handleDealershipFilterChange = (value: string) => {
    setDealershipFilter(value);
    updateFilters(searchValue, statusFilter, oemFilter, value, includeArchivedClaims);
  };

  const handleIncludeArchivedChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const checked = event.target.checked;
    setIncludeArchivedClaims(checked);
    updateFilters(searchValue, statusFilter, oemFilter, dealershipFilter, checked);
  };

  const clearFilters = () => {
    setSearchValue("");
    setStatusFilter("");
    setOemFilter("");
    setDealershipFilter("");
    setIncludeArchivedClaims(false);
    setFilters([]);
  };

  const handleSendClick = async (event: React.MouseEvent, row: any) => {
    // Prevent event propagation to avoid triggering row click
    event.stopPropagation();

    // Force tooltip to close by blurring the button
    const target = event.currentTarget as HTMLElement;
    target.blur();

    try {
      // Show confirmation dialog for all user types
      if (isSuperAdmin(identity?.role) || isStaffAdmin(identity?.role)) {
        // DealerEdge super admin and staff users: Show extension confirmation dialog
        setClaimToSubmit(row);
        setSubmitDialogOpen(true);
      } else if (isDealershipUser(identity?.role)) {
        // Dealership users: Show confirmation dialog
        handleDealershipSend(row);
      }
    } catch (error) {
      console.error("Error in handleSendClick:", error);
      setIsSendingClaim(null);
    }
  };

  const handleAdminSend = async (row: any) => {
    try {
      // Check if extension is available
      const extensionAvailable = await isExtensionAvailable();

      if (!extensionAvailable) {
        // Store claim data and open installation dialog
        setPendingClaimData(row);
        setExtensionDialogOpen(true);
        // Close the submit dialog since we're opening extension dialog
        setSubmitDialogOpen(false);
        setClaimToSubmit(null);
        setIsSendingClaim(null);
        return;
      }

      // Extension is available, send the claim
      await sendClaimViaExtension(row);
      // Close the submit dialog after successful submission
      setSubmitDialogOpen(false);
      setClaimToSubmit(null);
      setIsSendingClaim(null);
    } catch (error) {
      console.error("Error in admin send:", error);
      // Close the submit dialog on error
      setSubmitDialogOpen(false);
      setClaimToSubmit(null);
      setIsSendingClaim(null);
    }
  };

  const handleDealershipSend = (row: any) => {
    // Show confirmation dialog instead of immediately sending
    // Don't set isSendingClaim here - only when actually submitting
    setClaimToSubmit(row);
    setSubmitDialogOpen(true);
  };

  const handleConfirmSubmit = async () => {
    if (!claimToSubmit) return;

    // Set loading state only when actually submitting
    setIsSendingClaim(claimToSubmit.id);

    try {
      // Check user role to determine submission method
      if (isSuperAdmin(identity?.role) || isStaffAdmin(identity?.role)) {
        // DealerEdge super admin and staff users: Use browser extension
        await handleAdminSend(claimToSubmit);
      } else if (isDealershipUser(identity?.role)) {
        // Dealership users: Update status to READY_TO_SEND
        updateClaim(
          {
            url: `/claims/${claimToSubmit.id}`,
            method: "patch",
            values: {
              status: "READY_TO_SEND",
            },
          },
          {
            onSuccess: () => {
              openNotification?.({
                type: "success",
                message: "Claim status updated",
                description:
                  "The claim is now ready to be sent by DealerEdge staff.",
              });
              tableQuery.refetch();
              setSubmitDialogOpen(false);
              setClaimToSubmit(null);
              setIsSendingClaim(null);
            },
            onError: (error) => {
              openNotification?.({
                type: "error",
                message: "Failed to update claim status",
                description:
                  error.message || "Please try again or contact support.",
              });
              setSubmitDialogOpen(false);
              setClaimToSubmit(null);
              setIsSendingClaim(null);
            },
          }
        );
      }
    } catch (error) {
      console.error("Error in claim submission:", error);
      setSubmitDialogOpen(false);
      setClaimToSubmit(null);
      setIsSendingClaim(null);
    }
  };

  const handleCancelSubmit = () => {
    setSubmitDialogOpen(false);
    setClaimToSubmit(null);
    // Don't need to reset isSendingClaim here since it shouldn't be set yet
  };

  const handleSyncClick = async (event: React.MouseEvent, row: any) => {
    // Prevent event propagation to avoid triggering row click
    event.stopPropagation();

    // Force tooltip to close by blurring the button
    const target = event.currentTarget as HTMLElement;
    target.blur();

    // Show confirmation dialog first
    setClaimToSync(row);
    setSyncDialogOpen(true);
  };

  const handleConfirmSync = async () => {
    if (!claimToSync) return;

    setIsSyncingClaim(claimToSync.id);

    try {
      syncClaim(
        {
          url: `/claims/${claimToSync.id}/sync`,
          method: "post",
          values: {},
        },
        {
          onSuccess: (data: any) => {
            openNotification?.({
              type: "success",
              message: "Claim synced successfully",
              description: data?.hasChanges
                ? `Changes detected: ${data.changesSummary}`
                : "No changes detected - claim is up to date",
            });
            tableQuery.refetch();
            setSyncDialogOpen(false);
            setClaimToSync(null);
            setIsSyncingClaim(null);
          },
          onError: (error: any) => {
            openNotification?.({
              type: "error",
              message: "Failed to sync claim",
              description:
                error?.message || "Please try again or contact support.",
            });
            setSyncDialogOpen(false);
            setClaimToSync(null);
            setIsSyncingClaim(null);
          },
        }
      );
    } catch (error) {
      console.error("Error in handleConfirmSync:", error);
      setSyncDialogOpen(false);
      setClaimToSync(null);
      setIsSyncingClaim(null);
    }
  };

  const handleCancelSync = () => {
    setSyncDialogOpen(false);
    setClaimToSync(null);
  };

  const handleProcessAllClick = () => {
    setProcessDialogOpen(true);
  };

  const handleConfirmProcessAll = async () => {
    setIsProcessingAllClaims(true);

    try {
      processAllClaims(
        {
          url: `/claims/process`,
          method: "post",
          values: {},
        },
        {
          onSuccess: (response: any) => {
            console.log("🔍 API Response:", response);
            const data = response?.data || response; // Extract the actual data from axios response

            // Start job polling with the batch ID from the response
            if (data?.metadata?.batchId) {
              console.log(
                "✅ Starting polling with batch ID:",
                data.metadata.batchId
              );
              startPolling({ batchId: data.metadata.batchId });
              setIsProcessingAllClaims(false); // Reset loading state as polling takes over
              setProcessDialogOpen(false); // Close dialog immediately
              openNotification?.({
                type: "success",
                message: "Claims Processing Started",
                description: `Processing ${data.totalJobs || "multiple"} job(s). You'll be notified when complete.`,
              });
            } else if (data?.jobIds && data.jobIds.length > 0) {
              console.log("✅ Starting polling with job IDs:", data.jobIds);
              // Fallback to individual job IDs if no batch ID
              startPolling(data.jobIds);
              setIsProcessingAllClaims(false); // Reset loading state as polling takes over
              setProcessDialogOpen(false); // Close dialog immediately
              openNotification?.({
                type: "success",
                message: "Claims Processing Started",
                description: `Processing ${data.jobIds.length} job(s). You'll be notified when complete.`,
              });
            } else {
              console.log("❌ No batch ID or job IDs found, using fallback");
              console.log("🔍 Full response structure:", response);
              // No job tracking available, fallback to old behavior
              openNotification?.({
                type: "success",
                message: "Claims Processing Started",
                description:
                  data?.message ||
                  "Claims processing jobs have been queued successfully",
              });
              setProcessDialogOpen(false);
              setIsProcessingAllClaims(false);
              tableQuery.refetch();
            }
          },
          onError: (error: any) => {
            const errorMessage =
              error?.response?.data?.message ||
              "Failed to start claims processing";

            // Handle specific error cases
            if (error?.response?.status === 401) {
              openNotification?.({
                type: "error",
                message: "Authentication Required",
                description: "Please log in to access this feature",
              });
            } else if (error?.response?.status === 403) {
              openNotification?.({
                type: "error",
                message: "Access Denied",
                description:
                  "You don't have permission to trigger claims processing. Super admin access required.",
              });
            } else {
              openNotification?.({
                type: "error",
                message: "Processing Failed",
                description: errorMessage,
              });
            }

            setProcessDialogOpen(false);
            setIsProcessingAllClaims(false);
          },
        }
      );
    } catch (error) {
      console.error("Error in handleConfirmProcessAll:", error);
      setProcessDialogOpen(false);
      setIsProcessingAllClaims(false);
    }
  };

  const handleCancelProcessAll = () => {
    if (isPolling) {
      stopPolling();
      setIsProcessingAllClaims(false);
    }
    setProcessDialogOpen(false);
  };

  const handleAttachmentsClick = (event: React.MouseEvent, row: any) => {
    event.stopPropagation();

    // Force tooltip to close by blurring the button
    const target = event.currentTarget as HTMLElement;
    target.blur();

    setSelectedClaimForAttachments(row);
    setAttachmentsDialogOpen(true);
  };

  const handleCloseAttachmentsDialog = () => {
    setAttachmentsDialogOpen(false);
    setSelectedClaimForAttachments(null);
  };

  // Approve claim handlers
  const handleApproveClick = (event: React.MouseEvent, row: any) => {
    event.stopPropagation();
    const target = event.currentTarget as HTMLElement;
    target.blur();

    setClaimToApprove(row);
    setApproveDialogOpen(true);
  };

  const handleConfirmApprove = async () => {
    if (!claimToApprove) return;

    setIsApprovingClaim(claimToApprove.id);

    try {
      approveClaim(
        {
          url: `/claims/${claimToApprove.id}/approve`,
          method: "patch",
          values: {},
        },
        {
          onSuccess: () => {
            openNotification?.({
              type: "success",
              message: "Claim approved successfully",
              description:
                "The claim has been approved and the dealership has been notified.",
            });
            tableQuery.refetch();
            setApproveDialogOpen(false);
            setClaimToApprove(null);
            setIsApprovingClaim(null);
          },
          onError: (error: any) => {
            openNotification?.({
              type: "error",
              message: "Failed to approve claim",
              description:
                error?.message || "Please try again or contact support.",
            });
            setApproveDialogOpen(false);
            setClaimToApprove(null);
            setIsApprovingClaim(null);
          },
        }
      );
    } catch (error) {
      console.error("Error in handleConfirmApprove:", error);
      setApproveDialogOpen(false);
      setClaimToApprove(null);
      setIsApprovingClaim(null);
    }
  };

  const handleCancelApprove = () => {
    setApproveDialogOpen(false);
    setClaimToApprove(null);
  };

  // Reject claim handlers
  const handleRejectClick = (event: React.MouseEvent, row: any) => {
    event.stopPropagation();
    const target = event.currentTarget as HTMLElement;
    target.blur();

    setClaimToReject(row);
    setRejectDialogOpen(true);
  };

  const handleConfirmReject = async (reason: string) => {
    if (!claimToReject) return;

    setIsRejectingClaim(claimToReject.id);

    try {
      rejectClaim(
        {
          url: `/claims/${claimToReject.id}/reject`,
          method: "patch",
          values: { reason },
        },
        {
          onSuccess: () => {
            openNotification?.({
              type: "success",
              message: "Claim rejected successfully",
              description:
                "The claim has been rejected and the dealership has been notified.",
            });
            tableQuery.refetch();
            setRejectDialogOpen(false);
            setClaimToReject(null);
            setIsRejectingClaim(null);
          },
          onError: (error: any) => {
            openNotification?.({
              type: "error",
              message: "Failed to reject claim",
              description:
                error?.message || "Please try again or contact support.",
            });
            setRejectDialogOpen(false);
            setClaimToReject(null);
            setIsRejectingClaim(null);
          },
        }
      );
    } catch (error) {
      console.error("Error in handleConfirmReject:", error);
      setRejectDialogOpen(false);
      setClaimToReject(null);
      setIsRejectingClaim(null);
    }
  };

  const handleCancelReject = () => {
    setRejectDialogOpen(false);
    setClaimToReject(null);
  };

  // Archive claim handlers
  const handleArchiveClick = (event: React.MouseEvent, row: any) => {
    event.stopPropagation();
    const target = event.currentTarget as HTMLElement;
    target.blur();

    setClaimToArchive(row);
    setArchiveDialogOpen(true);
  };

  const handleConfirmArchive = async () => {
    if (!claimToArchive) return;

    setIsArchivingClaim(claimToArchive.id);
    const isUnarchive = claimToArchive.isArchived;

    try {
      archiveClaim(
        {
          url: `/claims/${claimToArchive.id}/${isUnarchive ? "unarchive" : "archive"}`,
          method: "patch",
          values: {},
        },
        {
          onSuccess: () => {
            openNotification?.({
              type: "success",
              message: `Claim ${isUnarchive ? "unarchived" : "archived"} successfully`,
              description: isUnarchive
                ? "The claim is now visible in the default claims list."
                : "The claim has been archived and hidden from the default list.",
            });
            tableQuery.refetch();
            setArchiveDialogOpen(false);
            setClaimToArchive(null);
            setIsArchivingClaim(null);
          },
          onError: (error: any) => {
            openNotification?.({
              type: "error",
              message: `Failed to ${isUnarchive ? "unarchive" : "archive"} claim`,
              description:
                error?.message || "Please try again or contact support.",
            });
            setArchiveDialogOpen(false);
            setClaimToArchive(null);
            setIsArchivingClaim(null);
          },
        }
      );
    } catch (error) {
      console.error("Error in handleConfirmArchive:", error);
      setArchiveDialogOpen(false);
      setClaimToArchive(null);
      setIsArchivingClaim(null);
    }
  };

  const handleCancelArchive = () => {
    setArchiveDialogOpen(false);
    setClaimToArchive(null);
  };

  const sendClaimViaExtension = async (claimData: any) => {
    console.log("[ClaimsList] Starting claim submission via extension", {
      claimId: claimData.id,
      oem: claimData.oem?.name,
    });

    try {
      // Use the new Promise-based sendClaimWithOemConnection
      // It will reject on cancellation or error, resolve on success
      const result = await sendClaimWithOemConnection(
        claimData,
        // Callback to receive workflow manager when workflow starts (for UI progress)
        (workflowResult: SendClaimWithOemConnectionResult) => {
          console.log("[ClaimsList] Workflow started callback", {
            hasWorkflowManager: !!workflowResult.workflowManager,
            tabId: workflowResult.tabId,
          });
          setWorkflowManager(workflowResult.workflowManager);
          setShowProgressOverlay(true);
          setSubmitDialogOpen(false);
        }
      );

      // Success - workflow completed successfully
      console.log("[ClaimsList] Claim sent successfully via extension:", result);

      openNotification?.({
        type: "success",
        message: "Claim submitted successfully",
        description: result.confirmationNumber
          ? `Confirmation: ${result.confirmationNumber}`
          : "Claim has been sent to the OEM portal",
      });

      // Refresh the claims list
      await tableQuery.refetch();

    } catch (error) {
      console.log("[ClaimsList] sendClaimWithOemConnection error:", error);

      // Check if this is a typed WorkflowError
      if (isWorkflowError(error)) {
        if (isWorkflowCancelledError(error)) {
          // User cancelled - show warning notification
          console.log("[ClaimsList] Workflow cancelled by user:", error.reason);
          openNotification?.({
            type: "warning",
            message: "Submission Stopped",
            description:
              "You've cancelled the claim submission. The OEM portal window has been closed.",
          });
        } else {
          // Workflow failed - show error notification
          console.error("[ClaimsList] Workflow failed:", error.message);
          openNotification?.({
            type: "error",
            message: "Failed to submit claim",
            description: error.message || "Please check the extension and try again",
          });
        }
      } else {
        // Unexpected error
        console.error("[ClaimsList] Unexpected error:", error);
        openNotification?.({
          type: "error",
          message: "Extension error",
          description:
            error instanceof Error ? error.message : "Unknown error occurred",
        });
      }
    } finally {
      // Clean up state
      setIsSendingClaim(null);
      setShowProgressOverlay(false);
      setWorkflowManager(null);
      setClaimToSubmit(null);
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
    setIsSendingClaim(null);
  };

  // Helper function to determine if send button should be disabled
  const getSendButtonDisabled = (row: any) => {
    if (isSuperAdmin(identity?.role) || isStaffAdmin(identity?.role)) {
      // DealerEdge super admin and staff users: Can send PENDING and READY_TO_SEND claims
      return !["PENDING", "READY_TO_SEND"].includes(row.status);
    } else if (isDealershipUser(identity?.role)) {
      // Dealership users: Can send PENDING or REJECTION_RISK claims
      return !["PENDING", "REJECTION_RISK"].includes(row.status);
    }
    return true; // Disable by default if role not recognized
  };

  // Helper function to determine if sync button should be visible and enabled
  const getSyncButtonDisabled = (row: any) => {
    // Show sync button for dealership users, super admin, and staff admin
    if (
      !isDealershipUser(identity?.role) &&
      !isSuperAdmin(identity?.role) &&
      !isStaffAdmin(identity?.role)
    ) {
      return true;
    }
    // Only enable for PENDING or REJECTION_RISK claims
    return !["PENDING", "REJECTION_RISK"].includes(row.status);
  };

  // Helper function to get sync button tooltip text
  const getSyncButtonTooltip = (row: any) => {
    if (isSyncingClaim === row.id) {
      return "Syncing with DMS...";
    }

    if (
      !isDealershipUser(identity?.role) &&
      !isSuperAdmin(identity?.role) &&
      !isStaffAdmin(identity?.role)
    ) {
      return "Sync not available for this user role";
    }

    if (["PENDING", "REJECTION_RISK"].includes(row.status)) {
      return "Sync with DMS to fetch latest RO information";
    }

    return "Sync only available for pending claims or claims at risk of rejection";
  };

  // Helper function to get appropriate tooltip text
  const getSendButtonTooltip = (row: any) => {
    if (isSendingClaim === row.id) {
      return "Sending...";
    }

    if (isSuperAdmin(identity?.role) || isStaffAdmin(identity?.role)) {
      // DealerEdge super admin and staff users
      if (row.status === "PENDING") {
        return "Send pending claim via browser extension";
      } else if (row.status === "READY_TO_SEND") {
        return "Send claim via browser extension";
      } else if (row.status === "IN_PROGRESS") {
        return "Claim is being processed by OEM";
      } else if (row.status === "APPROVED") {
        return "Claim already approved";
      } else if (row.status === "REJECTED") {
        return "Claim was rejected";
      }
      return `Claim must be pending or ready to send`;
    } else if (isDealershipUser(identity?.role)) {
      // Dealership users
      if (row.status === "PENDING") {
        return "Submit claim";
      } else if (row.status === "REJECTION_RISK") {
        return "Override risk and send claim";
      } else if (row.status === "READY_TO_SEND") {
        return "Already sending to OEM";
      } else if (row.status === "IN_PROGRESS") {
        return "Claim is being processed by OEM";
      } else if (row.status === "APPROVED") {
        return "Claim already approved";
      } else if (row.status === "REJECTED") {
        return "Claim was rejected";
      }
      return "Cannot send this claim";
    }

    return "Send"; // Default fallback
  };

  const handleRowClick = (params: any) => {
    go({
      to: {
        resource: "claims",
        action: "show",
        id: params.row.id,
      },
    });
  };

  const columns: GridColDef[] = [
    {
      field: "r0Number",
      headerName: "RO Number",
      flex: 1,
      renderCell: (params) => (
        <Tooltip title={params.value || "N/A"} arrow>
          <Typography
            variant="body2"
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {params.value || "N/A"}
          </Typography>
        </Tooltip>
      ),
    },
    {
      field: "vin",
      headerName: "VIN",
      flex: 1.4,
      renderCell: (params) => (
        <Tooltip title={params.value || "N/A"} arrow>
          <Typography
            variant="body2"
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {params.value || "N/A"}
          </Typography>
        </Tooltip>
      ),
    },
    {
      field: "oem",
      headerName: "Make",
      flex: 0.8,
      renderCell: (params) => {
        const value = params.row?.oem?.name || "-";
        return (
          <Tooltip title={value} arrow>
            <Typography
              variant="body2"
              sx={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {value}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: "model",
      headerName: "Model",
      flex: 1.4,
      renderCell: (params) => {
        const model = params.row?.model || "Unknown";
        const year = params.row?.year;
        const displayValue = year ? `${model} ${year}` : model;
        return (
          <Tooltip title={displayValue} arrow>
            <Typography
              variant="body2"
              sx={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {displayValue}
            </Typography>
          </Tooltip>
        );
      },
    },
    ...(isAdmin(identity?.role)
      ? [
          {
            field: "dealership",
            headerName: "Dealership",
            flex: 1,
            renderCell: (params: any) => {
              const value = params.row?.dealership?.name || "-";
              return (
                <Tooltip title={value} arrow>
                  <Typography
                    variant="body2"
                    sx={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {value}
                  </Typography>
                </Tooltip>
              );
            },
          },
        ]
      : []),
    {
      field: "amount",
      headerName: "Amount",
      flex: 0.9,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => {
        const formattedValue = new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(params.value);

        return (
          <Tooltip title={formattedValue} arrow>
            <Typography
              variant="body2"
              sx={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {formattedValue}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: "status",
      headerName: "Status",
      flex: 0.9,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        // Extract rejection risk data if available using the correct backend field names
        const rejectionRiskData =
          params.row.status === "REJECTION_RISK" &&
          (params.row.rejectionRiskLevel || params.row.rejectionRiskMotive)
            ? {
                riskLevel: params.row.rejectionRiskLevel || "HIGH",
                reason:
                  params.row.rejectionRiskMotive || "Risk assessment pending",
                description: params.row.rejectionRiskMotive,
              }
            : undefined;

        return (
          <ClaimStatusChip
            value={params.value}
            userRole={identity?.role}
            claimId={params.row.r0Number || params.row.id}
            rejectionRiskData={rejectionRiskData}
          />
        );
      },
    },
    {
      field: "submittedAt",
      headerName: "Submitted",
      flex: 0.8,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const displayValue = params.value ? (
          <CreatedAt value={params.value} />
        ) : (
          "N/A"
        );

        const tooltipValue = params.value
          ? new Date(params.value).toLocaleString()
          : "Not submitted yet";

        return (
          <Tooltip title={tooltipValue} arrow>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
              }}
            >
              {displayValue}
            </Box>
          </Tooltip>
        );
      },
    },
    {
      field: "assigned",
      headerName: "Assigned",
      flex: 0.8,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const assigned = params.row.assignedUsers || [];

        if (!assigned.length) {
          return (
            <Tooltip title="No user assigned" arrow>
              <Typography
                variant="body2"
                sx={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                N/A
              </Typography>
            </Tooltip>
          );
        }
        const assignedNames = assigned
          .map((user: any) => user.name || "Unknown")
          .join(", ");

        return (
          <Tooltip title={`Assigned to: ${assignedNames}`} arrow>
            <Stack direction="row" spacing={-1} justifyContent="center">
              {assigned.map((user: any) => (
                <Avatar
                  key={user.id}
                  src={user.avatar}
                  alt={user.name}
                  sx={{
                    width: 28,
                    height: 28,
                    fontSize: 14,
                    border: "2px solid #fff",
                  }}
                >
                  {user.name
                    ? user.name
                        .split(" ")
                        .map((n: string) => n[0])
                        .join("")
                    : "?"}
                </Avatar>
              ))}
            </Stack>
          </Tooltip>
        );
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 1,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            height: "100%",
          }}
        >
          {/* Show N/A for approved/rejected claims, otherwise show action buttons */}
          {params.row.status === "APPROVED" ||
          params.row.status === "REJECTED" ? (
            "N/A"
          ) : (
            <Stack
              direction="row"
              spacing={1}
              justifyContent="flex-end"
              alignItems="center"
            >
              {/* Sync button - only show if user has access AND claim status allows sync */}
              {(isDealershipUser(identity?.role) ||
                isSuperAdmin(identity?.role) ||
                isStaffAdmin(identity?.role)) &&
                params.row.status !== "IN_PROGRESS" &&
                !getSyncButtonDisabled(params.row) && (
                  <IconButton
                    size="small"
                    onClick={(event) => handleSyncClick(event, params.row)}
                    disabled={isSyncingClaim === params.row.id}
                  >
                    <Tooltip title={getSyncButtonTooltip(params.row)} arrow>
                      {isSyncingClaim === params.row.id ? (
                        <CircularProgress size={16} />
                      ) : (
                        <SyncIcon fontSize="small" />
                      )}
                    </Tooltip>
                  </IconButton>
                )}

              {/* Approve/Reject buttons - only for IN_PROGRESS claims for super admin and staff admin */}
              {(isSuperAdmin(identity?.role) || isStaffAdmin(identity?.role)) &&
                params.row.status === "IN_PROGRESS" && (
                  <>
                    <IconButton
                      size="small"
                      onClick={(event) => handleApproveClick(event, params.row)}
                      disabled={
                        isApprovingClaim === params.row.id ||
                        isRejectingClaim === params.row.id
                      }
                      sx={{
                        color: STATUS_COLORS.APPROVED.main,
                        "&:hover": {
                          color: STATUS_COLORS.APPROVED.dark,
                        },
                      }}
                    >
                      <Tooltip title="Approve claim" arrow>
                        {isApprovingClaim === params.row.id ? (
                          <CircularProgress size={16} />
                        ) : (
                          <ApproveIcon fontSize="small" />
                        )}
                      </Tooltip>
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={(event) => handleRejectClick(event, params.row)}
                      disabled={
                        isApprovingClaim === params.row.id ||
                        isRejectingClaim === params.row.id
                      }
                      sx={{
                        color: STATUS_COLORS.REJECTED.main,
                        "&:hover": {
                          color: STATUS_COLORS.REJECTED.dark,
                        },
                      }}
                    >
                      <Tooltip title="Reject claim" arrow>
                        {isRejectingClaim === params.row.id ? (
                          <CircularProgress size={16} />
                        ) : (
                          <RejectIcon fontSize="small" />
                        )}
                      </Tooltip>
                    </IconButton>
                  </>
                )}

              {/* Attachments button - only visible for dealership users */}
              {isDealershipUser(identity?.role) && (
                <IconButton
                  size="small"
                  onClick={(event) => handleAttachmentsClick(event, params.row)}
                >
                  <Tooltip title="Manage attachments" arrow>
                    <AttachFileIcon fontSize="small" />
                  </Tooltip>
                </IconButton>
              )}

              {/* Send button - only show if claim status allows send */}
              {params.row.status !== "IN_PROGRESS" &&
                !getSendButtonDisabled(params.row) &&
                !params.row.isArchived && (
                  <IconButton
                    size="small"
                    onClick={(event) => handleSendClick(event, params.row)}
                    disabled={isSendingClaim === params.row.id}
                    sx={{
                      color: "primary.main",
                      "&:hover": {
                        color: "primary.dark",
                      },
                    }}
                  >
                    <Tooltip title={getSendButtonTooltip(params.row)} arrow>
                      {isSendingClaim === params.row.id ? (
                        <CircularProgress size={16} />
                      ) : (
                        <SendIcon fontSize="small" />
                      )}
                    </Tooltip>
                  </IconButton>
                )}

              {/* Archive/Unarchive button - only for admin users */}
              {canArchiveClaims(identity?.role) && (
                <IconButton
                  size="small"
                  onClick={(event) => handleArchiveClick(event, params.row)}
                  disabled={isArchivingClaim === params.row.id}
                  sx={{
                    color: STATUS_COLORS.ARCHIVED.main,
                    "&:hover": {
                      color: STATUS_COLORS.ARCHIVED.dark,
                    },
                  }}
                >
                  <Tooltip
                    title={
                      isArchivingClaim === params.row.id
                        ? params.row.isArchived
                          ? "Unarchiving..."
                          : "Archiving..."
                        : params.row.isArchived
                        ? "Unarchive claim"
                        : "Archive claim"
                    }
                    arrow
                  >
                    {isArchivingClaim === params.row.id ? (
                      <CircularProgress size={16} />
                    ) : params.row.isArchived ? (
                      <UnarchiveIcon fontSize="small" />
                    ) : (
                      <ArchiveIcon fontSize="small" />
                    )}
                  </Tooltip>
                </IconButton>
              )}
            </Stack>
          )}
        </Box>
      ),
    },
  ];

  const isLoading = tableQuery.isLoading;
  const hasData = (tableQuery.data?.data?.length || 0) > 0;
  const hasSearchFilter = searchValue.trim().length > 0;
  const hasAnyFilter =
    hasSearchFilter || statusFilter || oemFilter || dealershipFilter || includeArchivedClaims;

  return (
    <>
      {/* Summary Cards in a single outlined card */}
      <Box
        sx={{
          mb: 3,
          borderRadius: 3,
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
          p: 2,
          boxShadow: 0,
        }}
      >
        <Grid container>
          <Grid
            item
            xs={12}
            sm={6}
            md={3}
            sx={{
              borderRight: {
                xs: "none",
                md: "1px solid",
                borderColor: "grey.200",
              },
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              spacing={2}
              sx={{ width: "100%", py: 2, px: 1 }}
            >
              <Description color="primary" fontSize="large" />
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Total claims
                </Typography>
                <Typography
                  variant="h4"
                  sx={{ fontWeight: 600 }}
                >{`$${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}</Typography>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  {totalGrowth >= 0 ? (
                    <TrendingUp color="success" fontSize="small" />
                  ) : (
                    <TrendingDown color="error" fontSize="small" />
                  )}
                  <Typography
                    variant="caption"
                    color={totalGrowth >= 0 ? "success.main" : "error.main"}
                  >
                    {Math.abs(totalGrowth)}% from last week
                  </Typography>
                </Stack>
              </Box>
            </Stack>
          </Grid>
          <Grid
            item
            xs={12}
            sm={6}
            md={3}
            sx={{
              borderRight: {
                xs: "none",
                md: "1px solid",
                borderColor: "grey.200",
              },
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              spacing={2}
              sx={{ width: "100%", py: 2, px: 1 }}
            >
              <HourglassEmpty
                sx={{ color: STATUS_COLORS.PENDING.main }}
                fontSize="large"
              />
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  {getStatusLabel("PENDING", identity?.role)} claims
                </Typography>
                <Typography
                  variant="h4"
                  sx={{ fontWeight: 600 }}
                >{`$${pendingAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}</Typography>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  {pendingGrowth >= 0 ? (
                    <TrendingUp color="success" fontSize="small" />
                  ) : (
                    <TrendingDown color="error" fontSize="small" />
                  )}
                  <Typography
                    variant="caption"
                    color={pendingGrowth >= 0 ? "success.main" : "error.main"}
                  >
                    {Math.abs(pendingGrowth)}% from last week
                  </Typography>
                </Stack>
              </Box>
            </Stack>
          </Grid>
          <Grid
            item
            xs={12}
            sm={6}
            md={3}
            sx={{
              borderRight: {
                xs: "none",
                md: "1px solid",
                borderColor: "grey.200",
              },
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              spacing={2}
              sx={{ width: "100%", py: 2, px: 1 }}
            >
              <CheckCircle
                sx={{ color: STATUS_COLORS.APPROVED.main }}
                fontSize="large"
              />
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  {getStatusLabel("APPROVED", identity?.role)} claims
                </Typography>
                <Typography
                  variant="h4"
                  sx={{ fontWeight: 600 }}
                >{`$${approvedAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}</Typography>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  {approvedGrowth >= 0 ? (
                    <TrendingUp color="success" fontSize="small" />
                  ) : (
                    <TrendingDown color="error" fontSize="small" />
                  )}
                  <Typography
                    variant="caption"
                    color={approvedGrowth >= 0 ? "success.main" : "error.main"}
                  >
                    {Math.abs(approvedGrowth)}% from last week
                  </Typography>
                </Stack>
              </Box>
            </Stack>
          </Grid>
          <Grid
            item
            xs={12}
            sm={6}
            md={3}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              spacing={2}
              sx={{ width: "100%", py: 2, px: 1 }}
            >
              <ErrorIcon
                sx={{ color: STATUS_COLORS.REJECTED.main }}
                fontSize="large"
              />
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  {getStatusLabel("REJECTED", identity?.role)} claims
                </Typography>
                <Typography
                  variant="h4"
                  sx={{ fontWeight: 600 }}
                >{`$${rejectedAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}</Typography>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  {rejectedGrowth >= 0 ? (
                    <TrendingUp color="success" fontSize="small" />
                  ) : (
                    <TrendingDown color="error" fontSize="small" />
                  )}
                  <Typography
                    variant="caption"
                    color={rejectedGrowth >= 0 ? "success.main" : "error.main"}
                  >
                    {Math.abs(rejectedGrowth)}% from last week
                  </Typography>
                </Stack>
              </Box>
            </Stack>
          </Grid>
        </Grid>
      </Box>

      {/* Search Bar and Filters */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={isSuperAdmin(identity?.role) ? 2.4 : 3}>
            <TextField
              value={searchValue}
              onChange={handleSearchChange}
              placeholder="Search by RO Number ..."
              size="small"
              fullWidth
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: "background.paper",
                  borderRadius: 1,
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "action.active" }} />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={isSuperAdmin(identity?.role) ? 2.4 : 3}>
            <FormControl
              fullWidth
              size="small"
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: "background.paper",
                  borderRadius: 1,
                },
              }}
            >
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => handleStatusFilterChange(e.target.value)}
              >
                <MenuItem value="">All Statuses</MenuItem>
                {Object.entries(getStatusLabelsForRole(identity?.role)).map(
                  ([key, label]) => (
                    <MenuItem key={key} value={key}>
                      {label}
                    </MenuItem>
                  )
                )}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={isSuperAdmin(identity?.role) ? 2.4 : 3}>
            <Autocomplete
              size="small"
              options={Array.isArray(availableOEMs) ? availableOEMs : []}
              getOptionLabel={(option) => option.name || ""}
              value={
                Array.isArray(availableOEMs)
                  ? availableOEMs.find((oem) => oem.id === oemFilter) || null
                  : null
              }
              onChange={(event, newValue) => {
                handleOEMFilterChange(newValue ? newValue.id : "");
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Make"
                  placeholder="Search Makes..."
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      backgroundColor: "background.paper",
                      borderRadius: 1,
                    },
                  }}
                />
              )}
              renderOption={(props, option) => (
                <Box component="li" {...props}>
                  {option.name}
                </Box>
              )}
              ListboxProps={{
                style: {
                  maxHeight: 300,
                },
              }}
              noOptionsText="No Makes found"
              clearOnBlur
              selectOnFocus
              handleHomeEndKeys
            />
          </Grid>

          {/* Dealership Filter (Admin Only) */}
          {isAdmin(identity?.role) && (
            <Grid
              item
              xs={12}
              sm={6}
              md={isSuperAdmin(identity?.role) ? 2.4 : 3}
            >
              <Autocomplete
                size="small"
                options={
                  Array.isArray(availableDealerships)
                    ? availableDealerships
                    : []
                }
                getOptionLabel={(option) => option.name || ""}
                value={
                  Array.isArray(availableDealerships)
                    ? availableDealerships.find(
                        (dealership) => dealership.id === dealershipFilter
                      ) || null
                    : null
                }
                onChange={(event, newValue) => {
                  handleDealershipFilterChange(newValue ? newValue.id : "");
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Dealership"
                    placeholder="Search Dealerships..."
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        backgroundColor: "background.paper",
                        borderRadius: 1,
                      },
                    }}
                  />
                )}
                renderOption={(props, option) => (
                  <Box component="li" {...props}>
                    {option.name}
                  </Box>
                )}
                ListboxProps={{
                  style: {
                    maxHeight: 300,
                  },
                }}
                noOptionsText="No Dealerships found"
                clearOnBlur
                selectOnFocus
                handleHomeEndKeys
              />
            </Grid>
          )}

          {/* Include Archived Checkbox (Admin Only) */}
          {canArchiveClaims(identity?.role) && (
            <Grid
              item
              xs={12}
              sm={6}
              md="auto"
              sx={{
                display: "flex",
                alignItems: "center",
              }}
            >
              <FormControlLabel
                control={
                  <Checkbox
                    checked={includeArchivedClaims}
                    onChange={handleIncludeArchivedChange}
                    size="small"
                  />
                }
                label={
                  <Typography variant="body2" color="text.secondary">
                    Include archived
                  </Typography>
                }
                sx={{
                  ml: 0,
                  "& .MuiFormControlLabel-label": {
                    ml: 0.5,
                  },
                }}
              />
            </Grid>
          )}

          {/* Sync All Claims Button (Super Admin Only) */}
          {isSuperAdmin(identity?.role) && (
            <Grid
              item
              xs={12}
              sm={6}
              md={isSuperAdmin(identity?.role) ? 2.4 : 3}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
              }}
            >
              {isPolling || hasActiveJobs ? (
                // Show simple progress UI when polling
                <Box
                  sx={{
                    minWidth: 200,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mb: 1,
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      Syncing Claims...
                    </Typography>
                  </Box>
                  <LinearProgress
                    sx={{
                      width: "100%",
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: (theme) => theme.palette.grey[200],
                      "& .MuiLinearProgress-bar": {
                        borderRadius: 3,
                      },
                    }}
                  />
                  {estimatedCompletion && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ mt: 0.5 }}
                    >
                      Est. completion:{" "}
                      {estimatedCompletion.toLocaleTimeString()}
                    </Typography>
                  )}
                </Box>
              ) : (
                // Show button when not polling
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={
                    isProcessingAllClaims ? (
                      <CircularProgress size={20} />
                    ) : (
                      <SyncIcon />
                    )
                  }
                  onClick={handleProcessAllClick}
                  disabled={isProcessingAllClaims}
                  sx={{ borderRadius: 1, textTransform: "none" }}
                >
                  {isProcessingAllClaims ? "Starting..." : "Sync All Claims"}
                </Button>
              )}
            </Grid>
          )}
        </Grid>
      </Box>
      {!isLoading && !hasData && (
        <EmptyState
          icon={<WarningAmberIcon />}
          title={hasAnyFilter ? "No matching claims found" : "No claims yet"}
          description={
            hasAnyFilter
              ? "No claims match your current filters. Try adjusting your search criteria or clearing the filters to see all claims."
              : "You haven't submitted any claims yet. Once you do, they'll be listed here for you to manage and track."
          }
        />
      )}
      {hasData && (
        <DataGrid
          {...dataGridProps}
          columns={columns}
          sx={{
            ...styles.dataGrid,
            cursor: "pointer",
            "& .MuiDataGrid-row.archived-row": {
              backgroundColor: STATUS_COLORS.ARCHIVED.bg,
              "&:hover": {
                backgroundColor: "#e5e7eb",
              },
            },
          }}
          getRowClassName={(params) =>
            params.row.isArchived ? "archived-row" : ""
          }
          disableColumnMenu
          disableRowSelectionOnClick
          autoHeight
          onRowClick={handleRowClick}
        />
      )}

      <ExtensionInstallDialog
        open={extensionDialogOpen}
        onClose={handleExtensionDialogClose}
        onExtensionReady={handleExtensionReady}
        claimData={pendingClaimData}
      />

      <ClaimSubmitDialog
        open={submitDialogOpen}
        onClose={handleCancelSubmit}
        onConfirm={handleConfirmSubmit}
        isSubmitting={isSendingClaim === claimToSubmit?.id}
        isAdminMode={isAdmin(identity?.role)}
        claimData={
          claimToSubmit
            ? {
                r0Number: claimToSubmit.r0Number,
                vin: claimToSubmit.vin,
                model: claimToSubmit.model,
                year: claimToSubmit.year,
                oemName: claimToSubmit.oem?.name,
              }
            : undefined
        }
      />

      <ClaimSyncDialog
        open={syncDialogOpen}
        onClose={handleCancelSync}
        onConfirm={handleConfirmSync}
        isLoading={isSyncingClaim === claimToSync?.id}
        claimData={
          claimToSync
            ? {
                r0Number: claimToSync.r0Number,
                vin: claimToSync.vin,
                model: claimToSync.model,
                year: claimToSync.year,
                oemName: claimToSync.oem?.name,
                status: claimToSync.status,
                updatedAt: claimToSync.updatedAt,
              }
            : undefined
        }
      />

      <ClaimAttachmentsDialog
        open={attachmentsDialogOpen}
        onClose={handleCloseAttachmentsDialog}
        claimId={selectedClaimForAttachments?.id || ""}
        claimNumber={selectedClaimForAttachments?.r0Number}
      />

      <ClaimsProcessDialog
        open={processDialogOpen}
        onClose={handleCancelProcessAll}
        onConfirm={handleConfirmProcessAll}
        isLoading={isProcessingAllClaims}
        progress={progress}
        isPolling={isPolling}
        timeRemaining={timeRemaining}
        estimatedCompletion={estimatedCompletion}
        hasActiveJobs={hasActiveJobs}
        pollingError={pollingError}
      />

      <ClaimApproveDialog
        open={approveDialogOpen}
        onClose={handleCancelApprove}
        onConfirm={handleConfirmApprove}
        isSubmitting={isApprovingClaim === claimToApprove?.id}
        claimData={
          claimToApprove
            ? {
                r0Number: claimToApprove.r0Number,
                vin: claimToApprove.vin,
                model: claimToApprove.model,
                year: claimToApprove.year,
                oemName: claimToApprove.oem?.name,
                amount: claimToApprove.amount,
              }
            : undefined
        }
      />

      <ClaimRejectDialog
        open={rejectDialogOpen}
        onClose={handleCancelReject}
        onConfirm={handleConfirmReject}
        isSubmitting={isRejectingClaim === claimToReject?.id}
        claimData={
          claimToReject
            ? {
                r0Number: claimToReject.r0Number,
                vin: claimToReject.vin,
                model: claimToReject.model,
                year: claimToReject.year,
                oemName: claimToReject.oem?.name,
                amount: claimToReject.amount,
              }
            : undefined
        }
      />

      <ClaimArchiveDialog
        open={archiveDialogOpen}
        onClose={handleCancelArchive}
        onConfirm={handleConfirmArchive}
        isSubmitting={isArchivingClaim === claimToArchive?.id}
        isUnarchive={claimToArchive?.isArchived}
        claimData={
          claimToArchive
            ? {
                r0Number: claimToArchive.r0Number,
                vin: claimToArchive.vin,
                model: claimToArchive.model,
                year: claimToArchive.year,
                oemName: claimToArchive.oem?.name,
                amount: claimToArchive.amount,
              }
            : undefined
        }
      />

      {/* Extension Progress Overlay */}
      {showProgressOverlay && workflowManager && (
        <>
          {console.log("[ClaimsList] Rendering ExtensionProgressOverlay", {
            showProgressOverlay,
            hasWorkflowManager: !!workflowManager,
          })}
          <ExtensionProgressOverlay
            workflowManager={workflowManager}
            onClose={() => {
              console.log("[ClaimsList] Closing overlay");
              setShowProgressOverlay(false);
              setWorkflowManager(null);
            }}
            onFocusTab={() => {
              // Focus the extension tab if available
              const state = workflowManager.getState();
              if (state.tabId) {
                window.postMessage(
                  {
                    type: "DEALEREDGE_FRONTEND_FOCUS_TAB",
                    tabId: state.tabId,
                  },
                  "*"
                );
              }
            }}
            onCancel={async () => {
              // Cancel workflow and close OEM portal tab
              // The cancelWorkflow triggers workflowCancelled event which causes
              // the Promise in sendClaimWithOemConnection to reject.
              // The catch block in sendClaimViaExtension handles the notification and cleanup.
              const state = workflowManager.getState();
              console.log("[ClaimsList] Cancelling workflow", {
                correlationId: state.correlationId,
              });

              const result = await cancelWorkflow(
                state.correlationId,
                "User cancelled from frontend"
              );

              // Only show error if cancelWorkflow itself failed (not the workflow)
              if (!result.success && !result.tabClosed) {
                openNotification?.({
                  type: "error",
                  message: "Failed to cancel",
                  description:
                    result.error ||
                    "Could not cancel the process. Please try closing the OEM portal window manually.",
                });
              }
              // Success case: workflowCancelled event is emitted, Promise rejects,
              // catch block in sendClaimViaExtension shows notification and cleans up state
            }}
          />
        </>
      )}
    </>
  );
};
