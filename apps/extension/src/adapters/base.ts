/**
 * Base Adapter Interface and Types
 * Defines the contract for OEM-specific adapters
 */

import { ProgressEventEmitter, createTimer } from '../utils/events';
import { WorkflowStage, UserInputType, ExternalEventType, StageEvent, WorkflowEvent } from '../types';
import { logger } from '../utils/logger';

// =============================================================================
// WORKFLOW EVENT EMITTER
// =============================================================================

/**
 * WorkflowEventEmitter - Simplified event emitter for workflow stages
 *
 * This class wraps event emission with proper ExternalEventType formatting
 * and broadcasts events to the frontend via the provided sender callback.
 */
export class WorkflowEventEmitter {
  private _correlationId: string;
  private sendToFrontend: (event: StageEvent | WorkflowEvent) => void;

  constructor(correlationId: string, sender: (event: StageEvent | WorkflowEvent) => void) {
    this._correlationId = correlationId;
    this.sendToFrontend = sender;
  }

  get correlationId(): string {
    return this._correlationId;
  }

  /**
   * Emit stage started event
   */
  stageStarted(stage: WorkflowStage, message: string): void {
    this.emit({
      type: ExternalEventType.STAGE_STARTED,
      correlationId: this._correlationId,
      stage,
      timestamp: new Date().toISOString(),
      payload: { message, progress: 0 }
    } as StageEvent);
  }

  /**
   * Emit stage progress event
   */
  stageProgress(stage: WorkflowStage, message: string, progress: number): void {
    this.emit({
      type: ExternalEventType.STAGE_PROGRESS,
      correlationId: this._correlationId,
      stage,
      timestamp: new Date().toISOString(),
      payload: { message, progress }
    } as StageEvent);
  }

  /**
   * Emit stage completed event
   */
  stageCompleted(stage: WorkflowStage, message: string): void {
    this.emit({
      type: ExternalEventType.STAGE_COMPLETED,
      correlationId: this._correlationId,
      stage,
      timestamp: new Date().toISOString(),
      payload: { message, progress: 100 }
    } as StageEvent);
  }

  /**
   * Emit stage failed event
   */
  stageFailed(stage: WorkflowStage, error: string, retryable: boolean): void {
    this.emit({
      type: ExternalEventType.STAGE_FAILED,
      correlationId: this._correlationId,
      stage,
      timestamp: new Date().toISOString(),
      payload: {
        message: error,
        error: { message: error, retryable }
      }
    } as StageEvent);
  }

  /**
   * Emit stage retry event
   */
  stageRetry(stage: WorkflowStage, attempt: number, maxAttempts: number): void {
    this.emit({
      type: ExternalEventType.STAGE_RETRY,
      correlationId: this._correlationId,
      stage,
      timestamp: new Date().toISOString(),
      payload: {
        message: `Retrying (${attempt}/${maxAttempts})...`,
        error: { message: 'Retry triggered', retryable: true, attemptNumber: attempt, maxAttempts }
      }
    } as StageEvent);
  }

  /**
   * Emit stage skipped event
   * Used when a stage is not needed (e.g., 2FA already verified today)
   */
  stageSkipped(stage: WorkflowStage, reason: string): void {
    this.emit({
      type: ExternalEventType.STAGE_SKIPPED,
      correlationId: this._correlationId,
      stage,
      timestamp: new Date().toISOString(),
      payload: { message: reason }
    } as StageEvent);
  }

  /**
   * Emit OTP required event
   */
  otpRequired(message: string, inputVisible: boolean): void {
    this.sendToFrontend({
      type: ExternalEventType.OTP_REQUIRED,
      correlationId: this._correlationId,
      timestamp: new Date().toISOString(),
      payload: { message, inputVisible }
    } as unknown as WorkflowEvent);
  }

  /**
   * Emit workflow started event
   */
  workflowStarted(claimId: string, tabId?: number): void {
    this.sendToFrontend({
      type: ExternalEventType.WORKFLOW_STARTED,
      correlationId: this._correlationId,
      timestamp: new Date().toISOString(),
      payload: { claimId, tabId }
    } as WorkflowEvent);
  }

