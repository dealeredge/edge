/**
 * DealerEdge Browser Extension - Centralized Type Definitions
 *
 * This file contains all shared types, interfaces, and enums used across
 * the extension. Types are organized into:
 * - Workflow stages and states
 * - External events (App ↔ Extension communication)
 * - Internal events (Background ↔ Content Scripts)
 * - Data structures for claims, credentials, etc.
 */

// =============================================================================
// WORKFLOW STAGES
// =============================================================================

/**
 * Workflow stages represent the sequential steps in the claim submission process.
 * Each stage has associated timeouts and retry configurations.
 */
export enum WorkflowStage {
  LOGIN = 'LOGIN',
  OTP_VERIFICATION = 'OTP_VERIFICATION',
  DEALER_SELECTION = 'DEALER_SELECTION',
  FILL_CLAIM_FORM = 'FILL_CLAIM_FORM',
  AWAIT_USER_SUBMIT = 'AWAIT_USER_SUBMIT'
}

/**
 * Workflow status represents the current state of the entire workflow.
 */
export type WorkflowStatus = 'idle' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled';

// =============================================================================
// EVENT TYPES - EXTERNAL (App ↔ Extension)
// =============================================================================

/**
 * Event prefix for namespacing all external events.
 * This prevents conflicts with third-party code on frontend pages.
 */
export const EVENT_PREFIX = 'DEALEREDGE_EXTENSION_' as const;

/**
 * External events flow between the Frontend App and the Extension.
 * ALL external events MUST use the DEALEREDGE_EXTENSION_ prefix to prevent
 * conflicts with third-party code that may be present on the page.
 */
export enum ExternalEventType {
  // ============================================
  // FRONTEND → EXTENSION (App sends to Extension)
  // ============================================

  /** Check if extension is available */
  PING = 'DEALEREDGE_EXTENSION_PING',

  /** Submit claim for processing */
  SEND_CLAIM = 'DEALEREDGE_EXTENSION_SEND_CLAIM',

  /** Request workflow cancellation */
  CANCEL_REQUEST = 'DEALEREDGE_EXTENSION_CANCEL_REQUEST',

  // ============================================
  // EXTENSION → FRONTEND (Extension sends to App)
  // ============================================

  /** Extension availability response */
  PONG = 'DEALEREDGE_EXTENSION_PONG',

  /** Initial claim submission response with tabId */
  SEND_CLAIM_RESPONSE = 'DEALEREDGE_EXTENSION_SEND_CLAIM_RESPONSE',

  /** Cancellation response */
  CANCEL_RESPONSE = 'DEALEREDGE_EXTENSION_CANCEL_RESPONSE',

  // Stage Lifecycle Events
  /** Stage has started */
  STAGE_STARTED = 'DEALEREDGE_EXTENSION_STAGE_STARTED',
  /** Stage progress update */
  STAGE_PROGRESS = 'DEALEREDGE_EXTENSION_STAGE_PROGRESS',
  /** Stage completed successfully */
  STAGE_COMPLETED = 'DEALEREDGE_EXTENSION_STAGE_COMPLETED',
  /** Stage failed */
  STAGE_FAILED = 'DEALEREDGE_EXTENSION_STAGE_FAILED',
  /** Stage is retrying */
  STAGE_RETRY = 'DEALEREDGE_EXTENSION_STAGE_RETRY',
  /** Stage was skipped (e.g., 2FA not required) */
  STAGE_SKIPPED = 'DEALEREDGE_EXTENSION_STAGE_SKIPPED',

  // Workflow Lifecycle Events
  /** Workflow has started */
  WORKFLOW_STARTED = 'DEALEREDGE_EXTENSION_WORKFLOW_STARTED',
  /** Workflow completed successfully */
  WORKFLOW_COMPLETED = 'DEALEREDGE_EXTENSION_WORKFLOW_COMPLETED',
  /** Workflow failed */
  WORKFLOW_FAILED = 'DEALEREDGE_EXTENSION_WORKFLOW_FAILED',
  /** Workflow was cancelled */
  WORKFLOW_CANCELLED = 'DEALEREDGE_EXTENSION_WORKFLOW_CANCELLED',

  // Special Events
  /** OTP/2FA verification is required */
  OTP_REQUIRED = 'DEALEREDGE_EXTENSION_OTP_REQUIRED',
  /** User submitted OTP code */
  OTP_SUBMITTED = 'DEALEREDGE_EXTENSION_OTP_SUBMITTED',
  /** OEM portal tab was closed */
  TAB_CLOSED = 'DEALEREDGE_EXTENSION_TAB_CLOSED',
  /** OEM portal tab was focused */
  TAB_FOCUSED = 'DEALEREDGE_EXTENSION_TAB_FOCUSED',
  /** User input is required (e.g., manual verification) */
  USER_INPUT_REQUIRED = 'DEALEREDGE_EXTENSION_USER_INPUT_REQUIRED',
  /** User input has been completed */
  USER_INPUT_COMPLETED = 'DEALEREDGE_EXTENSION_USER_INPUT_COMPLETED',

