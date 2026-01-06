/**
 * Type definitions for DealerEdge Extension workflow and communication
 */

/**
 * Workflow stages for claim submission process
 */
export enum WorkflowStage {
  LOGIN = "LOGIN",
  OTP_VERIFICATION = "OTP_VERIFICATION",
  DEALER_SELECTION = "DEALER_SELECTION",
  NAVIGATE_TO_CLAIMS = "NAVIGATE_TO_CLAIMS",
  CREATE_NEW_CLAIM = "CREATE_NEW_CLAIM",
  FILL_CLAIM_FORM = "FILL_CLAIM_FORM",
  AWAIT_USER_SUBMIT = "AWAIT_USER_SUBMIT",
}

/**
 * Stage status
 */
export enum StageStatus {
  PENDING = "PENDING",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
  RETRYING = "RETRYING",
}

/**
 * Error categories for proper handling
 */
export enum ErrorCategory {
  RETRYABLE = "RETRYABLE", // Transient errors (network, timeout)
  FATAL = "FATAL", // Cannot recover (auth failure, invalid data)
  USER_ACTION_REQUIRED = "USER_ACTION_REQUIRED", // User must do something
  USER_CANCELLED = "USER_CANCELLED", // User closed tab or cancelled
}

/**
 * Message types for extension communication
 */
export enum ExtensionMessageType {
  // Detection messages
  PING = "DEALEREDGE_EXTENSION_PING",
  PONG = "DEALEREDGE_EXTENSION_PONG",

  // Claim submission messages
  SEND_CLAIM = "DEALEREDGE_EXTENSION_SEND_CLAIM",
  SEND_CLAIM_RESPONSE = "DEALEREDGE_EXTENSION_SEND_CLAIM_RESPONSE",

  // Stage progress messages
  STAGE_STARTED = "DEALEREDGE_EXTENSION_STAGE_STARTED",
  STAGE_PROGRESS = "DEALEREDGE_EXTENSION_STAGE_PROGRESS",
  STAGE_COMPLETED = "DEALEREDGE_EXTENSION_STAGE_COMPLETED",
  STAGE_FAILED = "DEALEREDGE_EXTENSION_STAGE_FAILED",
  STAGE_RETRY = "DEALEREDGE_EXTENSION_STAGE_RETRY",

  // Workflow lifecycle messages
  WORKFLOW_STARTED = "DEALEREDGE_EXTENSION_WORKFLOW_STARTED",
  WORKFLOW_COMPLETED = "DEALEREDGE_EXTENSION_WORKFLOW_COMPLETED",
  WORKFLOW_FAILED = "DEALEREDGE_EXTENSION_WORKFLOW_FAILED",
  WORKFLOW_CANCELLED = "DEALEREDGE_EXTENSION_WORKFLOW_CANCELLED",

  // OTP events
  OTP_REQUIRED = "DEALEREDGE_EXTENSION_OTP_REQUIRED",
  OTP_SUBMITTED = "DEALEREDGE_EXTENSION_OTP_SUBMITTED",

  // User input events
  USER_INPUT_REQUIRED = "DEALEREDGE_EXTENSION_USER_INPUT_REQUIRED",
  USER_INPUT_COMPLETED = "DEALEREDGE_EXTENSION_USER_INPUT_COMPLETED",

  // Cancellation messages
  TAB_CLOSED = "DEALEREDGE_EXTENSION_TAB_CLOSED",
  CANCEL_REQUEST = "DEALEREDGE_EXTENSION_CANCEL_REQUEST",
  CANCEL_RESPONSE = "DEALEREDGE_EXTENSION_CANCEL_RESPONSE",

  // Error/connection events
  ERROR = "DEALEREDGE_EXTENSION_ERROR",
  CONNECTION_LOST = "DEALEREDGE_EXTENSION_CONNECTION_LOST",
  CONNECTION_RESTORED = "DEALEREDGE_EXTENSION_CONNECTION_RESTORED",
}

/**
 * Stage metadata for display and configuration
 */
export interface StageMetadata {
  name: WorkflowStage;
  displayName: string;
  description: string;
  icon: string; // Emoji or icon name
  order: number;
  estimatedDurationRange: [number, number]; // [min, max] in seconds
  maxRetries: number;
  retryDelayMs: number; // Initial retry delay (will use exponential backoff)
}

