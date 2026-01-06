import { describe, it, expect, vi, beforeEach } from 'vitest';
import { logger, LogLevel } from './logger';
import { WorkflowStage } from '../types';

describe('ExtensionLogger', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('generateCorrelationId', () => {
    it('returns unique correlation IDs', () => {
      const id1 = logger.generateCorrelationId();
      const id2 = logger.generateCorrelationId();

      expect(id1).not.toBe(id2);
    });

    it('returns IDs with the correct format', () => {
      const id = logger.generateCorrelationId();

      expect(id).toMatch(/^corr-\d+-[a-z0-9]+$/);
    });

    it('returns IDs that start with "corr-"', () => {
      const id = logger.generateCorrelationId();

      expect(id.startsWith('corr-')).toBe(true);
    });
  });

  describe('startTimer', () => {
    it('returns an object with stop method', () => {
      const timer = logger.startTimer();

      expect(timer).toHaveProperty('stop');
      expect(typeof timer.stop).toBe('function');
    });

    it('stop() returns elapsed time in milliseconds', async () => {
      const timer = logger.startTimer();

      // Wait a short time
      await new Promise((resolve) => setTimeout(resolve, 50));

      const elapsed = timer.stop();

      expect(elapsed).toBeGreaterThan(0);
      expect(elapsed).toBeLessThan(200); // Should be around 50ms
    });

    it('returns rounded values (1 decimal place)', () => {
      const timer = logger.startTimer();
      const elapsed = timer.stop();

      // Check that elapsed is rounded to 1 decimal place
      const decimalPlaces = (elapsed.toString().split('.')[1] || '').length;
      expect(decimalPlaces).toBeLessThanOrEqual(1);
    });

    it('multiple timers are independent', async () => {
      const timer1 = logger.startTimer();

      await new Promise((resolve) => setTimeout(resolve, 30));

      const timer2 = logger.startTimer();

      await new Promise((resolve) => setTimeout(resolve, 30));

      const elapsed1 = timer1.stop();
      const elapsed2 = timer2.stop();

      // timer1 should have run for ~60ms, timer2 for ~30ms
      expect(elapsed1).toBeGreaterThan(elapsed2);
    });
  });

  describe('info', () => {
    it('logs with console.log', () => {
      logger.info('Test message');

      expect(console.log).toHaveBeenCalled();
    });

    it('includes the prefix in the message', () => {
      logger.info('Test message');

      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('[DealerEdge]');
    });

    it('includes INFO level in the message', () => {
      logger.info('Test message');

      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('[INFO]');
    });

    it('includes context correlationId when provided', () => {
      logger.info('Test message', { correlationId: 'corr-123' });

      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('[corr-123]');
    });

    it('includes stage when provided', () => {
      logger.info('Test message', { stage: WorkflowStage.LOGIN });

      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('[Stage: LOGIN]');
    });

    it('includes attempt number when provided', () => {
      logger.info('Test message', { attempt: 2 });

      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('[Attempt: 2]');
    });

    it('includes duration when provided', () => {
      logger.info('Test message', { duration: 150 });

      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('(150ms)');
    });
  });

  describe('warn', () => {
    it('logs with console.warn', () => {
      logger.warn('Warning message');

      expect(console.warn).toHaveBeenCalled();
    });

    it('includes WARN level in the message', () => {
      logger.warn('Warning message');

      const call = vi.mocked(console.warn).mock.calls[0];
      expect(call[0]).toContain('[WARN]');
    });
  });

  describe('error', () => {
    it('logs with console.error', () => {
      logger.error('Error message');

      expect(console.error).toHaveBeenCalled();
    });

    it('includes ERROR level in the message', () => {
      logger.error('Error message');

      const call = vi.mocked(console.error).mock.calls[0];
      expect(call[0]).toContain('[ERROR]');
    });
  });

  describe('debug', () => {
    it('logs with console.log', () => {
      logger.debug('Debug message');

      expect(console.log).toHaveBeenCalled();
    });

    it('includes DEBUG level in the message', () => {
      logger.debug('Debug message');

      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('[DEBUG]');
    });
  });

  describe('startClaimGroup', () => {
    it('calls console.groupCollapsed', () => {
      logger.startClaimGroup('claim-123', 'corr-456', 'stellantis');

      expect(console.groupCollapsed).toHaveBeenCalled();
    });

    it('includes claim ID in the group title', () => {
      logger.startClaimGroup('claim-123', 'corr-456', 'stellantis');

      const call = vi.mocked(console.groupCollapsed).mock.calls[0];
      expect(call[0]).toContain('claim-123');
    });

    it('includes correlation ID in the group title', () => {
      logger.startClaimGroup('claim-123', 'corr-456', 'stellantis');

      const call = vi.mocked(console.groupCollapsed).mock.calls[0];
      expect(call[0]).toContain('corr-456');
    });

    it('includes OEM name in the group title', () => {
      logger.startClaimGroup('claim-123', 'corr-456', 'stellantis');

      const call = vi.mocked(console.groupCollapsed).mock.calls[0];
      expect(call[0]).toContain('stellantis');
    });
  });

  describe('endClaimGroup', () => {
    it('calls console.groupEnd', () => {
      logger.endClaimGroup();

      expect(console.groupEnd).toHaveBeenCalled();
    });
  });

  describe('logStageTransition', () => {
    it('logs started transition with INFO level', () => {
      logger.logStageTransition('LOGIN', 'started', 'corr-123');

      expect(console.log).toHaveBeenCalled();
      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('LOGIN');
      expect(call[0]).toContain('Started');
    });

    it('logs completed transition with INFO level', () => {
      logger.logStageTransition('LOGIN', 'completed', 'corr-123');

      expect(console.log).toHaveBeenCalled();
      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('Completed');
    });

    it('logs failed transition with ERROR level', () => {
      logger.logStageTransition('LOGIN', 'failed', 'corr-123');

      expect(console.error).toHaveBeenCalled();
      const call = vi.mocked(console.error).mock.calls[0];
      expect(call[0]).toContain('Failed');
    });

    it('includes stage number and total when provided', () => {
      logger.logStageTransition('LOGIN', 'started', 'corr-123', 1, 7);

      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('1/7');
    });

    it('includes duration when provided', () => {
      logger.logStageTransition('LOGIN', 'completed', 'corr-123', undefined, undefined, 500);

      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('(500ms)');
    });
  });

  describe('logRetry', () => {
    it('logs with warn level', () => {
      logger.logRetry('LOGIN', 2, 3, 'timeout', 'corr-123');

      expect(console.warn).toHaveBeenCalled();
    });

    it('includes stage name', () => {
      logger.logRetry('LOGIN', 2, 3, 'timeout', 'corr-123');

      const call = vi.mocked(console.warn).mock.calls[0];
      expect(call[0]).toContain('LOGIN');
    });

    it('includes attempt info', () => {
      logger.logRetry('LOGIN', 2, 3, 'timeout', 'corr-123');

      const call = vi.mocked(console.warn).mock.calls[0];
      expect(call[0]).toContain('2/3');
    });

    it('includes reason', () => {
      logger.logRetry('LOGIN', 2, 3, 'timeout', 'corr-123');

      const call = vi.mocked(console.warn).mock.calls[0];
      expect(call[0]).toContain('timeout');
    });

    it('includes delay when provided', () => {
      logger.logRetry('LOGIN', 2, 3, 'timeout', 'corr-123', 2000);

      const call = vi.mocked(console.warn).mock.calls[0];
      expect(call[0]).toContain('2000ms');
    });
  });

  describe('logPerformance', () => {
    it('logs with info level', () => {
      logger.logPerformance('operation', 150);

      expect(console.log).toHaveBeenCalled();
    });

    it('includes operation name', () => {
      logger.logPerformance('submitClaim', 150);

      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('submitClaim');
    });

    it('includes duration', () => {
      logger.logPerformance('submitClaim', 150);

      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('150ms');
    });
  });

  describe('logAdapterOperation', () => {
    it('logs LOGIN operation', () => {
      logger.logAdapterOperation('LOGIN', { result: 'success' });

      expect(console.log).toHaveBeenCalled();
      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('LOGIN');
    });

    it('logs FILL_FIELD operation', () => {
      logger.logAdapterOperation('FILL_FIELD', {
        result: 'success',
        selector: '#username'
      });

      expect(console.log).toHaveBeenCalled();
      const call = vi.mocked(console.log).mock.calls[0];
      expect(call[0]).toContain('FILL_FIELD');
    });

    it('includes result status', () => {
      logger.logAdapterOperation('CLICK', { result: 'failure' });

      const call = vi.mocked(console.log).mock.calls[0];
      // The result is in the first template argument: `%c${icon} ${operation}%c ${details.result.toUpperCase()}`
      expect(call[0]).toContain('FAILURE');
    });

    it('includes duration when provided', () => {
      logger.logAdapterOperation('WAIT', { result: 'success', duration: 2000 });

      const call = vi.mocked(console.log).mock.calls[0];
      const logData = call[3];
      expect(logData).toHaveProperty('duration', '2000ms');
    });

    it('includes error when provided', () => {
      logger.logAdapterOperation('SUBMIT', {
        result: 'failure',
        error: 'Element not found'
      });

      const call = vi.mocked(console.log).mock.calls[0];
      const logData = call[3];
      expect(logData).toHaveProperty('error', 'Element not found');
    });
  });

  describe('singleton pattern', () => {
    it('returns the same instance on multiple imports', async () => {
      const { logger: logger1 } = await import('./logger');
      const { logger: logger2 } = await import('./logger');

      expect(logger1).toBe(logger2);
    });
  });
});