  /**
   * Emit workflow completed event
   */
  workflowCompleted(claimId: string, result?: { oemReferenceNumber?: string; submittedAt?: string }): void {
    this.sendToFrontend({
      type: ExternalEventType.WORKFLOW_COMPLETED,
      correlationId: this._correlationId,
      timestamp: new Date().toISOString(),
      payload: { claimId, result }
    } as WorkflowEvent);
  }

  /**
   * Emit workflow failed event
   */
  workflowFailed(claimId: string, error: { message: string; stage: WorkflowStage; category: string }): void {
    this.sendToFrontend({
      type: ExternalEventType.WORKFLOW_FAILED,
      correlationId: this._correlationId,
      timestamp: new Date().toISOString(),
      payload: { claimId, error }
    } as WorkflowEvent);
  }

  /**
   * Emit workflow cancelled event
   */
  workflowCancelled(claimId: string): void {
    this.sendToFrontend({
      type: ExternalEventType.WORKFLOW_CANCELLED,
      correlationId: this._correlationId,
      timestamp: new Date().toISOString(),
      payload: { claimId }
    } as WorkflowEvent);
  }

  /**
   * Generic emit function
   */
  private emit(event: StageEvent | WorkflowEvent): void {
    logger.info(`Event: ${event.type}`, { stage: (event as StageEvent).stage, correlationId: this._correlationId });
    this.sendToFrontend(event);
  }
}

/**
 * Page change detection configuration
 */
export interface PageChangeConfig {
  /** URL patterns to detect (regex or string contains) */
  urlPatterns?: (string | RegExp)[];
  /** URL patterns to detect leaving from */
  leaveUrlPatterns?: (string | RegExp)[];
  /** DOM selectors that indicate the target page */
  targetSelectors?: string[];
  /** DOM selectors that should disappear */
  leaveSelectors?: string[];
  /** Custom validation function */
  customCheck?: () => boolean;
  /** Timeout in milliseconds */
  timeout?: number;
  /** Check interval for fallback polling (ms) */
  checkInterval?: number;
}

/**
 * Result of page change detection
 */
export interface PageChangeResult {
  /** Whether the change was detected */
  detected: boolean;
  /** Type of change detected */
  changeType: 'url' | 'dom' | 'custom' | 'timeout' | 'none';
  /** New URL if URL changed */
  newUrl?: string;
  /** Previous URL */
  previousUrl?: string;
  /** Duration in ms */
  duration: number;
  /** Additional details */
  details?: string;
}

/**
 * Page Change Detector
 * Uses MutationObserver and History API interception to detect page changes
 * More efficient than polling and catches AJAX-driven navigation
 */
export class PageChangeDetector {
  private observer: MutationObserver | null = null;
  private originalPushState: typeof history.pushState | null = null;
  private originalReplaceState: typeof history.replaceState | null = null;
  private popstateHandler: ((event: PopStateEvent) => void) | null = null;
  private isWatching = false;
  private urlChangeCallback: ((url: string) => void) | null = null;

  /**
   * Start intercepting History API to catch programmatic navigation
   */
  private interceptHistoryAPI(onUrlChange: (url: string) => void): void {
    if (this.originalPushState) return; // Already intercepted

    this.urlChangeCallback = onUrlChange;

    // Store original methods
    this.originalPushState = history.pushState.bind(history);
    this.originalReplaceState = history.replaceState.bind(history);

    // Override pushState
    history.pushState = (...args) => {
      this.originalPushState!(...args);
      onUrlChange(window.location.href);
    };

    // Override replaceState
    history.replaceState = (...args) => {
      this.originalReplaceState!(...args);
      onUrlChange(window.location.href);
    };

    // Listen for popstate (back/forward buttons)
    this.popstateHandler = () => {
      onUrlChange(window.location.href);
    };
    window.addEventListener('popstate', this.popstateHandler);
  }

  /**
   * Restore original History API methods
   */
  private restoreHistoryAPI(): void {
    if (this.originalPushState) {
      history.pushState = this.originalPushState;
      this.originalPushState = null;
    }
    if (this.originalReplaceState) {
      history.replaceState = this.originalReplaceState;
      this.originalReplaceState = null;
    }
    if (this.popstateHandler) {
      window.removeEventListener('popstate', this.popstateHandler);
      this.popstateHandler = null;
    }
    this.urlChangeCallback = null;
  }

