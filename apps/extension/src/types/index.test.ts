import { describe, it, expect } from 'vitest';
import {
  WorkflowStage,
  ExternalEventType,
  InternalEventType,
  EVENT_PREFIX,
  STAGE_ORDER,
  getStageNumber,
  getTotalStages,
  DEFAULT_RETRY_CONFIG,
  createExtensionError
} from './index';

describe('WorkflowStage enum', () => {
  it('has all 5 stages', () => {
    const stages = Object.values(WorkflowStage);

    expect(stages).toHaveLength(5);
  });

  it('contains expected stages', () => {
    expect(WorkflowStage.LOGIN).toBe('LOGIN');
    expect(WorkflowStage.OTP_VERIFICATION).toBe('OTP_VERIFICATION');
    expect(WorkflowStage.DEALER_SELECTION).toBe('DEALER_SELECTION');
    expect(WorkflowStage.FILL_CLAIM_FORM).toBe('FILL_CLAIM_FORM');
    expect(WorkflowStage.AWAIT_USER_SUBMIT).toBe('AWAIT_USER_SUBMIT');
  });
});

describe('EVENT_PREFIX', () => {
  it('equals DEALEREDGE_EXTENSION_', () => {
    expect(EVENT_PREFIX).toBe('DEALEREDGE_EXTENSION_');
  });
});

describe('ExternalEventType enum', () => {
  it('all values start with DEALEREDGE_EXTENSION_ prefix', () => {
    Object.values(ExternalEventType).forEach((value) => {
      expect(value, `${value} should start with prefix`).toMatch(/^DEALEREDGE_EXTENSION_/);
    });
  });

  it('has PING/PONG for availability checking', () => {
    expect(ExternalEventType.PING).toBe('DEALEREDGE_EXTENSION_PING');
    expect(ExternalEventType.PONG).toBe('DEALEREDGE_EXTENSION_PONG');
  });

  it('has SEND_CLAIM events', () => {
    expect(ExternalEventType.SEND_CLAIM).toBe('DEALEREDGE_EXTENSION_SEND_CLAIM');
    expect(ExternalEventType.SEND_CLAIM_RESPONSE).toBe('DEALEREDGE_EXTENSION_SEND_CLAIM_RESPONSE');
  });

  it('has stage lifecycle events', () => {
    expect(ExternalEventType.STAGE_STARTED).toBe('DEALEREDGE_EXTENSION_STAGE_STARTED');
    expect(ExternalEventType.STAGE_PROGRESS).toBe('DEALEREDGE_EXTENSION_STAGE_PROGRESS');
    expect(ExternalEventType.STAGE_COMPLETED).toBe('DEALEREDGE_EXTENSION_STAGE_COMPLETED');
    expect(ExternalEventType.STAGE_FAILED).toBe('DEALEREDGE_EXTENSION_STAGE_FAILED');
    expect(ExternalEventType.STAGE_RETRY).toBe('DEALEREDGE_EXTENSION_STAGE_RETRY');
  });

  it('has workflow lifecycle events', () => {
    expect(ExternalEventType.WORKFLOW_STARTED).toBe('DEALEREDGE_EXTENSION_WORKFLOW_STARTED');
    expect(ExternalEventType.WORKFLOW_COMPLETED).toBe('DEALEREDGE_EXTENSION_WORKFLOW_COMPLETED');
    expect(ExternalEventType.WORKFLOW_FAILED).toBe('DEALEREDGE_EXTENSION_WORKFLOW_FAILED');
    expect(ExternalEventType.WORKFLOW_CANCELLED).toBe('DEALEREDGE_EXTENSION_WORKFLOW_CANCELLED');
  });

  it('has OTP events', () => {
    expect(ExternalEventType.OTP_REQUIRED).toBe('DEALEREDGE_EXTENSION_OTP_REQUIRED');
    expect(ExternalEventType.OTP_SUBMITTED).toBe('DEALEREDGE_EXTENSION_OTP_SUBMITTED');
  });

  it('has error events', () => {
    expect(ExternalEventType.ERROR).toBe('DEALEREDGE_EXTENSION_ERROR');
    expect(ExternalEventType.CONNECTION_LOST).toBe('DEALEREDGE_EXTENSION_CONNECTION_LOST');
    expect(ExternalEventType.CONNECTION_RESTORED).toBe('DEALEREDGE_EXTENSION_CONNECTION_RESTORED');
  });
});

describe('InternalEventType enum', () => {
  it('values do NOT have DEALEREDGE_EXTENSION_ prefix', () => {
    Object.values(InternalEventType).forEach((value) => {
      expect(value, `${value} should NOT have prefix`).not.toMatch(/^DEALEREDGE_EXTENSION_/);
    });
  });

  it('has internal communication events', () => {
    expect(InternalEventType.CONTENT_SCRIPT_READY).toBe('CONTENT_SCRIPT_READY');
    expect(InternalEventType.EXECUTE_WORKFLOW).toBe('EXECUTE_WORKFLOW');
    expect(InternalEventType.WORKFLOW_EVENT).toBe('WORKFLOW_EVENT');
    expect(InternalEventType.FORWARD_TO_FRONTEND).toBe('FORWARD_TO_FRONTEND');
    expect(InternalEventType.CHECK_SESSION).toBe('CHECK_SESSION');
    expect(InternalEventType.PERFORM_LOGIN).toBe('PERFORM_LOGIN');
    expect(InternalEventType.ADAPTER_DETECTED).toBe('ADAPTER_DETECTED');
  });
});

