/**
 * DealerEdge Browser Extension - Configuration Constants
 *
 * Centralized configuration for timeouts, retry settings, and DOM selectors.
 * All magic numbers should be defined here for easy adjustment and consistency.
 */

// =============================================================================
// TIMEOUTS (in milliseconds)
// =============================================================================

export const TIMEOUTS = {
  /** Login stage timeout */
  LOGIN: 30_000,

  /** OTP/2FA verification timeout (user needs time to check phone) */
  OTP_VERIFICATION: 120_000,

  /** Dealer selection stage timeout */
  DEALER_SELECTION: 15_000,

  /** Fill claim form timeout (navigation + form filling) */
  FILL_CLAIM_FORM: 60_000,

  /** Wait for user to click submit (5 minutes) */
  AWAIT_USER_SUBMIT: 300_000,

  /** Default element wait timeout */
  ELEMENT_WAIT: 10_000,

  /** Polling interval for element checks */
  ELEMENT_POLL_INTERVAL: 200,

  /** Content script ready check timeout */
  CONTENT_SCRIPT_READY: 30_000,

  /** Content script ready polling interval */
  CONTENT_SCRIPT_POLL_INTERVAL: 500,

  /** Navigation wait after form submit */
  NAVIGATION_WAIT: 5_000,

  /** Iframe load timeout */
  IFRAME_LOAD: 15_000,

  /** Extension ping timeout */
  EXTENSION_PING: 2_000,

  /** Message response timeout */
  MESSAGE_RESPONSE: 10_000
} as const;

// =============================================================================
// RETRY CONFIGURATION
// =============================================================================

export const RETRY = {
  /** Maximum retry attempts per stage */
  MAX_ATTEMPTS: 3,

  /** Base delay between retries (ms) */
  BASE_DELAY: 1_000,

  /** Maximum delay between retries (ms) */
  MAX_DELAY: 5_000,

  /** Delay multiplier for exponential backoff */
  BACKOFF_MULTIPLIER: 2
} as const;

// =============================================================================
// STELLANTIS DEALERCONNECT SELECTORS
// =============================================================================

