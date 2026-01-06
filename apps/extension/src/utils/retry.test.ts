import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  calculateRetryDelay,
  isRetryableError,
  categorizeError,
  retryWithBackoff,
  RetryManager
} from './retry';
import { WorkflowStage, ErrorCategory, RetryConfig } from '../types';
import { ProgressEventEmitter } from './events';

describe('calculateRetryDelay', () => {
  const baseConfig: RetryConfig = {
    maxAttempts: 3,
    initialDelayMs: 1000,
    maxDelayMs: 16000,
    backoffMultiplier: 2
  };

  it('returns initial delay for first attempt', () => {
    const delay = calculateRetryDelay(1, baseConfig);

    expect(delay).toBe(1000);
  });

  it('uses exponential backoff formula', () => {
    const delay1 = calculateRetryDelay(1, baseConfig);
    const delay2 = calculateRetryDelay(2, baseConfig);
    const delay3 = calculateRetryDelay(3, baseConfig);

    expect(delay1).toBe(1000);  // 1000 * 2^0 = 1000
    expect(delay2).toBe(2000);  // 1000 * 2^1 = 2000
    expect(delay3).toBe(4000);  // 1000 * 2^2 = 4000
  });

  it('respects max delay cap', () => {
    const config: RetryConfig = {
      maxAttempts: 10,
      initialDelayMs: 1000,
      maxDelayMs: 5000,
      backoffMultiplier: 2
    };

    const delay5 = calculateRetryDelay(5, config); // Would be 16000 without cap

    expect(delay5).toBe(5000);
  });

  it('handles different backoff multipliers', () => {
    const config: RetryConfig = {
      maxAttempts: 3,
      initialDelayMs: 100,
      maxDelayMs: 100000,
      backoffMultiplier: 3
    };

    const delay1 = calculateRetryDelay(1, config);
    const delay2 = calculateRetryDelay(2, config);
    const delay3 = calculateRetryDelay(3, config);

    expect(delay1).toBe(100);   // 100 * 3^0 = 100
    expect(delay2).toBe(300);   // 100 * 3^1 = 300
    expect(delay3).toBe(900);   // 100 * 3^2 = 900
  });
});

describe('isRetryableError', () => {
  it('detects timeout errors', () => {
    const error = new Error('Request timeout');

    expect(isRetryableError(error)).toBe(true);
  });

  it('detects network errors', () => {
    const error = new Error('network connection failed');

    expect(isRetryableError(error)).toBe(true);
  });

  it('detects "not found" errors', () => {
    const error = new Error('Element not found');

    expect(isRetryableError(error)).toBe(true);
  });

  it('detects "timed out waiting" errors', () => {
    const error = new Error('timed out waiting for element');

    expect(isRetryableError(error)).toBe(true);
  });

  it('detects temporary errors', () => {
    const error = new Error('temporary failure');

    expect(isRetryableError(error)).toBe(true);
  });

  it('detects "try again" errors', () => {
    const error = new Error('Please try again later');

    expect(isRetryableError(error)).toBe(true);
  });

  it('detects explicit RETRYABLE category', () => {
    const error = { message: 'Custom error', category: 'RETRYABLE' };

    expect(isRetryableError(error)).toBe(true);
  });

  it('returns false for fatal errors', () => {
    const error = new Error('Invalid credentials');

    expect(isRetryableError(error)).toBe(false);
  });

  it('returns false for generic errors', () => {
    const error = new Error('Something went wrong');

    expect(isRetryableError(error)).toBe(false);
  });

  it('handles null/undefined errors', () => {
    expect(isRetryableError(null)).toBe(false);
    expect(isRetryableError(undefined)).toBe(false);
  });
});

