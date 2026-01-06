/**
 * Workflow Stage Manager for DealerEdge Extension
 * Manages workflow state, stage transitions, and event emission
 */
import { STAGE_METADATA, getAllStagesInOrder, isValidStageTransition, } from "../constants/extension-stages";
import { StageStatus, ErrorCategory, } from "../types/extension";
import { logger } from "./logger";
/**
 * Workflow Manager class
 * Handles workflow state management, stage transitions, and event emission
 */
export class WorkflowManager {
    state;
    eventListeners = new Map();
    STORAGE_KEY_PREFIX = "dealeredge_workflow_";
    constructor(correlationId, claimId, oemName, claimMetadata) {
        // Initialize state
        this.state = this.createInitialState(correlationId, claimId, oemName, claimMetadata);
        // Try to restore from localStorage
        const saved = this.loadState(correlationId);
        if (saved) {
            this.state = saved;
            // Preserve new metadata if provided (in case of re-initialization)
            if (claimMetadata) {
                this.state.claimMetadata = claimMetadata;
            }
            logger.info("Restored workflow state from storage", {
                correlationId,
                stage: saved.currentStage || "none",
            });
        }
        else {
            logger.info("Created new workflow state", {
                correlationId,
            });
        }
    }
    /**
     * Create initial workflow state
     */
    createInitialState(correlationId, claimId, oemName, claimMetadata) {
        const stages = getAllStagesInOrder();
        const stageProgress = {};
        // Initialize all stages as pending
        stages.forEach((stage) => {
            stageProgress[stage] = {
                stage,
                status: StageStatus.PENDING,
            };
        });
        return {
            correlationId,
            claimId,
            oemName,
            currentStage: null,
            stages: stageProgress,
            overallStatus: "idle",
            claimMetadata,
        };
    }
    /**
     * Start workflow
     */
    start(tabId) {
        console.log("[WorkflowManager] Starting workflow", {
            correlationId: this.state.correlationId,
            claimId: this.state.claimId,
            oemName: this.state.oemName,
            tabId,
        });
        this.state.overallStatus = "running";
        this.state.startedAt = new Date().toISOString();
        this.state.tabId = tabId;
        logger.info("Workflow started", {
            correlationId: this.state.correlationId,
            metadata: {
                claimId: this.state.claimId,
                oemName: this.state.oemName,
                tabId,
            },
        });
        this.saveState();
        console.log("[WorkflowManager] About to emit workflowStarted event");
        // Emit workflowStarted event to trigger overlay display
        this.emit("workflowStarted", {
            correlationId: this.state.correlationId,
            claimId: this.state.claimId,
            oemName: this.state.oemName,
            tabId,
        });
        console.log("[WorkflowManager] workflowStarted event emitted");
    }
    /**
     * Handle stage started message
     */
    handleStageStarted(message) {
        const { stage, correlationId } = message;
        // Validate transition
        if (!isValidStageTransition(this.state.currentStage, stage)) {
            logger.warn("Invalid stage transition attempted", {
                correlationId,
                metadata: {
                    from: this.state.currentStage || "null",
                    to: stage,
                },
            });
        }
        // Update state
        this.state.currentStage = stage;
        this.state.stages[stage] = {
            stage,
            status: StageStatus.IN_PROGRESS,
            startedAt: new Date().toISOString(),
        };
        const metadata = STAGE_METADATA[stage];
        logger.logStageTransition(metadata.displayName, "started", correlationId || this.state.correlationId, metadata.order, message.totalStages);
        this.saveState();
        this.emit("stageStarted", message);
    }
    /**
     * Handle stage progress update
     */
    handleStageProgress(message) {
        const { stage, currentAction, progress, correlationId } = message;
        if (this.state.currentStage !== stage) {
            logger.warn("Received progress for non-current stage", {
                correlationId,
                metadata: {
                    expected: this.state.currentStage,
                    received: stage,
                },
            });
            return;
        }
        // Update stage progress
        this.state.stages[stage] = {
            ...this.state.stages[stage],
            currentAction,
            progress,
        };
        logger.debug(`Stage progress: ${currentAction}`, {
            correlationId,
            stage,
            metadata: { progress },
        });
        this.saveState();
        this.emit("stageProgress", message);
    }
    /**
     * Handle stage completed
     */
    handleStageCompleted(message) {
        const { stage, duration, correlationId, stageNumber, totalStages } = message;
        // Update stage
        this.state.stages[stage] = {
            ...this.state.stages[stage],
            status: StageStatus.COMPLETED,
            completedAt: new Date().toISOString(),
            duration,
        };
        const metadata = STAGE_METADATA[stage];
        logger.logStageTransition(metadata.displayName, "completed", correlationId || this.state.correlationId, stageNumber, totalStages, duration);
        // Check if workflow is complete
        if (stageNumber === totalStages) {
            this.completeWorkflow(true);
        }
        this.saveState();
        this.emit("stageCompleted", message);
    }
    /**
     * Handle stage failed
     */
    handleStageFailed(message) {
        const { stage, error, willRetry, retryCount, correlationId } = message;
        // DEDUPLICATION: Skip if workflow is already cancelled
        // This prevents "Failed to submit claim" errors when user cancels
        if (this.state.overallStatus === "cancelled") {
            logger.debug("Ignoring stage failed - workflow already cancelled", {
                correlationId,
                metadata: { stage, error: error.message },
            });
            return;
        }
        // Update stage
        this.state.stages[stage] = {
            ...this.state.stages[stage],
            status: willRetry ? StageStatus.RETRYING : StageStatus.FAILED,
            error,
            retryCount,
        };
        const metadata = STAGE_METADATA[stage];
        logger.logStageTransition(metadata.displayName, "failed", correlationId || this.state.correlationId, metadata.order, getAllStagesInOrder().length);
        logger.error(`Stage failed: ${error.message}`, {
            correlationId,
            stage,
            metadata: {
                category: error.category,
                willRetry,
                retryCount,
            },
        });
        // If not retrying, mark workflow as failed
        if (!willRetry) {
            this.completeWorkflow(false, error);
        }
        this.saveState();
        this.emit("stageFailed", message);
    }
    /**
     * Handle stage retry
     */
    handleStageRetry(message) {
        const { stage, retryCount, maxRetries, delayMs, reason, correlationId } = message;
        logger.logRetry(STAGE_METADATA[stage].displayName, retryCount, maxRetries, reason, correlationId || this.state.correlationId, delayMs);
        this.emit("stageRetry", message);
    }
    /**
     * Handle tab closed (user cancellation)
     */
    handleTabClosed(message) {
        const { reason, lastStage, correlationId } = message;
        // DEDUPLICATION: Skip if workflow is already cancelled
        // This prevents multiple snackbars when TAB_CLOSED arrives via multiple channels (port + storage)
        if (this.state.overallStatus === "cancelled") {
            logger.debug("Ignoring duplicate tab closed notification - workflow already cancelled", {
                correlationId,
                metadata: { reason },
            });
            return;
        }
        this.state.overallStatus = "cancelled";
        this.state.completedAt = new Date().toISOString();
        logger.warn("Workflow cancelled - tab closed", {
            correlationId,
            metadata: {
                reason,
                lastStage: lastStage || this.state.currentStage,
            },
        });
        this.saveState();
        this.emit("workflowCancelled", message);
    }
    /**
     * Handle workflow started message from extension
     * This is received when the extension begins processing
     */
    handleWorkflowStartedFromExtension(message) {
        const { payload, correlationId } = message;
        logger.info("Workflow started from extension", {
            correlationId,
            metadata: {
                claimId: payload.claimId,
                tabId: payload.tabId,
            },
        });
        // Update tabId if provided
        if (payload.tabId) {
            this.state.tabId = payload.tabId;
        }
        // Mark workflow as running if not already
        if (this.state.overallStatus === "idle") {
            this.state.overallStatus = "running";
            this.state.startedAt = new Date().toISOString();
        }
        this.saveState();
        this.emit("workflowStarted", {
            correlationId: this.state.correlationId,
            claimId: this.state.claimId,
            oemName: this.state.oemName,
            tabId: payload.tabId,
        });
    }
    /**
     * Handle workflow completed message from extension
     */
    handleWorkflowCompletedFromExtension(message) {
        const { payload, correlationId } = message;
        logger.info("Workflow completed from extension", {
            correlationId,
            metadata: {
                claimId: payload.claimId,
                result: payload.result,
            },
        });
        this.completeWorkflow(true);
    }
    /**
     * Handle workflow failed message from extension
     */
    handleWorkflowFailedFromExtension(message) {
        const { payload, correlationId } = message;
        // DEDUPLICATION: Skip if workflow is already cancelled
        // This prevents "Failed to submit claim" errors when user cancels
        if (this.state.overallStatus === "cancelled") {
            logger.debug("Ignoring workflow failed - workflow already cancelled", {
                correlationId,
                metadata: { claimId: payload.claimId, error: payload.error.message },
            });
            return;
        }
        logger.error("Workflow failed from extension", {
            correlationId,
            metadata: {
                claimId: payload.claimId,
                error: payload.error,
            },
        });
        const extensionError = {
            message: payload.error.message,
            category: payload.error.category,
            stage: payload.error.stage,
            retryable: payload.error.category === ErrorCategory.RETRYABLE,
        };
        this.completeWorkflow(false, extensionError);
    }
    /**
     * Handle OTP required message from extension
     * Emits event for UI to show OTP input overlay
     */
    handleOtpRequired(message) {
        const { payload, correlationId } = message;
        logger.info("OTP required from extension", {
            correlationId,
            metadata: {
                message: payload.message,
                inputVisible: payload.inputVisible,
            },
        });
        // Emit a custom event that UI components can listen to
        if (typeof window !== "undefined") {
            const otpEvent = new CustomEvent("otpRequired", {
                detail: {
                    workflowManager: this,
                    message: payload.message,
                    inputVisible: payload.inputVisible,
                    correlationId: this.state.correlationId,
                },
            });
            window.dispatchEvent(otpEvent);
        }
    }
    /**
     * Complete workflow
     */
    completeWorkflow(success, error) {
        // DEDUPLICATION: Skip if workflow is already cancelled
        // This prevents "Failed to submit claim" when workflow is cancelled
        if (this.state.overallStatus === "cancelled") {
            logger.debug("Ignoring completeWorkflow - workflow already cancelled", {
                correlationId: this.state.correlationId,
                metadata: { success, error: error?.message },
            });
            return;
        }
        this.state.overallStatus = success ? "completed" : "failed";
        this.state.completedAt = new Date().toISOString();
        if (this.state.startedAt) {
            const start = new Date(this.state.startedAt).getTime();
            const end = new Date(this.state.completedAt).getTime();
            this.state.totalDuration = end - start;
        }
        logger.info(`Workflow ${success ? "completed" : "failed"}`, {
            correlationId: this.state.correlationId,
            duration: this.state.totalDuration,
            metadata: {
                success,
                claimId: this.state.claimId,
            },
        });
        if (error) {
            this.emit("workflowError", {
                correlationId: this.state.correlationId,
                error,
            });
        }
        this.emit("workflowCompleted", {
            correlationId: this.state.correlationId,
            success,
        });
        this.saveState();
    }
    /**
     * Get current state (immutable copy)
     */
    getState() {
        return { ...this.state };
    }
    /**
     * Get current stage progress
     */
    getCurrentStageProgress() {
        if (!this.state.currentStage)
            return null;
        return this.state.stages[this.state.currentStage];
    }
    /**
     * Get stage progress by stage
     */
    getStageProgress(stage) {
        return this.state.stages[stage];
    }
    /**
     * Check if workflow is active
     */
    isActive() {
        return this.state.overallStatus === "running";
    }
    /**
     * Check if workflow is complete
     */
    isComplete() {
        return (this.state.overallStatus === "completed" ||
            this.state.overallStatus === "failed");
    }
    /**
     * Save state to localStorage
     */
    saveState() {
        try {
            const key = `${this.STORAGE_KEY_PREFIX}${this.state.correlationId}`;
            localStorage.setItem(key, JSON.stringify(this.state));
        }
        catch (error) {
            logger.error("Failed to save workflow state", {
                correlationId: this.state.correlationId,
                metadata: { error },
            });
        }
    }
    /**
     * Load state from localStorage
     */
    loadState(correlationId) {
        try {
            const key = `${this.STORAGE_KEY_PREFIX}${correlationId}`;
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        }
        catch (error) {
            logger.error("Failed to load workflow state", {
                correlationId,
                metadata: { error },
            });
            return null;
        }
    }
    /**
     * Clear saved state
     */
    clearState() {
        try {
            const key = `${this.STORAGE_KEY_PREFIX}${this.state.correlationId}`;
            localStorage.removeItem(key);
            logger.debug("Cleared workflow state from storage", {
                correlationId: this.state.correlationId,
            });
        }
        catch (error) {
            logger.error("Failed to clear workflow state", {
                correlationId: this.state.correlationId,
                metadata: { error },
            });
        }
    }
    /**
     * Register event listener
     */
    on(event, listener) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }
        this.eventListeners.get(event).push(listener);
    }
    /**
     * Unregister event listener
     */
    off(event, listener) {
        const listeners = this.eventListeners.get(event);
        if (listeners) {
            const index = listeners.indexOf(listener);
            if (index !== -1) {
                listeners.splice(index, 1);
            }
        }
    }
    /**
     * Emit event to all registered listeners
     */
    emit(event, data) {
        console.log("[WorkflowManager.emit] Emitting event", {
            event,
            data,
            correlationId: this.state.correlationId,
            hasListeners: this.eventListeners.has(event),
            listenerCount: this.eventListeners.get(event)?.length || 0,
        });
        const listeners = this.eventListeners.get(event);
        if (listeners) {
            console.log("[WorkflowManager.emit] Calling registered listeners", {
                count: listeners.length,
            });
            listeners.forEach((listener) => listener(data));
        }
        // Also emit as global DOM events for components that need them
        // This allows components to react to workflow events even if they haven't
        // attached listeners yet (timing issue with async workflow start)
        if (typeof window !== "undefined") {
            console.log("[WorkflowManager.emit] Dispatching DOM event", {
                event,
                hasWindow: true,
            });
            const domEvent = new CustomEvent(event, {
                detail: {
                    workflowManager: this,
                    data,
                    correlationId: this.state.correlationId,
                },
            });
            window.dispatchEvent(domEvent);
            console.log("[WorkflowManager.emit] DOM event dispatched successfully", {
                event,
            });
        }
        else {
            console.warn("[WorkflowManager.emit] window is undefined, cannot dispatch DOM event");
        }
    }
    /**
     * Clear all event listeners
     */
    clearListeners() {
        this.eventListeners.clear();
    }
    /**
     * Reset workflow to initial state
     */
    reset() {
        const { correlationId, claimId, oemName } = this.state;
        this.state = this.createInitialState(correlationId, claimId, oemName);
        this.clearState();
        this.clearListeners();
        logger.info("Workflow reset", { correlationId });
    }
}