  // Error Events
  /** Generic error occurred */
  ERROR = 'DEALEREDGE_EXTENSION_ERROR',
  /** Connection to extension lost */
  CONNECTION_LOST = 'DEALEREDGE_EXTENSION_CONNECTION_LOST',
  /** Connection to extension restored */
  CONNECTION_RESTORED = 'DEALEREDGE_EXTENSION_CONNECTION_RESTORED'
}

// =============================================================================
// EVENT TYPES - INTERNAL (Background ↔ Content Scripts)
// =============================================================================

/**
 * Internal events stay within the extension context (Background ↔ Content Scripts).
 * These do NOT need the DEALEREDGE_EXTENSION_ prefix as they never leave the
 * extension's isolated context.
 */
export enum InternalEventType {
  /** Content script is loaded and ready */
  CONTENT_SCRIPT_READY = 'CONTENT_SCRIPT_READY',
  /** Background tells content script to start workflow */
  EXECUTE_WORKFLOW = 'EXECUTE_WORKFLOW',
  /** Content script sends workflow event to background for forwarding */
  WORKFLOW_EVENT = 'WORKFLOW_EVENT',
  /** Background tells bridge content script to forward event to frontend */
  FORWARD_TO_FRONTEND = 'FORWARD_TO_FRONTEND',
  /** Check OEM portal session status */
  CHECK_SESSION = 'CHECK_SESSION',
  /** Execute login automation */
  PERFORM_LOGIN = 'PERFORM_LOGIN',
  /** OEM adapter was detected on page */
  ADAPTER_DETECTED = 'ADAPTER_DETECTED'
}

/** Combined type for all event types */
export type EventType = ExternalEventType | InternalEventType;

// =============================================================================
// ERROR CATEGORIES
// =============================================================================

/**
 * Error categories help the frontend decide how to handle errors.
 */
export type ErrorCategory =
  | 'RETRYABLE'           // Transient error, can be retried
  | 'FATAL'               // Unrecoverable error, workflow must stop
  | 'USER_ACTION_REQUIRED' // User needs to take action (e.g., enter OTP)
  | 'USER_CANCELLED';      // User intentionally cancelled

// =============================================================================
// EVENT PAYLOAD INTERFACES
// =============================================================================

/**
 * Base interface for all events
 */
export interface BaseEvent {
  type: ExternalEventType | InternalEventType;
  correlationId: string;
  timestamp: string;
}

/**
 * Stage lifecycle event payload
 */
export interface StageEvent extends BaseEvent {
  type:
    | ExternalEventType.STAGE_STARTED
    | ExternalEventType.STAGE_PROGRESS
    | ExternalEventType.STAGE_COMPLETED
    | ExternalEventType.STAGE_FAILED
    | ExternalEventType.STAGE_RETRY
    | ExternalEventType.STAGE_SKIPPED;
  stage: WorkflowStage;
  payload: {
    message: string;
    progress?: number;        // 0-100 for current stage
    overallProgress?: number; // 0-100 for entire workflow
    error?: {
      message: string;
      retryable: boolean;
      attemptNumber?: number;
      maxAttempts?: number;
    };
  };
}

/**
 * Workflow lifecycle event payload
 */
export interface WorkflowEvent extends BaseEvent {
  type:
    | ExternalEventType.WORKFLOW_STARTED
    | ExternalEventType.WORKFLOW_COMPLETED
    | ExternalEventType.WORKFLOW_FAILED
    | ExternalEventType.WORKFLOW_CANCELLED;
  payload: {
    claimId: string;
    tabId?: number;
    result?: {
      oemReferenceNumber?: string;
      submittedAt?: string;
    };
    error?: {
      message: string;
      stage: WorkflowStage;
      category: ErrorCategory;
    };
  };
}

/**
 * OTP required event payload
 */
export interface OtpRequiredEvent extends BaseEvent {
  type: ExternalEventType.OTP_REQUIRED;
  payload: {
    message: string;
    inputVisible: boolean;
  };
}

/**
 * Tab closed event payload
 */
export interface TabClosedEvent extends BaseEvent {
  type: ExternalEventType.TAB_CLOSED;
  payload: {
    closedBy: 'user' | 'extension' | 'error';
    lastStage: WorkflowStage;
  };
}