describe('categorizeError', () => {
  it('classifies cancelled errors as USER_CANCELLED', () => {
    const error = new Error('Operation was cancelled');
    const category = categorizeError(error, WorkflowStage.LOGIN);

    expect(category).toBe('USER_CANCELLED');
  });

  it('classifies abort errors as USER_CANCELLED', () => {
    const error = new Error('Abort requested');
    const category = categorizeError(error, WorkflowStage.LOGIN);

    expect(category).toBe('USER_CANCELLED');
  });

  it('classifies auth errors as FATAL', () => {
    const error = new Error('Authentication failed');
    const category = categorizeError(error, WorkflowStage.LOGIN);

    expect(category).toBe('FATAL');
  });

  it('classifies credentials errors as FATAL', () => {
    const error = new Error('Invalid credentials');
    const category = categorizeError(error, WorkflowStage.LOGIN);

    expect(category).toBe('FATAL');
  });

  it('classifies login errors as FATAL', () => {
    const error = new Error('Login failed');
    const category = categorizeError(error, WorkflowStage.LOGIN);

    expect(category).toBe('FATAL');
  });

  it('classifies manual errors as USER_ACTION_REQUIRED', () => {
    const error = new Error('Manual intervention required');
    const category = categorizeError(error, WorkflowStage.FILL_CLAIM_FORM);

    expect(category).toBe('USER_ACTION_REQUIRED');
  });

  it('classifies user errors as USER_ACTION_REQUIRED', () => {
    const error = new Error('User action needed');
    const category = categorizeError(error, WorkflowStage.AWAIT_USER_SUBMIT);

    expect(category).toBe('USER_ACTION_REQUIRED');
  });

  it('classifies timeout errors as RETRYABLE', () => {
    const error = new Error('Request timeout');
    const category = categorizeError(error, WorkflowStage.LOGIN);

    expect(category).toBe('RETRYABLE');
  });

  it('defaults to FATAL for unknown errors', () => {
    const error = new Error('Unknown error');
    const category = categorizeError(error, WorkflowStage.LOGIN);

    expect(category).toBe('FATAL');
  });

  it('handles errors with ErrorCategory', () => {
    const error = { message: 'Custom retryable', category: 'RETRYABLE' };
    const category = categorizeError(error, WorkflowStage.LOGIN);

    expect(category).toBe('RETRYABLE');
  });
});

describe('retryWithBackoff', () => {
  it('returns success on first attempt when operation succeeds', async () => {
    const operation = vi.fn().mockResolvedValue('success');

    const result = await retryWithBackoff(operation, WorkflowStage.LOGIN);

    expect(result.success).toBe(true);
    expect(result.data).toBe('success');
    expect(result.attempts).toBe(1);
    expect(operation).toHaveBeenCalledTimes(1);
  });

  it('retries on retryable errors', async () => {
    const operation = vi.fn()
      .mockRejectedValueOnce(new Error('timeout'))
      .mockResolvedValue('success');

    const result = await retryWithBackoff(
      operation,
      WorkflowStage.LOGIN,
      undefined,
      { initialDelayMs: 10, maxDelayMs: 100 }
    );

    expect(result.success).toBe(true);
    expect(result.attempts).toBe(2);
    expect(operation).toHaveBeenCalledTimes(2);
  });

  it('stops retrying after max attempts', async () => {
    const operation = vi.fn().mockRejectedValue(new Error('timeout'));

    const result = await retryWithBackoff(
      operation,
      WorkflowStage.LOGIN,
      undefined,
      { maxAttempts: 2, initialDelayMs: 10, maxDelayMs: 100, backoffMultiplier: 2 }
    );

    expect(result.success).toBe(false);
    expect(result.attempts).toBe(2);
    expect(operation).toHaveBeenCalledTimes(2);
  });

  it('does not retry fatal errors', async () => {
    const operation = vi.fn().mockRejectedValue(new Error('Invalid credentials'));

    const result = await retryWithBackoff(
      operation,
      WorkflowStage.LOGIN,
      undefined,
      { maxAttempts: 3, initialDelayMs: 10, maxDelayMs: 100, backoffMultiplier: 2 }
    );

    expect(result.success).toBe(false);
    expect(result.attempts).toBe(1);
    expect(operation).toHaveBeenCalledTimes(1);
  });

  it('emits stageFailed event on error', async () => {
    const operation = vi.fn().mockRejectedValue(new Error('timeout'));
    const emitter = new ProgressEventEmitter('test-corr');
    const failedListener = vi.fn();
    emitter.on('stageFailed', failedListener);

    await retryWithBackoff(
      operation,
      WorkflowStage.LOGIN,
      emitter,
      { maxAttempts: 1, initialDelayMs: 10, maxDelayMs: 100, backoffMultiplier: 2 }
    );

    expect(failedListener).toHaveBeenCalled();
  });

  it('emits stageRetry event before retry', async () => {
    const operation = vi.fn()
      .mockRejectedValueOnce(new Error('timeout'))
      .mockResolvedValue('success');
    const emitter = new ProgressEventEmitter('test-corr');
    const retryListener = vi.fn();
    emitter.on('stageRetry', retryListener);

    await retryWithBackoff(
      operation,
      WorkflowStage.LOGIN,
      emitter,
      { initialDelayMs: 10, maxDelayMs: 100 }
    );

    expect(retryListener).toHaveBeenCalled();
  });

  it('uses custom config over defaults', async () => {
    const operation = vi.fn()
      .mockRejectedValueOnce(new Error('timeout'))
      .mockRejectedValueOnce(new Error('timeout'))
      .mockResolvedValue('success');

    const result = await retryWithBackoff(
      operation,
      WorkflowStage.LOGIN,
      undefined,
      { maxAttempts: 5, initialDelayMs: 5, maxDelayMs: 50, backoffMultiplier: 2 }
    );

    expect(result.success).toBe(true);
    expect(result.attempts).toBe(3);
  });

  it('returns error object on failure', async () => {
    const operation = vi.fn().mockRejectedValue(new Error('Fatal error'));

    const result = await retryWithBackoff(
      operation,
      WorkflowStage.LOGIN,
      undefined,
      { maxAttempts: 1, initialDelayMs: 10, maxDelayMs: 100, backoffMultiplier: 2 }
    );

    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
    expect(result.error?.message).toBe('Fatal error');
  });
});

