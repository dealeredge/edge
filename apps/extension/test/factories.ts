/**
 * Test factories for creating mock objects used in extension tests
 */

import { ExtensionError, WorkflowStage, ErrorCategory } from '../src/types';

/**
 * Create a mock ExtensionError for testing
 */
export function createMockExtensionError(
  overrides: Partial<ExtensionError> = {}
): ExtensionError {
  return {
    message: 'Test error message',
    category: 'RETRYABLE' as ErrorCategory,
    stage: WorkflowStage.LOGIN,
    technicalDetails: 'Test technical details',
    retryable: true,
    suggestedAction: 'Test suggested action',
    ...overrides,
  };
}

/**
 * Create a mock claim data object for testing
 */
export function createMockClaimData(overrides: Record<string, unknown> = {}) {
  return {
    id: 'test-claim-123',
    vin: '1HGBH41JXMN109186',
    r0Number: 'RO-12345',
    vehicle: {
      vin: '1HGBH41JXMN109186',
      year: '2021',
      make: 'Honda',
      model: 'Accord',
    },
    customer: {
      firstName: 'John',
      lastName: 'Doe',
      phone: '555-1234',
      email: 'john.doe@example.com',
    },
    repair: {
      description: 'Test repair',
      laborHours: 2,
      laborRate: 100,
      parts: [],
      totalAmount: 200,
    },
    dealerCode: 'DEALER123',
    ...overrides,
  };
}

/**
 * Create mock OEM credentials for testing
 */
export function createMockCredentials(overrides: Record<string, unknown> = {}) {
  return {
    username: 'testuser',
    password: 'testpass',
    portalUrl: 'https://example.com/portal',
    loginUrl: 'https://example.com/login',
    oemName: 'TestOEM',
    ...overrides,
  };
}