/**
 * Stage progress information
 */
export interface StageProgress {
  stage: WorkflowStage;
  status: StageStatus;
  currentAction?: string; // Detailed description of what's happening
  progress?: number; // 0-100 percentage for substeps
  error?: ExtensionError;
  retryCount?: number;
  startedAt?: string; // ISO timestamp
  completedAt?: string; // ISO timestamp
  duration?: number; // Milliseconds
}

/**
 * Extension error with categorization
 */
export interface ExtensionError {
  message: string;
  category: ErrorCategory;
  stage: WorkflowStage;
  technicalDetails?: string;
  retryable: boolean;
  suggestedAction?: string;
  originalError?: unknown;
}

/**
 * Claim metadata for humanized display in overlay
 */
export interface ClaimMetadata {
  roNumber?: string;
  vin?: string;
  year?: string;
  make?: string;
  model?: string;
}

/**
 * Workflow state
 */
export interface WorkflowState {
  correlationId: string;
  claimId: string;
  oemName: string;
  currentStage: WorkflowStage | null;
  stages: Record<WorkflowStage, StageProgress>;
  overallStatus: "idle" | "running" | "completed" | "failed" | "cancelled";
  startedAt?: string;
  completedAt?: string;
  totalDuration?: number;
  tabId?: number; // Extension tab ID for focus/monitoring
  claimMetadata?: ClaimMetadata; // Human-readable claim info for overlay display
}

/**
 * Base message interface
 */
export interface BaseExtensionMessage {
  type: ExtensionMessageType;
  correlationId?: string;
  timestamp: string;
}

/**
 * Ping message (check extension availability)
 */
export interface PingMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.PING;
}

/**
 * Pong message (extension available response)
 */
export interface PongMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.PONG;
  version?: string;
  available: boolean;
}

/**
 * Send claim message
 */
export interface SendClaimMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.SEND_CLAIM;
  payload: {
    claimData: unknown; // Will be ClaimData from existing types
    correlationId: string;
  };
}

/**
 * Send claim response message
 */
export interface SendClaimResponseMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.SEND_CLAIM_RESPONSE;
  success: boolean;
  error?: ExtensionError;
  data?: {
    claimId: string;
    oemReferenceNumber?: string;
  };
  tabId?: number; // OEM portal tab ID for monitoring
  adapter?: string; // Adapter name (e.g., 'stellantis', 'ford')
  action?: "login_required" | "submitted"; // Action taken by extension
}

/**
 * Stage started message
 */
export interface StageStartedMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.STAGE_STARTED;
  stage: WorkflowStage;
  stageNumber: number;
  totalStages: number;
  estimatedDuration?: [number, number];
}

/**
 * Stage progress message
 */
export interface StageProgressMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.STAGE_PROGRESS;
  stage: WorkflowStage;
  currentAction: string;
  progress?: number; // 0-100
}

/**
 * Stage completed message
 */
export interface StageCompletedMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.STAGE_COMPLETED;
  stage: WorkflowStage;
  duration: number;
  stageNumber: number;
  totalStages: number;
}

/**
 * Stage failed message
 */
export interface StageFailedMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.STAGE_FAILED;
  stage: WorkflowStage;
  error: ExtensionError;
  willRetry: boolean;
  retryCount?: number;
  maxRetries?: number;
}

/**
 * Stage retry message
 */
export interface StageRetryMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.STAGE_RETRY;
  stage: WorkflowStage;
  retryCount: number;
  maxRetries: number;
  delayMs: number;
  reason: string;
}

/**
 * Tab closed message (user cancelled)
 */
export interface TabClosedMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.TAB_CLOSED;
  reason: "user_closed" | "tab_crashed" | "browser_closed";
  lastStage?: WorkflowStage;
}

/**
 * Cancel request message (frontend requests cancellation)
 */
export interface CancelRequestMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.CANCEL_REQUEST;
  reason: string;
}

/**
 * Cancel response message (extension confirms cancellation)
 */
export interface CancelResponseMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.CANCEL_RESPONSE;
  success: boolean;
  tabClosed: boolean;
  error?: string;
}

/**
 * Workflow started message (extension notifies frontend that workflow has begun)
 */