describe('STAGE_ORDER', () => {
  it('contains all workflow stages in correct order', () => {
    expect(STAGE_ORDER).toEqual([
      WorkflowStage.LOGIN,
      WorkflowStage.OTP_VERIFICATION,
      WorkflowStage.DEALER_SELECTION,
      WorkflowStage.FILL_CLAIM_FORM,
      WorkflowStage.AWAIT_USER_SUBMIT
    ]);
  });

  it('has 5 stages', () => {
    expect(STAGE_ORDER).toHaveLength(5);
  });

  it('starts with LOGIN', () => {
    expect(STAGE_ORDER[0]).toBe(WorkflowStage.LOGIN);
  });

  it('ends with AWAIT_USER_SUBMIT', () => {
    expect(STAGE_ORDER[STAGE_ORDER.length - 1]).toBe(WorkflowStage.AWAIT_USER_SUBMIT);
  });
});

describe('getStageNumber', () => {
  it('returns 1 for LOGIN (first stage)', () => {
    expect(getStageNumber(WorkflowStage.LOGIN)).toBe(1);
  });

  it('returns 2 for OTP_VERIFICATION', () => {
    expect(getStageNumber(WorkflowStage.OTP_VERIFICATION)).toBe(2);
  });

  it('returns 3 for DEALER_SELECTION', () => {
    expect(getStageNumber(WorkflowStage.DEALER_SELECTION)).toBe(3);
  });

  it('returns 5 for AWAIT_USER_SUBMIT (last stage)', () => {
    expect(getStageNumber(WorkflowStage.AWAIT_USER_SUBMIT)).toBe(5);
  });

  it('returns correct numbers for all stages', () => {
    STAGE_ORDER.forEach((stage, index) => {
      expect(getStageNumber(stage)).toBe(index + 1);
    });
  });
});

describe('getTotalStages', () => {
  it('returns 5', () => {
    expect(getTotalStages()).toBe(5);
  });

  it('matches STAGE_ORDER length', () => {
    expect(getTotalStages()).toBe(STAGE_ORDER.length);
  });
});

describe('DEFAULT_RETRY_CONFIG', () => {
  it('has config for all workflow stages', () => {
    Object.values(WorkflowStage).forEach((stage) => {
      expect(DEFAULT_RETRY_CONFIG[stage], `Config for ${stage} should exist`).toBeDefined();
    });
  });

  it('OTP_VERIFICATION has limited retries', () => {
    expect(DEFAULT_RETRY_CONFIG[WorkflowStage.OTP_VERIFICATION].maxAttempts).toBe(2);
  });

  it('AWAIT_USER_SUBMIT has 0 retries', () => {
    expect(DEFAULT_RETRY_CONFIG[WorkflowStage.AWAIT_USER_SUBMIT].maxAttempts).toBe(0);
  });

  it('each config has required properties', () => {
    Object.values(DEFAULT_RETRY_CONFIG).forEach((config) => {
      expect(config).toHaveProperty('maxAttempts');
      expect(config).toHaveProperty('initialDelayMs');
      expect(config).toHaveProperty('maxDelayMs');
      expect(config).toHaveProperty('backoffMultiplier');
    });
  });

  it('maxDelayMs is always >= initialDelayMs', () => {
    Object.entries(DEFAULT_RETRY_CONFIG).forEach(([stage, config]) => {
      expect(
        config.maxDelayMs,
        `${stage}: maxDelayMs should be >= initialDelayMs`
      ).toBeGreaterThanOrEqual(config.initialDelayMs);
    });
  });
});

describe('createExtensionError', () => {
  it('creates error from Error object', () => {
    const error = new Error('Test error');
    const result = createExtensionError(error, WorkflowStage.LOGIN);

    expect(result.message).toBe('Test error');
    expect(result.stage).toBe(WorkflowStage.LOGIN);
    expect(result.technicalDetails).toContain('Test error');
  });

  it('creates error from string', () => {
    const result = createExtensionError('String error', WorkflowStage.LOGIN);

    expect(result.message).toBe('String error');
  });

  it('defaults to RETRYABLE category', () => {
    const result = createExtensionError(new Error('test'), WorkflowStage.LOGIN);

    expect(result.category).toBe('RETRYABLE');
    expect(result.retryable).toBe(true);
  });

  it('uses provided category', () => {
    const result = createExtensionError(new Error('test'), WorkflowStage.LOGIN, 'FATAL');

    expect(result.category).toBe('FATAL');
    expect(result.retryable).toBe(false);
  });

  it('includes suggested action', () => {
    const result = createExtensionError(new Error('test'), WorkflowStage.LOGIN);

    expect(result.suggestedAction).toBeDefined();
    expect(typeof result.suggestedAction).toBe('string');
  });

  it('preserves original error', () => {
    const originalError = new Error('Original');
    const result = createExtensionError(originalError, WorkflowStage.LOGIN);

    expect(result.originalError).toBe(originalError);
  });

  it('handles null/undefined errors', () => {
    const resultNull = createExtensionError(null, WorkflowStage.LOGIN);
    const resultUndefined = createExtensionError(undefined, WorkflowStage.LOGIN);

    expect(resultNull.message).toBe('null');
    expect(resultUndefined.message).toBe('undefined');
  });

  it('USER_ACTION_REQUIRED includes stage name in suggestion', () => {
    const result = createExtensionError(
      new Error('test'),
      WorkflowStage.OTP_VERIFICATION,
      'USER_ACTION_REQUIRED'
    );

    expect(result.suggestedAction).toContain('OTP_VERIFICATION');
  });
});
