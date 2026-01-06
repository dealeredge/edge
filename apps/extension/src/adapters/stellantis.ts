/**
 * Stellantis DealerConnect Adapter
 * Handles claim submission automation for Stellantis brands (Chrysler, Dodge, Dodge Ram, Jeep, Ram)
 * All brands use the same DealerConnect portal and workflow
 */

import { BaseAdapter, ClaimData, SubmitResult, AdapterConfig, LoginCredentials, LoginResult, SessionInfo, WorkflowEventEmitter } from './base';
import { ProgressEventEmitter, createTimer } from '../utils/events';
import { WorkflowStage, UserInputType, OemCredentials, ClaimData as TypesClaimData, WorkflowResult } from '../types';
import { TIMEOUTS, RETRY, SELECTORS } from '../config/constants';
import { showOtpOverlay, hideOtpOverlay, updateOtpStatus } from '../ui/otp-overlay';
import { logger } from '../utils/logger';

export class StellantisAdapter extends BaseAdapter {
  /**
   * Supported Stellantis brand names (case-insensitive matching)
   */
  static readonly SUPPORTED_BRANDS = [
    'chrysler',
    'dodge',
    'dodge_ram',
    'jeep',
    'ram'
  ];

  constructor(eventEmitter?: ProgressEventEmitter) {
    const config: AdapterConfig = {
      name: 'stellantis',
      displayName: 'Stellantis DealerConnect',
      portalUrls: [
        '*://dealerconnect.chrysler.com/*',
        '*://*.dealerconnect.chrysler.com/*'
      ],
      loginUrl: 'https://dealerconnect.chrysler.com/portal/Controller/Portal',
      selectors: {
        // Login form selectors (based on actual DealerConnect login.html)
        usernameField: 'input[name="j_username"], #FormsEditField1',
        passwordField: 'input[name="j_password"], #FormsEditField2',
        loginButton: 'input[type="submit"]#submitButton, input.buttonLabel_new.submit',
        loginError: '#errorMsg, #loginPanelWrpError[style*="visible"]',
        
        // Session detection
        loggedInIndicator: '.user-info, .logout-btn, .user-menu, [data-testid="user-menu"]',
        logoutButton: '.logout, .sign-out, [data-action="logout"]',
        
        // Claim form selectors (these will need to be updated based on actual portal structure)
        claimForm: 'form[name="claimForm"], .claim-form, #claimSubmissionForm',
        roNumberField: 'input[name="roNumber"], input[name="ro_number"], #roNumber',
        vinField: 'input[name="vin"], input[name="vehicleVin"], #vin',
        modelField: 'input[name="model"], select[name="model"], #vehicleModel',
        yearField: 'input[name="year"], select[name="year"], #vehicleYear',
        amountField: 'input[name="amount"], input[name="claimAmount"], #claimAmount',
        submitButton: 'input[type="submit"], button[type="submit"], .submit-btn, #submitClaim',
        
        // Success/Error indicators
        successMessage: '.success-message, .alert-success, .confirmation',
        errorMessage: '.error-message, .alert-danger, .claim-error',
        confirmationNumber: '.confirmation-number, .claim-id, [data-testid="confirmation"]'
      },
      delays: {
        afterPageLoad: 2000,
        afterFormFill: 500,
        beforeSubmit: 1000,
        afterSubmit: 3000
      }
    };

    super(config, eventEmitter);
  }

  /**
   * Extract username from Chrysler portal
   */
  protected extractUsername(): string | undefined {
    // Try different selectors that might contain username
    const selectors = [
      '.user-name',
      '.username',
      '.user-info .name',
      '[data-testid="username"]',
      '.header-user-name'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent?.trim()) {
        return element.textContent.trim();
      }
    }