export interface WorkflowStartedMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.WORKFLOW_STARTED;
  payload: {
    claimId: string;
    tabId?: number;
  };
}

/**
 * Workflow completed message (extension notifies frontend of successful completion)
 */
export interface WorkflowCompletedMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.WORKFLOW_COMPLETED;
  payload: {
    claimId: string;
    result?: {
      oemReferenceNumber?: string;
      submittedAt?: string;
    };
  };
}

/**
 * Workflow failed message (extension notifies frontend of failure)
 */
export interface WorkflowFailedMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.WORKFLOW_FAILED;
  payload: {
    claimId: string;
    error: {
      message: string;
      stage: WorkflowStage;
      category: ErrorCategory;
    };
  };
}

/**
 * OTP required message (extension needs user to enter OTP)
 */
export interface OtpRequiredMessage extends BaseExtensionMessage {
  type: ExtensionMessageType.OTP_REQUIRED;
  payload: {
    message: string;
    inputVisible: boolean;
  };
}

/**
 * Union type of all extension messages
 */
export type ExtensionMessage =
  | PingMessage
  | PongMessage
  | SendClaimMessage
  | SendClaimResponseMessage
  | StageStartedMessage
  | StageProgressMessage
  | StageCompletedMessage
  | StageFailedMessage
  | StageRetryMessage
  | TabClosedMessage
  | CancelRequestMessage
  | CancelResponseMessage
  | WorkflowStartedMessage
  | WorkflowCompletedMessage
  | WorkflowFailedMessage
  | OtpRequiredMessage;

/**
 * Event emitter event types
 */
export interface WorkflowEvents {
  workflowStarted: {
    correlationId: string;
    claimId: string;
    oemName: string;
    tabId?: number;
  };
  stageStarted: StageStartedMessage;
  stageProgress: StageProgressMessage;
  stageCompleted: StageCompletedMessage;
  stageFailed: StageFailedMessage;
  stageRetry: StageRetryMessage;
  workflowCompleted: { correlationId: string; success: boolean };
  workflowCancelled: TabClosedMessage;
  workflowError: { correlationId: string; error: ExtensionError };
}

/**
 * Retry configuration
 */
export interface RetryConfig {
  maxAttempts: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number; // Exponential backoff multiplier
}

/**
 * Performance metrics
 */
export interface PerformanceMetrics {
  correlationId: string;
  claimId: string;
  oemName: string;
  totalDuration: number;
  stageDurations: Record<WorkflowStage, number>;
  retryCount: number;
  success: boolean;
  failedStage?: WorkflowStage;
  timestamp: string;
}

// ============================================================================
// Promise-based workflow result types (simplified architecture)
// ============================================================================

/**
 * Successful workflow result
 * Returned when the claim submission workflow completes successfully
 */
export interface WorkflowSuccessResult {
  success: true;
  confirmationNumber?: string;
  tabId?: number;
  windowId?: number;
  adapter?: string;
  oemReferenceNumber?: string;
}

/**
 * Workflow cancelled by user (Cancel button or tab/window close)
 * Thrown when the user cancels the workflow
 */
export interface WorkflowCancelledError {
  type: "user_cancelled";
  reason: string; // e.g., 'cancel_button', 'user_closed', 'tab_crashed', 'browser_closed', 'window_closed'
}

/**
 * Workflow failed due to error
 * Thrown when the workflow fails due to an error
 */
export interface WorkflowFailedError {
  type: "error";
  message: string;
  stage?: WorkflowStage;
  category?: ErrorCategory;
  retryable?: boolean;
}

/**
 * Union type for workflow errors (used in catch blocks)
 */
export type WorkflowError = WorkflowCancelledError | WorkflowFailedError;

/**
 * Type guard to check if an error is a WorkflowError
 */
export function isWorkflowError(error: unknown): error is WorkflowError {
  return (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    (error.type === "user_cancelled" || error.type === "error")
  );
}

/**
 * Type guard to check if an error is a WorkflowCancelledError
 */
export function isWorkflowCancelledError(
  error: unknown
): error is WorkflowCancelledError {
  return (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "user_cancelled"
  );
}

/**
 * Type guard to check if an error is a WorkflowFailedError
 */
export function isWorkflowFailedError(
  error: unknown
): error is WorkflowFailedError {
  return (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "error"
  );
}