  /**
   * Check if URL matches any pattern
   */
  private urlMatchesPatterns(url: string, patterns: (string | RegExp)[]): boolean {
    return patterns.some(pattern => {
      if (pattern instanceof RegExp) {
        return pattern.test(url);
      }
      return url.toLowerCase().includes(pattern.toLowerCase());
    });
  }

  /**
   * Check if any selector exists in DOM
   */
  private selectorsExist(selectors: string[]): boolean {
    return selectors.some(selector => document.querySelector(selector) !== null);
  }

  /**
   * Check if any selector no longer exists
   */
  private selectorsGone(selectors: string[]): boolean {
    return selectors.every(selector => document.querySelector(selector) === null);
  }

  /**
   * Wait for page change based on configuration
   * Returns when any configured condition is met
   */
  async waitForChange(config: PageChangeConfig): Promise<PageChangeResult> {
    const {
      urlPatterns,
      leaveUrlPatterns,
      targetSelectors,
      leaveSelectors,
      customCheck,
      timeout = 30000,
      checkInterval = 500
    } = config;

    const startTime = Date.now();
    const startUrl = window.location.href;
    let urlChanged = false;
    let newUrl = startUrl;

    return new Promise((resolve) => {
      // Cleanup function
      const cleanup = () => {
        this.isWatching = false;
        if (this.observer) {
          this.observer.disconnect();
          this.observer = null;
        }
        this.restoreHistoryAPI();
        if (checkIntervalId) {
          clearInterval(checkIntervalId);
        }
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
      };

      // Check all conditions
      const checkConditions = (): PageChangeResult | null => {
        const currentUrl = window.location.href;
        const duration = Date.now() - startTime;

        // Check URL patterns (target URL reached)
        if (urlPatterns && urlPatterns.length > 0) {
          if (this.urlMatchesPatterns(currentUrl, urlPatterns)) {
            return {
              detected: true,
              changeType: 'url',
              newUrl: currentUrl,
              previousUrl: startUrl,
              duration,
              details: 'Target URL pattern matched'
            };
          }
        }

        // Check leave URL patterns (left original URL)
        if (leaveUrlPatterns && leaveUrlPatterns.length > 0) {
          if (!this.urlMatchesPatterns(currentUrl, leaveUrlPatterns) &&
              this.urlMatchesPatterns(startUrl, leaveUrlPatterns)) {
            return {
              detected: true,
              changeType: 'url',
              newUrl: currentUrl,
              previousUrl: startUrl,
              duration,
              details: 'Left original URL pattern'
            };
          }
        }

        // Check target selectors (target elements appeared)
        if (targetSelectors && targetSelectors.length > 0) {
          if (this.selectorsExist(targetSelectors)) {
            return {
              detected: true,
              changeType: 'dom',
              newUrl: currentUrl,
              previousUrl: startUrl,
              duration,
              details: 'Target DOM elements found'
            };
          }
        }

        // Check leave selectors (original elements disappeared)
        if (leaveSelectors && leaveSelectors.length > 0) {
          if (this.selectorsGone(leaveSelectors)) {
            return {
              detected: true,
              changeType: 'dom',
              newUrl: currentUrl,
              previousUrl: startUrl,
              duration,
              details: 'Original DOM elements removed'
            };
          }
        }

        // Check custom validation
        if (customCheck && customCheck()) {
          return {
            detected: true,
            changeType: 'custom',
            newUrl: currentUrl,
            previousUrl: startUrl,
            duration,
            details: 'Custom check passed'
          };
        }

        return null;
      };

      // Check immediately
      const immediateResult = checkConditions();
      if (immediateResult) {
        resolve(immediateResult);
        return;
      }

      this.isWatching = true;

      // Set up URL change detection via History API interception
      this.interceptHistoryAPI((url) => {
        urlChanged = true;
        newUrl = url;
        const result = checkConditions();
        if (result) {
          cleanup();
          resolve(result);
        }
      });

      // Set up MutationObserver for DOM changes
      this.observer = new MutationObserver(() => {
        const result = checkConditions();
        if (result) {
          cleanup();
          resolve(result);
        }
      });

      this.observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        characterData: true
      });

      // Fallback polling (catches edge cases MutationObserver might miss)
      const checkIntervalId = setInterval(() => {
        // Also check for URL changes that bypass History API
        const currentUrl = window.location.href;
        if (currentUrl !== newUrl) {
          urlChanged = true;
          newUrl = currentUrl;
        }

        const result = checkConditions();
        if (result) {
          cleanup();
          resolve(result);
        }
      }, checkInterval);

      // Timeout handler
      const timeoutId = setTimeout(() => {
        cleanup();
        resolve({
          detected: false,
          changeType: 'timeout',
          newUrl: window.location.href,
          previousUrl: startUrl,
          duration: Date.now() - startTime,
          details: `Timeout after ${timeout}ms`
        });
      }, timeout);
    });
  }

  /**
   * Stop watching for changes
   */
  stop(): void {
    this.isWatching = false;
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    this.restoreHistoryAPI();
  }

  /**
   * Check if currently watching
   */
  get watching(): boolean {
    return this.isWatching;
  }
}

