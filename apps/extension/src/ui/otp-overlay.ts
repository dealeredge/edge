/**
 * OTP Overlay Component
 *
 * Displays a user-friendly overlay for 2FA/OTP code entry during the
 * claim submission workflow. The overlay appears when OTP verification
 * is required and provides visual feedback to the user.
 */

import { EXTENSION_CONFIG } from '../config/constants';

// =============================================================================
// TYPES
// =============================================================================

export interface OtpOverlayConfig {
  /** Message to display to user */
  message: string;
  /** Additional instructions */
  instructions?: string;
  /** Timeout in milliseconds (default: 5 minutes) */
  timeout?: number;
  /** Callback when overlay is dismissed */
  onDismiss?: () => void;
  /** Callback when timeout occurs */
  onTimeout?: () => void;
}

// =============================================================================
// STYLES
// =============================================================================

const OVERLAY_STYLES = `
  #dealeredge-otp-overlay {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    background: rgba(0, 0, 0, 0.7) !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    z-index: 2147483646 !important;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
    animation: dealeredge-otp-fade-in 0.3s ease-out !important;
  }

  @keyframes dealeredge-otp-fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes dealeredge-otp-pulse {
    0%, 100% {
      box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.4);
    }
    50% {
      box-shadow: 0 0 0 20px rgba(102, 126, 234, 0);
    }
  }

  @keyframes dealeredge-otp-spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  #dealeredge-otp-card {
    background: white !important;
    border-radius: 16px !important;
    padding: 32px !important;
    max-width: 420px !important;
    width: 90% !important;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25) !important;
    text-align: center !important;
    animation: dealeredge-otp-pulse 2s ease-in-out infinite !important;
  }

  #dealeredge-otp-icon {
    width: 80px !important;
    height: 80px !important;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
    border-radius: 50% !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    margin: 0 auto 24px !important;
  }

  #dealeredge-otp-icon svg {
    width: 40px !important;
    height: 40px !important;
    color: white !important;
  }

  #dealeredge-otp-title {
    font-size: 24px !important;
    font-weight: 700 !important;
    color: #1f2937 !important;
    margin: 0 0 8px !important;
  }

  #dealeredge-otp-message {
    font-size: 16px !important;
    color: #6b7280 !important;
    margin: 0 0 16px !important;
    line-height: 1.5 !important;
  }

  #dealeredge-otp-instructions {
    background: #f3f4f6 !important;
    border-radius: 8px !important;
    padding: 16px !important;
    margin-bottom: 24px !important;
    font-size: 14px !important;
    color: #4b5563 !important;
    line-height: 1.5 !important;
  }

  #dealeredge-otp-timer {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 8px !important;
    margin-bottom: 24px !important;
    font-size: 14px !important;
    color: #9ca3af !important;
  }

  #dealeredge-otp-timer-icon {
    animation: dealeredge-otp-spin 2s linear infinite !important;
  }

  #dealeredge-otp-timer-text {
    font-variant-numeric: tabular-nums !important;
  }

  #dealeredge-otp-status {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 8px !important;
    padding: 12px !important;
    background: #ecfdf5 !important;
    border-radius: 8px !important;
    color: #059669 !important;
    font-size: 14px !important;
    font-weight: 500 !important;
  }

  #dealeredge-otp-status.waiting {
    background: #fef3c7 !important;
    color: #d97706 !important;
  }

  #dealeredge-otp-footer {
    margin-top: 24px !important;
    padding-top: 16px !important;
    border-top: 1px solid #e5e7eb !important;
    font-size: 12px !important;
    color: #9ca3af !important;
  }

  #dealeredge-otp-footer a {
    color: #667eea !important;
    text-decoration: none !important;
  }

  #dealeredge-otp-footer a:hover {
    text-decoration: underline !important;
  }
`;

// =============================================================================
// OTP OVERLAY CLASS
// =============================================================================

export class OtpOverlay {
  private overlayElement: HTMLElement | null = null;
  private styleElement: HTMLStyleElement | null = null;
  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private config: OtpOverlayConfig;
  private startTime: number = 0;

  constructor(config: OtpOverlayConfig) {
    this.config = {
      timeout: 300000, // 5 minutes default
      ...config
    };
  }

  /**
   * Show the OTP overlay
   */
  public show(): void {
    if (this.overlayElement) {
      return; // Already showing
    }

    // Inject styles
    this.injectStyles();

    // Create overlay element
    this.overlayElement = document.createElement('div');
    this.overlayElement.id = 'dealeredge-otp-overlay';
    this.overlayElement.innerHTML = this.generateHTML();

    // Append to body
    document.body.appendChild(this.overlayElement);

    // Start timer
    this.startTime = Date.now();
    this.startTimer();

    console.log(`${EXTENSION_CONFIG.LOG_PREFIX} OTP overlay shown`);
  }

