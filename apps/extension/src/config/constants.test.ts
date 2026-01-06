import { describe, it, expect } from 'vitest';
import {
  TIMEOUTS,
  RETRY,
  SELECTORS,
  URL_PATTERNS,
  EXTENSION_CONFIG,
  SUPPORTED_OEMS,
  getStageTimeout,
  isStageRetryable,
  getStageMaxRetries
} from './constants';

describe('TIMEOUTS', () => {
  it('all values are positive numbers', () => {
    Object.entries(TIMEOUTS).forEach(([key, value]) => {
      expect(value, `TIMEOUTS.${key} should be positive`).toBeGreaterThan(0);
    });
  });

  it('LOGIN timeout is reasonable (30 seconds)', () => {
    expect(TIMEOUTS.LOGIN).toBe(30_000);
  });

  it('OTP_VERIFICATION timeout allows enough time for user (2 minutes)', () => {
    expect(TIMEOUTS.OTP_VERIFICATION).toBe(120_000);
  });

  it('AWAIT_USER_SUBMIT timeout is long enough (5 minutes)', () => {
    expect(TIMEOUTS.AWAIT_USER_SUBMIT).toBe(300_000);
  });

  it('ELEMENT_WAIT is defined for generic element waits', () => {
    expect(TIMEOUTS.ELEMENT_WAIT).toBeDefined();
    expect(TIMEOUTS.ELEMENT_WAIT).toBe(10_000);
  });

  it('ELEMENT_POLL_INTERVAL is short for responsive polling', () => {
    expect(TIMEOUTS.ELEMENT_POLL_INTERVAL).toBe(200);
    expect(TIMEOUTS.ELEMENT_POLL_INTERVAL).toBeLessThan(1000);
  });
});

describe('RETRY', () => {
  it('MAX_ATTEMPTS is a reasonable number', () => {
    expect(RETRY.MAX_ATTEMPTS).toBeGreaterThanOrEqual(1);
    expect(RETRY.MAX_ATTEMPTS).toBeLessThanOrEqual(10);
    expect(RETRY.MAX_ATTEMPTS).toBe(3);
  });

  it('BASE_DELAY is defined', () => {
    expect(RETRY.BASE_DELAY).toBe(1_000);
  });

  it('MAX_DELAY is greater than BASE_DELAY', () => {
    expect(RETRY.MAX_DELAY).toBeGreaterThan(RETRY.BASE_DELAY);
  });

  it('BACKOFF_MULTIPLIER is at least 1', () => {
    expect(RETRY.BACKOFF_MULTIPLIER).toBeGreaterThanOrEqual(1);
    expect(RETRY.BACKOFF_MULTIPLIER).toBe(2);
  });
});

describe('SELECTORS', () => {
  describe('STELLANTIS', () => {
    it('has LOGIN selectors', () => {
      expect(SELECTORS.STELLANTIS.LOGIN).toBeDefined();
      expect(SELECTORS.STELLANTIS.LOGIN.USERNAME).toBeDefined();
      expect(SELECTORS.STELLANTIS.LOGIN.PASSWORD).toBeDefined();
      expect(SELECTORS.STELLANTIS.LOGIN.SUBMIT).toBeDefined();
    });

    it('all LOGIN selectors are non-empty strings', () => {
      Object.entries(SELECTORS.STELLANTIS.LOGIN).forEach(([key, value]) => {
        expect(value, `LOGIN.${key} should be non-empty`).toBeTruthy();
        expect(typeof value).toBe('string');
      });
    });

    it('has OTP selectors', () => {
      expect(SELECTORS.STELLANTIS.OTP).toBeDefined();
      expect(SELECTORS.STELLANTIS.OTP.CONTAINER).toBeDefined();
      expect(SELECTORS.STELLANTIS.OTP.INPUT).toBeDefined();
      expect(SELECTORS.STELLANTIS.OTP.SUBMIT).toBeDefined();
    });

    it('has DEALER_SELECT selectors', () => {
      expect(SELECTORS.STELLANTIS.DEALER_SELECT).toBeDefined();
      expect(SELECTORS.STELLANTIS.DEALER_SELECT.DROPDOWN).toBeDefined();
      expect(SELECTORS.STELLANTIS.DEALER_SELECT.SUBMIT).toBeDefined();
    });

    it('has PORTAL selectors', () => {
      expect(SELECTORS.STELLANTIS.PORTAL).toBeDefined();
      expect(SELECTORS.STELLANTIS.PORTAL.SERVICE_TAB).toBeDefined();
      expect(SELECTORS.STELLANTIS.PORTAL.MAIN_IFRAME).toBeDefined();
    });

    it('has CLAIMS selectors', () => {
      expect(SELECTORS.STELLANTIS.CLAIMS).toBeDefined();
      expect(SELECTORS.STELLANTIS.CLAIMS.NEW_CLAIM_BUTTON).toBeDefined();
      expect(SELECTORS.STELLANTIS.CLAIMS.CLAIM_FORM).toBeDefined();
      expect(SELECTORS.STELLANTIS.CLAIMS.SUBMIT_BUTTON).toBeDefined();
    });

    it('has CLAIM_FIELDS selectors', () => {
      expect(SELECTORS.STELLANTIS.CLAIM_FIELDS).toBeDefined();
      expect(SELECTORS.STELLANTIS.CLAIM_FIELDS.VIN).toBeDefined();
      expect(SELECTORS.STELLANTIS.CLAIM_FIELDS.MILEAGE).toBeDefined();
      expect(SELECTORS.STELLANTIS.CLAIM_FIELDS.REPAIR_DESCRIPTION).toBeDefined();
    });
  });
});

