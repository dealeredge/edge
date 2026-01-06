/**
 * Retry Logic with Exponential Backoff
 * Handles automatic retry for failed operations
 */

import {
  WorkflowStage,
  ErrorCategory,
  RetryConfig,
  DEFAULT_RETRY_CONFIG,
  createExtensionError,
  ExtensionError,
} from '../types';
import { ProgressEventEmitter } from './events';

/**
 * Retry state for tracking attempts
 */
interface RetryState {
  currentAttempt: number;
  maxAttempts: number;
  lastError?: ExtensionError;
  lastAttemptTime?: number;
}

/**
 * Retry result
 */
interface RetryResult<T> {
  success: boolean;
  data?: T;
  error?: ExtensionError;
  attempts: number;
}

/**
 * Calculate retry delay with exponential backoff
 */
export function calculateRetryDelay(
  attempt: number,
  config: RetryConfig
): number {
  const backoff = Math.pow(config.backoffMultiplier, attempt - 1);
  const delay = config.initialDelayMs * backoff;
  return Math.min(delay, config.maxDelayMs);
}

/**
 * Determine if error is retryable
 */
export function isRetryableError(error: any): boolean {
  // Network errors
  if (error?.message?.includes('network') || error?.message?.includes('timeout')) {
    return true;
  }

  // Element not found (might appear later)
  if (error?.message?.includes('not found') || error?.message?.includes('timed out waiting')) {
    return true;
  }

  // Temporary failures
  if (error?.message?.includes('temporary') || error?.message?.includes('try again')) {
    return true;
  }

  // Check if error has explicit category
  if (error?.category === 'RETRYABLE') {
    return true;
  }

  return false;
}

/**
 * Categorize error
 */
export function categorizeError(error: unknown, stage: WorkflowStage): ErrorCategory {
  const errorObj = error as { message?: string };
  const message = errorObj?.message?.toLowerCase() || '';

  // User cancelled
  if (message.includes('cancelled') || message.includes('abort')) {
    return 'USER_CANCELLED';
  }

  // Authentication failures
  if (message.includes('auth') || message.includes('credentials') || message.includes('login')) {
    return 'FATAL';
  }

  // User action required
  if (message.includes('manual') || message.includes('user')) {
    return 'USER_ACTION_REQUIRED';
  }

  // Retryable by default
  if (isRetryableError(error)) {
    return 'RETRYABLE';
  }

  // Default to fatal for unknown errors
  return 'FATAL';
}

/**
 * Retry an async operation with exponential backoff
 */
export async function retryWithBackoff<T>(
  operation: () => Promise<T>,
  stage: WorkflowStage,
  eventEmitter?: ProgressEventEmitter,
  customConfig?: Partial<RetryConfig>
): Promise<RetryResult<T>> {
  const config: RetryConfig = {
    ...DEFAULT_RETRY_CONFIG[stage],
    ...customConfig,
  };

  const state: RetryState = {
    currentAttempt: 0,
    maxAttempts: config.maxAttempts,
  };

  let lastError: ExtensionError | undefined;

  // Try operation up to maxAttempts times
  for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
    state.currentAttempt = attempt;
    state.lastAttemptTime = Date.now();

    try {
      // Execute operation
      const result = await operation();

      // Success!
      return {
        success: true,
        data: result,
        attempts: attempt,
      };
    } catch (error) {
      // Categorize error
      const category = categorizeError(error, stage);
      const extensionError = createExtensionError(error, stage, category);
      lastError = extensionError;
      state.lastError = extensionError;

      // Check if we should retry
      const isLastAttempt = attempt === config.maxAttempts;
      const shouldRetry = extensionError.retryable && !isLastAttempt;

      // Emit failure event
      if (eventEmitter) {
        await eventEmitter.emitStageFailed(
          stage,
          extensionError,
          shouldRetry,
          attempt,
          config.maxAttempts
        );
      }

      // If not retryable or last attempt, fail
      if (!shouldRetry) {
        return {
          success: false,
          error: extensionError,
          attempts: attempt,
        };
      }

      // Calculate delay for next retry
      const delayMs = calculateRetryDelay(attempt, config);

      // Emit retry event
      if (eventEmitter) {
        await eventEmitter.emitStageRetry(
          stage,
          attempt,
          config.maxAttempts,
          delayMs,
          extensionError.message
        );
      }

      // Wait before retrying
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  // All attempts failed
  return {
    success: false,
    error: lastError,
    attempts: state.currentAttempt,
  };
}

/**
 * Retry manager for tracking retry state across multiple operations
 */
export class RetryManager {
  private retryStates: Map<string, RetryState> = new Map();

  /**
   * Get retry state for an operation
   */
  public getState(operationId: string): RetryState | undefined {
    return this.retryStates.get(operationId);
  }

  /**
   * Set retry state for an operation
   */
  public setState(operationId: string, state: RetryState): void {
    this.retryStates.set(operationId, state);
  }

  /**
   * Clear retry state for an operation
   */
  public clearState(operationId: string): void {
    this.retryStates.delete(operationId);
  }

  /**
   * Clear all retry states
   */
  public clearAll(): void {
    this.retryStates.clear();
  }

  /**
   * Check if operation can be retried
   */
  public canRetry(operationId: string, maxAttempts: number): boolean {
    const state = this.getState(operationId);
    if (!state) {
      return true;
    }
    return state.currentAttempt < maxAttempts;
  }

  /**
   * Increment retry attempt
   */
  public incrementAttempt(operationId: string, maxAttempts: number): number {
    const state = this.getState(operationId) || {
      currentAttempt: 0,
      maxAttempts,
    };

    state.currentAttempt++;
    state.lastAttemptTime = Date.now();
    this.setState(operationId, state);

    return state.currentAttempt;
  }
}
