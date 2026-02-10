/**
 * Secure Messaging Utilities
 *
 * Provides secure postMessage communication with origin validation
 * to prevent cross-origin attacks and data leakage.
 */

// Trusted origins for postMessage communication
// These are the only origins allowed to receive messages from the extension
const TRUSTED_ORIGINS = [
  'https://app.dealeredge.io',
  'https://staging.dealeredge.io'
] as const;

// Development origins (only used in development builds)
const DEV_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
  'http://127.0.0.1:5173'
] as const;

/**
 * Check if an origin is trusted for postMessage communication
 * @param origin The origin to validate
 * @returns True if the origin is trusted
 */
export function isTrustedOrigin(origin: string): boolean {
  // Always trust production origins
  if (TRUSTED_ORIGINS.includes(origin as typeof TRUSTED_ORIGINS[number])) {
    return true;
  }

  // In development, also trust localhost origins
  if (import.meta.env.DEV || import.meta.env.MODE === 'development') {
    if (DEV_ORIGINS.includes(origin as typeof DEV_ORIGINS[number])) {
      return true;
    }
  }

  return false;
}

/**
 * Get the appropriate target origin for postMessage
 * Uses same-origin by default for security
 * @param targetOrigin Optional specific target origin
 * @returns The validated target origin to use
 */
export function getSecureTargetOrigin(targetOrigin?: string): string {
  // If a specific target is provided and it's trusted, use it
  if (targetOrigin && isTrustedOrigin(targetOrigin)) {
    return targetOrigin;
  }

  // Default to same-origin (most secure option)
  return window.location.origin;
}

/**
 * Safely send a postMessage with origin validation
 *
 * SECURITY: This function restricts postMessage to trusted origins only,
 * preventing potential data leakage to malicious frames or windows.
 *
 * @param message The message to send
 * @param targetOrigin Optional target origin (defaults to same-origin)
 * @param targetWindow Optional target window (defaults to current window)
 */
export function safePostMessage(
  message: unknown,
  targetOrigin?: string,
  targetWindow: Window = window
): void {
  const origin = getSecureTargetOrigin(targetOrigin);

  // Log for debugging in development
  if (import.meta.env.DEV) {
    console.log('[Secure Messaging] Posting message to origin:', origin, message);
  }

  targetWindow.postMessage(message, origin);
}

/**
 * Validate an incoming message event origin
 * Use this in message event listeners to verify the sender
 *
 * @param event The MessageEvent to validate
 * @returns True if the message is from a trusted origin
 */
export function isMessageFromTrustedOrigin(event: MessageEvent): boolean {
  // Same-origin messages are always trusted
  if (event.origin === window.location.origin) {
    return true;
  }

  return isTrustedOrigin(event.origin);
}
