import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { WorkflowEventEmitter } from './base';
import { WorkflowStage, ExternalEventType, StageEvent, WorkflowEvent } from '../types';

describe('WorkflowEventEmitter', () => {
  let emitter: WorkflowEventEmitter;
  let sender: Mock<(event: StageEvent | WorkflowEvent) => void>;
  const correlationId = 'test-corr-123';

  beforeEach(() => {
    sender = vi.fn();
    emitter = new WorkflowEventEmitter(correlationId, sender);
  });

  describe('constructor', () => {
    it('stores correlationId', () => {
      expect(emitter.correlationId).toBe(correlationId);
    });
  });

  describe('stageStarted', () => {
    it('emits STAGE_STARTED event with correct type', () => {
      emitter.stageStarted(WorkflowStage.LOGIN, 'Starting login');

      expect(sender).toHaveBeenCalledTimes(1);
      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.type).toBe(ExternalEventType.STAGE_STARTED);
    });

    it('includes correlationId', () => {
      emitter.stageStarted(WorkflowStage.LOGIN, 'Starting login');

      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.correlationId).toBe(correlationId);
    });

    it('includes stage', () => {
      emitter.stageStarted(WorkflowStage.DEALER_SELECTION, 'Selecting dealer');

      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.stage).toBe(WorkflowStage.DEALER_SELECTION);
    });

    it('includes timestamp', () => {
      emitter.stageStarted(WorkflowStage.LOGIN, 'Starting');

      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.timestamp).toBeDefined();
      expect(new Date(event.timestamp).getTime()).toBeLessThanOrEqual(Date.now());
    });

    it('includes message and 0% progress', () => {
      emitter.stageStarted(WorkflowStage.LOGIN, 'Starting login process');

      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.payload.message).toBe('Starting login process');
      expect(event.payload.progress).toBe(0);
    });
  });

  describe('stageProgress', () => {
    it('emits STAGE_PROGRESS event', () => {
      emitter.stageProgress(WorkflowStage.FILL_CLAIM_FORM, 'Filling VIN field', 25);

      expect(sender).toHaveBeenCalledTimes(1);
      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.type).toBe(ExternalEventType.STAGE_PROGRESS);
    });

    it('includes progress percentage', () => {
      emitter.stageProgress(WorkflowStage.FILL_CLAIM_FORM, 'Filling form', 50);

      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.payload.progress).toBe(50);
    });

    it('includes message', () => {
      emitter.stageProgress(WorkflowStage.FILL_CLAIM_FORM, 'Entering customer info', 75);

      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.payload.message).toBe('Entering customer info');
    });
  });

  describe('stageCompleted', () => {
    it('emits STAGE_COMPLETED event', () => {
      emitter.stageCompleted(WorkflowStage.LOGIN, 'Login successful');

      expect(sender).toHaveBeenCalledTimes(1);
      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.type).toBe(ExternalEventType.STAGE_COMPLETED);
    });

    it('includes 100% progress', () => {
      emitter.stageCompleted(WorkflowStage.LOGIN, 'Done');

      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.payload.progress).toBe(100);
    });

    it('includes message', () => {
      emitter.stageCompleted(WorkflowStage.LOGIN, 'Login completed successfully');

      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.payload.message).toBe('Login completed successfully');
    });
  });

  describe('stageFailed', () => {
    it('emits STAGE_FAILED event', () => {
      emitter.stageFailed(WorkflowStage.LOGIN, 'Invalid credentials', false);

      expect(sender).toHaveBeenCalledTimes(1);
      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.type).toBe(ExternalEventType.STAGE_FAILED);
    });

    it('includes error info with retryable flag', () => {
      emitter.stageFailed(WorkflowStage.LOGIN, 'Timeout', true);

      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.payload.error).toBeDefined();
      expect(event.payload.error?.message).toBe('Timeout');
      expect(event.payload.error?.retryable).toBe(true);
    });

    it('includes non-retryable error', () => {
      emitter.stageFailed(WorkflowStage.LOGIN, 'Authentication failed', false);

      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.payload.error?.retryable).toBe(false);
    });
  });

  describe('stageRetry', () => {
    it('emits STAGE_RETRY event', () => {
      emitter.stageRetry(WorkflowStage.LOGIN, 2, 3);

      expect(sender).toHaveBeenCalledTimes(1);
      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.type).toBe(ExternalEventType.STAGE_RETRY);
    });

    it('includes attempt count', () => {
      emitter.stageRetry(WorkflowStage.LOGIN, 2, 5);

      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.payload.error?.attemptNumber).toBe(2);
      expect(event.payload.error?.maxAttempts).toBe(5);
    });

    it('includes retry message', () => {
      emitter.stageRetry(WorkflowStage.LOGIN, 1, 3);

      const event = sender.mock.calls[0][0] as StageEvent;
      expect(event.payload.message).toContain('1/3');
    });
  });

  describe('otpRequired', () => {
    it('emits OTP_REQUIRED event', () => {
      emitter.otpRequired('Enter OTP code', true);

      expect(sender).toHaveBeenCalledTimes(1);
      const event = sender.mock.calls[0][0];
      expect(event.type).toBe(ExternalEventType.OTP_REQUIRED);
    });

    it('includes message and inputVisible', () => {
      emitter.otpRequired('Check your phone for the code', true);

      const event = sender.mock.calls[0][0] as unknown as { payload: { message: string; inputVisible: boolean } };
      expect(event.payload.message).toBe('Check your phone for the code');
      expect(event.payload.inputVisible).toBe(true);
    });

    it('handles inputVisible false', () => {
      emitter.otpRequired('OTP sent', false);

      const event = sender.mock.calls[0][0] as unknown as { payload: { inputVisible: boolean } };
      expect(event.payload.inputVisible).toBe(false);
    });
  });

  describe('workflowStarted', () => {
    it('emits WORKFLOW_STARTED event', () => {
      emitter.workflowStarted('claim-123');

      expect(sender).toHaveBeenCalledTimes(1);
      const event = sender.mock.calls[0][0] as WorkflowEvent;
      expect(event.type).toBe(ExternalEventType.WORKFLOW_STARTED);
    });

    it('includes claimId', () => {
      emitter.workflowStarted('claim-456');

      const event = sender.mock.calls[0][0] as WorkflowEvent;
      expect(event.payload.claimId).toBe('claim-456');
    });

    it('includes tabId when provided', () => {
      emitter.workflowStarted('claim-123', 789);

      const event = sender.mock.calls[0][0] as WorkflowEvent;
      expect(event.payload.tabId).toBe(789);
    });
  });

  describe('workflowCompleted', () => {
    it('emits WORKFLOW_COMPLETED event', () => {
      emitter.workflowCompleted('claim-123');

      expect(sender).toHaveBeenCalledTimes(1);
      const event = sender.mock.calls[0][0] as WorkflowEvent;
      expect(event.type).toBe(ExternalEventType.WORKFLOW_COMPLETED);
    });

    it('includes result when provided', () => {
      const result = {
        oemReferenceNumber: 'REF-12345',
        submittedAt: '2024-01-15T10:30:00Z'
      };

      emitter.workflowCompleted('claim-123', result);

      const event = sender.mock.calls[0][0] as WorkflowEvent;
      expect(event.payload.result).toEqual(result);
    });

    it('includes claimId', () => {
      emitter.workflowCompleted('claim-789');

      const event = sender.mock.calls[0][0] as WorkflowEvent;
      expect(event.payload.claimId).toBe('claim-789');
    });
  });

  describe('workflowFailed', () => {
    it('emits WORKFLOW_FAILED event', () => {
      emitter.workflowFailed('claim-123', {
        message: 'Login failed',
        stage: WorkflowStage.LOGIN,
        category: 'FATAL'
      });

      expect(sender).toHaveBeenCalledTimes(1);
      const event = sender.mock.calls[0][0] as WorkflowEvent;
      expect(event.type).toBe(ExternalEventType.WORKFLOW_FAILED);
    });

    it('includes error details', () => {
      const error = {
        message: 'Timeout on form submission',
        stage: WorkflowStage.FILL_CLAIM_FORM,
        category: 'RETRYABLE'
      };

      emitter.workflowFailed('claim-123', error);

      const event = sender.mock.calls[0][0] as WorkflowEvent;
      expect(event.payload.error).toEqual(error);
    });

    it('includes claimId', () => {
      emitter.workflowFailed('claim-456', {
        message: 'Error',
        stage: WorkflowStage.LOGIN,
        category: 'FATAL'
      });

      const event = sender.mock.calls[0][0] as WorkflowEvent;
      expect(event.payload.claimId).toBe('claim-456');
    });
  });

  describe('workflowCancelled', () => {
    it('emits WORKFLOW_CANCELLED event', () => {
      emitter.workflowCancelled('claim-123');

      expect(sender).toHaveBeenCalledTimes(1);
      const event = sender.mock.calls[0][0] as WorkflowEvent;
      expect(event.type).toBe(ExternalEventType.WORKFLOW_CANCELLED);
    });

    it('includes claimId', () => {
      emitter.workflowCancelled('claim-789');

      const event = sender.mock.calls[0][0] as WorkflowEvent;
      expect(event.payload.claimId).toBe('claim-789');
    });
  });

  describe('sender callback invocation', () => {
    it('is invoked with correct event structure', () => {
      emitter.stageStarted(WorkflowStage.LOGIN, 'Starting');

      expect(sender).toHaveBeenCalledWith(
        expect.objectContaining({
          type: ExternalEventType.STAGE_STARTED,
          correlationId,
          stage: WorkflowStage.LOGIN,
          timestamp: expect.any(String),
          payload: expect.objectContaining({
            message: 'Starting',
            progress: 0
          })
        })
      );
    });

    it('is invoked for each event emission', () => {
      emitter.stageStarted(WorkflowStage.LOGIN, 'Start');
      emitter.stageProgress(WorkflowStage.LOGIN, 'Progress', 50);
      emitter.stageCompleted(WorkflowStage.LOGIN, 'Done');

      expect(sender).toHaveBeenCalledTimes(3);
    });
  });
});
