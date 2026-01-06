import { useState, useEffect, useCallback, useRef } from "react";
import { useCustomMutation } from "@refinedev/core";
/**
 * Simplified job polling hook without timeout complexity
 */
export const useJobPolling = (options = {}) => {
    const { interval = 20000, // 20 seconds
    onComplete, onError, onProgress, } = options;
    // State
    const [jobsStatus, setJobsStatus] = useState(null);
    const [isPolling, setIsPolling] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [currentJobIds, setCurrentJobIds] = useState([]);
    const [currentBatchId, setCurrentBatchId] = useState(null);
    // Single ref for interval cleanup
    const intervalRef = useRef(null);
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
    const fetchJobsStatus = useCallback(async (isManualRefresh = false) => {
        if (isManualRefresh) {
            setIsRefreshing(true);
        }
        setError(null);
        try {
            let response = null;
            if (currentBatchId) {
                // Fetch by batch ID
                await new Promise((resolve, reject) => {
                    checkBatchStatus({
                        url: `/claims/process/${currentBatchId}/status`,
                        method: "get",
                    }, {
                        onSuccess: (data) => {
                            response = data?.data || data;
                            resolve();
                        },
                        onError: (error) => {
                            reject(error);
                        },
                    });
                });
            }
            else if (currentJobIds.length > 0) {
                // Fetch by job IDs
                await new Promise((resolve, reject) => {
                    checkJobsStatus({
                        url: "/claims/process/status",
                        method: "post",
                        values: {
                            jobIds: currentJobIds,
                            includeDetails: true,
                        },
                    }, {
                        onSuccess: (data) => {
                            response = data?.data || data;
                            resolve();
                        },
                        onError: (error) => {
                            reject(error);
                        },
                    });
                });
            }
            if (response) {
                setJobsStatus(response);
                // Call progress callback
                if (onProgress) {
                    onProgress(response.summary.overallProgress, response);
                }
                // Check if all jobs are completed or failed
                const hasRunningJobs = response.summary.waiting + response.summary.active > 0;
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
                    }
                    else {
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
        }
        catch (error) {
            const errorMessage = error?.message || "Failed to fetch job status";
            setError(errorMessage);
            if (onError) {
                onError(errorMessage);
            }
            // Stop polling on error
            cleanup();
            return false;
        }
        finally {
            if (isManualRefresh) {
                setIsRefreshing(false);
            }
        }
    }, [
        currentJobIds,
        currentBatchId,
        checkJobsStatus,
        checkBatchStatus,
        onProgress,
        onComplete,
        onError,
        cleanup,
    ]);
    /**
     * Start polling
     */
    const startPolling = useCallback((jobIds) => {
        // Clean up any existing polling
        cleanup();
        // Set up new polling parameters
        if (Array.isArray(jobIds)) {
            setCurrentJobIds(jobIds);
            setCurrentBatchId(null);
        }
        else {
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
    }, [cleanup, interval, fetchJobsStatus]);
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