    return undefined;
  }

  /**
   * Check if an element is actually visible on the page
   * Checks display, visibility, and opacity CSS properties
   */
  private isElementVisible(element: Element): boolean {
    const style = window.getComputedStyle(element);
    return style.display !== 'none' &&
           style.visibility !== 'hidden' &&
           parseFloat(style.opacity) > 0;
  }

  /**
   * Detect if current page is the OTP/2FA verification page
   * Checks for multiple OTP page indicators to ensure accurate detection
   */
  private detect2FAPage(): boolean {
    // Check 1: Page title contains "OTP"
    const hasOTPTitle = document.title.toLowerCase().includes('otp');

    // Check 2: OTP input field exists
    const otpInputSelectors = [
      'input#otp',
      'input[id*="otp"]',
      'input[name*="otp"]',
      'input[type="text"][pattern="[0-9]*"][maxlength="10"]'
    ];
    const hasOTPInput = otpInputSelectors.some(selector =>
      document.querySelector(selector) !== null
    );

    // Check 3: OTP-related text content
    const bodyText = document.body.textContent || '';
    const hasOTPText = (
      bodyText.includes('One-Time Passcode') ||
      bodyText.includes('OTP') ||
      bodyText.includes('verification code') ||
      bodyText.includes('two-factor') ||
      bodyText.includes('2FA')
    );

    // Check 4: SMS/Email delivery options (radio buttons)
    const hasDeliveryOptions = (
      document.querySelector('input[type="radio"][value*="SMS"]') !== null ||
      document.querySelector('input[type="radio"][value*="Email"]') !== null
    );

    // Require at least 2 indicators for confident detection
    const indicators = [hasOTPTitle, hasOTPInput, hasOTPText, hasDeliveryOptions];
    const matchCount = indicators.filter(Boolean).length;

    if (matchCount >= 2) {
      console.log('StellantisAdapter: OTP/2FA page detected', {
        hasOTPTitle,
        hasOTPInput,
        hasOTPText,
        hasDeliveryOptions,
        matchCount
      });
      return true;
    }

    return false;
  }

  /**
   * Detect if current page is the dealer selection page
   */
  private detectDealerSelectionPage(): boolean {
    const dealerSelectors = [
      'select[name*="dealer"]',
      'select[id*="dealer"]',
      '#dealerCode',
      '.dealer-select',
      'select.dealer-dropdown',
      'select[name*="Dealer"]',
      'select[id*="Dealer"]'
    ];
    const hasDealerDropdown = dealerSelectors.some(sel => document.querySelector(sel) !== null);

    // Also check for dealer-related text on the page
    const bodyText = document.body.textContent || '';
    const hasDealerText = (
      bodyText.includes('Select Dealer') ||
      bodyText.includes('Choose Dealer') ||
      bodyText.includes('Dealer Code') ||
      bodyText.includes('Select a dealer')
    );

    return hasDealerDropdown || hasDealerText;
  }

  /**
   * Detect current authentication state
   * Determines which page the user is on and which stages should be marked as completed/skipped
   */
  private detectAuthenticationState(): {
    currentPage: 'login' | 'otp' | 'dealer_selection' | 'portal';
    completedStages: WorkflowStage[];
    skippedStages: WorkflowStage[];
    nextStage: WorkflowStage;
  } {
    const currentUrl = window.location.href.toLowerCase();
    const hasLoginForm = document.querySelector('input[name="j_username"]') !== null;
    const hasOtpForm = this.detect2FAPage();
    const hasDealerSelection = this.detectDealerSelectionPage();

    console.log('[Stellantis] Detecting authentication state...', {
      currentUrl,
      hasLoginForm,
      hasOtpForm,
      hasDealerSelection
    });

    // On login page (has login form)
    if (hasLoginForm) {
      console.log('[Stellantis] 📝 User is on LOGIN page');
      return {
        currentPage: 'login',
        completedStages: [],
        skippedStages: [],
        nextStage: WorkflowStage.LOGIN
      };
    }

    // On OTP page - LOGIN is done
    if (hasOtpForm) {
      console.log('[Stellantis] 🔐 User is on OTP page - LOGIN completed');
      return {
        currentPage: 'otp',
        completedStages: [WorkflowStage.LOGIN],
        skippedStages: [],
        nextStage: WorkflowStage.OTP_VERIFICATION
      };
    }

    // On dealer selection page - LOGIN done, OTP skipped
    if (hasDealerSelection) {
      console.log('[Stellantis] 🏢 User is on DEALER SELECTION page - LOGIN completed, OTP skipped');
      return {
        currentPage: 'dealer_selection',
        completedStages: [WorkflowStage.LOGIN],
        skippedStages: [WorkflowStage.OTP_VERIFICATION],
        nextStage: WorkflowStage.DEALER_SELECTION
      };
    }

    // Already on portal (no forms) - all pre-navigation stages done
    if (currentUrl.includes('dealerconnect.chrysler.com')) {
      console.log('[Stellantis] ✅ User is ALREADY LOGGED IN on portal');
      return {
        currentPage: 'portal',
        completedStages: [WorkflowStage.LOGIN],
        skippedStages: [WorkflowStage.OTP_VERIFICATION, WorkflowStage.DEALER_SELECTION],
        nextStage: WorkflowStage.FILL_CLAIM_FORM
      };
    }

    // Default fallback - treat as login page
    console.log('[Stellantis] ❓ Unknown state - defaulting to login page');
    return {
      currentPage: 'login',
      completedStages: [],
      skippedStages: [],
      nextStage: WorkflowStage.LOGIN
    };
  }

  /**
   * Wait for OTP verification to complete
   * Uses MutationObserver to watch for page changes indicating OTP success
   */
  private async waitForOTPCompletion(): Promise<boolean> {
    // Find OTP input field selector
    const otpInputSelectors = [
      'input#otp',
      'input[id*="otp"]',
      'input[name*="otp"]',
      'input[type="text"][pattern="[0-9]*"][maxlength="10"]'
    ];

    let otpInputSelector: string | undefined;
    for (const selector of otpInputSelectors) {
      if (document.querySelector(selector)) {
        otpInputSelector = selector;
        break;
      }
    }

    // Use the waitForUserInput method from base adapter
    return this.waitForUserInput({
      inputType: UserInputType.OTP,
      message: 'Enter OTP code above',
      instructions: 'Check your phone or email for the verification code and enter it in the portal',
      inputSelector: otpInputSelector,
      stage: WorkflowStage.OTP_VERIFICATION,
      timeout: 300000, // 5 minutes timeout for OTP
      completionCheck: () => {
        // Check if we've moved past the OTP page
        // 1. OTP page is no longer detected
        if (!this.detect2FAPage()) {
          console.log('StellantisAdapter: OTP page no longer detected - assuming success');
          return true;
        }

        // 2. Check for logged-in indicators
        if (this.config.selectors.loggedInIndicator) {
          const loggedIn = document.querySelector(this.config.selectors.loggedInIndicator);
          if (loggedIn && this.isElementVisible(loggedIn)) {
            console.log('StellantisAdapter: Logged-in indicator found - OTP complete');
            return true;
          }
        }

        // 3. Check if URL has changed from login/OTP page
        const currentUrl = window.location.href.toLowerCase();
        if (!currentUrl.includes('login') && !currentUrl.includes('otp') && !currentUrl.includes('portal')) {
          console.log('StellantisAdapter: URL changed away from login - OTP complete');
          return true;
        }

        return false;
      }
    });
  }

  /**
   * Login to Stellantis DealerConnect portal
   */
  async login(credentials: LoginCredentials): Promise<LoginResult> {
    const timer = createTimer();

    // Start login console group for organized logging
    console.group(`%c🔐 [Stellantis] Login Process | ${this.correlationId}`, 'color: #667eea; font-weight: bold');
    this.logOperation('LOGIN', 'pending', { step: 'Starting login process' });

    // FIRST: Detect current authentication state BEFORE emitting any events
    const authState = this.detectAuthenticationState();

    // If not on login page, emit completed/skipped stages based on current state
    if (authState.currentPage !== 'login') {
      console.log(`[Stellantis] Not on login page - current page: ${authState.currentPage}`);

      // Emit completed stages (with quick start/complete sequence)
      for (const stage of authState.completedStages) {
        await this.emitStageStarted(stage, [0, 1]);
        await this.emitStageCompleted(stage, 0);
      }

      // Emit skipped stages
      for (const stage of authState.skippedStages) {
        await this.emitStageSkipped(stage, 'Not required');
      }

      // NOTE: Do NOT start the next stage here - execute() handles that via executeWithRetry()

      // If already on portal, return success immediately
      if (authState.currentPage === 'portal') {
        console.log('[Stellantis] ✅ Already on portal - login complete');
        console.groupEnd();
        return {
          success: true,
          sessionInfo: { isLoggedIn: true },
          timestamp: new Date().toISOString()
        };
      }

      // If on OTP page, the OTP stage is now in_progress
      // The user needs to complete OTP manually, then we continue
      if (authState.currentPage === 'otp') {
        console.log('[Stellantis] 🔐 On OTP page - waiting for user to complete 2FA');
        // Return indicating 2FA is required
        console.groupEnd();
        return {
          success: false,
          action: '2fa_required',
          requiresManualAction: true,
          timestamp: new Date().toISOString()
        };
      }

      // If on dealer selection, the dealer selection stage is now in_progress
      if (authState.currentPage === 'dealer_selection') {
        console.log('[Stellantis] 🏢 On dealer selection page - waiting for user to select dealer');
        // Return indicating dealer selection is in progress
        console.groupEnd();
        return {
          success: false,
          requiresManualAction: true,
          timestamp: new Date().toISOString()
        };
      }
    }

    // Emit stage started (only if we need to actually login from login page)
    await this.emitStageStarted(WorkflowStage.LOGIN, [10, 30]);

    try {
      // We're on login page, proceed with login
      await this.emitStageProgress(WorkflowStage.LOGIN, 'Checking current page', 10);
      const currentUrl = window.location.href;

      this.logOperation('DETECT', 'success', { step: 'Page check', isOnLoginPage: true, currentUrl });

      // Wait for document to be fully ready
      console.log(`[Stellantis] Waiting for document ready state...`);
      console.log(`   Current state: ${document.readyState}`);
      console.log(`   Current URL: ${window.location.href}`);

      if (document.readyState !== 'complete') {
        await new Promise<void>((resolve) => {
          const checkReady = () => {
            if (document.readyState === 'complete') {
              console.log(`   Document now ready: ${document.readyState}`);
              resolve();
            } else {
              setTimeout(checkReady, 100);
            }
          };
          checkReady();

          // Fallback timeout after 10 seconds
          setTimeout(() => {
            console.log(`   Document ready timeout - proceeding anyway (state: ${document.readyState})`);
            resolve();
          }, 10000);
        });
      }
      console.log(`   ✅ Document ready: ${document.readyState}`);

      // Extra delay for JavaScript to render the form
      // DealerConnect uses dynamic JS to inject the login form
      console.log(`[Stellantis] Waiting for form to render (2s delay)...`);
      await this.delay(2000);

      // Wait for login form to load with increased timeout
      await this.emitStageProgress(WorkflowStage.LOGIN, 'Waiting for login form', 30);
      console.log(`[Stellantis] Searching for username field...`);
      console.log(`   Selector: ${this.config.selectors.usernameField}`);
      const usernameField = await this.waitForElement(this.config.selectors.usernameField || 'input[name="j_username"]', 15000, 'Username field');

      if (!usernameField) {
        this.logOperation('LOGIN', 'failure', { step: 'Username field not found' });
        console.groupEnd();
        return {
          success: false,
          error: 'Login form not found - username field missing',
          timestamp: new Date().toISOString()
        };
      }

      this.logOperation('DETECT', 'success', { step: 'Username field found', selector: this.config.selectors.usernameField });

      // Wait for password field
      const passwordField = await this.waitForElement(this.config.selectors.passwordField || 'input[name="j_password"]', 5000, 'Password field');

      if (!passwordField) {
        this.logOperation('LOGIN', 'failure', { step: 'Password field not found' });
        console.groupEnd();
        return {
          success: false,
          error: 'Login form not found - password field missing',
          timestamp: new Date().toISOString()
        };
      }

      this.logOperation('DETECT', 'success', { step: 'Password field found', selector: this.config.selectors.passwordField });

      // Wait for form to be fully interactive (critical for proper event handling)
      this.logOperation('WAIT', 'pending', { step: 'Form ready delay' });
      await this.delay(500);
      this.logOperation('WAIT', 'success', { step: 'Form ready delay', duration: 500 });

      // Fill username
      await this.emitStageProgress(WorkflowStage.LOGIN, 'Entering username', 50);
      const usernameFilled = await this.fillField(this.config.selectors.usernameField || 'input[name="j_username"]', credentials.username, 'Username');

      if (!usernameFilled) {
        this.logOperation('LOGIN', 'failure', { step: 'Failed to fill username' });
        console.groupEnd();
        return {
          success: false,
          error: 'Failed to fill username field',
          timestamp: new Date().toISOString()
        };
      }

      // Fill password
      await this.emitStageProgress(WorkflowStage.LOGIN, 'Entering password', 60);
      const passwordFilled = await this.fillField(this.config.selectors.passwordField || 'input[name="j_password"]', credentials.password, 'Password');

      if (!passwordFilled) {
        this.logOperation('LOGIN', 'failure', { step: 'Failed to fill password' });
        console.groupEnd();
        return {
          success: false,
          error: 'Failed to fill password field',
          timestamp: new Date().toISOString()
        };
      }

      // Wait before clicking submit
      await this.delay(500);

      // Click submit button
      await this.emitStageProgress(WorkflowStage.LOGIN, 'Submitting login form', 70);
      const submitClicked = await this.clickElement(this.config.selectors.loginButton || 'input[type="submit"]#submitButton', 'Submit button');

      if (!submitClicked) {
        this.logOperation('LOGIN', 'failure', { step: 'Failed to click submit button' });
        console.groupEnd();
        return {
          success: false,
          error: 'Failed to click submit button',
          timestamp: new Date().toISOString()
        };
      }

      // Wait for login to process - monitor for page replacement via AJAX
      // (Reverted from PageChangeDetector which didn't handle document.write() properly)
      await this.emitStageProgress(WorkflowStage.LOGIN, 'Waiting for login response', 80);
      const loginStartUrl = window.location.href;
      let loginCompleted = false;
      let loginError: string | null = null;

      // Create MutationObserver to detect page replacement via document.write()
      // DealerConnect uses AJAX that calls document.write() to replace the entire page
      const loginFormId = 'FormsEditField1';
      let pageReplaced = false;

      const observer = new MutationObserver((mutations) => {
        // Check if login form disappeared (indicates page was replaced)
        const loginForm = document.querySelector(`#${loginFormId}`);
        if (!loginForm && !pageReplaced) {
          console.log('StellantisAdapter: Page replacement detected (document.write by AJAX)');
          this.logOperation('DETECT', 'success', { step: 'Page replacement detected', method: 'MutationObserver' });
          pageReplaced = true;
          loginCompleted = true;
        }
      });

      // Start observing document body for changes
      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      try {
        // Poll for up to 10 seconds (20 iterations × 500ms)
        for (let i = 0; i < 20; i++) {
          await this.delay(500);

          // Check for visible error message first (fastest failure detection)
          if (this.config.selectors.loginError) {
            const errorElement = document.querySelector(this.config.selectors.loginError);
            if (errorElement && this.isElementVisible(errorElement)) {
              // Extract error text
              const errorTextElement = document.querySelector('#errorMsg');
              loginError = errorTextElement?.textContent?.trim() ||
                          errorElement.textContent?.trim() ||
                          'Invalid credentials. Please check your username and password.';
              console.log('StellantisAdapter: Login error detected:', loginError);
              this.logOperation('DETECT', 'success', { step: 'Login error detected', error: loginError });
              break;
            }
          }

          // Check if page was replaced (AJAX success)
          if (pageReplaced) {
            console.log('StellantisAdapter: Login form removed - page replaced by AJAX');
            loginCompleted = true;
            break;
          }

          // Fallback: Check if URL changed (alternative success indicator)
          const currentUrl = window.location.href;
          if (currentUrl !== loginStartUrl) {
            console.log('StellantisAdapter: URL changed - login redirect detected');
            console.log('  From:', loginStartUrl);
            console.log('  To:', currentUrl);
            this.logOperation('DETECT', 'success', { step: 'URL changed', from: loginStartUrl, to: currentUrl });
            loginCompleted = true;
            break;
          }

          // Fallback: Check if we can detect logged-in state early
          if (this.config.selectors.loggedInIndicator) {
            const loggedInElement = document.querySelector(this.config.selectors.loggedInIndicator);
            if (loggedInElement && this.isElementVisible(loggedInElement)) {
              console.log('StellantisAdapter: Logged-in indicator found');
              this.logOperation('DETECT', 'success', { step: 'Logged-in indicator found' });
              loginCompleted = true;
              break;
            }
          }
        }
      } finally {
        // Always disconnect observer
        observer.disconnect();
      }

      // Check if login error was detected
      if (loginError) {
        this.logOperation('LOGIN', 'failure', { step: 'Portal error', error: loginError });
        console.groupEnd();
        return {
          success: false,
          error: loginError,
          timestamp: new Date().toISOString()
        };
      }

      // Log detection status
      if (loginCompleted) {
        this.logOperation('DETECT', 'success', { step: 'Login response detected' });
      } else {
        this.logOperation('DETECT', 'pending', {
          step: 'Login response timeout',
          note: 'No error detected, checking session'
        });
        // Fall through to session check - maybe it succeeded slowly
      }

      // Check for 2FA/OTP page BEFORE session verification
      // OTP page means credentials were valid, but 2FA is required
      await this.emitStageProgress(WorkflowStage.LOGIN, 'Checking for 2FA requirement', 85);
      if (this.detect2FAPage()) {
        this.logOperation('DETECT', 'success', { step: '2FA page detected', note: 'Credentials valid, 2FA required' });

        // Emit OTP_VERIFICATION stage started to inform frontend
        await this.emitStageStarted(WorkflowStage.OTP_VERIFICATION, [30, 120]);
        this.logOperation('WAIT', 'pending', { step: 'Waiting for OTP completion' });

        // Wait for user to complete OTP verification
        const otpCompleted = await this.waitForOTPCompletion();

        if (otpCompleted) {
          this.logOperation('DETECT', 'success', { step: 'OTP verification completed' });
          await this.emitStageCompleted(WorkflowStage.OTP_VERIFICATION, timer.elapsed());

          // Re-check session after OTP
          const postOTPSession = await this.checkSession();
          if (postOTPSession.isLoggedIn) {
            this.logOperation('LOGIN', 'success', { step: 'Login complete (post-OTP)', duration: timer.elapsed() });
            console.groupEnd();
            await this.emitStageCompleted(WorkflowStage.LOGIN, timer.elapsed());
            return {
              success: true,
              sessionInfo: postOTPSession,
              timestamp: new Date().toISOString()
            };
          }
        }

        // OTP not completed or session still not valid
        this.logOperation('LOGIN', 'failure', { step: 'OTP incomplete or timed out' });
        console.groupEnd();
        return {
          success: false,
          error: 'OTP verification incomplete or timed out. Please try again.',
          action: '2fa_required',
          requiresManualAction: true,
          timestamp: new Date().toISOString()
        };
      }

      // Check session to confirm login success
      await this.emitStageProgress(WorkflowStage.LOGIN, 'Verifying session', 90);
      this.logOperation('SESSION', 'pending', { step: 'Checking session status' });
      const sessionInfo = await this.checkSession();

      if (sessionInfo.isLoggedIn) {
        this.logOperation('SESSION', 'success', { step: 'Session verified', username: sessionInfo.username });
        this.logOperation('LOGIN', 'success', { step: 'Login complete', duration: timer.elapsed() });
        console.groupEnd();
        await this.emitStageCompleted(WorkflowStage.LOGIN, timer.elapsed());
        return {
          success: true,
          sessionInfo,
          timestamp: new Date().toISOString()
        };
      }

      // If we're here, login might have succeeded but we can't confirm via session check
      // Check if URL changed from login page (successful login usually redirects)
      const newUrl = window.location.href;
      if (loginCompleted && newUrl !== loginStartUrl && !newUrl.includes('login') && !newUrl.includes('Portal')) {
        this.logOperation('LOGIN', 'success', { step: 'Login complete (URL redirect)', newUrl, duration: timer.elapsed() });
        console.groupEnd();
        await this.emitStageCompleted(WorkflowStage.LOGIN, timer.elapsed());
        return {
          success: true,
          sessionInfo: {
            isLoggedIn: true
          },
          timestamp: new Date().toISOString()
        };
      }

      // Login failed - determine specific reason
      if (!loginCompleted) {
        this.logOperation('LOGIN', 'failure', { step: 'Login timeout', note: 'No URL change or error detected' });
        console.groupEnd();
        return {
          success: false,
          error: 'Login timeout: The portal did not respond within 10 seconds. The credentials may be incorrect, or the portal may be experiencing issues.',
          timestamp: new Date().toISOString()
        };
      }

      // URL changed but session not detected
      this.logOperation('LOGIN', 'failure', { step: 'Session verification failed', newUrl, sessionInfo });
      console.groupEnd();
      return {
        success: false,
        error: 'Login completed but session verification failed. Please try logging in manually to verify portal access.',
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      this.logOperation('LOGIN', 'failure', { step: 'Exception', error: error instanceof Error ? error.message : 'Unknown error' });
      console.groupEnd();
      console.error('StellantisAdapter: Error during login', error);
      return {
        success: false,
        error: this.formatError(error),
        timestamp: new Date().toISOString()
      };
    }
  }

  // Track current stage for error reporting
  private _currentStage: WorkflowStage = WorkflowStage.LOGIN;

  /**
   * Get the current workflow stage
   */
  get currentStage(): WorkflowStage {
    return this._currentStage;
  }

  /**
   * Execute the full workflow with WorkflowEventEmitter
   * This is the main entry point for automated claim submission
   */
  async execute(
    credentials: OemCredentials,
    claimData: TypesClaimData,
    eventEmitter: WorkflowEventEmitter
  ): Promise<WorkflowResult> {
    logger.info('Starting Stellantis workflow execution', {
      correlationId: eventEmitter.correlationId,
      metadata: { claimId: claimData.id, dealerCode: claimData.dealerCode }
    });

    try {
      // First, detect current authentication state to determine which stages to skip
      const authState = this.detectAuthenticationState();
      console.log('[StellantisAdapter] Auth state detected:', authState);

      // Stage 1: Login (skip if already logged in)
      this._currentStage = WorkflowStage.LOGIN;
      if (authState.currentPage === 'portal' || authState.currentPage === 'dealer_selection') {
        // Already past login - skip or mark as completed
        console.log('[StellantisAdapter] Skipping LOGIN stage - already logged in');
        if (authState.completedStages.includes(WorkflowStage.LOGIN)) {
          eventEmitter.stageCompleted(WorkflowStage.LOGIN, 'Already logged in');
        } else {
          eventEmitter.stageSkipped(WorkflowStage.LOGIN, 'Already logged in');
        }
      } else if (authState.currentPage === 'otp') {
        // On OTP page means login was successful
        eventEmitter.stageCompleted(WorkflowStage.LOGIN, 'Login completed');
      } else {
        // On login page - perform login
        await this.executeWithRetry(
          () => this.performLoginWorkflow(credentials, eventEmitter),
          WorkflowStage.LOGIN,
          eventEmitter
        );
      }

      // Stage 2: OTP (if required)
      if (authState.currentPage === 'otp' || await this.detectOtpPage()) {
        this._currentStage = WorkflowStage.OTP_VERIFICATION;
        await this.handleOtpVerificationWorkflow(eventEmitter);
      } else {
        // OTP not required (already verified today or not configured)
        eventEmitter.stageSkipped(WorkflowStage.OTP_VERIFICATION, '2FA not required');
      }

      // Stage 3: Dealer Selection (optional - may be skipped if already on portal or dealer is pre-selected)
      this._currentStage = WorkflowStage.DEALER_SELECTION;
      if (authState.currentPage === 'portal') {
        // Already on portal - dealer selection is done
        console.log('[StellantisAdapter] Skipping DEALER_SELECTION stage - already on portal');
        eventEmitter.stageSkipped(WorkflowStage.DEALER_SELECTION, 'Dealer already selected');
      } else if (authState.currentPage === 'dealer_selection') {
        // On dealer selection page - need to select dealer
        try {
          await this.executeWithRetry(
            () => this.selectDealerWorkflow(claimData.dealerCode, eventEmitter),
            WorkflowStage.DEALER_SELECTION,
            eventEmitter
          );
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          if (errorMessage.includes('not found') || errorMessage.includes('timeout')) {
            eventEmitter.stageSkipped(WorkflowStage.DEALER_SELECTION, 'Dealer already selected');
          } else {
            throw error;
          }
        }
      } else {
        // Check if dealer selection is needed after login/OTP
        try {
          await this.executeWithRetry(
            () => this.selectDealerWorkflow(claimData.dealerCode, eventEmitter),
            WorkflowStage.DEALER_SELECTION,
            eventEmitter
          );
        } catch (error) {
          // Dealer selection form not found - dealer may be pre-selected or only one dealer available
          const errorMessage = error instanceof Error ? error.message : String(error);
          if (errorMessage.includes('not found') || errorMessage.includes('timeout')) {
            eventEmitter.stageSkipped(WorkflowStage.DEALER_SELECTION, 'Dealer already selected');
          } else {
            throw error; // Re-throw unexpected errors
          }
        }
      }

      // Stage 4: Fill Claim Form (2-step process)
      // Step 1: Navigate to claims section + fill initial form (claim #, type, VIN) + click "New Claim"
      // Step 2: Fill detailed form (vehicle info, customer info, etc.) - TO BE IMPLEMENTED LATER
      this._currentStage = WorkflowStage.FILL_CLAIM_FORM;
      await this.executeWithRetry(
        () => this.fillClaimFormWorkflow(claimData, eventEmitter),
        WorkflowStage.FILL_CLAIM_FORM,
        eventEmitter
      );

      // Skip AWAIT_USER_SUBMIT for now - will be enabled after step 2 is implemented
      eventEmitter.stageSkipped(WorkflowStage.AWAIT_USER_SUBMIT, 'Not yet implemented');

      logger.info('FILL_CLAIM_FORM Step 1 completed - initial form submitted', {
        correlationId: eventEmitter.correlationId,
        metadata: { claimId: claimData.id }
      });

      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('Stellantis workflow failed', {
        correlationId: eventEmitter.correlationId,
        metadata: { stage: this._currentStage, error: errorMessage }
      });
      return {
        success: false,
        error: errorMessage
      };
    }
  }

  /**
   * Execute a stage with retry logic
   */
  private async executeWithRetry(
    fn: () => Promise<void>,
    stage: WorkflowStage,
    eventEmitter: WorkflowEventEmitter
  ): Promise<void> {
    const maxAttempts = this.getStageMaxRetries(stage);
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        eventEmitter.stageStarted(stage, `Starting ${this.formatStageName(stage)}...`);
        await fn();
        eventEmitter.stageCompleted(stage, `${this.formatStageName(stage)} completed`);
        return;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (attempt < maxAttempts) {
          eventEmitter.stageRetry(stage, attempt, maxAttempts);
          await this.delay(RETRY.BASE_DELAY * attempt);
        }
      }
    }

    eventEmitter.stageFailed(stage, lastError?.message || 'Unknown error', false);
    throw lastError;
  }

  /**
   * Get maximum retries for a stage
   */
  private getStageMaxRetries(stage: WorkflowStage): number {
    // Non-retryable stages
    const nonRetryableStages = [WorkflowStage.OTP_VERIFICATION, WorkflowStage.AWAIT_USER_SUBMIT];
    if (nonRetryableStages.includes(stage)) {
      return 1;
    }
    return RETRY.MAX_ATTEMPTS;
  }

  /**
   * Format stage name for display
   */
  private formatStageName(stage: WorkflowStage): string {
    return stage.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  }

  /**
   * Perform login workflow
   */
  private async performLoginWorkflow(credentials: OemCredentials, eventEmitter: WorkflowEventEmitter): Promise<void> {
    const selectors = SELECTORS.STELLANTIS.LOGIN;

    // Wait for login form
    await this.waitForElement(selectors.FORM, TIMEOUTS.ELEMENT_WAIT, 'Login form');
    eventEmitter.stageProgress(WorkflowStage.LOGIN, 'Login form found', 20);

    // Fill username
    const usernameField = document.querySelector(selectors.USERNAME) as HTMLInputElement;
    if (!usernameField) throw new Error('Username field not found');
    usernameField.value = credentials.username;
    usernameField.dispatchEvent(new Event('input', { bubbles: true }));
    eventEmitter.stageProgress(WorkflowStage.LOGIN, 'Username entered', 40);

    // Fill password
    const passwordField = document.querySelector(selectors.PASSWORD) as HTMLInputElement;
    if (!passwordField) throw new Error('Password field not found');
    passwordField.value = credentials.password;
    passwordField.dispatchEvent(new Event('input', { bubbles: true }));
    eventEmitter.stageProgress(WorkflowStage.LOGIN, 'Password entered', 60);

    // Submit form
    const submitButton = document.querySelector(selectors.SUBMIT) as HTMLButtonElement;
    if (!submitButton) throw new Error('Submit button not found');
    submitButton.click();
    eventEmitter.stageProgress(WorkflowStage.LOGIN, 'Form submitted', 80);

    // Wait for login result
    await this.waitForLoginResultWorkflow();
    eventEmitter.stageProgress(WorkflowStage.LOGIN, 'Login successful', 100);
  }

  /**
   * Wait for login result
   */
  private async waitForLoginResultWorkflow(): Promise<void> {
    const selectors = SELECTORS.STELLANTIS.LOGIN;
    const startTime = Date.now();
    const timeout = TIMEOUTS.LOGIN;

    while (Date.now() - startTime < timeout) {
      // Check for error
      const errorElement = document.querySelector(selectors.ERROR);
      if (errorElement && this.isElementVisible(errorElement)) {
        const errorText = errorElement.textContent?.trim() || 'Login failed';
        throw new Error(errorText);
      }

      // Check for successful login (no more login form)
      const loginForm = document.querySelector(selectors.FORM);
      if (!loginForm) {
        return; // Login successful
      }

      await this.delay(TIMEOUTS.ELEMENT_POLL_INTERVAL);
    }

    throw new Error('Login timeout');
  }

  /**
   * Detect OTP page
   */
  private async detectOtpPage(): Promise<boolean> {
    const otpSelectors = SELECTORS.STELLANTIS.OTP;

    // Check for OTP container
    const container = document.querySelector(otpSelectors.CONTAINER);
    if (container) return true;

    // Check URL patterns
    if (window.location.href.includes('otp') ||
        window.location.href.includes('mfa') ||
        window.location.href.includes('verify')) {
      return true;
    }

    // Check for dynamic OTP form via MutationObserver
    return new Promise((resolve) => {
      const observer = new MutationObserver(() => {
        const otpElement = document.querySelector(otpSelectors.CONTAINER);
        if (otpElement) {
          observer.disconnect();
          resolve(true);
          return;
        }
      });

      observer.observe(document.body, { childList: true, subtree: true });

      // Timeout after 5 seconds
      setTimeout(() => {
        observer.disconnect();
        resolve(false);
      }, 5000);
    });
  }

  /**
   * Handle OTP verification workflow
   */
  private async handleOtpVerificationWorkflow(eventEmitter: WorkflowEventEmitter): Promise<void> {
    eventEmitter.stageStarted(WorkflowStage.OTP_VERIFICATION, 'OTP verification required');

    // Emit special OTP event
    eventEmitter.otpRequired('Please enter verification code', true);

    return new Promise((resolve, reject) => {
      showOtpOverlay({
        message: 'Enter the verification code sent to your device',
        instructions: 'Check your phone or authenticator app for the code',
        timeout: TIMEOUTS.OTP_VERIFICATION,
        onTimeout: () => {
          hideOtpOverlay();
          reject(new Error('OTP verification timed out'));
        }
      });

      // Monitor for OTP input completion
      const checkOtpCompletion = async () => {
        const otpInput = document.querySelector(SELECTORS.STELLANTIS.OTP.INPUT) as HTMLInputElement;
        if (otpInput && otpInput.value.length >= 4) {
          try {
            eventEmitter.stageProgress(WorkflowStage.OTP_VERIFICATION, 'Submitting code...', 50);

            // Submit OTP form
            const submitBtn = document.querySelector(SELECTORS.STELLANTIS.OTP.SUBMIT) as HTMLButtonElement;
            submitBtn?.click();

            // Wait for result
            await this.waitForOtpResultWorkflow();
            updateOtpStatus('detected', 'OTP verified!');

            setTimeout(() => {
              hideOtpOverlay();
              eventEmitter.stageCompleted(WorkflowStage.OTP_VERIFICATION, 'Verification successful');
              resolve();
            }, 1000);
          } catch (error) {
            eventEmitter.stageFailed(WorkflowStage.OTP_VERIFICATION, 'OTP verification failed', false);
            hideOtpOverlay();
            reject(error);
          }
        } else {
          setTimeout(checkOtpCompletion, 500);
        }
      };

      checkOtpCompletion();
    });
  }

  /**
   * Wait for OTP result
   */
  private async waitForOtpResultWorkflow(): Promise<void> {
    const startTime = Date.now();
    const timeout = 10000;

    while (Date.now() - startTime < timeout) {
      // Check if OTP form is gone (success)
      const otpContainer = document.querySelector(SELECTORS.STELLANTIS.OTP.CONTAINER);
      if (!otpContainer) {
        return; // OTP successful
      }

      await this.delay(TIMEOUTS.ELEMENT_POLL_INTERVAL);
    }

    throw new Error('OTP verification timeout');
  }

  /**
   * Select dealer workflow
   */
  private async selectDealerWorkflow(dealerCode: string, eventEmitter: WorkflowEventEmitter): Promise<void> {
    const selectors = SELECTORS.STELLANTIS.DEALER_SELECT;

    await this.waitForElement(selectors.FORM, TIMEOUTS.ELEMENT_WAIT, 'Dealer selection form');
    eventEmitter.stageProgress(WorkflowStage.DEALER_SELECTION, 'Dealer selection page loaded', 30);

    const dropdown = document.querySelector(selectors.DROPDOWN) as HTMLSelectElement;
    if (!dropdown) throw new Error('Dealer dropdown not found');

    // Find matching dealer code
    const option = Array.from(dropdown.options).find(
      opt => opt.value === dealerCode || opt.text.includes(dealerCode)
    );

    if (!option) {
      throw new Error(`Dealer code ${dealerCode} not found in dropdown`);
    }

    dropdown.value = option.value;
    dropdown.dispatchEvent(new Event('change', { bubbles: true }));
    eventEmitter.stageProgress(WorkflowStage.DEALER_SELECTION, `Selected dealer ${dealerCode}`, 70);

    // Submit selection
    const submitBtn = document.querySelector(selectors.SUBMIT) as HTMLButtonElement;
    submitBtn?.click();

    await this.waitForNavigationWorkflow();
  }

  /**
   * Wait for navigation to complete
   */
  private async waitForNavigationWorkflow(): Promise<void> {
    await this.delay(TIMEOUTS.NAVIGATION_WAIT);
  }

  /**
   * Wait for iframe to load
   */
  private async waitForIframeLoadWorkflow(selector: string): Promise<void> {
    const iframe = await this.waitForElement(selector, TIMEOUTS.IFRAME_LOAD, 'Main iframe') as HTMLIFrameElement;

    // Wait for iframe to be fully loaded
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Iframe load timeout'));
      }, TIMEOUTS.IFRAME_LOAD);

      const checkIframe = () => {
        try {
          const doc = iframe.contentDocument || iframe.contentWindow?.document;
          if (doc && doc.readyState === 'complete') {
            clearTimeout(timeout);
            resolve();
            return;
          }
        } catch {
          // Cross-origin - assume loaded
          clearTimeout(timeout);
          resolve();
          return;
        }
        setTimeout(checkIframe, 200);
      };

      iframe.addEventListener('load', () => {
        clearTimeout(timeout);
        resolve();
      }, { once: true });

      checkIframe();
    });
  }

  /**
   * Wait for element in iframe
   */
  private async waitForElementInIframeWorkflow(iframe: HTMLIFrameElement, selector: string): Promise<Element> {
    const startTime = Date.now();
    const timeout = TIMEOUTS.ELEMENT_WAIT;

    while (Date.now() - startTime < timeout) {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (doc) {
        const element = doc.querySelector(selector);
        if (element) return element;
      }
      await this.delay(TIMEOUTS.ELEMENT_POLL_INTERVAL);
    }

    throw new Error(`Element ${selector} not found in iframe`);
  }

  /**
   * Get the document from the nested claim form iframe
   * Portal structure: main document → iframe#main → frameset > frame (ClaimEntryServlet)
   *
   * IMPORTANT: Content scripts run inside the ClaimEntryServlet frame context,
   * so we need to detect this and return document directly instead of traversing iframes.
   */
  private getClaimFormDocument(): Document | null {
    const currentUrl = window.location.href;

    // If we're ALREADY inside the ClaimEntryServlet frame, use document directly
    // This happens because content scripts run in the context of the frame they're injected into
    if (currentUrl.includes('ClaimEntryServlet') || currentUrl.includes('claimentry')) {
      console.log('[StellantisAdapter] Inside ClaimEntryServlet - using current document directly');
      return document;
    }

    // Otherwise, try iframe traversal from top-level document
    const portalSelectors = SELECTORS.STELLANTIS.PORTAL;
    const claimSelectors = SELECTORS.STELLANTIS.CLAIMS;

    // Step 1: Get main iframe
    const mainIframe = document.querySelector(portalSelectors.MAIN_IFRAME) as HTMLIFrameElement;
    if (!mainIframe?.contentDocument) {
      console.log('[StellantisAdapter] Main iframe not found or not accessible');
      return null;
    }

    // Step 2: Inside main iframe, find the nested frame with ClaimEntryServlet
    const nestedFrame = mainIframe.contentDocument.querySelector(claimSelectors.CLAIM_ENTRY_FRAME) as HTMLFrameElement;
    if (!nestedFrame?.contentDocument) {
      console.log('[StellantisAdapter] Nested claim entry frame not found');
      return null;
    }

    console.log('[StellantisAdapter] Successfully accessed nested claim form document');
    return nestedFrame.contentDocument;
  }

  /**
   * Wait for the nested claim entry frame to load
   */
  private async waitForNestedClaimFrame(): Promise<Document> {
    const startTime = Date.now();
    const timeout = TIMEOUTS.IFRAME_LOAD;

    while (Date.now() - startTime < timeout) {
      const claimDoc = this.getClaimFormDocument();
      if (claimDoc) {
        // Also verify the form fields are present
        const claimNumberInput = claimDoc.querySelector(SELECTORS.STELLANTIS.CLAIMS.CLAIM_NUMBER_INPUT);
        if (claimNumberInput) {
          console.log('[StellantisAdapter] Nested claim frame loaded and form fields found');
          return claimDoc;
        }
      }
      await this.delay(TIMEOUTS.ELEMENT_POLL_INTERVAL);
    }

    throw new Error('Nested claim entry frame did not load within timeout');
  }

  /**
   * Fill the initial claim form fields (inside nested ClaimEntryServlet iframe)
   * This is the first step of claim creation before the full claim details form
   *
   * IMPORTANT: The portal has multiple forms with duplicate field IDs:
   * - "newclaim" form: HIDDEN fields that checkClaim() actually submits (I_VIN, I_CLM, C_TRANS_TYP)
   * - "listclaim" form: VISIBLE fields for filtering/searching claims
   * We must fill BOTH for the submission to work correctly.
   */
  private async fillInitialClaimForm(claimData: TypesClaimData, eventEmitter: WorkflowEventEmitter): Promise<void> {
    const claimDoc = await this.waitForNestedClaimFrame();
    const selectors = SELECTORS.STELLANTIS.CLAIMS;

    // Validate required r0Number
    if (!claimData.r0Number) {
      console.error('[StellantisAdapter] Missing r0Number in claimData:', claimData);
      throw new Error('r0Number is required for initial claim form');
    }

    // Prepare form values
    // Claim Number: RO number without first digit (e.g., 60123456 → 0123456)
    const claimNumber = claimData.r0Number.substring(1);
    const claimType = 'W'; // Warranty
    const vin = claimData.vin;

    console.log('[StellantisAdapter] Filling initial claim form with:', {
      claimNumber,
      claimType,
      vin,
      originalRO: claimData.r0Number
    });

    // =========================================================================
    // Step 1: Fill VISIBLE "listclaim" form fields FIRST (for user display)
    // ORDER MATTERS: Visible fields must be filled before hidden fields
    // =========================================================================
    const visibleClaimNo = claimDoc.querySelector(selectors.CLAIM_NUMBER_INPUT) as HTMLInputElement;
    const visibleType = claimDoc.querySelector(selectors.CLAIM_TYPE_SELECT) as HTMLSelectElement;
    const visibleVin = claimDoc.querySelector(selectors.VIN_INPUT) as HTMLInputElement;

    if (visibleClaimNo) {
      visibleClaimNo.value = claimNumber;
      visibleClaimNo.dispatchEvent(new Event('input', { bubbles: true }));
      visibleClaimNo.dispatchEvent(new Event('change', { bubbles: true }));
      console.log('[StellantisAdapter] ✅ Filled visible claimNo:', claimNumber);
    } else {
      console.warn('[StellantisAdapter] ⚠️ Visible claim number input not found');
    }

    if (visibleType) {
      visibleType.value = claimType;
      visibleType.dispatchEvent(new Event('change', { bubbles: true }));
      console.log('[StellantisAdapter] ✅ Filled visible type:', claimType);
    } else {
      console.warn('[StellantisAdapter] ⚠️ Visible type select not found');
    }

    if (visibleVin) {
      visibleVin.value = vin;
      visibleVin.dispatchEvent(new Event('input', { bubbles: true }));
      visibleVin.dispatchEvent(new Event('change', { bubbles: true }));
      console.log('[StellantisAdapter] ✅ Filled visible vin:', vin);
    } else {
      console.warn('[StellantisAdapter] ⚠️ Visible VIN input not found');
    }

    eventEmitter.stageProgress(WorkflowStage.FILL_CLAIM_FORM, 'Filled visible form fields', 40);

    // =========================================================================
    // Step 2: Fill HIDDEN "newclaim" form fields (what checkClaim() actually submits)
    // These are the critical fields that the form submission reads from
    // =========================================================================
    const hiddenVin = claimDoc.querySelector(selectors.HIDDEN_VIN_INPUT) as HTMLInputElement;
    const hiddenClm = claimDoc.querySelector(selectors.HIDDEN_CLAIM_INPUT) as HTMLInputElement;
    const hiddenType = claimDoc.querySelector(selectors.HIDDEN_TYPE_INPUT) as HTMLInputElement;

    if (hiddenVin) {
      hiddenVin.value = vin;
      console.log('[StellantisAdapter] ✅ Filled hidden I_VIN:', vin);
    } else {
      console.warn('[StellantisAdapter] ⚠️ Hidden I_VIN input not found');
    }

    if (hiddenClm) {
      hiddenClm.value = claimNumber;
      console.log('[StellantisAdapter] ✅ Filled hidden I_CLM:', claimNumber);
    } else {
      console.warn('[StellantisAdapter] ⚠️ Hidden I_CLM input not found');
    }

    if (hiddenType) {
      hiddenType.value = claimType;
      console.log('[StellantisAdapter] ✅ Filled hidden C_TRANS_TYP:', claimType);
    } else {
      console.warn('[StellantisAdapter] ⚠️ Hidden C_TRANS_TYP input not found');
    }

    eventEmitter.stageProgress(WorkflowStage.FILL_CLAIM_FORM, 'Filled hidden form fields', 45);

    // Small delay before clicking submit
    await this.delay(500);

    // =========================================================================
    // Step 3: Call checkClaim() directly to proceed (more reliable than button click)
    // =========================================================================
    console.log('[StellantisAdapter] Calling checkClaim() to submit initial claim form');
    const claimWindow = claimDoc.defaultView || window;

    if (typeof (claimWindow as any).checkClaim === 'function') {
      (claimWindow as any).checkClaim();
      eventEmitter.stageProgress(WorkflowStage.FILL_CLAIM_FORM, 'Submitting initial claim form', 48);
    } else {
      // Fallback to button click if checkClaim function not accessible
      console.log('[StellantisAdapter] checkClaim() not found, falling back to button click');
      const newClaimBtn = claimDoc.querySelector(selectors.INITIAL_NEW_CLAIM_BUTTON) as HTMLAnchorElement;
      if (newClaimBtn) {
        newClaimBtn.click();
        eventEmitter.stageProgress(WorkflowStage.FILL_CLAIM_FORM, 'Submitting initial claim form', 48);
      } else {
        throw new Error('Cannot submit claim: checkClaim() not available and New Claim button not found');
      }
    }

    // Wait for navigation to full claim entry form
    await this.delay(TIMEOUTS.NAVIGATION_WAIT);
    console.log('[StellantisAdapter] Initial claim form submitted, navigating to full claim form');
  }

  /**
   * Fill claim form workflow (2-step process)
   *
   * Step 1: Navigate to claims section + fill initial form (claim #, type, VIN) + click "New Claim"
   * Step 2: Fill detailed form (vehicle info, customer info, etc.) - TO BE IMPLEMENTED LATER
   *
   * Portal structure:
   * 1. Main document has Service tab (`<li id="Service_tab">`)
   * 2. Clicking Service tab loads content into main iframe (`<iframe id="main">`)
   * 3. Inside iframe, there's a "Claim Entry" link (`<a href="...ClaimEntryServlet...">`)
   * 4. Clicking Claim Entry loads a nested frame (ClaimEntryServlet) with initial claim form
   * 5. Fill initial claim form fields and click "New Claim" button
   */
  private async fillClaimFormWorkflow(claimData: TypesClaimData, eventEmitter: WorkflowEventEmitter): Promise<void> {
    const portalSelectors = SELECTORS.STELLANTIS.PORTAL;
    const claimSelectors = SELECTORS.STELLANTIS.CLAIMS;

    // ========== STEP 1a: Navigate to Service section ==========
    await this.waitForElement(portalSelectors.SERVICE_TAB, TIMEOUTS.ELEMENT_WAIT, 'Service tab');
    eventEmitter.stageProgress(WorkflowStage.FILL_CLAIM_FORM, 'Portal loaded', 5);

    const serviceTab = document.querySelector(portalSelectors.SERVICE_TAB) as HTMLElement;
    if (!serviceTab) throw new Error('Service tab not found');
    serviceTab.click();
    eventEmitter.stageProgress(WorkflowStage.FILL_CLAIM_FORM, 'Navigating to Service section', 10);

    // ========== STEP 1b: Wait for iframe and click Claim Entry link ==========
    await this.waitForIframeLoadWorkflow(portalSelectors.MAIN_IFRAME);
    eventEmitter.stageProgress(WorkflowStage.FILL_CLAIM_FORM, 'Service section loaded', 15);

    const iframe = document.querySelector(portalSelectors.MAIN_IFRAME) as HTMLIFrameElement;
    const iframeDoc = iframe?.contentDocument || iframe?.contentWindow?.document;
    if (!iframeDoc) throw new Error('Cannot access Service iframe');

    const claimEntryLink = await this.waitForElementInIframeWorkflow(
      iframe,
      claimSelectors.CLAIM_ENTRY_LINK
    ) as HTMLAnchorElement;

    if (!claimEntryLink) throw new Error('Claim Entry link not found in Service section');

    claimEntryLink.click();
    eventEmitter.stageProgress(WorkflowStage.FILL_CLAIM_FORM, 'Opening claim entry form', 25);

    // ========== STEP 1c: Wait for nested claim frame to load ==========
    await this.delay(TIMEOUTS.NAVIGATION_WAIT);
    eventEmitter.stageProgress(WorkflowStage.FILL_CLAIM_FORM, 'Waiting for claim form to load', 35);

    // ========== STEP 1d: Fill initial claim form (claim #, type, VIN) + click "New Claim" ==========
    await this.fillInitialClaimForm(claimData, eventEmitter);
    eventEmitter.stageProgress(WorkflowStage.FILL_CLAIM_FORM, 'Initial form submitted', 50);

    // Step 1 complete - waiting for portal to load detailed form
    logger.info('FILL_CLAIM_FORM Step 1 completed - initial form submitted');

    // TODO: Step 2 - Fill detailed form (vehicle info, customer info, etc.)
    // Will be implemented once we see what the portal shows after "New Claim" click
    // For now, stop here - step 2 will be added later
  }

  /**
   * Fill field in a document
   */
  private async fillFieldInDoc(doc: Document, selector: string, value: string): Promise<void> {
    const field = doc.querySelector(selector) as HTMLInputElement;
    if (!field) {
      logger.warn(`Field not found: ${selector}`);
      return;
    }
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /**
   * Add part to form workflow
   */
  private async addPartToFormWorkflow(doc: Document, part: TypesClaimData['repair']['parts'][0]): Promise<void> {
    // Click add part button
    const addPartBtn = doc.querySelector('[data-action="add-part"], .add-part-btn') as HTMLButtonElement;
    if (addPartBtn) {
      addPartBtn.click();
      await this.delay(500);
    }

    // Fill part details (using latest row)
    const partRows = doc.querySelectorAll('.part-row, [data-part-row]');
    const lastRow = partRows[partRows.length - 1];
    if (lastRow) {
      const partNumberField = lastRow.querySelector('[name*="partNumber"]') as HTMLInputElement;
      const quantityField = lastRow.querySelector('[name*="quantity"]') as HTMLInputElement;
      const priceField = lastRow.querySelector('[name*="price"]') as HTMLInputElement;

      if (partNumberField) {
        partNumberField.value = part.partNumber;
        partNumberField.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (quantityField) {
        quantityField.value = String(part.quantity);
        quantityField.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (priceField) {
        priceField.value = String(part.unitPrice);
        priceField.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
  }

  /**
   * Await user submit workflow
   */
  private async awaitUserSubmitWorkflow(eventEmitter: WorkflowEventEmitter): Promise<void> {
    eventEmitter.stageStarted(WorkflowStage.AWAIT_USER_SUBMIT, 'Ready for submission');

    const iframe = document.querySelector(SELECTORS.STELLANTIS.PORTAL.MAIN_IFRAME) as HTMLIFrameElement;
    const iframeDoc = iframe?.contentDocument || iframe?.contentWindow?.document;

    // Highlight submit button
    const submitBtn = iframeDoc?.querySelector(SELECTORS.STELLANTIS.CLAIMS.SUBMIT_BUTTON) as HTMLElement;
    if (submitBtn) {
      submitBtn.style.boxShadow = '0 0 0 4px #2563eb, 0 0 20px rgba(37, 99, 235, 0.5)';
      submitBtn.style.animation = 'pulse 2s infinite';
    }

    eventEmitter.stageProgress(
      WorkflowStage.AWAIT_USER_SUBMIT,
      'Please review the claim and click Submit when ready',
      50
    );

    // Wait for form submission
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Submission timeout - please click Submit'));
      }, TIMEOUTS.AWAIT_USER_SUBMIT);

      // Listen for form submit event
      iframeDoc?.addEventListener('submit', () => {
        clearTimeout(timeout);
        eventEmitter.stageCompleted(WorkflowStage.AWAIT_USER_SUBMIT, 'Claim submitted by user');
        resolve();
      }, { once: true });
    });
  }

}