export interface ClaimData {
  id: string;
  r0Number: string;
  vin: string;
  model: string;
  year: string;
  make: string;
  amount: number;
  dealership: string;
  repairOrder?: any;
  oemConnection?: {
    name: string;
    portalUrl?: string;
    loginUrl?: string;
    credentials?: {
      username: string;
      password: string;
    };
  };
  // Additional claim fields as needed
}

export interface SubmitResult {
  success: boolean;
  claimId?: string;
  confirmationNumber?: string;
  error?: string;
  details?: string;
  timestamp?: Date;
}

export interface SessionInfo {
  isLoggedIn: boolean;
  username?: string;
  sessionExpiry?: Date;
  needsLogin?: boolean;
  loginUrl?: string;
}

export interface LoginResult {
  success: boolean;
  error?: string;
  sessionInfo?: SessionInfo;
  timestamp?: string;
  action?: '2fa_required' | 'login_required' | 'login_failed';
  requiresManualAction?: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AdapterConfig {
  name: string;
  displayName: string;
  portalUrls: string[];
  loginUrl?: string;
  selectors: {
    // Login form selectors
    usernameField?: string;
    passwordField?: string;
    loginButton?: string;
    loginError?: string;
    
    // Claim form selectors
    claimForm?: string;
    roNumberField?: string;
    vinField?: string;
    modelField?: string;
    yearField?: string;
    amountField?: string;
    submitButton?: string;
    
    // Status and confirmation selectors
    successMessage?: string;
    errorMessage?: string;
    confirmationNumber?: string;
    
    // Session detection selectors
    loggedInIndicator?: string;
    logoutButton?: string;
  };
  delays: {
    afterPageLoad?: number;
    afterFormFill?: number;
    beforeSubmit?: number;
    afterSubmit?: number;
  };
}

export abstract class BaseAdapter {
  protected config: AdapterConfig;
  protected eventEmitter?: ProgressEventEmitter;
  protected correlationId?: string;
  protected pageChangeDetector: PageChangeDetector;

  constructor(config: AdapterConfig, eventEmitter?: ProgressEventEmitter) {
    this.config = config;
    this.eventEmitter = eventEmitter;
    this.correlationId = eventEmitter?.getCorrelationId();
    this.pageChangeDetector = new PageChangeDetector();
  }

  /**
   * Get adapter name
   */
  get name(): string {
    return this.config.name;
  }

  /**
   * Get adapter display name
   */
  get displayName(): string {
    return this.config.displayName;
  }

  /**
   * Check if this adapter matches the current URL
   */
  match(url: string): boolean {
    return this.config.portalUrls.some(portalUrl => {
      // Support wildcard matching
      if (portalUrl.includes('*')) {
        const regex = new RegExp(portalUrl.replace(/\*/g, '.*'));
        return regex.test(url);
      }
      return url.includes(portalUrl);
    });
  }

