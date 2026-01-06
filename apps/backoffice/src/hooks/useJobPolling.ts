import { useState, useEffect, useCallback, useRef } from "react";

import { useCustomMutation } from "@refinedev/core";

export interface JobStatus {
  id: string;
  status: "waiting" | "active" | "completed" | "failed" | "stalled";
  progress: number;
  errorMessage?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  jobType: string;
  priority: number;
}

export interface JobsSummary {
  total: number;
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  stalled: number;
  overallProgress: number;
}

export interface JobsStatusResponse {
  summary: JobsSummary;
  jobs: JobStatus[];
  estimatedCompletionTime?: string;
  metadata?: Record<string, any>;
  retrievedAt: string;
  notFound?: string[];
}

export interface ProcessJobResponse {
  success: boolean;
  message: string;
  jobIds: string[];
  totalJobs: number;
  estimatedCompletionTime?: string;
  metadata?: {
    batchId: string;
    [key: string]: any;
  };
  createdAt: string;
}

export interface UseJobPollingOptions {
  /**
   * Polling interval in milliseconds
   * @default 20000 (20 seconds)
   */
  interval?: number;

  /**
   * Callback when all jobs complete successfully
   */
  onComplete?: (result: JobsStatusResponse) => void;

  /**
   * Callback when any job fails
   */
  onError?: (error: string, result?: JobsStatusResponse) => void;

  /**
   * Callback for progress updates
   */
  onProgress?: (progress: number, result: JobsStatusResponse) => void;
}

export interface UseJobPollingReturn {
  /**
   * Current job status data
   */
  jobsStatus: JobsStatusResponse | null;

  /**
   * Whether polling is currently active
   */
  isPolling: boolean;

  /**
   * Whether any jobs are currently running (active or waiting)
   */
  hasActiveJobs: boolean;

  /**
   * Overall progress percentage (0-100)
   */
  progress: number;

  /**
   * Start polling with job IDs or batch ID
   */
  startPolling: (jobIds: string[] | { batchId: string }) => void;

  /**
   * Stop polling manually
   */
  stopPolling: () => void;

  /**
   * Get current status without polling
   */
  refreshStatus: () => Promise<void>;

  /**
   * Loading state for manual refresh
   */
  isRefreshing: boolean;

  /**
   * Error message if polling fails
   */
  error: string | null;

  /**
   * Time remaining (kept for compatibility)
   */
  timeRemaining: number;

  /**
   * Estimated completion time
   */
  estimatedCompletion: Date | null;
}

/**
 * Simplified job polling hook without timeout complexity
 */
export const useJobPolling = (
  options: UseJobPollingOptions = {}
): UseJobPollingReturn => {
  const {
    interval = 20000, // 20 seconds
    onComplete,
    onError,
    onProgress,
  } = options;

  // State
  const [jobsStatus, setJobsStatus] = useState<JobsStatusResponse | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentJobIds, setCurrentJobIds] = useState<string[]>([]);
  const [currentBatchId, setCurrentBatchId] = useState<string | null>(null);

  // Single ref for interval cleanup
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Mutations
  const { mutate: checkJobsStatus } = useCustomMutation();
  const { mutate: checkBatchStatus } = useCustomMutation();

  // Derived state
  const hasActiveJobs = jobsStatus?.summary
    ? jobsStatus.summary.waiting + jobsStatus.summary.active > 0
    : false;

  const progress = jobsStatus?.summary?.overallProgress || 0;

  const estimatedCompletion = jobsStatus?.estimatedCompletionTime
    ? new Date(jobsStatus.estimatedCompletionTime)
    : null;

  /**
   * Clean up interval and reset state
   */
  const cleanup = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPolling(false);
  }, []);

  /**
   * Fetch job status from API
   */
  const fetchJobsStatus = useCallback(
    async (isManualRefresh = false): Promise<boolean> => {
      if (isManualRefresh) {
        setIsRefreshing(true);
      }

      setError(null);

      try {
        let response: JobsStatusResponse | null = null;

        if (currentBatchId) {
          // Fetch by batch ID
          await new Promise<void>((resolve, reject) => {
            checkBatchStatus(
              {
                url: `/claims/process/${currentBatchId}/status`,
                method: "get",
              },
              {
                onSuccess: (data: any) => {
                  response = data?.data || data;
                  resolve();
                },
                onError: (error: any) => {
                  reject(error);
                },
              }
            );
          });
        } else if (currentJobIds.length > 0) {
          // Fetch by job IDs
          await new Promise<void>((resolve, reject) => {
            checkJobsStatus(
              {
                url: "/claims/process/status",
                method: "post",
                values: {
                  jobIds: currentJobIds,
                  includeDetails: true,
                },
              },
              {
                onSuccess: (data: any) => {
                  response = data?.data || data;
                  resolve();
                },
                onError: (error: any) => {
                  reject(error);
                },
              }
            );
          });
        }

        if (response) {
          setJobsStatus(response);

          // Call progress callback
          if (onProgress) {
            onProgress(response.summary.overallProgress, response);
          }

          // Check if all jobs are completed or failed
          const hasRunningJobs =
            response.summary.waiting + response.summary.active > 0;

          if (!hasRunningJobs) {
            // All jobs finished - stop polling
            cleanup();

            if (response.summary.failed > 0) {
              // Some jobs failed
              const errorMessage = `${response.summary.failed} job(s) failed`;
              setError(errorMessage);
              if (onError) {
                onError(errorMessage, response);
              }
            } else {
              // All jobs completed successfully
              if (onComplete) {
                onComplete(response);
              }
            }

            return false; // Stop polling
          }

          return true; // Continue polling
        }

        return false;
      } catch (error: any) {
        const errorMessage = error?.message || "Failed to fetch job status";
        setError(errorMessage);

        if (onError) {
          onError(errorMessage);
        }

        // Stop polling on error
        cleanup();
        return false;
      } finally {
        if (isManualRefresh) {
          setIsRefreshing(false);
        }
      }
    },
    [
      currentJobIds,
      currentBatchId,
      checkJobsStatus,
      checkBatchStatus,
      onProgress,
      onComplete,
      onError,
      cleanup,
    ]
  );

  /**
   * Start polling
   */
  const startPolling = useCallback(
    (jobIds: string[] | { batchId: string }) => {
      // Clean up any existing polling
      cleanup();

      // Set up new polling parameters
      if (Array.isArray(jobIds)) {
        setCurrentJobIds(jobIds);
        setCurrentBatchId(null);
      } else {
        setCurrentJobIds([]);
        setCurrentBatchId(jobIds.batchId);
      }

      setError(null);
      setIsPolling(true);

      // Set up simple polling interval
      intervalRef.current = setInterval(async () => {
        const shouldContinue = await fetchJobsStatus();
        if (!shouldContinue) {
          cleanup();
        }
      }, interval);

      // Trigger immediate first fetch
      fetchJobsStatus();
    },
    [cleanup, interval, fetchJobsStatus]
  );

  /**
   * Stop polling manually
   */
  const stopPolling = useCallback(() => {
    cleanup();
  }, [cleanup]);

  /**
   * Refresh status manually without starting polling
   */
  const refreshStatus = useCallback(async () => {
    if (!currentJobIds.length && !currentBatchId) {
      return;
    }

    await fetchJobsStatus(true);
  }, [fetchJobsStatus, currentJobIds, currentBatchId]);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    jobsStatus,
    isPolling,
    hasActiveJobs,
    progress,
    startPolling,
    stopPolling,
    refreshStatus,
    isRefreshing,
    error,
    timeRemaining: 0, // Kept for compatibility but not used
    estimatedCompletion,
  };
};
