import { ExtensionStorage } from '../src/utils/storage';
import { AdapterRegistry } from '../src/adapters';
import { ProgressEventEmitter } from '../src/utils/events';
import { WorkflowEventEmitter } from '../src/adapters/base';
import { logger } from '../src/utils/logger';
import { WorkflowStage, ExternalEventType, InternalEventType, ClaimData, OemCredentials } from '../src/types';
import { TIMEOUTS } from '../src/config/constants';
import { SecureCredentialStore } from '../src/utils/credentials';

export default defineBackground(() => {
  console.log('DealerEdge Extension Background Script Initialized', { id: browser.runtime.id });

  // Initialize storage and adapter registry
  const storage = new ExtensionStorage();
  const adapterRegistry = new AdapterRegistry();

  /**
   * Check if extension context is still valid
   * This prevents "Extension context invalidated" errors when extension is reloaded
   */
  function isContextValid(): boolean {
    try {
      return !!browser.runtime?.id;
    } catch (error) {
      return false;
    }
  }

  /**
   * Verify content script can respond to messages
   * This prevents sending important messages when the content script isn't ready
   */
  async function verifyContentScriptResponds(tabId: number, timeoutMs = 3000): Promise<boolean> {
    try {
      console.log(`[Background] Sending PING to tab ${tabId} (frameId: 0)...`);
      const response = await Promise.race([
        browser.tabs.sendMessage(tabId, { type: 'PING' }, { frameId: 0 }),  // Target top frame explicitly
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Timeout')), timeoutMs))
      ]);
      const success = (response as any)?.success === true;
      console.log(`[Background] PING response:`, response, `success: ${success}`);
      return success;
    } catch (error) {
      console.warn(`[Background] Content script on tab ${tabId} not responding:`, error);
      return false;
    }
  }

  // Secure encrypted credential store (session-only, cleared on browser restart)
  // Uses AES-256-GCM encryption for all stored credentials
  const credentialStore = new SecureCredentialStore();

  // Initialize the secure credential store
  credentialStore.init().then(() => {
    console.log('Secure credential store initialized with encryption');
  }).catch((error) => {
    console.error('Failed to initialize secure credential store:', error);
  });

  // Enhanced submission tracking interface
  interface ActiveSubmission {
    correlationId: string;
    claimId?: string;
    oemTabId?: number;
    appTabId?: number;
    startTime?: number;
    currentStage?: WorkflowStage;
    oemName: string;
    state: 'in_progress' | 'completed' | 'failed';
    completedAt?: number;
    windowId?: number;
    eventEmitter: ProgressEventEmitter;
    lastStage?: WorkflowStage;
  }

  // Track active claim submissions for tab closure monitoring
  const activeSubmissions = new Map<number, ActiveSubmission>();

  /**
   * Broadcast event to frontend via content script
   * Uses the DEALEREDGE_EXTENSION_ prefix for all external events
   */
  async function broadcastToFrontend(event: any, appTabId: number): Promise<void> {
    try {
      await browser.tabs.sendMessage(appTabId, {
        type: InternalEventType.FORWARD_TO_FRONTEND,
        payload: event
      });
      logger.debug('Broadcast event to frontend', { metadata: { eventType: event.type, appTabId } });
    } catch (error) {
      logger.error('Failed to broadcast to frontend', { metadata: { error: String(error), eventType: event.type } });

      // Fallback: Store event in chrome.storage for frontend to poll
      try {
        const storageKey = `event_${event.correlationId}_${Date.now()}`;
        await browser.storage.local.set({ [storageKey]: event });
        logger.debug('Stored event in storage fallback', { metadata: { storageKey } });
      } catch (storageError) {
        logger.error('Storage fallback also failed', { metadata: { storageError: String(storageError) } });
      }
    }
  }

  // Track windowId -> tabId mapping for window close detection
  const windowToTabMap = new Map<number, number>();

  // Track correlationIds that have already been notified of tab closure
  // This prevents duplicate notifications when both tabs.onRemoved and windows.onRemoved fire
  const notifiedTabClosures = new Set<string>();

  /**
   * Find submission by correlationId
   */
  function findSubmissionByCorrelationId(correlationId: string): ActiveSubmission | undefined {
    for (const submission of activeSubmissions.values()) {
      if (submission.correlationId === correlationId) {
        return submission;
      }
    }
    return undefined;
  }

  /**
   * Create WorkflowEventEmitter for a submission
   * This is used by the background script to create emitters that broadcast events to the frontend
   */
  function createWorkflowEventEmitter(correlationId: string, appTabId: number): WorkflowEventEmitter {
    return new WorkflowEventEmitter(correlationId, async (event) => {
      // Broadcast event to frontend via content script
      await broadcastToFrontend(event, appTabId);
    });
  }

  // Track content scripts that are ready to receive messages
  const readyContentScripts = new Set<number>();

  // Track frontend port connections for reliable tab close notifications
  const frontendPorts = new Map<number, chrome.runtime.Port>();

  // Buffer events until content script is ready
  const pendingEvents = new Map<number, Array<{ eventType: string; data: any }>>();

  // Credentials are encrypted and session-only (cleared on browser restart)
  console.log('Secure credential store ready (encrypted, session-only)');

  // Handle port connections
  browser.runtime.onConnect.addListener((port) => {
    const tabId = port.sender?.tab?.id;
    const tabUrl = port.sender?.tab?.url;

    if (port.name === 'dealeredge-keepalive') {
      console.log('[Background] Keepalive port connected from tab:', tabId, 'URL:', tabUrl);

      port.onDisconnect.addListener(() => {
        console.log('[Background] Keepalive port disconnected from tab:', tabId);
      });
    } else if (port.name === 'dealeredge-frontend') {
      // Track frontend connections for reliable tab close notifications
      console.log('[Background] Frontend port connection attempt:', {
        tabId,
        tabUrl,
        hasSender: !!port.sender,
        hasTab: !!port.sender?.tab
      });

      if (tabId) {
        console.log('[Background] ✓ Frontend port registered for tab:', tabId);
        frontendPorts.set(tabId, port);

        port.onDisconnect.addListener(() => {
          console.log('[Background] Frontend port disconnected from tab:', tabId);
          frontendPorts.delete(tabId);
          console.log('[Background] Remaining frontend ports:', Array.from(frontendPorts.keys()));
        });
      } else {
        console.warn('[Background] ✗ Frontend port NOT registered - tabId is undefined');
      }
    }
  });

  // Handle messages from content scripts and frontend
  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Background received message:', message, 'from:', sender);

    // Handle async operations properly
    (async () => {
      try {
        let response;
        
        switch (message.type) {
          case 'CONTENT_SCRIPT_READY':
          case InternalEventType.CONTENT_SCRIPT_READY:
            // Content script signals it's ready to receive messages
            const readyTabId = sender.tab?.id;
            if (readyTabId) {
              console.log(`[Background] Content script ready on tab ${readyTabId}, URL: ${sender.tab?.url}`);
              readyContentScripts.add(readyTabId);

              // Flush any pending events for this tab
              await flushPendingEvents(readyTabId);
            }
            response = { success: true };
            break;

          case InternalEventType.WORKFLOW_EVENT:
            // Forward workflow events from OEM portal content script to frontend
            const workflowEvent = message.payload;
            const submission = findSubmissionByCorrelationId(workflowEvent.correlationId);
            if (submission && submission.appTabId) {
              // Update current stage
              if (workflowEvent.stage) {
                submission.currentStage = workflowEvent.stage;
                submission.lastStage = workflowEvent.stage;
              }
              // Broadcast to frontend (event already has ExternalEventType)
              await broadcastToFrontend(workflowEvent, submission.appTabId);
            } else if (!submission) {
              logger.warn('No submission found for workflow event', { correlationId: workflowEvent.correlationId });
            } else {
              logger.warn('Submission found but no appTabId', { correlationId: workflowEvent.correlationId });
            }
            response = { acknowledged: true };
            break;

          case 'DEALEREDGE_EXTENSION_PING':
            // Respond to extension availability check
            response = {
              type: 'DEALEREDGE_EXTENSION_PONG',
              success: true,
              extensionId: browser.runtime.id
            };
            break;

          case 'DEALEREDGE_EXTENSION_SEND_CLAIM':
            // Handle claim submission request
            logger.info('Received SEND_CLAIM message', {
              correlationId: message.correlationId,
              metadata: { hasCorrelationId: !!message.correlationId }
            });
            response = await handleClaimSubmission(message.payload, message.correlationId, sender.tab);
            break;

          case 'GET_OEM_SETTINGS':
            // Get OEM configuration settings
            const settings = await storage.getOemSettings(message.oemName);
            response = { success: true, settings };
            break;

          case 'SET_OEM_SETTINGS':
            // Set OEM configuration settings
            await storage.setOemSettings(message.oemName, message.settings);
            response = { success: true };
            break;

          case 'DEALEREDGE_EXTENSION_CANCEL_REQUEST':
            // Handle cancel request from frontend - close OEM portal tab
            logger.info('Received CANCEL_REQUEST message', {
              correlationId: message.correlationId,
              metadata: { reason: message.reason }
            });

            try {
              let tabClosed = false;
              let foundTabId: number | null = null;

              // Find the tab associated with this correlation ID
              for (const [tabId, submission] of activeSubmissions.entries()) {
                if (submission.correlationId === message.correlationId) {
                  foundTabId = tabId;
                  break;
                }
              }

              if (foundTabId) {
                try {
                  // Get last stage info before closing
                  const submissionInfo = activeSubmissions.get(foundTabId);
                  const lastStage = submissionInfo?.lastStage;

                  // Close the OEM portal tab
                  await browser.tabs.remove(foundTabId);
                  tabClosed = true;

                  logger.info('Closed OEM portal tab via cancel request', {
                    correlationId: message.correlationId,
                    metadata: { tabId: foundTabId, reason: message.reason }
                  });

                  // Clean up tracking
                  activeSubmissions.delete(foundTabId);
                  readyContentScripts.delete(foundTabId);
                  pendingEvents.delete(foundTabId);

                  // Notify frontend about the cancellation
                  await notifyFrontendTabClosed(message.correlationId, 'user_closed', lastStage);

                } catch (closeError) {
                  logger.error('Failed to close OEM portal tab', {
                    correlationId: message.correlationId,
                    metadata: { tabId: foundTabId, error: closeError }
                  });
                }
              } else {
                logger.warn('No active tab found for correlation ID', {
                  correlationId: message.correlationId
                });
              }

              response = {
                success: true,
                tabClosed,
                tabId: foundTabId
              };
            } catch (error) {
              logger.error('Error handling cancel request', {
                correlationId: message.correlationId,
                metadata: { error }
              });
              response = {
                success: false,
                tabClosed: false,
                error: error instanceof Error ? error.message : 'Failed to cancel'
              };
            }
            break;

          default:
            console.warn('Unknown message type:', message.type);
            response = { success: false, error: 'Unknown message type' };
        }
        
        sendResponse(response);
      } catch (error) {
        console.error('Error handling message:', error);
        sendResponse({ 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
    })();

    // Return true to indicate we will respond asynchronously
    return true;
  });

  /**
   * Wait for content script to be ready before sending messages
   */
  async function waitForContentScriptReady(tabId: number, timeoutMs = 30000): Promise<boolean> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      if (readyContentScripts.has(tabId)) {
        console.log(`Content script ready on tab ${tabId}`);
        return true;
      }

      // Check if tab still exists
      try {
        await browser.tabs.get(tabId);
      } catch (error) {
        console.error(`Tab ${tabId} closed while waiting for content script`);
        return false;
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.warn(`Timeout waiting for content script on tab ${tabId}`);
    return false;
  }

  /**
   * Flush pending events to content script
   */
  async function flushPendingEvents(tabId: number) {
    const events = pendingEvents.get(tabId);
    if (!events || events.length === 0) return;

    console.log(`Flushing ${events.length} pending events to tab ${tabId}`);

    for (const event of events) {
      try {
        await browser.tabs.sendMessage(tabId, {
          type: 'PROGRESS_EVENT',
          eventType: event.eventType,
          data: event.data
        });
      } catch (error) {
        console.error(`Failed to flush event to tab ${tabId}:`, error);
      }
    }

    pendingEvents.delete(tabId);
  }

  /**
   * Send progress event to content script with buffering support
   */
  async function sendProgressEvent(tabId: number, eventType: string, data: any) {
    // Check if content script is ready
    if (!readyContentScripts.has(tabId)) {
      // Buffer the event
      if (!pendingEvents.has(tabId)) {
        pendingEvents.set(tabId, []);
      }
      pendingEvents.get(tabId)!.push({ eventType, data });
      console.log(`Buffered ${eventType} event for tab ${tabId} (not ready yet)`);
      return;
    }

    // Send immediately if ready
    try {
      await browser.tabs.sendMessage(tabId, {
        type: 'PROGRESS_EVENT',
        eventType,
        data
      });
    } catch (error) {
      console.warn(`Failed to send ${eventType} event to tab ${tabId}:`, error);
    }
  }

  /**
   * Notify frontend tabs about tab closure via multiple channels
   */
  async function notifyFrontendTabClosed(correlationId: string, reason: string, lastStage?: WorkflowStage) {
    console.log(`[Background] notifyFrontendTabClosed called:`, { correlationId, reason, lastStage });
    console.log(`[Background] Frontend ports available:`, Array.from(frontendPorts.keys()));

    const tabClosedData = {
      type: 'DEALEREDGE_EXTENSION_TAB_CLOSED',
      correlationId,
      reason,
      lastStage,
      timestamp: new Date().toISOString()
    };

    // Method 1: Send via persistent port connections (most reliable)
    let portNotified = 0;
    frontendPorts.forEach((port, tabId) => {
      try {
        port.postMessage({
          type: 'TAB_CLOSED_NOTIFICATION',
          data: tabClosedData
        });
        portNotified++;
        logger.debug('Sent TAB_CLOSED via port', {
          correlationId,
          metadata: { frontendTabId: tabId }
        });
      } catch (error) {
        logger.warn('Failed to send TAB_CLOSED via port', {
          correlationId,
          metadata: { frontendTabId: tabId, error }
        });
      }
    });

    // Method 2: Storage-based notification ONLY as fallback (prevents duplicate notifications)
    // Only use storage if no port notifications succeeded
    if (portNotified === 0) {
      try {
        await browser.storage.local.set({
          [`tab_closed_${correlationId}`]: tabClosedData
        });
        logger.debug('Wrote TAB_CLOSED to storage (fallback - no ports connected)', { correlationId });
      } catch (error) {
        logger.error('Failed to write TAB_CLOSED to storage', {
          correlationId,
          metadata: { error }
        });
      }
    }

    // Method 3: Try direct tab messaging as additional fallback
    if (portNotified === 0) {
      try {
        const frontendTabs = await browser.tabs.query({
          url: ['*://localhost:*/*', '*://*.dealeredge.io/*', '*://app.dealeredge.io/*']
        });

        for (const tab of frontendTabs) {
          if (tab.id && readyContentScripts.has(tab.id)) {
            try {
              await browser.tabs.sendMessage(tab.id, {
                type: 'PROGRESS_EVENT',
                eventType: 'tabClosed',
                data: tabClosedData
              });
              logger.debug('Sent TAB_CLOSED via direct message', {
                correlationId,
                metadata: { frontendTabId: tab.id }
              });
            } catch (error) {
              // Tab might not have content script, ignore
            }
          }
        }
      } catch (error) {
        logger.error('Error with direct message fallback', {
          correlationId,
          metadata: { error }
        });
      }
    }

    console.log(`[Background] notifyFrontendTabClosed complete: ${portNotified} ports notified`);
    return portNotified > 0;
  }

  // Handle claim submission
  async function handleClaimSubmission(claimData: any, correlationIdFromFrontend?: string, _tab?: chrome.tabs.Tab) {
    // Use correlation ID from frontend if provided, otherwise generate one
    const correlationId = correlationIdFromFrontend || logger.generateCorrelationId();
    const claimId = claimData?.id || 'unknown';
    const oemName = claimData?.oemConnection?.name?.toLowerCase() || 'unknown';

    // Start claim group for organized logging
    logger.startClaimGroup(claimId, correlationId, oemName);
    logger.info('📥 Claim submission started', {
      correlationId,
      metadata: { claimId, oemName, fromFrontend: !!correlationIdFromFrontend }
    });

    try {
      // Get OEM name from claim data
      if (!oemName || oemName === 'unknown') {
        logger.logAdapterOperation('DETECT', { correlationId, result: 'failure', metadata: { error: 'No OEM specified' } });
        logger.endClaimGroup();
        throw new Error('No OEM specified in claim data');
      }

      // Create event emitter for progress tracking
      const eventEmitter = new ProgressEventEmitter(correlationId);

      // Get adapter for this OEM with event emitter
      const adapter = adapterRegistry.getAdapterByName(oemName, eventEmitter);
      if (!adapter) {
        throw new Error(`No adapter found for OEM: ${oemName}`);
      }

      // Store credentials if provided (session-only, encrypted)
      if (claimData?.oemConnection?.credentials) {
        const credentials = claimData.oemConnection.credentials;
        if (credentials.username && credentials.password) {
          await credentialStore.set(oemName, {
            username: credentials.username,
            password: credentials.password
          });
          logger.logAdapterOperation('DETECT', {
            correlationId,
            result: 'success',
            metadata: { step: 'Credentials stored (encrypted)', oemName }
          });
        }
      }

      // Always open a fresh popup window for each claim submission
      // This ensures a clean session without interference from existing tabs
      logger.logAdapterOperation('NAVIGATE', {
        correlationId,
        result: 'pending',
        metadata: { step: 'Opening portal window', url: claimData.oemConnection?.portalUrl || claimData.oemConnection?.loginUrl }
      });
      const targetTab = await openOemPortalWindow(claimData.oemConnection);

      logger.logAdapterOperation('NAVIGATE', {
        correlationId,
        result: 'success',
        metadata: { step: 'Portal window opened', tabId: targetTab.id, windowId: targetTab.windowId }
      });

      // Setup event forwarding to content script with buffering support
      const eventTypes = ['stageStarted', 'stageProgress', 'stageCompleted', 'stageFailed', 'stageRetry', 'stageSkipped'] as const;
      eventTypes.forEach(eventType => {
        eventEmitter.on(eventType, async (data) => {
          // Check context validity before sending message
          if (!isContextValid()) {
            logger.warn('Extension context invalidated, skipping event', {
              correlationId,
              metadata: { eventType }
            });
            return;
          }

          // Update last stage for tracking
          if (data.stage) {
            const submission = activeSubmissions.get(targetTab.id!);
            if (submission) {
              submission.lastStage = data.stage;
            }
          }

          // Use buffering-aware send function
          await sendProgressEvent(targetTab.id!, eventType, data);
        });
      });

      // Track this submission for tab closure monitoring
      // Store the app tab ID so we can send events back to the frontend
      const appTabId = _tab?.id;
      console.log(`[Background] Tracking submission for tab ${targetTab.id}, window ${targetTab.windowId}, correlationId: ${correlationId}, appTabId: ${appTabId}`);
      activeSubmissions.set(targetTab.id!, {
        correlationId,
        eventEmitter,
        oemName,
        state: 'in_progress',
        windowId: targetTab.windowId,
        appTabId: appTabId
      });

      // Also track windowId -> tabId mapping for window close detection
      if (targetTab.windowId) {
        console.log(`[Background] Mapping window ${targetTab.windowId} -> tab ${targetTab.id}`);
        windowToTabMap.set(targetTab.windowId, targetTab.id!);
      }

      // Send WORKFLOW_STARTED notification to frontend IMMEDIATELY
      // This allows the overlay to show before any blocking operations (waitForTabReady, login, etc.)
      if (appTabId) {
        console.log('[Background] Sending early WORKFLOW_STARTED to frontend tab', appTabId);
        try {
          await broadcastToFrontend({
            type: ExternalEventType.WORKFLOW_STARTED,
            correlationId,
            payload: {
              claimId: claimData.id,
              tabId: targetTab.id,
              windowId: targetTab.windowId,
              oemName: oemName,
            }
          }, appTabId);
          console.log('[Background] WORKFLOW_STARTED sent successfully');
        } catch (error) {
          console.error('[Background] Failed to send early WORKFLOW_STARTED:', error);
        }
      } else {
        console.warn('[Background] No appTabId available, cannot send early WORKFLOW_STARTED');
      }

      // Wait for tab to be ready (DOM loaded)
      try {
        await waitForTabReady(targetTab.id!);
      } catch (error) {
        console.error(`Failed to wait for tab ${targetTab.id} to be ready:`, error);
        return {
          success: false,
          error: `Failed to load ${adapter.displayName} portal. Please try again or check your internet connection.`,
          action: 'tab_load_failed',
          tabId: targetTab.id
        };
      }

      // Send workflowStarted to OEM portal widget immediately after tab is ready
      // This makes the widget visible right away instead of waiting for first stageStarted event
      console.log('[Background] Sending workflowStarted to OEM portal widget on tab', targetTab.id);
      await sendProgressEvent(targetTab.id!, 'workflowStarted', {
        correlationId,
        claimId: claimData.id,
        oemName: oemName,
        tabId: targetTab.id,
        windowId: targetTab.windowId
      });

      // Check session status first
      const sessionCheck = await checkSessionStatus(targetTab.id!, adapter);

      if (!sessionCheck.isLoggedIn) {
        // Attempt automatic login if credentials are available
        const storedCredentials = await credentialStore.get(oemName);

        if (storedCredentials) {
          console.log(`User not logged in, attempting automatic login for ${oemName}...`);

          // Wait for the page to be on the actual login page (handles redirect)
          // This is critical because dealerconnect.chrysler.com redirects to /login/login.html
          await waitForLoginPage(targetTab.id!);

          // Check context validity before login attempt
          if (!isContextValid()) {
            return {
              success: false,
              error: 'Extension was reloaded. Please refresh the page and try again.',
              action: 'context_invalidated',
              tabId: targetTab.id
            };
          }

          try {
            // Send PERFORM_LOGIN directly with retry logic
            // We trust the readyContentScripts set from waitForLoginPage, so no PING verification needed
            let loginResult: any = null;
            let retries = 3;

            while (retries > 0) {
              try {
                console.log(`[Background] Sending PERFORM_LOGIN to tab ${targetTab.id} (attempt ${4 - retries}/3)`);
                loginResult = await browser.tabs.sendMessage(targetTab.id!, {
                  type: 'PERFORM_LOGIN',
                  payload: {
                    username: storedCredentials.username,
                    password: storedCredentials.password,
                    oemName: oemName
                  }
                });

                // Check if we got a valid response
                if (loginResult) {
                  console.log(`[Background] PERFORM_LOGIN response received:`, { success: loginResult.success, hasError: !!loginResult.error });
                  break; // Success - exit retry loop
                }

                console.warn(`[Background] PERFORM_LOGIN returned empty response, retrying...`);
              } catch (msgError) {
                console.error(`[Background] PERFORM_LOGIN message failed:`, msgError);
              }

              retries--;
              if (retries > 0) {
                console.log(`[Background] Waiting 1s before retry... (${retries} attempts left)`);
                await new Promise(resolve => setTimeout(resolve, 1000));
              }
            }

            // Validate we got a proper response
            if (!loginResult || (loginResult.success === undefined && loginResult.error === undefined)) {
              console.error(`[Background] Content script returned invalid login result after retries:`, loginResult);
              return {
                success: false,
                error: 'Content script not responding properly. Please refresh the portal tab and try again.',
                action: 'content_script_error',
                tabId: targetTab.id
              };
            }

            // Prominent logging for login result (visible in background/service worker console)
            console.log(
              `%c🔐 [Background] Login Result for ${oemName.toUpperCase()}`,
              'color: #667eea; font-weight: bold; font-size: 14px;',
              {
                success: loginResult?.success,
                error: loginResult?.error,
                action: loginResult?.action,
                tabId: targetTab.id,
                correlationId
              }
            );

            if (loginResult && loginResult.success) {
              logger.logAdapterOperation('LOGIN', {
                correlationId,
                result: 'success',
                metadata: { step: 'Automatic login successful', oemName }
              });
              // Proceed with claim submission after successful login
            } else {
              logger.logAdapterOperation('LOGIN', {
                correlationId,
                result: 'failure',
                error: loginResult?.error,
                metadata: { step: 'Automatic login failed', oemName, action: loginResult?.action }
              });

              // Handle 2FA requirement differently from credential errors
              if (loginResult?.action === '2fa_required') {
                console.log(`2FA/OTP verification required for ${oemName}`);
                // DON'T clear credentials - they were valid

                return {
                  success: false,
                  error: loginResult.error || 'Two-factor authentication required.',
                  action: '2fa_required',
                  requiresManualAction: true,
                  tabId: targetTab.id
                };
              }

              // Invalid credentials - clear them
              credentialStore.delete(oemName);

              return {
                success: false,
                error: `Login failed: ${loginResult?.error || 'Invalid credentials'}. Please check your credentials and try again.`,
                action: 'login_failed',
                tabId: targetTab.id
              };
            }
          } catch (loginError) {
            console.error(`Error during automatic login for ${oemName}:`, loginError);
            credentialStore.delete(oemName);

            return {
              success: false,
              error: `Login error: ${loginError instanceof Error ? loginError.message : 'Unknown error'}`,
              action: 'login_error',
              tabId: targetTab.id
            };
          }
        } else {
          // No credentials available, user needs to login manually
          return {
            success: false,
            error: `Please log in to the ${adapter.displayName} portal first. Tab has been opened for you.`,
            action: 'login_required',
            tabId: targetTab.id
          };
        }
      }

      logger.info(`User is logged in to ${adapter.displayName}, proceeding with claim submission`, { correlationId });

      // Check context validity before claim submission
      if (!isContextValid()) {
        return {
          success: false,
          error: 'Extension was reloaded. Please refresh the page and try again.',
          action: 'context_invalidated',
          tabId: targetTab.id
        };
      }

      // Send claim data to the content script for full workflow execution
      // This calls adapter.execute() which runs: LOGIN → OTP → DEALER_SELECTION → FILL_CLAIM_FORM → AWAIT_USER_SUBMIT
      const storedCreds = await credentialStore.get(oemName);
      const credentials: OemCredentials = storedCreds || claimData?.oemConnection?.credentials || { username: '', password: '' };

      const result = await browser.tabs.sendMessage(targetTab.id!, {
        type: 'EXECUTE_WORKFLOW',
        adapter: adapter.name,
        credentials: credentials,
        claimData: claimData,
        correlationId: correlationId
      });

      logger.logAdapterOperation('SUBMIT', {
        correlationId,
        result: result.success ? 'success' : 'failure',
        metadata: { step: 'Claim submission result', success: result.success }
      });

      // Update submission state but don't remove yet (user may close tab after reviewing)
      const submission = activeSubmissions.get(targetTab.id!);
      if (submission) {
        submission.state = result.success ? 'completed' : 'failed';
        submission.completedAt = Date.now();

        // Clean up after delay to allow for tab close detection
        setTimeout(() => {
          activeSubmissions.delete(targetTab.id!);
          readyContentScripts.delete(targetTab.id!);
          pendingEvents.delete(targetTab.id!);
          logger.debug('Cleaned up submission tracking', { correlationId });
        }, 60000); // 60 second grace period
      }

      // Clear credentials after submission (success or failure)
      if (credentialStore.has(oemName)) {
        credentialStore.delete(oemName);
      }

      // Log final result and end claim group
      logger.info(result.success ? '✅ Claim submission completed' : '❌ Claim submission failed', {
        correlationId,
        metadata: { success: result.success, error: result.error }
      });
      logger.endClaimGroup();

      const finalResponse = {
        success: true,
        correlationId, // Return the correlationId for frontend verification
        result: result,
        adapter: adapter.name,
        tabId: targetTab.id,
        windowId: targetTab.windowId
      };

      console.log('[Background] handleClaimSubmission returning success response', {
        correlationId,
        success: true,
        tabId: targetTab.id,
        windowId: targetTab.windowId,
        adapter: adapter.name,
      });

      return finalResponse;

    } catch (error) {
      logger.error('Claim submission error', {
        correlationId,
        metadata: { error: error instanceof Error ? error.message : 'Unknown error' }
      });

      // Clear credentials on error
      if (oemName && credentialStore.has(oemName)) {
        credentialStore.delete(oemName);
      }

      logger.endClaimGroup();

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Listen for tab removal to detect cancellation
  browser.tabs.onRemoved.addListener(async (tabId, _removeInfo) => {
    console.log(`[Background] Tab ${tabId} removed, checking activeSubmissions...`);
    console.log(`[Background] Active submissions:`, Array.from(activeSubmissions.keys()));

    const submission = activeSubmissions.get(tabId);
    if (submission) {
      console.log(`[Background] Found submission for tab ${tabId}:`, submission.correlationId);
      const wasInProgress = submission.state === 'in_progress';

      // Mark this correlationId as notified to prevent windows.onRemoved from double-notifying
      notifiedTabClosures.add(submission.correlationId);
      console.log(`[Background] Marked ${submission.correlationId} as notified (tabs.onRemoved)`);

      logger.warn('OEM portal tab closed by user', {
        correlationId: submission.correlationId,
        metadata: {
          oemName: submission.oemName,
          state: submission.state,
          reason: 'user_closed'
        }
      });

      // Notify frontend tabs using multi-channel approach
      const notified = await notifyFrontendTabClosed(
        submission.correlationId,
        wasInProgress ? 'user_closed_during_submission' : 'user_closed_after_completion',
        submission.lastStage
      );

      if (!notified) {
        logger.warn('No frontend tabs notified of tab closure', {
          correlationId: submission.correlationId
        });
      }

      // Clear submission tracking and related data
      activeSubmissions.delete(tabId);
      readyContentScripts.delete(tabId);
      pendingEvents.delete(tabId);

      // Clear credentials if any
      if (credentialStore.has(submission.oemName)) {
        credentialStore.delete(submission.oemName);
      }

      // Clean up windowToTabMap
      if (submission.windowId) {
        windowToTabMap.delete(submission.windowId);
      }

      // Clean up the notified flag after a short delay (in case of race conditions)
      setTimeout(() => {
        notifiedTabClosures.delete(submission.correlationId);
        console.log(`[Background] Cleaned up notifiedTabClosures for ${submission.correlationId}`);
      }, 2000);
    }
  });

  // Listen for window removal (catches when entire popup window is closed)
  browser.windows.onRemoved.addListener(async (windowId) => {
    const tabId = windowToTabMap.get(windowId);
    if (tabId) {
      console.log(`[Background] Window ${windowId} closed, checking for submission in tab ${tabId}`);

      const submission = activeSubmissions.get(tabId);
      if (submission) {
        // Check if tabs.onRemoved already handled this notification
        if (notifiedTabClosures.has(submission.correlationId)) {
          console.log(`[Background] Skipping window.onRemoved notification for ${submission.correlationId} - already handled by tabs.onRemoved`);
          // Still clean up tracking data that might not have been cleaned
          windowToTabMap.delete(windowId);
          return;
        }

        const wasInProgress = submission.state === 'in_progress';

        logger.warn('OEM portal window closed by user', {
          correlationId: submission.correlationId,
          metadata: {
            windowId,
            tabId,
            oemName: submission.oemName,
            state: submission.state,
            reason: 'window_closed'
          }
        });

        // Notify frontend tabs using multi-channel approach
        await notifyFrontendTabClosed(
          submission.correlationId,
          wasInProgress ? 'window_closed_during_submission' : 'window_closed_after_completion',
          submission.lastStage
        );

        // Clear tracking data
        activeSubmissions.delete(tabId);
        readyContentScripts.delete(tabId);
        pendingEvents.delete(tabId);
        windowToTabMap.delete(windowId);

        // Clear credentials if any
        if (credentialStore.has(submission.oemName)) {
          credentialStore.delete(submission.oemName);
        }
      }
    }
  });

  // Find existing OEM portal tab (currently unused but kept for potential future use)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async function _findOemPortalTab(adapter: any) {
    const tabs = await browser.tabs.query({});

    for (const tab of tabs) {
      if (tab.url && adapter.match(tab.url)) {
        console.log(`Found existing ${adapter.name} portal tab:`, tab.url);
        return tab;
      }
    }

    return null;
  }

  // Open new OEM portal popup window
  async function openOemPortalWindow(oemConnection: any) {
    logger.info('openOemPortalWindow called', {
      metadata: { oemConnection }
    });

    const portalUrl = oemConnection.portalUrl || oemConnection.loginUrl;

    if (!portalUrl) {
      logger.error('No portal URL available', {
        metadata: { oemConnection }
      });
      throw new Error(`No portal URL configured for ${oemConnection?.name || 'unknown OEM'}`);
    }

    console.log(`Opening ${oemConnection.name} portal in popup window:`, portalUrl);
    
    try {
      // Get screen dimensions from system
      const popupWidth = 1200;
      const popupHeight = 800;
      
      // Try to get current window for positioning, fallback to defaults
      let left = 100;
      let top = 100;
      
      try {
        const currentWindow = await browser.windows.getCurrent();
        if (currentWindow.left !== undefined && currentWindow.top !== undefined) {
          // Position popup relative to current window but offset
          left = (currentWindow.left || 0) + 50;
          top = (currentWindow.top || 0) + 50;
        }
      } catch (error) {
        console.log('Could not get current window position, using defaults');
      }
      
      console.log(`Creating popup window with dimensions: ${popupWidth}x${popupHeight} at position (${left}, ${top})`);

      const newWindow = await browser.windows.create({
        url: portalUrl,
        type: 'normal',  // Changed from 'popup' to prevent window closing on focus change
        focused: true,
        width: popupWidth,
        height: popupHeight,
        left: left,
        top: top,
        state: 'normal'
      });

      if (!newWindow) {
        throw new Error('Failed to create popup window');
      }

      console.log('Popup window created:', { windowId: newWindow.id, tabCount: newWindow.tabs?.length });

      // Return the active tab from the new popup window
      if (newWindow.tabs && newWindow.tabs.length > 0) {
        const tab = newWindow.tabs[0];
        console.log(`Popup tab created: ${tab.id} with URL: ${tab.url}`);
        return tab;
      }

      throw new Error('Failed to create popup window with tab');
    } catch (error) {
      console.error('Error creating popup window:', error);
      throw new Error(`Failed to create popup window: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Wait for tab to be ready AND content script to be loaded
  async function waitForTabReady(tabId: number, maxRetries = 60) {
    console.log(`Waiting for tab ${tabId} to be ready...`);

    // Phase 1: Wait for tab status to be "complete"
    for (let i = 0; i < maxRetries; i++) {
      try {
        const tab = await browser.tabs.get(tabId);
        console.log(`Tab ${tabId} status: ${tab.status} (attempt ${i + 1}/${maxRetries})`);

        if (tab.status === 'complete') {
          console.log(`Tab ${tabId} DOM loaded, waiting for content script...`);
          break;
        }
      } catch (error) {
        console.error(`Error checking tab ${tabId} status:`, error);
        throw new Error('Tab was closed before it could load');
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    }

    // Phase 2: Wait for content script to signal ready
    const contentScriptTimeout = 15000; // 15 seconds max wait for content script
    const startTime = Date.now();

    while (Date.now() - startTime < contentScriptTimeout) {
      if (readyContentScripts.has(tabId)) {
        console.log(`Tab ${tabId} content script is ready!`);
        return;
      }

      console.log(`Waiting for content script on tab ${tabId}... (${Math.round((Date.now() - startTime) / 1000)}s)`);
      await new Promise(resolve => setTimeout(resolve, 250));
    }

    // Content script didn't signal ready, but let's try anyway with a shorter initial delay
    console.warn(`Content script on tab ${tabId} did not signal ready within timeout. Attempting anyway...`);
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  // Wait for the actual login page URL (handles redirect from root URL to login.html)
  // Simplified version that trusts readyContentScripts tracking without excessive PING verification
  async function waitForLoginPage(tabId: number, maxWaitMs = 15000): Promise<void> {
    const startTime = Date.now();
    let lastUrl = '';

    console.log(`[Background] Waiting for login page on tab ${tabId}...`);

    while (Date.now() - startTime < maxWaitMs) {
      try {
        const tab = await browser.tabs.get(tabId);
        const currentUrl = tab.url || '';

        // Check if we're on the actual login page (with login form)
        // DealerConnect redirects from chrysler.com to chrysler.com/login/login.html
        const isOnLoginPage = currentUrl.includes('login.html') ||
                              currentUrl.includes('/login/') ||
                              currentUrl.includes('login.fcc') ||
                              currentUrl.includes('FormsLogin');

        if (isOnLoginPage && tab.status === 'complete') {
          // Wait for content script to be ready (via readyContentScripts set)
          // No excessive PING verification - we trust the ready signal
          const contentScriptTimeout = 5000;
          const csStartTime = Date.now();

          while (Date.now() - csStartTime < contentScriptTimeout) {
            if (readyContentScripts.has(tabId)) {
              // Give content script a moment to fully initialize message handlers
              console.log(`[Background] Content script signaled ready, waiting 200ms for handlers to register...`);
              await new Promise(resolve => setTimeout(resolve, 200));
              console.log(`[Background] ✅ Login page ready on tab ${tabId}: ${currentUrl}`);
              return;
            }
            await new Promise(resolve => setTimeout(resolve, 100));
          }

          // Content script timeout - proceed anyway with warning
          console.warn(`[Background] ⚠️ Login page loaded but content script not ready on tab ${tabId}`);
          await new Promise(resolve => setTimeout(resolve, 1000)); // Extra delay for safety
          return;
        }

        if (currentUrl !== lastUrl) {
          console.log(`[Background] Tab ${tabId} URL: ${currentUrl} (waiting for login page...)`);
          lastUrl = currentUrl;
        }
      } catch (error) {
        console.error(`[Background] Error checking tab ${tabId}:`, error);
      }

      await new Promise(resolve => setTimeout(resolve, 150));
    }

    console.warn(`[Background] ⚠️ Login page wait timeout on tab ${tabId} - proceeding anyway`);
  }

  // Check session status
  async function checkSessionStatus(tabId: number, _adapter: any) {
    // Check context validity before session check
    if (!isContextValid()) {
      console.warn('Extension context invalidated, cannot check session');
      return { isLoggedIn: false };
    }

    try {
      const result = await browser.tabs.sendMessage(tabId, {
        type: 'CHECK_SESSION'
      });

      if (result && result.success) {
        return result.sessionInfo || { isLoggedIn: false };
      }

      return { isLoggedIn: false };
    } catch (error) {
      console.error('Error checking session status:', error);
      return { isLoggedIn: false };
    }
  }


  // Listen for tab updates to detect OEM portals
  browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
      const adapter = adapterRegistry.getAdapter(tab.url);
      if (adapter) {
        console.log(`Detected ${adapter.name} portal on tab ${tabId}:`, tab.url);

        // Check context validity before notifying content script
        if (!isContextValid()) {
          console.warn('Extension context invalidated, cannot notify content script');
          return;
        }

        // Inject adapter-specific content script if needed
        try {
          await browser.tabs.sendMessage(tabId, {
            type: 'ADAPTER_DETECTED',
            adapter: adapter.name
          });
        } catch (error) {
          // Content script might not be ready yet, that's okay
          console.log('Could not notify content script of adapter detection:', error);
        }
      }
    }
  });

  console.log('DealerEdge Extension Background Script Ready');
});