/**
 * Generic error event payload
 */
export interface ErrorEvent extends BaseEvent {
  type: ExternalEventType.ERROR;
  payload: {
    message: string;
    category: ErrorCategory;
    stage?: WorkflowStage;
    details?: unknown;
  };
}

/** Union type for all external events sent to frontend */
export type ExtensionToFrontendEvent =
  | StageEvent
  | WorkflowEvent
  | OtpRequiredEvent
  | TabClosedEvent
  | ErrorEvent;

// =============================================================================
// DATA STRUCTURES
// =============================================================================

/**
 * OEM credentials for portal authentication
 */
export interface OemCredentials {
  username: string;
  password: string;
  portalUrl: string;
  loginUrl: string;
  oemName: string;
}

/**
 * Vehicle information for claim
 */
export interface VehicleInfo {
  vin: string;
  year: string;
  make: string;
  model: string;
  mileage?: number;
}

/**
 * Customer information for claim
 */
export interface CustomerInfo {
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
}

/**
 * Part information for repair
 */
export interface PartInfo {
  partNumber: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

/**
 * Repair information for claim
 */
export interface RepairInfo {
  description: string;
  laborHours: number;
  laborRate: number;
  parts: PartInfo[];
  totalAmount: number;
}

/**
 * Complete claim data structure
 */
export interface ClaimData {
  id: string;
  vin: string;
  r0Number: string;  // Repair Order number (matches frontend naming)
  vehicle: VehicleInfo;
  customer: CustomerInfo;
  repair: RepairInfo;
  dealerCode: string;
  claimType?: string;
  claimDate?: string;
  customFields?: Record<string, string | number | boolean>;
}

/**
 * Payload sent from frontend to extension to start claim submission
 */
export interface SendClaimPayload {
  credentials: OemCredentials;
  claimData: ClaimData;
  correlationId: string;
}

/**
 * Response from extension after claim submission initiated
 */
export interface SendClaimResponse {
  success: boolean;
  tabId?: number;
  adapter?: string;
  action?: 'login_required' | 'submitted';
  error?: string;
}

// =============================================================================
// SESSION & STATE
// =============================================================================

/**
 * Session information from OEM portal
 */
export interface SessionInfo {
  isLoggedIn: boolean;
  username?: string;
  dealerCode?: string;
  sessionId?: string;
  expiresAt?: string;
}

/**
 * Active submission tracking
 */
export interface ActiveSubmission {
  correlationId: string;
  claimId: string;
  oemTabId: number;
  appTabId: number;
  startTime: number;
  currentStage: WorkflowStage;
  credentials: OemCredentials;
  claimData: ClaimData;
  status: WorkflowStatus;
}

/**
 * Workflow result after completion
 */
export interface WorkflowResult {
  success: boolean;
  oemReferenceNumber?: string;
  submittedAt?: string;
  error?: string;
}

// =============================================================================
// ADAPTER TYPES
// =============================================================================

/**
 * Field error when form filling fails
 */
export interface FieldError {
  fieldName: string;
  fieldSelector: string;
  expectedValue: string;
  actualValue?: string;
  errorMessage: string;
  tabIndex?: number;
}

/**
 * Adapter configuration
 */
export interface AdapterConfig {
  name: string;
  displayName: string;
  portalUrls: string[];
  loginUrl: string;
  supportedBrands: string[];
}

// =============================================================================
// PROGRESS TRACKING (for event emitter system)
// =============================================================================

/**
 * Stage status for internal tracking
 */
export enum StageStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  RETRYING = 'RETRYING',
  SKIPPED = 'SKIPPED'
}

/**
 * Types of user input that may be required
 */