describe('RetryManager', () => {
  let manager: RetryManager;

  beforeEach(() => {
    manager = new RetryManager();
  });

  describe('getState', () => {
    it('returns undefined for unset operation', () => {
      expect(manager.getState('unknown')).toBeUndefined();
    });

    it('returns state after setState', () => {
      manager.setState('op-1', { currentAttempt: 1, maxAttempts: 3 });

      expect(manager.getState('op-1')).toEqual({
        currentAttempt: 1,
        maxAttempts: 3
      });
    });
  });

  describe('setState', () => {
    it('sets state for operation', () => {
      manager.setState('op-1', {
        currentAttempt: 2,
        maxAttempts: 5,
        lastAttemptTime: 1234567890
      });

      const state = manager.getState('op-1');
      expect(state?.currentAttempt).toBe(2);
      expect(state?.maxAttempts).toBe(5);
      expect(state?.lastAttemptTime).toBe(1234567890);
    });

    it('overwrites existing state', () => {
      manager.setState('op-1', { currentAttempt: 1, maxAttempts: 3 });
      manager.setState('op-1', { currentAttempt: 2, maxAttempts: 3 });

      expect(manager.getState('op-1')?.currentAttempt).toBe(2);
    });
  });

  describe('clearState', () => {
    it('removes state for operation', () => {
      manager.setState('op-1', { currentAttempt: 1, maxAttempts: 3 });
      manager.clearState('op-1');

      expect(manager.getState('op-1')).toBeUndefined();
    });

    it('only removes specified operation', () => {
      manager.setState('op-1', { currentAttempt: 1, maxAttempts: 3 });
      manager.setState('op-2', { currentAttempt: 2, maxAttempts: 3 });
      manager.clearState('op-1');

      expect(manager.getState('op-1')).toBeUndefined();
      expect(manager.getState('op-2')).toBeDefined();
    });
  });

  describe('clearAll', () => {
    it('removes all states', () => {
      manager.setState('op-1', { currentAttempt: 1, maxAttempts: 3 });
      manager.setState('op-2', { currentAttempt: 2, maxAttempts: 3 });
      manager.clearAll();

      expect(manager.getState('op-1')).toBeUndefined();
      expect(manager.getState('op-2')).toBeUndefined();
    });
  });

  describe('canRetry', () => {
    it('returns true for untracked operation', () => {
      expect(manager.canRetry('unknown', 3)).toBe(true);
    });

    it('returns true when attempts below max', () => {
      manager.setState('op-1', { currentAttempt: 1, maxAttempts: 3 });

      expect(manager.canRetry('op-1', 3)).toBe(true);
    });

    it('returns false when at max attempts', () => {
      manager.setState('op-1', { currentAttempt: 3, maxAttempts: 3 });

      expect(manager.canRetry('op-1', 3)).toBe(false);
    });

    it('returns false when over max attempts', () => {
      manager.setState('op-1', { currentAttempt: 5, maxAttempts: 3 });

      expect(manager.canRetry('op-1', 3)).toBe(false);
    });
  });

  describe('incrementAttempt', () => {
    it('initializes state for new operation', () => {
      const attempt = manager.incrementAttempt('op-1', 3);

      expect(attempt).toBe(1);
      expect(manager.getState('op-1')?.currentAttempt).toBe(1);
    });

    it('increments existing state', () => {
      manager.setState('op-1', { currentAttempt: 2, maxAttempts: 3 });
      const attempt = manager.incrementAttempt('op-1', 3);

      expect(attempt).toBe(3);
      expect(manager.getState('op-1')?.currentAttempt).toBe(3);
    });

    it('sets lastAttemptTime', () => {
      const beforeTime = Date.now();
      manager.incrementAttempt('op-1', 3);
      const afterTime = Date.now();

      const state = manager.getState('op-1');
      expect(state?.lastAttemptTime).toBeGreaterThanOrEqual(beforeTime);
      expect(state?.lastAttemptTime).toBeLessThanOrEqual(afterTime);
    });

    it('tracks attempts correctly through multiple increments', () => {
      manager.incrementAttempt('op-1', 5);
      manager.incrementAttempt('op-1', 5);
      manager.incrementAttempt('op-1', 5);

      expect(manager.getState('op-1')?.currentAttempt).toBe(3);
    });
  });
});