describe('URL_PATTERNS', () => {
  describe('STELLANTIS', () => {
    it('has LOGIN URL patterns', () => {
      expect(URL_PATTERNS.STELLANTIS.LOGIN).toBeDefined();
      expect(Array.isArray(URL_PATTERNS.STELLANTIS.LOGIN)).toBe(true);
      expect(URL_PATTERNS.STELLANTIS.LOGIN.length).toBeGreaterThan(0);
    });

    it('LOGIN patterns include dealerconnect.chrysler.com', () => {
      const hasMainDomain = URL_PATTERNS.STELLANTIS.LOGIN.some(
        (pattern) => pattern.includes('dealerconnect.chrysler.com')
      );
      expect(hasMainDomain).toBe(true);
    });

    it('has PORTAL URL patterns', () => {
      expect(URL_PATTERNS.STELLANTIS.PORTAL).toBeDefined();
      expect(URL_PATTERNS.STELLANTIS.PORTAL.length).toBeGreaterThan(0);
    });

    it('has OTP URL patterns', () => {
      expect(URL_PATTERNS.STELLANTIS.OTP).toBeDefined();
      expect(URL_PATTERNS.STELLANTIS.OTP.length).toBeGreaterThan(0);
    });
  });
});

describe('EXTENSION_CONFIG', () => {
  it('has NAME defined', () => {
    expect(EXTENSION_CONFIG.NAME).toBe('DealerEdge Claim Assistant');
  });

  it('has VERSION defined', () => {
    expect(EXTENSION_CONFIG.VERSION).toBeDefined();
    expect(EXTENSION_CONFIG.VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('has LOG_PREFIX defined', () => {
    expect(EXTENSION_CONFIG.LOG_PREFIX).toBe('[DealerEdge]');
  });

  it('has STORAGE_KEYS defined', () => {
    expect(EXTENSION_CONFIG.STORAGE_KEYS).toBeDefined();
    expect(EXTENSION_CONFIG.STORAGE_KEYS.OEM_SETTINGS).toBeDefined();
    expect(EXTENSION_CONFIG.STORAGE_KEYS.CLAIM_LOGS).toBeDefined();
    expect(EXTENSION_CONFIG.STORAGE_KEYS.ACTIVE_SUBMISSIONS).toBeDefined();
  });

  it('has POPUP_WINDOW dimensions defined', () => {
    expect(EXTENSION_CONFIG.POPUP_WINDOW).toBeDefined();
    expect(EXTENSION_CONFIG.POPUP_WINDOW.WIDTH).toBeGreaterThan(0);
    expect(EXTENSION_CONFIG.POPUP_WINDOW.HEIGHT).toBeGreaterThan(0);
    expect(EXTENSION_CONFIG.POPUP_WINDOW.TYPE).toBe('popup');
  });
});

describe('SUPPORTED_OEMS', () => {
  describe('STELLANTIS', () => {
    it('has correct structure', () => {
      expect(SUPPORTED_OEMS.STELLANTIS).toBeDefined();
      expect(SUPPORTED_OEMS.STELLANTIS.name).toBe('stellantis');
      expect(SUPPORTED_OEMS.STELLANTIS.displayName).toBe('Stellantis DealerConnect');
    });

    it('has all expected brands', () => {
      const expectedBrands = ['chrysler', 'dodge', 'dodge_ram', 'jeep', 'ram'];
      expect(SUPPORTED_OEMS.STELLANTIS.brands).toEqual(expectedBrands);
    });

    it('has valid portal URLs', () => {
      expect(SUPPORTED_OEMS.STELLANTIS.portalUrl).toMatch(/^https:\/\//);
      expect(SUPPORTED_OEMS.STELLANTIS.loginUrl).toMatch(/^https:\/\//);
    });
  });
});

describe('getStageTimeout', () => {
  it('returns correct timeout for LOGIN stage', () => {
    const timeout = getStageTimeout('LOGIN');

    expect(timeout).toBe(TIMEOUTS.LOGIN);
  });

  it('returns correct timeout for OTP_VERIFICATION stage', () => {
    const timeout = getStageTimeout('OTP_VERIFICATION');

    expect(timeout).toBe(TIMEOUTS.OTP_VERIFICATION);
  });

  it('returns correct timeout for DEALER_SELECTION stage', () => {
    const timeout = getStageTimeout('DEALER_SELECTION');

    expect(timeout).toBe(TIMEOUTS.DEALER_SELECTION);
  });

  it('returns correct timeout for FILL_CLAIM_FORM stage', () => {
    const timeout = getStageTimeout('FILL_CLAIM_FORM');

    expect(timeout).toBe(TIMEOUTS.FILL_CLAIM_FORM);
  });

  it('returns correct timeout for AWAIT_USER_SUBMIT stage', () => {
    const timeout = getStageTimeout('AWAIT_USER_SUBMIT');

    expect(timeout).toBe(TIMEOUTS.AWAIT_USER_SUBMIT);
  });

  it('returns default ELEMENT_WAIT for unknown stage', () => {
    const timeout = getStageTimeout('UNKNOWN_STAGE');

    expect(timeout).toBe(TIMEOUTS.ELEMENT_WAIT);
  });

  it('returns default for empty string', () => {
    const timeout = getStageTimeout('');

    expect(timeout).toBe(TIMEOUTS.ELEMENT_WAIT);
  });
});

describe('isStageRetryable', () => {
  it('returns false for OTP_VERIFICATION', () => {
    expect(isStageRetryable('OTP_VERIFICATION')).toBe(false);
  });

  it('returns false for AWAIT_USER_SUBMIT', () => {
    expect(isStageRetryable('AWAIT_USER_SUBMIT')).toBe(false);
  });

  it('returns true for LOGIN', () => {
    expect(isStageRetryable('LOGIN')).toBe(true);
  });

  it('returns true for DEALER_SELECTION', () => {
    expect(isStageRetryable('DEALER_SELECTION')).toBe(true);
  });

  it('returns true for FILL_CLAIM_FORM', () => {
    expect(isStageRetryable('FILL_CLAIM_FORM')).toBe(true);
  });

  it('returns true for unknown stages', () => {
    expect(isStageRetryable('UNKNOWN')).toBe(true);
  });
});

describe('getStageMaxRetries', () => {
  it('returns MAX_ATTEMPTS for retryable stages', () => {
    expect(getStageMaxRetries('LOGIN')).toBe(RETRY.MAX_ATTEMPTS);
    expect(getStageMaxRetries('DEALER_SELECTION')).toBe(RETRY.MAX_ATTEMPTS);
    expect(getStageMaxRetries('FILL_CLAIM_FORM')).toBe(RETRY.MAX_ATTEMPTS);
  });

  it('returns 0 for OTP_VERIFICATION', () => {
    expect(getStageMaxRetries('OTP_VERIFICATION')).toBe(0);
  });

  it('returns 0 for AWAIT_USER_SUBMIT', () => {
    expect(getStageMaxRetries('AWAIT_USER_SUBMIT')).toBe(0);
  });

  it('returns MAX_ATTEMPTS for unknown stages', () => {
    expect(getStageMaxRetries('UNKNOWN')).toBe(RETRY.MAX_ATTEMPTS);
  });
});
