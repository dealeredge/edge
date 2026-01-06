import type { ClaimData, OemCredentials } from './index';

/**
 * Workflow stages for claim submission
 */
export enum WorkflowStage {
  LOGIN = 'LOGIN',
  OTP_VERIFICATION = 'OTP_VERIFICATION',
  DEALER_SELECTION = 'DEALER_SELECTION',
  FILL_CLAIM_FORM = 'FILL_CLAIM_FORM',
  AWAIT_USER_SUBMIT = 'AWAIT_USER_SUBMIT',
}

/**
 * Workflow execution status
 */
export type WorkflowStatus =
  | 'idle'
  | 'running'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'cancelled';

/**
 * Error category for workflow failures
 */
export type ErrorCategory =
  | 'RETRYABLE'
  | 'FATAL'
  | 'USER_ACTION_REQUIRED'
  | 'USER_CANCELLED';

/**
 * Payload for sending claim via extension
 */
export interface SendClaimPayload {
  credentials: OemCredentials;
  claimData: ClaimData;
  correlationId: string;
}

/**
 * Stage event data
 */
export interface StageEvent {
  stage: WorkflowStage;
  status: 'started' | 'completed' | 'failed';
  message?: string;
  timestamp: number;
}

/**
 * Workflow event data
 */
export interface WorkflowEvent {
  type: string;
  payload: unknown;
  correlationId: string;
  timestamp: number;
}

/**
 * OTP verification required event
 */
export interface OtpRequiredEvent {
  correlationId: string;
  message: string;
  timestamp: number;
}

/**
 * Session information
 */
export interface SessionInfo {
  isLoggedIn: boolean;
  username?: string;
  portalName?: string;
  lastActivity?: number;
}

/**
 * Active submission tracking
 */
export interface ActiveSubmission {
  correlationId: string;
  claimData: ClaimData;
  status: WorkflowStatus;
  currentStage: WorkflowStage;
  startedAt: number;
}

/**
 * Field validation error
 */
export interface FieldError {
  field: string;
  message: string;
}

/**
 * Adapter configuration for OEM portals
 */
export interface AdapterConfig {
  name: string;
  displayName: string;
  portalUrls: string[];
  loginUrl: string;
  supportedBrands: string[];
}

/**
 * External event types (Extension ↔ Frontend communication)
 */
export enum ExternalEventType {
  // Extension detection
  DEALEREDGE_EXTENSION_READY = 'DEALEREDGE_EXTENSION_READY',
  DEALEREDGE_EXTENSION_PING = 'DEALEREDGE_EXTENSION_PING',
  DEALEREDGE_EXTENSION_PONG = 'DEALEREDGE_EXTENSION_PONG',

  // Claim submission
  DEALEREDGE_EXTENSION_SEND_CLAIM = 'DEALEREDGE_EXTENSION_SEND_CLAIM',
  DEALEREDGE_EXTENSION_CLAIM_STARTED = 'DEALEREDGE_EXTENSION_CLAIM_STARTED',
  DEALEREDGE_EXTENSION_CLAIM_PROGRESS = 'DEALEREDGE_EXTENSION_CLAIM_PROGRESS',
  DEALEREDGE_EXTENSION_CLAIM_COMPLETED = 'DEALEREDGE_EXTENSION_CLAIM_COMPLETED',
  DEALEREDGE_EXTENSION_CLAIM_FAILED = 'DEALEREDGE_EXTENSION_CLAIM_FAILED',
  DEALEREDGE_EXTENSION_CLAIM_CANCELLED = 'DEALEREDGE_EXTENSION_CLAIM_CANCELLED',

  // OTP handling
  DEALEREDGE_EXTENSION_OTP_REQUIRED = 'DEALEREDGE_EXTENSION_OTP_REQUIRED',
  DEALEREDGE_EXTENSION_OTP_SUBMIT = 'DEALEREDGE_EXTENSION_OTP_SUBMIT',

  // Session management
  DEALEREDGE_EXTENSION_SESSION_STATUS = 'DEALEREDGE_EXTENSION_SESSION_STATUS',
  DEALEREDGE_EXTENSION_SESSION_EXPIRED = 'DEALEREDGE_EXTENSION_SESSION_EXPIRED',
}

/**
 * Internal event types (Extension internal communication)
 */
export enum InternalEventType {
  WORKFLOW_STARTED = 'WORKFLOW_STARTED',
  WORKFLOW_STAGE_CHANGED = 'WORKFLOW_STAGE_CHANGED',
  WORKFLOW_COMPLETED = 'WORKFLOW_COMPLETED',
  WORKFLOW_FAILED = 'WORKFLOW_FAILED',
  WORKFLOW_CANCELLED = 'WORKFLOW_CANCELLED',
}
