/**
 * Stage constants and configuration for DealerEdge Extension workflow
 */
import { WorkflowStage, StageMetadata, RetryConfig } from "../types/extension";

/**
 * Stage metadata configuration
 * Defines display information and behavior for each workflow stage
 */
export const STAGE_METADATA: Record<WorkflowStage, StageMetadata> = {
  [WorkflowStage.LOGIN]: {
    name: WorkflowStage.LOGIN,
    displayName: "Login",
    description: "Authenticating with OEM portal",
    icon: "🔐",
    order: 1,
    estimatedDurationRange: [10, 30], // 10-30 seconds
    maxRetries: 3,
    retryDelayMs: 2000, // 2 seconds initial delay
  },
  [WorkflowStage.OTP_VERIFICATION]: {
    name: WorkflowStage.OTP_VERIFICATION,
    displayName: "OTP Verification",
    description: "Setting up one-time password authentication",
    icon: "🔢",
    order: 2,
    estimatedDurationRange: [15, 60], // 15-60 seconds (user-dependent)
    maxRetries: 2, // Fewer retries for OTP
    retryDelayMs: 3000, // 3 seconds initial delay
  },
  [WorkflowStage.DEALER_SELECTION]: {
    name: WorkflowStage.DEALER_SELECTION,
    displayName: "Dealer Selection",
    description: "Selecting dealership code",
    icon: "🏢",
    order: 3,
    estimatedDurationRange: [5, 15], // 5-15 seconds
    maxRetries: 3,
    retryDelayMs: 2000, // 2 seconds initial delay
  },
  [WorkflowStage.NAVIGATE_TO_CLAIMS]: {
    name: WorkflowStage.NAVIGATE_TO_CLAIMS,
    displayName: "Navigate to Claims",
    description: "Navigating to claims list page",
    icon: "🗂️",
    order: 4,
    estimatedDurationRange: [5, 20], // 5-20 seconds
    maxRetries: 3,
    retryDelayMs: 2000, // 2 seconds initial delay
  },
  [WorkflowStage.CREATE_NEW_CLAIM]: {
    name: WorkflowStage.CREATE_NEW_CLAIM,
    displayName: "Create Claim",
    description: "Creating new claim from VIN",
    icon: "📝",
    order: 5,
    estimatedDurationRange: [10, 30], // 10-30 seconds
    maxRetries: 3,
    retryDelayMs: 3000, // 3 seconds initial delay
  },
  [WorkflowStage.FILL_CLAIM_FORM]: {
    name: WorkflowStage.FILL_CLAIM_FORM,
    displayName: "Fill Claim Data",
    description: "Filling claim form with pre-filled data",
    icon: "✍️",
    order: 6,
    estimatedDurationRange: [15, 45], // 15-45 seconds
    maxRetries: 3,
    retryDelayMs: 2000, // 2 seconds initial delay
  },
  [WorkflowStage.AWAIT_USER_SUBMIT]: {
    name: WorkflowStage.AWAIT_USER_SUBMIT,
    displayName: "Awaiting Submit",
    description: "Waiting for user to review and submit claim",
    icon: "⏳",
    order: 7,
    estimatedDurationRange: [30, 300], // 30 seconds to 5 minutes (user-dependent)
    maxRetries: 0, // No retries for user action
    retryDelayMs: 0,
  },
};

/**
 * Global retry configuration
 */
export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxAttempts: 3,
  initialDelayMs: 2000, // 2 seconds
  maxDelayMs: 16000, // 16 seconds max
  backoffMultiplier: 2, // Exponential: 2s, 4s, 8s, 16s
};

/**
 * Get total number of stages
 */
export const TOTAL_STAGES = Object.keys(STAGE_METADATA).length;

/**
 * Get stage by order number
 */
export function getStageByOrder(order: number): WorkflowStage | null {
  const entry = Object.entries(STAGE_METADATA).find(
    ([_, metadata]) => metadata.order === order
  );
  return entry ? (entry[0] as WorkflowStage) : null;
}

/**
 * Get next stage in workflow
 */
export function getNextStage(
  currentStage: WorkflowStage
): WorkflowStage | null {
  const currentMetadata = STAGE_METADATA[currentStage];
  return getStageByOrder(currentMetadata.order + 1);
}

/**
 * Get previous stage in workflow
 */
export function getPreviousStage(
  currentStage: WorkflowStage
): WorkflowStage | null {
  const currentMetadata = STAGE_METADATA[currentStage];
  return getStageByOrder(currentMetadata.order - 1);
}

/**
 * Check if stage is the first stage
 */
export function isFirstStage(stage: WorkflowStage): boolean {
  return STAGE_METADATA[stage].order === 1;
}

/**
 * Check if stage is the last stage
 */
export function isLastStage(stage: WorkflowStage): boolean {
  return STAGE_METADATA[stage].order === TOTAL_STAGES;
}

/**
 * Get all stages in order
 */
export function getAllStagesInOrder(): WorkflowStage[] {
  return Object.values(WorkflowStage).sort(
    (a, b) => STAGE_METADATA[a].order - STAGE_METADATA[b].order
  );
}

/**
 * Calculate retry delay with exponential backoff
 */
export function calculateRetryDelay(
  stage: WorkflowStage,
  attemptNumber: number
): number {
  const metadata = STAGE_METADATA[stage];
  const baseDelay = metadata.retryDelayMs;
  const backoff = Math.pow(
    DEFAULT_RETRY_CONFIG.backoffMultiplier,
    attemptNumber - 1
  );
  const delay = baseDelay * backoff;

  return Math.min(delay, DEFAULT_RETRY_CONFIG.maxDelayMs);
}

/**
 * Get estimated total duration for workflow
 */
export function getEstimatedTotalDuration(): [number, number] {
  const stages = getAllStagesInOrder();
  const min = stages.reduce(
    (sum, stage) => sum + STAGE_METADATA[stage].estimatedDurationRange[0],
    0
  );
  const max = stages.reduce(
    (sum, stage) => sum + STAGE_METADATA[stage].estimatedDurationRange[1],
    0
  );

  return [min, max];
}

/**
 * Format duration in human-readable format
 */
export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${Math.round(seconds)}s`;
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.round(seconds % 60);

  if (remainingSeconds === 0) {
    return `${minutes}m`;
  }

  return `${minutes}m ${remainingSeconds}s`;
}

/**
 * Get progress percentage based on current stage
 */
export function getProgressPercentage(currentStage: WorkflowStage): number {
  const metadata = STAGE_METADATA[currentStage];
  return Math.round((metadata.order / TOTAL_STAGES) * 100);
}

/**
 * Validate stage transition
 */
export function isValidStageTransition(
  fromStage: WorkflowStage | null,
  toStage: WorkflowStage
): boolean {
  // Can always start from null (beginning of workflow)
  if (fromStage === null) {
    return isFirstStage(toStage);
  }

  // Can move to next stage or retry current stage
  const nextStage = getNextStage(fromStage);
  return toStage === fromStage || toStage === nextStage;
}
