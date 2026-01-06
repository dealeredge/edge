import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  ProgressEventEmitter,
  PerformanceTimer,
  createTimer,
  ProgressEventType
} from './events';
import { WorkflowStage, UserInputType } from '../types';
import { createMockExtensionError } from '../../test/factories';

describe('ProgressEventEmitter', () => {
  let emitter: ProgressEventEmitter;
  const correlationId = 'test-corr-123';

  beforeEach(() => {
    emitter = new ProgressEventEmitter(correlationId);
  });

  describe('constructor', () => {
    it('stores correlationId', () => {
      expect(emitter.getCorrelationId()).toBe(correlationId);
    });
  });

  describe('on', () => {
    it('registers event listeners', async () => {
      const listener = vi.fn();
      emitter.on('stageStarted', listener);

      await emitter.emitStageStarted(WorkflowStage.LOGIN);

      expect(listener).toHaveBeenCalled();
    });

    it('allows multiple listeners for same event', async () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();

      emitter.on('stageStarted', listener1);
      emitter.on('stageStarted', listener2);

      await emitter.emitStageStarted(WorkflowStage.LOGIN);

      expect(listener1).toHaveBeenCalled();
      expect(listener2).toHaveBeenCalled();
    });

    it('registers listeners for different event types', async () => {
      const startedListener = vi.fn();
      const completedListener = vi.fn();

      emitter.on('stageStarted', startedListener);
      emitter.on('stageCompleted', completedListener);

      await emitter.emitStageStarted(WorkflowStage.LOGIN);

      expect(startedListener).toHaveBeenCalled();
      expect(completedListener).not.toHaveBeenCalled();
    });
  });

  describe('off', () => {
    it('removes event listeners', async () => {
      const listener = vi.fn();
      emitter.on('stageStarted', listener);
      emitter.off('stageStarted', listener);

      await emitter.emitStageStarted(WorkflowStage.LOGIN);

      expect(listener).not.toHaveBeenCalled();
    });

    it('only removes the specified listener', async () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();

      emitter.on('stageStarted', listener1);
      emitter.on('stageStarted', listener2);
      emitter.off('stageStarted', listener1);

      await emitter.emitStageStarted(WorkflowStage.LOGIN);

      expect(listener1).not.toHaveBeenCalled();
      expect(listener2).toHaveBeenCalled();
    });

    it('handles removing listener that was never registered', () => {
      const listener = vi.fn();

      // Should not throw
      expect(() => emitter.off('stageStarted', listener)).not.toThrow();
    });
  });

  describe('emit', () => {
    it('calls all registered listeners with correct payload', async () => {
      const listener = vi.fn();
      emitter.on('stageStarted', listener);

      await emitter.emitStageStarted(WorkflowStage.LOGIN, [1000, 3000]);

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          correlationId,
          stage: WorkflowStage.LOGIN,
          stageNumber: 1,
          totalStages: 5,
          estimatedDuration: [1000, 3000]
        })
      );
    });

    it('handles async listeners', async () => {
      const asyncListener = vi.fn().mockImplementation(async () => {
        await new Promise((resolve) => setTimeout(resolve, 10));
      });

      emitter.on('stageStarted', asyncListener);

      await emitter.emitStageStarted(WorkflowStage.LOGIN);

      expect(asyncListener).toHaveBeenCalled();
    });

    it('waits for all async listeners to complete', async () => {
      const results: number[] = [];

      const listener1 = vi.fn().mockImplementation(async () => {
        await new Promise((resolve) => setTimeout(resolve, 30));
        results.push(1);
      });

      const listener2 = vi.fn().mockImplementation(async () => {
        await new Promise((resolve) => setTimeout(resolve, 10));
        results.push(2);
      });

      emitter.on('stageStarted', listener1);
      emitter.on('stageStarted', listener2);

      await emitter.emitStageStarted(WorkflowStage.LOGIN);

      // Both should have completed
      expect(results).toContain(1);
      expect(results).toContain(2);
    });

    it('does not throw when no listeners registered', async () => {
      await expect(emitter.emitStageStarted(WorkflowStage.LOGIN)).resolves.not.toThrow();
    });
  });

  describe('clearAll', () => {
    it('removes all listeners', async () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();

      emitter.on('stageStarted', listener1);
      emitter.on('stageCompleted', listener2);

      emitter.clearAll();

      await emitter.emitStageStarted(WorkflowStage.LOGIN);
      await emitter.emitStageCompleted(WorkflowStage.LOGIN, 1000);

      expect(listener1).not.toHaveBeenCalled();
      expect(listener2).not.toHaveBeenCalled();
    });
  });

  describe('emitStageStarted', () => {
    it('emits event with correct structure', async () => {
      const listener = vi.fn();
      emitter.on('stageStarted', listener);

      await emitter.emitStageStarted(WorkflowStage.DEALER_SELECTION, [2000, 5000]);

      const event = listener.mock.calls[0][0];
      expect(event).toMatchObject({
        correlationId,
        stage: WorkflowStage.DEALER_SELECTION,
        stageNumber: 3,
        totalStages: 5,
        estimatedDuration: [2000, 5000]
      });
      expect(event.timestamp).toBeDefined();
    });
  });

  describe('emitStageProgress', () => {
    it('emits event with current action and progress', async () => {
      const listener = vi.fn();
      emitter.on('stageProgress', listener);

      await emitter.emitStageProgress(WorkflowStage.FILL_CLAIM_FORM, 'Filling VIN field', 25);

      const event = listener.mock.calls[0][0];
      expect(event).toMatchObject({
        correlationId,
        stage: WorkflowStage.FILL_CLAIM_FORM,
        currentAction: 'Filling VIN field',
        progress: 25
      });
    });
  });

  describe('emitStageCompleted', () => {
    it('emits event with duration', async () => {
      const listener = vi.fn();
      emitter.on('stageCompleted', listener);

      await emitter.emitStageCompleted(WorkflowStage.LOGIN, 1500);

      const event = listener.mock.calls[0][0];
      expect(event).toMatchObject({
        correlationId,
        stage: WorkflowStage.LOGIN,
        duration: 1500
      });
    });
  });

  describe('emitStageFailed', () => {
    it('emits event with error and retry info', async () => {
      const listener = vi.fn();
      emitter.on('stageFailed', listener);

      const error = createMockExtensionError();

      await emitter.emitStageFailed(WorkflowStage.LOGIN, error, true, 2, 3);

      const event = listener.mock.calls[0][0];
      expect(event).toMatchObject({
        correlationId,
        stage: WorkflowStage.LOGIN,
        error,
        willRetry: true,
        retryCount: 2,
        maxRetries: 3
      });
    });

    it('handles non-retryable failures', async () => {
      const listener = vi.fn();
      emitter.on('stageFailed', listener);

      const error = createMockExtensionError({ retryable: false, category: 'FATAL' });

      await emitter.emitStageFailed(WorkflowStage.LOGIN, error, false);

      const event = listener.mock.calls[0][0];
      expect(event.willRetry).toBe(false);
    });
  });

  describe('emitStageRetry', () => {
    it('emits event with retry details', async () => {
      const listener = vi.fn();
      emitter.on('stageRetry', listener);

      await emitter.emitStageRetry(WorkflowStage.LOGIN, 2, 3, 2000, 'Timeout');

      const event = listener.mock.calls[0][0];
      expect(event).toMatchObject({
        correlationId,
        stage: WorkflowStage.LOGIN,
        retryCount: 2,
        maxRetries: 3,
        delayMs: 2000,
        reason: 'Timeout'
      });
    });
  });

  describe('emitTabClosed', () => {
    it('emits event with closure reason', async () => {
      const listener = vi.fn();
      emitter.on('tabClosed', listener);

      await emitter.emitTabClosed('user_closed', WorkflowStage.FILL_CLAIM_FORM);

      const event = listener.mock.calls[0][0];
      expect(event).toMatchObject({
        correlationId,
        reason: 'user_closed',
        lastStage: WorkflowStage.FILL_CLAIM_FORM
      });
    });

    it('handles missing lastStage', async () => {
      const listener = vi.fn();
      emitter.on('tabClosed', listener);

      await emitter.emitTabClosed('tab_crashed');

      const event = listener.mock.calls[0][0];
      expect(event.reason).toBe('tab_crashed');
      expect(event.lastStage).toBeUndefined();
    });
  });

  describe('emitUserInputRequired', () => {
    it('emits event with input requirements', async () => {
      const listener = vi.fn();
      emitter.on('userInputRequired', listener);

      await emitter.emitUserInputRequired(
        WorkflowStage.OTP_VERIFICATION,
        UserInputType.OTP,
        'Please enter OTP code',
        'Check your email for the code',
        '#otp-input'
      );

      const event = listener.mock.calls[0][0];
      expect(event).toMatchObject({
        correlationId,
        stage: WorkflowStage.OTP_VERIFICATION,
        inputType: UserInputType.OTP,
        message: 'Please enter OTP code',
        instructions: 'Check your email for the code',
        inputSelector: '#otp-input'
      });
    });
  });

  describe('emitUserInputCompleted', () => {
    it('emits event with completion details', async () => {
      const listener = vi.fn();
      emitter.on('userInputCompleted', listener);

      await emitter.emitUserInputCompleted(WorkflowStage.OTP_VERIFICATION, UserInputType.OTP, 15000);

      const event = listener.mock.calls[0][0];
      expect(event).toMatchObject({
        correlationId,
        stage: WorkflowStage.OTP_VERIFICATION,
        inputType: UserInputType.OTP,
        duration: 15000
      });
    });
  });
});