  /**
   * Hide the OTP overlay
   */
  public hide(): void {
    if (this.overlayElement) {
      this.overlayElement.remove();
      this.overlayElement = null;
    }

    if (this.styleElement) {
      this.styleElement.remove();
      this.styleElement = null;
    }

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    console.log(`${EXTENSION_CONFIG.LOG_PREFIX} OTP overlay hidden`);
  }

  /**
   * Update the status message
   */
  public updateStatus(status: 'waiting' | 'detected', message?: string): void {
    const statusElement = document.getElementById('dealeredge-otp-status');
    if (!statusElement) return;

    if (status === 'detected') {
      statusElement.className = '';
      statusElement.innerHTML = `
        <span style="font-size: 18px;">✓</span>
        <span>${message || 'OTP detected! Verifying...'}</span>
      `;
    } else {
      statusElement.className = 'waiting';
      statusElement.innerHTML = `
        <span style="font-size: 18px;">⏳</span>
        <span>${message || 'Waiting for OTP entry...'}</span>
      `;
    }
  }

  /**
   * Check if overlay is currently visible
   */
  public isVisible(): boolean {
    return this.overlayElement !== null;
  }

  // ==========================================================================
  // PRIVATE METHODS
  // ==========================================================================

  private injectStyles(): void {
    if (document.getElementById('dealeredge-otp-styles')) {
      return;
    }

    this.styleElement = document.createElement('style');
    this.styleElement.id = 'dealeredge-otp-styles';
    this.styleElement.textContent = OVERLAY_STYLES;
    document.head.appendChild(this.styleElement);
  }

  private generateHTML(): string {
    const { message, instructions } = this.config;

    return `
      <div id="dealeredge-otp-card">
        <div id="dealeredge-otp-icon">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>

        <h2 id="dealeredge-otp-title">Verification Required</h2>

        <p id="dealeredge-otp-message">${message}</p>

        ${instructions ? `
          <div id="dealeredge-otp-instructions">
            ${instructions}
          </div>
        ` : ''}

        <div id="dealeredge-otp-timer">
          <span id="dealeredge-otp-timer-icon">⏱</span>
          <span>Time remaining: </span>
          <span id="dealeredge-otp-timer-text">5:00</span>
        </div>

        <div id="dealeredge-otp-status" class="waiting">
          <span style="font-size: 18px;">⏳</span>
          <span>Waiting for OTP entry...</span>
        </div>

        <div id="dealeredge-otp-footer">
          <p>Enter the verification code in the portal form above.</p>
          <p>Having trouble? <a href="mailto:support@dealeredge.io">Contact support</a></p>
        </div>
      </div>
    `;
  }

  private startTimer(): void {
    // Set timeout for auto-dismiss
    this.timeoutId = setTimeout(() => {
      this.hide();
      this.config.onTimeout?.();
    }, this.config.timeout!);

    // Update timer display every second
    this.intervalId = setInterval(() => {
      this.updateTimerDisplay();
    }, 1000);
  }

  private updateTimerDisplay(): void {
    const timerText = document.getElementById('dealeredge-otp-timer-text');
    if (!timerText) return;

    const elapsed = Date.now() - this.startTime;
    const remaining = Math.max(0, this.config.timeout! - elapsed);

    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);

    timerText.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    // Change color when low on time
    if (remaining < 60000) {
      timerText.style.color = '#ef4444';
    } else if (remaining < 120000) {
      timerText.style.color = '#f59e0b';
    }
  }
}

// =============================================================================
// CONVENIENCE FUNCTIONS
// =============================================================================

let currentOverlay: OtpOverlay | null = null;

/**
 * Show OTP overlay (singleton pattern)
 */
export function showOtpOverlay(config: OtpOverlayConfig): OtpOverlay {
  // Hide existing overlay if any
  hideOtpOverlay();

  currentOverlay = new OtpOverlay(config);
  currentOverlay.show();

  return currentOverlay;
}

/**
 * Hide the current OTP overlay
 */
export function hideOtpOverlay(): void {
  if (currentOverlay) {
    currentOverlay.hide();
    currentOverlay = null;
  }
}

/**
 * Update OTP overlay status
 */
export function updateOtpStatus(status: 'waiting' | 'detected', message?: string): void {
  if (currentOverlay) {
    currentOverlay.updateStatus(status, message);
  }
}

/**
 * Check if OTP overlay is visible
 */
export function isOtpOverlayVisible(): boolean {
  return currentOverlay?.isVisible() ?? false;
}