export const SELECTORS = {
  STELLANTIS: {
    /**
     * Login page selectors
     * Based on: oems/chrysler/login.html
     */
    LOGIN: {
      /** Username input field */
      USERNAME: '#FormsEditField1',
      USERNAME_ALT: 'input[name="j_username"]',

      /** Password input field */
      PASSWORD: '#FormsEditField2',
      PASSWORD_ALT: 'input[name="j_password"]',

      /** Login form submit button */
      SUBMIT: '#submitButton',
      SUBMIT_ALT: '.buttonLabel_new.submit',

      /** Error message container */
      ERROR: '#errorMsg',
      ERROR_TEXT: '#errorText',

      /** Login form element */
      FORM: '#LoginForm',
      FORM_ALT: 'form[name="LoginForm"]'
    },

    /**
     * OTP/2FA page selectors
     * Note: These may need adjustment based on actual portal behavior
     */
    OTP: {
      /** OTP container (multiple fallbacks) */
      CONTAINER: '[data-testid="otp-container"], .otp-form, #otpForm, .mfa-container, #mfaForm',

      /** OTP input field */
      INPUT: 'input[type="text"][maxlength="6"], input[name="otp"], input[name="mfaCode"], #otpInput',

      /** OTP submit button */
      SUBMIT: 'button[type="submit"], .otp-submit, #otpSubmit, .mfa-submit'
    },

    /**
     * Dealer selection page selectors
     * Based on: oems/chrysler/choose-dealercode.html
     */
    DEALER_SELECT: {
      /** Dealer code dropdown */
      DROPDOWN: '#iapctxid',
      DROPDOWN_ALT: 'select[name="iapctxid"]',

      /** Submit button */
      SUBMIT: '#submitButton',
      SUBMIT_ALT: '.buttonLabel_new:not(#cancelButton)',

      /** Error display */
      ERROR: '#dspErrorText',

      /** Form element */
      FORM: '#DealerSelectionForm',
      FORM_ALT: 'form[name="DealerSelection"]',

      /** Cancel button (to avoid) */
      CANCEL: '#cancelButton'
    },

    /**
     * Main portal navigation selectors
     * Based on: oems/chrysler/home-portal.html and service.html
     */
    PORTAL: {
      /** Service tab for claims */
      SERVICE_TAB: '#Service_tab',
      SERVICE_TAB_ALT: 'li[id="Service_tab"]',

      /** Main content iframe */
      MAIN_IFRAME: 'iframe#main',
      MAIN_IFRAME_ALT: 'iframe[name="main"]',

      /** Persistent header iframe */
      PERSISTENT_IFRAME: 'iframe#iframe_persistent',

      /** Session validation cookie name */
      SESSION_COOKIE: 'DCDP',

      /** Session ID variable name (in window scope) */
      SESSION_VAR: 'cur_dcsessionid',

      /** All navigation tabs */
      NAV_TABS: 'li[id$="_tab"]',

      /** Active tab indicator class */
      ACTIVE_TAB_CLASS: 'activeTab'
    },

    /**
     * Claims section selectors
     * Note: These may need adjustment based on actual claims UI
     */
    CLAIMS: {
      /** Claim Entry link in Service section (inside main iframe) */
      CLAIM_ENTRY_LINK: 'a[href*="ClaimEntryServlet"], a.PortalLink[href*="claimentry"]',

      /** New claim button (multiple fallbacks) */
      NEW_CLAIM_BUTTON: '[data-action="new-claim"], .new-claim-btn, #newClaimBtn, a[href*="newclaim"]',

      /** Claim form container */
      CLAIM_FORM: '#claimForm, form[name="claimForm"], .claim-entry-form',

      /** Submit claim button */
      SUBMIT_BUTTON: '#submitClaim, button[type="submit"].submit-claim, .claim-submit-btn',

      /** Claims list container */
      CLAIMS_LIST: '.claims-list, #claimsList, table.claims',

      /** Form tabs (if tabbed interface) */
      FORM_TABS: '.form-tabs, .claim-tabs, [role="tablist"]',

      /** Tab panel container */
      TAB_PANEL: '.tab-panel, [role="tabpanel"]',

      // =========================================================================
      // Initial Claim Form Fields (inside nested ClaimEntryServlet iframe)
      // Form structure: main document → iframe#main → frameset > frame (ClaimEntryServlet)
      //
      // IMPORTANT: The portal has multiple forms with duplicate field IDs:
      // - "newclaim" form: HIDDEN fields that checkClaim() actually submits
      // - "listclaim" form: VISIBLE fields for filtering/searching claims
      // We must fill BOTH for the submission to work correctly.
      // =========================================================================

      /** Nested frame containing ClaimEntryServlet */
      CLAIM_ENTRY_FRAME: 'frame[src*="ClaimEntryServlet"]',

      // --- Hidden "newclaim" form fields (what checkClaim() submits) ---
      // IMPORTANT: Use EXACT selectors without fallbacks to avoid matching wrong form
      /** Hidden VIN input in newclaim form */
      HIDDEN_VIN_INPUT: 'form[name="newclaim"] #I_VIN',

      /** Hidden claim number input in newclaim form */
      HIDDEN_CLAIM_INPUT: 'form[name="newclaim"] #I_CLM',

      /** Hidden claim type input in newclaim form */
      HIDDEN_TYPE_INPUT: 'form[name="newclaim"] #C_TRANS_TYP',

      // --- Visible "listclaim" form fields (for user display/filtering) ---
      // IMPORTANT: Use EXACT selectors without fallbacks to avoid matching wrong form
      /** Claim number input - RO number without first digit */
      CLAIM_NUMBER_INPUT: 'form[name="listclaim"] #claimNo',

      /** Claim type dropdown - "W" for Warranty */
      CLAIM_TYPE_SELECT: 'form[name="listclaim"] #type',

      /** VIN input field */
      VIN_INPUT: 'form[name="listclaim"] #vin',

      /** "New Claim" submit button (anchor with checkClaim href) */
      INITIAL_NEW_CLAIM_BUTTON: 'a.buttonLabel[href*="checkClaim"], a[href*="checkClaim"]'
    },

    /**
     * Claim form field selectors
     * Note: These are placeholders - update based on actual form structure
     */
    CLAIM_FIELDS: {
      // Vehicle Information
      VIN: '[name="vin"], #vin, input[data-field="vin"]',
      YEAR: '[name="year"], #year, select[data-field="year"]',
      MAKE: '[name="make"], #make, input[data-field="make"]',
      MODEL: '[name="model"], #model, input[data-field="model"]',
      MILEAGE: '[name="mileage"], #mileage, input[data-field="mileage"]',

      // Customer Information
      CUSTOMER_FIRST_NAME: '[name="customerFirstName"], #customerFirstName',
      CUSTOMER_LAST_NAME: '[name="customerLastName"], #customerLastName',
      CUSTOMER_PHONE: '[name="customerPhone"], #customerPhone',
      CUSTOMER_EMAIL: '[name="customerEmail"], #customerEmail',

      // Repair Information
      REPAIR_DESCRIPTION: '[name="repairDescription"], #repairDescription, textarea[data-field="description"]',
      LABOR_HOURS: '[name="laborHours"], #laborHours',
      LABOR_RATE: '[name="laborRate"], #laborRate',

      // Parts
      ADD_PART_BUTTON: '.add-part-btn, #addPart, [data-action="add-part"]',
      PART_NUMBER: '[name="partNumber"], .part-number-input',
      PART_DESCRIPTION: '[name="partDescription"], .part-description-input',
      PART_QUANTITY: '[name="partQuantity"], .part-quantity-input',
      PART_PRICE: '[name="partPrice"], .part-price-input',

      // Repair Order
      REPAIR_ORDER_NUMBER: '[name="roNumber"], #roNumber, input[data-field="repairOrder"]'
    },

    /**
     * Profile/logout selectors
     */
    PROFILE: {
      /** Profile menu trigger */
      MENU_TRIGGER: '.profile-menu, #profileMenu, .user-menu',

      /** Logout button */
      LOGOUT_BUTTON: '#logoutBtn, a[href*="logout"], .logout-link',

      /** Logout confirmation */
      LOGOUT_CONFIRM: '.logout-confirm, #confirmLogout'
    }
  }
} as const;