describe('PerformanceTimer', () => {
  describe('constructor', () => {
    it('creates a timer with start time', () => {
      const timer = new PerformanceTimer();

      expect(timer.elapsed()).toBeGreaterThanOrEqual(0);
    });
  });

  describe('elapsed', () => {
    it('returns milliseconds since creation', async () => {
      const timer = new PerformanceTimer();

      await new Promise((resolve) => setTimeout(resolve, 50));

      const elapsed = timer.elapsed();
      expect(elapsed).toBeGreaterThanOrEqual(40); // Allow some variance
      expect(elapsed).toBeLessThan(150);
    });

    it('can be called multiple times', async () => {
      const timer = new PerformanceTimer();

      await new Promise((resolve) => setTimeout(resolve, 20));
      const elapsed1 = timer.elapsed();

      await new Promise((resolve) => setTimeout(resolve, 20));
      const elapsed2 = timer.elapsed();

      expect(elapsed2).toBeGreaterThan(elapsed1);
    });
  });

  describe('stop', () => {
    it('returns elapsed time', async () => {
      const timer = new PerformanceTimer();

      await new Promise((resolve) => setTimeout(resolve, 30));

      const elapsed = timer.stop();
      expect(elapsed).toBeGreaterThanOrEqual(20);
    });
  });

  describe('reset', () => {
    it('resets the timer', async () => {
      const timer = new PerformanceTimer();

      await new Promise((resolve) => setTimeout(resolve, 50));

      timer.reset();
      const elapsed = timer.elapsed();

      expect(elapsed).toBeLessThan(30); // Should be near 0
    });
  });

  describe('multiple timers', () => {
    it('are independent', async () => {
      const timer1 = new PerformanceTimer();

      await new Promise((resolve) => setTimeout(resolve, 30));

      const timer2 = new PerformanceTimer();

      await new Promise((resolve) => setTimeout(resolve, 30));

      const elapsed1 = timer1.elapsed();
      const elapsed2 = timer2.elapsed();

      expect(elapsed1).toBeGreaterThan(elapsed2);
      expect(elapsed1 - elapsed2).toBeGreaterThanOrEqual(20);
    });
  });
});

describe('createTimer', () => {
  it('returns a PerformanceTimer instance', () => {
    const timer = createTimer();

    expect(timer).toBeInstanceOf(PerformanceTimer);
  });

  it('timer has elapsed method', () => {
    const timer = createTimer();

    expect(typeof timer.elapsed).toBe('function');
  });

  it('elapsed returns milliseconds', async () => {
    const timer = createTimer();

    await new Promise((resolve) => setTimeout(resolve, 30));

    const elapsed = timer.elapsed();
    expect(elapsed).toBeGreaterThanOrEqual(20);
  });
});