export enum UserInputType {
  OTP = 'OTP',
  MANUAL_SUBMIT = 'MANUAL_SUBMIT',
  CAPTCHA = 'CAPTCHA',
  DEALER_SELECTION = 'DEALER_SELECTION',
  CUSTOM = 'CUSTOM'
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
 * Progress event data base
 */
export interface ProgressEventData {
  correlationId: string;
  timestamp: string;
  stage: WorkflowStage;
  stageNumber?: number;
  totalStages?: number;
}

/**
 * Stage started event data
 */
export interface StageStartedEvent extends ProgressEventData {
  estimatedDuration?: [number, number];
}

/**
 * Stage progress event data
 */
export interface StageProgressEvent extends ProgressEventData {
  currentAction: string;
  progress?: number;
}

/**
 * Stage completed event data
 */
export interface StageCompletedEvent extends ProgressEventData {
  duration: number;
}

/**
 * Stage failed event data
 */
export interface StageFailedEvent extends ProgressEventData {
  error: ExtensionError;
  willRetry: boolean;
  retryCount?: number;
  maxRetries?: number;
}

/**
 * Stage retry event data
 */
export interface StageRetryEvent extends ProgressEventData {
  retryCount: number;
  maxRetries: number;
  delayMs: number;
  reason: string;
}

/**
 * Stage skipped event data (e.g., 2FA not required)
 */
export interface StageSkippedEvent extends ProgressEventData {
  reason: string;
}

/**
 * Tab closed event data (internal)
 */
export interface TabClosedEventData {
  correlationId: string;
  timestamp: string;
  reason: 'user_closed' | 'tab_crashed' | 'browser_closed';
  lastStage?: WorkflowStage;
}

/**
 * User input required event data
 */
export interface UserInputRequiredEvent extends ProgressEventData {
  inputType: UserInputType;
  message: string;
  instructions?: string;
  inputSelector?: string;
}

/**
 * User input completed event data
 */
export interface UserInputCompletedEvent extends ProgressEventData {
  inputType: UserInputType;
  duration: number;
}

/**
 * Cancel response event data
 */
export interface CancelResponseEvent {
  correlationId: string;
  timestamp: string;
  success: boolean;
  tabClosed: boolean;
  error?: string;
}

/**
 * Retry configuration
 */
export interface RetryConfig {
  maxAttempts: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
}

/**
 * Stage metadata
 */
export interface StageMetadata {
  stage: WorkflowStage;
  displayName: string;
  estimatedDuration: [number, number];
  maxRetries: number;
  retryDelayMs: number;
}

// =============================================================================
// STAGE ORDER AND HELPERS
// =============================================================================

/**
 * Stage order for workflow progression
 */
export const STAGE_ORDER: WorkflowStage[] = [
  WorkflowStage.LOGIN,
  WorkflowStage.OTP_VERIFICATION,
  WorkflowStage.DEALER_SELECTION,
  WorkflowStage.FILL_CLAIM_FORM,
  WorkflowStage.AWAIT_USER_SUBMIT
];

/**
 * Get stage number (1-indexed)
 */
export function getStageNumber(stage: WorkflowStage): number {
  return STAGE_ORDER.indexOf(stage) + 1;
}

/**
 * Get total number of stages
 */
export function getTotalStages(): number {
  return STAGE_ORDER.length;
}

/**
 * Default retry configuration per stage
 */
export const DEFAULT_RETRY_CONFIG: Record<WorkflowStage, RetryConfig> = {
  [WorkflowStage.LOGIN]: {
    maxAttempts: 3,
    initialDelayMs: 2000,
    maxDelayMs: 16000,
    backoffMultiplier: 2
  },
  [WorkflowStage.OTP_VERIFICATION]: {
    maxAttempts: 2,
    initialDelayMs: 3000,
    maxDelayMs: 16000,
    backoffMultiplier: 2
  },
  [WorkflowStage.DEALER_SELECTION]: {
    maxAttempts: 3,
    initialDelayMs: 2000,
    maxDelayMs: 16000,
    backoffMultiplier: 2
  },
  [WorkflowStage.FILL_CLAIM_FORM]: {
    maxAttempts: 3,
    initialDelayMs: 2000,
    maxDelayMs: 16000,
    backoffMultiplier: 2
  },
  [WorkflowStage.AWAIT_USER_SUBMIT]: {
    maxAttempts: 0,
    initialDelayMs: 0,
    maxDelayMs: 0,
    backoffMultiplier: 1
  }
};

/**
 * Create extension error from generic error
 */
export function createExtensionError(
  error: unknown,
  stage: WorkflowStage,
  category: ErrorCategory = 'RETRYABLE'
): ExtensionError {
  const message = error instanceof Error ? error.message : String(error);

  return {
    message,
    category,
    stage,
    technicalDetails: error instanceof Error ? error.stack : String(error),
    retryable: category === 'RETRYABLE',
    suggestedAction: getSuggestedAction(category, stage),
    originalError: error
  };
}

/**
 * Get suggested action for error category
 */
function getSuggestedAction(category: ErrorCategory, stage: WorkflowStage): string {
  switch (category) {
    case 'RETRYABLE':
      return 'The extension will automatically retry this operation.';
    case 'FATAL':
      return 'Please check your credentials and try again.';
    case 'USER_ACTION_REQUIRED':
      return `Please complete the ${stage} step manually and try again.`;
    case 'USER_CANCELLED':
      return 'You can restart the submission process when ready.';
    default:
      return 'Please try again or contact support.';
  }
}