// =============================================================================
// URL PATTERNS
// =============================================================================

export const URL_PATTERNS = {
  STELLANTIS: {
    /** Login page URL patterns */
    LOGIN: [
      '*://dealerconnect.chrysler.com/login/*',
      '*://dealerconnect.chrysler.com/iap/*',
      '*://*/login/login.html*'
    ],

    /** Dealer selection page patterns */
    DEALER_SELECT: [
      '*://dealerconnect.chrysler.com/cali/dcdomain/showdealercodes*',
      '*://*/dcdomain/selection*'
    ],

    /** Portal home patterns */
    PORTAL: [
      '*://dealerconnect.chrysler.com/portal/*',
      '*://dealerconnect.chrysler.com/home*'
    ],

    /** Service/claims section patterns */
    SERVICE: [
      '*://dealerconnect.chrysler.com/portal/Controller/service*',
      '*://*/service*'
    ],

    /** OTP/MFA page patterns */
    OTP: [
      '*://*/otp*',
      '*://*/mfa*',
      '*://*/verify*',
      '*://*/two-factor*'
    ]
  }
} as const;

// =============================================================================
// EXTENSION CONFIGURATION
// =============================================================================

export const EXTENSION_CONFIG = {
  /** Extension name for logging */
  NAME: 'DealerEdge Claim Assistant',

  /** Current version */
  VERSION: '1.0.0',

  /** Log prefix for console messages */
  LOG_PREFIX: '[DealerEdge]',

  /** Storage keys */
  STORAGE_KEYS: {
    OEM_SETTINGS: 'oem_settings',
    CLAIM_LOGS: 'claim_logs',
    ACTIVE_SUBMISSIONS: 'active_submissions',
    SESSION_CACHE: 'session_cache'
  },

  /** Popup window dimensions */
  POPUP_WINDOW: {
    WIDTH: 1200,
    HEIGHT: 800,
    TYPE: 'popup' as const
  }
} as const;

// =============================================================================
// SUPPORTED OEMS
// =============================================================================

export const SUPPORTED_OEMS = {
  STELLANTIS: {
    name: 'stellantis',
    displayName: 'Stellantis DealerConnect',
    brands: ['chrysler', 'dodge', 'dodge_ram', 'jeep', 'ram'],
    portalUrl: 'https://dealerconnect.chrysler.com',
    loginUrl: 'https://dealerconnect.chrysler.com/login/login.html'
  }
  // Future OEMs:
  // FORD: { ... },
  // GM: { ... }
} as const;

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get timeout for a specific workflow stage
 */
export function getStageTimeout(stage: string): number {
  const stageTimeouts: Record<string, number> = {
    LOGIN: TIMEOUTS.LOGIN,
    OTP_VERIFICATION: TIMEOUTS.OTP_VERIFICATION,
    DEALER_SELECTION: TIMEOUTS.DEALER_SELECTION,
    FILL_CLAIM_FORM: TIMEOUTS.FILL_CLAIM_FORM,
    AWAIT_USER_SUBMIT: TIMEOUTS.AWAIT_USER_SUBMIT
  };

  return stageTimeouts[stage] ?? TIMEOUTS.ELEMENT_WAIT;
}

/**
 * Check if a stage should be retried (some stages like OTP should not)
 */
export function isStageRetryable(stage: string): boolean {
  const nonRetryableStages = ['OTP_VERIFICATION', 'AWAIT_USER_SUBMIT'];
  return !nonRetryableStages.includes(stage);
}

/**
 * Get maximum retries for a stage
 */
export function getStageMaxRetries(stage: string): number {
  return isStageRetryable(stage) ? RETRY.MAX_ATTEMPTS : 0;
}