  /**
   * Check if user is logged in to the portal
   */
  async checkSession(): Promise<SessionInfo> {
    try {
      // Check for logged-in indicator
      if (this.config.selectors.loggedInIndicator) {
        const indicator = document.querySelector(this.config.selectors.loggedInIndicator);
        if (indicator) {
          return {
            isLoggedIn: true,
            username: this.extractUsername()
          };
        }
      }

      // Check for logout button as alternative indicator
      if (this.config.selectors.logoutButton) {
        const logoutBtn = document.querySelector(this.config.selectors.logoutButton);
        if (logoutBtn) {
          return {
            isLoggedIn: true,
            username: this.extractUsername()
          };
        }
      }

      return {
        isLoggedIn: false,
        needsLogin: true,
        loginUrl: this.config.loginUrl || window.location.href
      };

    } catch (error) {
      console.error('Error checking session:', error);
      return {
        isLoggedIn: false,
        needsLogin: true,
        loginUrl: this.config.loginUrl || window.location.href
      };
    }
  }

  /**
   * Extract username from page (to be overridden by specific adapters)
   */
  protected extractUsername(): string | undefined {
    // Default implementation - adapters should override this
    return undefined;
  }

  /**
   * Log adapter operation with structured output
   */
  protected logOperation(
    operation: 'LOGIN' | 'FILL_FIELD' | 'CLICK' | 'WAIT' | 'NAVIGATE' | 'SUBMIT' | 'DETECT' | 'SESSION',
    result: 'success' | 'failure' | 'pending',
    details: Record<string, unknown>
  ): void {
    logger.logAdapterOperation(operation, {
      correlationId: this.correlationId,
      result,
      metadata: details
    });
  }

  /**
   * Wait for element to appear
   * Uses both MutationObserver AND polling for maximum reliability
   */
  protected async waitForElement(selector: string, timeout: number = 10000, elementName?: string): Promise<Element | null> {
    const displayName = elementName || selector;
    const startTime = performance.now();

    console.log(`🔍 [Adapter] Searching for ${displayName}...`);
    console.log(`   Selector: ${selector}`);
    console.log(`   Timeout: ${timeout}ms`);

    this.logOperation('WAIT', 'pending', { element: displayName, timeout });

    // Try multiple selectors if comma-separated
    const selectors = selector.split(',').map(s => s.trim());

    return new Promise((resolve) => {
      // Check all selectors immediately
      for (const sel of selectors) {
        const element = document.querySelector(sel);
        if (element) {
          const duration = Math.round(performance.now() - startTime);
          console.log(`   ✅ Found immediately with selector: ${sel}`, {
            tagName: (element as HTMLElement).tagName,
            id: (element as HTMLElement).id,
            name: (element as HTMLInputElement).name || ''
          });
          this.logOperation('WAIT', 'success', { element: displayName, duration, found: 'immediate', selector: sel });
          resolve(element);
          return;
        }
      }

      console.log(`   ⏳ Not found immediately, starting polling + observer...`);
      console.log(`   Trying selectors:`, selectors);

      // Use both MutationObserver AND polling for reliability
      let found = false;

      const observer = new MutationObserver(() => {
        if (found) return;
        for (const sel of selectors) {
          const element = document.querySelector(sel);
          if (element) {
            found = true;
            observer.disconnect();
            clearInterval(pollInterval);
            const duration = Math.round(performance.now() - startTime);
            console.log(`   ✅ Found via observer after ${duration}ms with selector: ${sel}`, {
              tagName: (element as HTMLElement).tagName,
              id: (element as HTMLElement).id
            });
            this.logOperation('WAIT', 'success', { element: displayName, duration, found: 'observed', selector: sel });
            resolve(element);
            return;
          }
        }
      });

      // Observe document.body if available, otherwise documentElement
      const observeTarget = document.body || document.documentElement;
      if (observeTarget) {
        observer.observe(observeTarget, {
          childList: true,
          subtree: true,
          attributes: true
        });
      } else {
        console.warn('[Adapter] No DOM element to observe, falling back to polling only');
      }

      // Also poll every 200ms as backup (MutationObserver can miss some dynamic content)
      const pollInterval = setInterval(() => {
        if (found) return;
        for (const sel of selectors) {
          const element = document.querySelector(sel);
          if (element) {
            found = true;
            observer.disconnect();
            clearInterval(pollInterval);
            const duration = Math.round(performance.now() - startTime);
            console.log(`   ✅ Found via polling after ${duration}ms with selector: ${sel}`, {
              tagName: (element as HTMLElement).tagName,
              id: (element as HTMLElement).id
            });
            this.logOperation('WAIT', 'success', { element: displayName, duration, found: 'polling', selector: sel });
            resolve(element);
            return;
          }
        }
      }, 200);

      // Timeout handler
      setTimeout(() => {
        if (found) return;
        observer.disconnect();
        clearInterval(pollInterval);
        const duration = Math.round(performance.now() - startTime);

        // Log DOM state for debugging
        const formCount = document.querySelectorAll('form').length;
        const inputCount = document.querySelectorAll('input').length;
        const allInputs = Array.from(document.querySelectorAll('input')).map(inp => ({
          name: inp.name,
          id: inp.id,
          type: inp.type
        }));

        console.log(`   ❌ TIMEOUT after ${duration}ms - ${displayName} not found`);
        console.log(`   Tried selectors:`, selectors);
        console.log(`   Current DOM state:`, {
          forms: formCount,
          inputs: inputCount,
          inputDetails: allInputs.slice(0, 10) // First 10 inputs
        });

        this.logOperation('WAIT', 'failure', { element: displayName, duration, error: 'Timeout', formCount, inputCount });
        resolve(null);
      }, timeout);
    });
  }

  /**
   * Wait for specified time
   */
  protected async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Fill form field safely with direct value assignment
   * (Reverted from character-by-character keyboard simulation which caused issues with DealerConnect)
   */
  protected async fillField(selector: string, value: string, fieldName?: string): Promise<boolean> {
    const displayName = fieldName || selector;
    const startTime = performance.now();
    const isPassword = displayName.toLowerCase().includes('password');
    const maskedValue = isPassword ? '********' : value;

    console.log(`📝 [Adapter] Filling ${displayName}...`);
    console.log(`   Selector: ${selector}`);
    console.log(`   Value: ${maskedValue}`);

    this.logOperation('FILL_FIELD', 'pending', { field: displayName });

    try {
      // Try multiple selectors if comma-separated
      const selectors = selector.split(',').map(s => s.trim());
      let field: HTMLInputElement | null = null;
      let usedSelector = '';

      for (const sel of selectors) {
        field = document.querySelector(sel) as HTMLInputElement;
        if (field) {
          usedSelector = sel;
          break;
        }
      }

      if (!field) {
        console.log(`   ❌ Field NOT FOUND with any selector`);
        console.log(`   Tried selectors:`, selectors);
        this.logOperation('FILL_FIELD', 'failure', { field: displayName, error: 'Field not found', selectors });
        throw new Error(`Field not found: ${selector}`);
      }

      console.log(`   ✅ Field found:`, {
        tagName: field.tagName,
        type: field.type,
        id: field.id,
        name: field.name,
        className: field.className,
        usedSelector
      });

      // Clear existing value
      field.value = '';
      field.focus();
      console.log(`   🔄 Field cleared and focused`);

      // Direct value assignment (simpler approach that works with DealerConnect)
      field.value = value;
      console.log(`   ✏️ Value assigned: ${maskedValue}`);

      // Trigger events to ensure the form recognizes the change
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
      field.blur();
      console.log(`   📤 Events dispatched (input, change, blur)`);

      // Verify the value was set
      const actualValue = field.value;
      const valueMatch = actualValue === value;
      console.log(`   🔍 Verification: value ${valueMatch ? 'MATCHES' : 'MISMATCH'} (length: ${actualValue.length})`);

      if (!valueMatch) {
        console.warn(`   ⚠️ Value mismatch - expected length ${value.length}, got ${actualValue.length}`);
      }

      const duration = Math.round(performance.now() - startTime);
      console.log(`   ⏱️ Duration: ${duration}ms`);
      this.logOperation('FILL_FIELD', 'success', { field: displayName, duration, valueMatch });

      return true;
    } catch (error) {
      const duration = Math.round(performance.now() - startTime);
      console.log(`   ❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      this.logOperation('FILL_FIELD', 'failure', {
        field: displayName,
        duration,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      console.error(`Error filling field ${selector}:`, error);
      return false;
    }
  }

  /**
   * Click element safely
   */
  protected async clickElement(selector: string, elementName?: string): Promise<boolean> {
    const displayName = elementName || selector;
    const startTime = performance.now();

    this.logOperation('CLICK', 'pending', { element: displayName });

    try {
      const element = document.querySelector(selector) as HTMLElement;
      if (!element) {
        this.logOperation('CLICK', 'failure', { element: displayName, error: 'Element not found' });
        throw new Error(`Element not found: ${selector}`);
      }

      // Scroll element into view
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });

      // Wait a bit for scroll to complete
      await this.delay(500);

      // Click the element
      element.click();

      const duration = Math.round(performance.now() - startTime);
      this.logOperation('CLICK', 'success', { element: displayName, duration });

      return true;
    } catch (error) {
      const duration = Math.round(performance.now() - startTime);
      this.logOperation('CLICK', 'failure', {
        element: displayName,
        duration,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      console.error(`Error clicking element ${selector}:`, error);
      return false;
    }
  }

  /**
   * Get text content from element
   */
  protected getTextContent(selector: string): string | null {
    try {
      const element = document.querySelector(selector);
      return element?.textContent?.trim() || null;
    } catch (error) {
      console.error(`Error getting text content from ${selector}:`, error);
      return null;
    }
  }

  /**
   * Check if element exists
   */
  protected elementExists(selector: string): boolean {
    return document.querySelector(selector) !== null;
  }

  /**
   * Emit stage started event
   */
  protected async emitStageStarted(
    stage: WorkflowStage,
    estimatedDuration?: [number, number]
  ): Promise<void> {
    if (this.eventEmitter) {
      await this.eventEmitter.emitStageStarted(stage, estimatedDuration);
    }
    if (this.correlationId) {
      logger.logStageTransition(
        stage,
        'started',
        this.correlationId,
        undefined,
        undefined
      );
    }
  }

  /**
   * Emit stage progress event
   */
  protected async emitStageProgress(
    stage: WorkflowStage,
    currentAction: string,
    progress?: number
  ): Promise<void> {
    if (this.eventEmitter) {
      await this.eventEmitter.emitStageProgress(stage, currentAction, progress);
    }
    if (this.correlationId) {
      logger.debug(`${stage}: ${currentAction}`, {
        correlationId: this.correlationId,
        stage,
        metadata: { progress },
      });
    }
  }

  /**
   * Emit stage completed event
   */
  protected async emitStageCompleted(stage: WorkflowStage, duration: number): Promise<void> {
    if (this.eventEmitter) {
      await this.eventEmitter.emitStageCompleted(stage, duration);
    }
    if (this.correlationId) {
      logger.logStageTransition(stage, 'completed', this.correlationId, undefined, undefined, duration);
    }
  }

  /**
   * Emit stage skipped event
   * Used when a stage is not needed (e.g., already logged in, 2FA not required)
   */
  protected async emitStageSkipped(stage: WorkflowStage, reason: string): Promise<void> {
    if (this.eventEmitter) {
      await this.eventEmitter.emitStageSkipped(stage, reason);
    }
    if (this.correlationId) {
      logger.debug(`Stage ${stage}: Skipped - ${reason}`, {
        correlationId: this.correlationId,
        stage,
        metadata: { reason }
      });
    }
  }

  /**
   * Emit user input required event
   * This signals to the widget that user action is needed
   */
  protected async emitUserInputRequired(
    stage: WorkflowStage,
    inputType: UserInputType,
    message: string,
    instructions?: string,
    inputSelector?: string
  ): Promise<void> {
    if (this.eventEmitter) {
      await this.eventEmitter.emitUserInputRequired(stage, inputType, message, instructions, inputSelector);
    }
    if (this.correlationId) {
      logger.debug(`User input required: ${inputType}`, {
        correlationId: this.correlationId,
        stage,
        metadata: { inputType, message, instructions },
      });
    }
  }

  /**
   * Emit user input completed event
   */
  protected async emitUserInputCompleted(
    stage: WorkflowStage,
    inputType: UserInputType,
    duration: number
  ): Promise<void> {
    if (this.eventEmitter) {
      await this.eventEmitter.emitUserInputCompleted(stage, inputType, duration);
    }
    if (this.correlationId) {
      logger.debug(`User input completed: ${inputType}`, {
        correlationId: this.correlationId,
        stage,
        metadata: { inputType, duration },
      });
    }
  }

  /**
   * Wait for user input with MutationObserver
   * Returns when the specified condition is met or timeout occurs
   */
  protected async waitForUserInput(config: {
    inputType: UserInputType;
    message: string;
    instructions?: string;
    inputSelector?: string;
    completionCheck: () => boolean;
    stage: WorkflowStage;
    timeout?: number;
  }): Promise<boolean> {
    const { inputType, message, instructions, inputSelector, completionCheck, stage, timeout = 300000 } = config;
    const startTime = Date.now();

    // Emit user input required event
    await this.emitUserInputRequired(stage, inputType, message, instructions, inputSelector);

    return new Promise((resolve) => {
      // Check immediately in case condition is already met
      if (completionCheck()) {
        this.emitUserInputCompleted(stage, inputType, Date.now() - startTime);
        resolve(true);
        return;
      }

      // Set up MutationObserver to watch for DOM changes
      const observer = new MutationObserver(() => {
        if (completionCheck()) {
          observer.disconnect();
          this.emitUserInputCompleted(stage, inputType, Date.now() - startTime);
          resolve(true);
        }
      });

      // Observe the entire document for changes
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        characterData: true
      });

      // Also check periodically in case MutationObserver misses something
      const checkInterval = setInterval(() => {
        if (completionCheck()) {
          clearInterval(checkInterval);
          observer.disconnect();
          this.emitUserInputCompleted(stage, inputType, Date.now() - startTime);
          resolve(true);
        }
      }, 1000);

      // Timeout handler
      setTimeout(() => {
        clearInterval(checkInterval);
        observer.disconnect();
        resolve(false);
      }, timeout);
    });
  }

  /**
   * Wait for page change with progress reporting
   * Wrapper around PageChangeDetector that emits progress events
   */
  protected async waitForPageChange(
    stage: WorkflowStage,
    config: PageChangeConfig,
    progressMessage?: string
  ): Promise<PageChangeResult> {
    if (progressMessage) {
      await this.emitStageProgress(stage, progressMessage);
    }

    if (this.correlationId) {
      logger.debug(`Waiting for page change`, {
        correlationId: this.correlationId,
        stage,
        metadata: {
          urlPatterns: config.urlPatterns,
          targetSelectors: config.targetSelectors,
          timeout: config.timeout
        },
      });
    }

    const result = await this.pageChangeDetector.waitForChange(config);

    if (this.correlationId) {
      logger.debug(`Page change result: ${result.changeType}`, {
        correlationId: this.correlationId,
        stage,
        metadata: {
          detected: result.detected,
          changeType: result.changeType,
          duration: result.duration,
          details: result.details
        },
      });
    }

    return result;
  }

  /**
   * Stop any active page change detection
   */
  protected stopPageChangeDetection(): void {
    this.pageChangeDetector.stop();
  }

  /**
   * Login to the portal (to be implemented by specific adapters)
   */
  abstract login(credentials: LoginCredentials): Promise<LoginResult>;

  /**
   * Validate claim data before submission
   */
  protected validateClaimData(claimData: ClaimData): string[] {
    const errors: string[] = [];

    if (!claimData.r0Number?.trim()) {
      errors.push('RO Number is required');
    }

    if (!claimData.vin?.trim()) {
      errors.push('VIN is required');
    }

    if (!claimData.model?.trim()) {
      errors.push('Vehicle model is required');
    }

    if (!claimData.year) {
      errors.push('Vehicle year is required');
    }

    if (!claimData.amount || claimData.amount <= 0) {
      errors.push('Claim amount must be greater than 0');
    }

    return errors;
  }

  /**
   * Handle errors and provide user-friendly messages
   */
  protected formatError(error: any): string {
    if (error instanceof Error) {
      return error.message;
    }
    
    if (typeof error === 'string') {
      return error;
    }
    
    return 'An unexpected error occurred during claim submission';
  }
}