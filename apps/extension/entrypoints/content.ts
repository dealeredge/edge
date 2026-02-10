import { AdapterRegistry } from "../src/adapters";
import { WorkflowEventEmitter } from "../src/adapters/base";
import { ExternalEventType, InternalEventType, OemCredentials, ClaimData, StageEvent, WorkflowEvent } from "../src/types";
import { EXTENSION_CONFIG } from "../src/config/constants";
import { mountProgressWidget, getWidgetMessageHandler } from "../src/widget";
import { ProgressEventEmitter, ProgressEventType } from "../src/utils/events";
import { StellantisAdapter } from "../src/adapters/stellantis";

/**
 * Create a ProgressEventEmitter that forwards all events to the widget
 * This bridges the adapter's event system with the React widget
 */
function createWidgetEventEmitter(correlationId: string): ProgressEventEmitter {
  const emitter = new ProgressEventEmitter(correlationId);

  // List of all event types to forward
  const eventTypes: ProgressEventType[] = [
    'stageStarted',
    'stageProgress',
    'stageCompleted',
    'stageFailed',
    'stageRetry',
    'stageSkipped',
    'userInputRequired',
    'userInputCompleted'
  ];

  // Register a listener for each event type that forwards to the widget
  eventTypes.forEach(eventType => {
    emitter.on(eventType, (data: any) => {
      console.log(`[Content Script] Event emitter forwarding ${eventType} to widget:`, data);

      const widgetHandler = getWidgetMessageHandler();
      if (widgetHandler) {
        widgetHandler({
          type: 'PROGRESS_EVENT',
          eventType,
          data: {
            ...data,
            stage: data.stage
          }
        });
        console.log(`[Content Script] ✓ Event ${eventType} forwarded to widget`);
      } else {
        console.warn(`[Content Script] Widget handler not available, cannot forward ${eventType}`);
      }
    });
  });

  console.log(`[Content Script] Created widget event emitter with correlationId: ${correlationId}`);
  return emitter;
}

/**
 * Create a WorkflowEventEmitter that forwards events to the widget
 * This is used by the execute() method for full workflow execution
 */
function createWorkflowEventEmitterForWidget(correlationId: string): WorkflowEventEmitter {
  return new WorkflowEventEmitter(correlationId, (event: StageEvent | WorkflowEvent) => {
    console.log(`[Content Script] WorkflowEventEmitter forwarding event to widget:`, event);

    const widgetHandler = getWidgetMessageHandler();
    if (widgetHandler) {
      // Map the event to the widget's expected format
      const eventType = event.type.replace('DEALEREDGE_EXTENSION_', '').toLowerCase();

      // Convert to camelCase for widget handler
      const eventTypeMap: Record<string, string> = {
        'stage_started': 'stageStarted',
        'stage_progress': 'stageProgress',
        'stage_completed': 'stageCompleted',
        'stage_failed': 'stageFailed',
        'stage_retry': 'stageRetry',
        'stage_skipped': 'stageSkipped',
        'workflow_started': 'workflowStarted',
        'workflow_completed': 'workflowCompleted',
        'workflow_failed': 'workflowFailed',
        'otp_required': 'userInputRequired',
      };

      const mappedEventType = eventTypeMap[eventType] || eventType;

      // Safely extract optional properties from payload
      const payload = event.payload as Record<string, unknown> | undefined;
      widgetHandler({
        type: 'PROGRESS_EVENT',
        eventType: mappedEventType,
        data: {
          stage: 'stage' in event ? event.stage : undefined,
          message: payload?.message,
          progress: payload?.progress,
          error: payload?.error,
          ...payload
        }
      });
      console.log(`[Content Script] ✓ WorkflowEvent ${event.type} forwarded to widget as ${mappedEventType}`);
    } else {
      console.warn(`[Content Script] Widget handler not available, cannot forward ${event.type}`);
    }
  });
}

export default defineContentScript({
  matches: [
    // Stellantis DealerConnect portal
    "*://dealerconnect.chrysler.com/*",
    "*://*.dealerconnect.chrysler.com/*",
    // DealerEdge app domains
    "*://*.dealeredge.io/*",
    "*://app.dealeredge.io/*",
    // Note: Localhost patterns are added dynamically via wxt.config.ts in development mode only
    // This prevents Chrome Web Store rejection for invalid localhost URLs in production builds
  ],
  main() {
    console.log(
      `${EXTENSION_CONFIG.LOG_PREFIX} Content script loaded on:`,
      window.location.href
    );

    // Initialize adapter registry
    const adapterRegistry = new AdapterRegistry();
    let currentAdapter: any = null;

    // Check if we have an adapter for this URL
    const adapter = adapterRegistry.getAdapter(window.location.href);
    if (adapter) {
      currentAdapter = adapter;
      console.log(
        `DealerEdge Extension: ${adapter.displayName} adapter active`
      );
    }

    // Check if we're on DealerEdge domains (localhost or production)
    const isDealerEdgeDomain =
      window.location.hostname === "localhost" ||
      window.location.hostname.includes("dealeredge.io");

    // Check if we're on an OEM portal (has adapter)
    const isOemPortal = currentAdapter !== null;

    // Mount the progress widget on OEM portals only
    if (isOemPortal) {
      console.log(
        "[Content Script] OEM portal detected, mounting progress widget..."
      );
      mountProgressWidget().catch((error) => {
        console.error(
          "[Content Script] Failed to mount progress widget:",
          error
        );
      });
    }

    // Note: Removed floating indicator as requested - users can access extension via browser toolbar

    // Track if context has been invalidated to prevent spam
    let contextInvalidated = false;

    // Signal to background that content script is ready
    function signalReady() {
      console.log(
        `[Content Script] signalReady() called on ${window.location.href}`
      );

      if (!browser.runtime?.id) {
        console.warn(
          "[Content Script] Cannot signal ready - extension context invalidated"
        );
        return;
      }

      try {
        browser.runtime
          .sendMessage({ type: "CONTENT_SCRIPT_READY" })
          .then(() => {
            console.log(
              `[Content Script] ✓ Signaled ready to background script for ${window.location.hostname}`
            );
          })
          .catch((error) => {
            console.error("[Content Script] Failed to signal ready:", error);
          });
      } catch (error) {
        console.error("[Content Script] Error signaling ready:", error);
      }
    }

    // Maintain persistent connection to keep service worker alive
    // Only on DealerEdge domains to avoid unnecessary resource usage on OEM portals
    let keepalivePort: chrome.runtime.Port | null = null;

    function maintainConnection() {
      // Check if extension context is still valid
      if (!browser.runtime?.id) {
        if (!contextInvalidated) {
          contextInvalidated = true;
          console.log(
            "[Content Script] ⚠️ Extension reloaded. Please refresh this page to reconnect."
          );
        }
        return; // Stop all retries permanently
      }

      try {
        keepalivePort = browser.runtime.connect({
          name: "dealeredge-keepalive",
        });

        keepalivePort.onDisconnect.addListener(() => {
          // Check context before reconnect attempt
          if (!browser.runtime?.id) {
            if (!contextInvalidated) {
              contextInvalidated = true;
              console.log(
                "[Content Script] ⚠️ Extension reloaded. Please refresh this page to reconnect."
              );
            }
            keepalivePort = null;
            return; // Don't retry if context is dead
          }

          console.log(
            "[Content Script] Service worker disconnected, reconnecting in 1s..."
          );
          keepalivePort = null;
          setTimeout(maintainConnection, 1000);
        });

        console.log("[Content Script] Keepalive connection established");
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);

        // Check if error is context invalidation
        if (errorMsg.includes("Extension context invalidated")) {
          if (!contextInvalidated) {
            contextInvalidated = true;
            console.log(
              "[Content Script] ⚠️ Extension reloaded. Please refresh this page to reconnect."
            );
          }
          return; // Stop retries
        }

        // Check context before retry
        if (!browser.runtime?.id) {
          if (!contextInvalidated) {
            contextInvalidated = true;
            console.log(
              "[Content Script] ⚠️ Extension reloaded. Please refresh this page to reconnect."
            );
          }
          return; // Don't retry if context is dead
        }

        console.error("[Content Script] Failed to maintain connection:", error);
        setTimeout(maintainConnection, 5000);
      }
    }

    // Start keepalive only on DealerEdge domains
    if (isDealerEdgeDomain) {
      maintainConnection();
      console.log(
        "[Content Script] Service worker keepalive activated for DealerEdge domain"
      );

      // Establish persistent frontend port connection for tab close notifications
      let frontendPort: chrome.runtime.Port | null = null;
      let frontendPortReconnectAttempts = 0;
      const maxFrontendPortReconnectAttempts = 5;

      function connectFrontendPort() {
        // Check if extension context is still valid
        if (!browser.runtime?.id) {
          if (!contextInvalidated) {
            contextInvalidated = true;
            console.log(
              "[Content Script] ⚠️ Extension reloaded. Cannot connect frontend port."
            );
          }
          return;
        }

        try {
          frontendPort = browser.runtime.connect({
            name: "dealeredge-frontend",
          });
          frontendPortReconnectAttempts = 0; // Reset on successful connection

          frontendPort.onMessage.addListener((message) => {
            console.log(
              "[Content Script] Received message on frontend port:",
              message
            );
            if (message.type === "TAB_CLOSED_NOTIFICATION") {
              // Forward tab close notification to frontend via postMessage
              const tabClosedMessage = {
                type: ExternalEventType.TAB_CLOSED,
                ...message.data,
              };
              console.log(
                "[Content Script] Forwarding TAB_CLOSED to frontend:",
                tabClosedMessage
              );
              window.postMessage(tabClosedMessage, window.location.origin);
              console.log("[Content Script] TAB_CLOSED forwarded via port");
            }
          });

          frontendPort.onDisconnect.addListener(() => {
            console.log("[Content Script] Frontend port disconnected");
            frontendPort = null;

            // Check context before reconnect
            if (!browser.runtime?.id) {
              if (!contextInvalidated) {
                contextInvalidated = true;
                console.log(
                  "[Content Script] ⚠️ Extension reloaded. Cannot reconnect frontend port."
                );
              }
              return;
            }

            // Attempt to reconnect with exponential backoff
            frontendPortReconnectAttempts++;
            if (
              frontendPortReconnectAttempts <= maxFrontendPortReconnectAttempts
            ) {
              const delay = Math.min(
                1000 * Math.pow(2, frontendPortReconnectAttempts - 1),
                30000
              );
              console.log(
                `[Content Script] Reconnecting frontend port in ${delay}ms (attempt ${frontendPortReconnectAttempts}/${maxFrontendPortReconnectAttempts})`
              );
              setTimeout(connectFrontendPort, delay);
            } else {
              console.error(
                "[Content Script] Max frontend port reconnect attempts reached"
              );
            }
          });

          console.log(
            "[Content Script] ✓ Frontend port connection established"
          );
        } catch (error) {
          const errorMsg =
            error instanceof Error ? error.message : String(error);

          // Check if error is context invalidation
          if (errorMsg.includes("Extension context invalidated")) {
            if (!contextInvalidated) {
              contextInvalidated = true;
              console.log(
                "[Content Script] ⚠️ Extension reloaded. Cannot connect frontend port."
              );
            }
            return;
          }

          console.error(
            "[Content Script] Failed to establish frontend port:",
            error
          );

          // Retry on error
          frontendPortReconnectAttempts++;
          if (
            frontendPortReconnectAttempts <= maxFrontendPortReconnectAttempts
          ) {
            const delay = Math.min(
              1000 * Math.pow(2, frontendPortReconnectAttempts - 1),
              30000
            );
            console.log(
              `[Content Script] Retrying frontend port connection in ${delay}ms`
            );
            setTimeout(connectFrontendPort, delay);
          }
        }
      }

      // Initial connection
      connectFrontendPort();
    }

    // Listen for tab close notifications from storage (fallback)
    browser.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === "local") {
        Object.keys(changes).forEach((key) => {
          if (key.startsWith("tab_closed_")) {
            const tabClosedData = changes[key].newValue;
            if (tabClosedData && isDealerEdgeDomain) {
              // Forward to frontend
              window.postMessage(
                {
                  type: ExternalEventType.TAB_CLOSED,
                  ...tabClosedData,
                },
                window.location.origin
              );
              console.log("[Content Script] Forwarded TAB_CLOSED from storage");

              // Clean up storage entry
              browser.storage.local.remove(key);
            }
          }
        });
      }
    });

    // Signal ready after initialization (with delay to ensure message handlers are registered)
    // 100ms delay ensures the onMessage listener is fully set up before signaling ready
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        setTimeout(signalReady, 100);
      });
    } else {
      setTimeout(signalReady, 100);
    }

    // Always initialize extension bridge for frontend communication
    // This allows the frontend to detect the extension even when not on an OEM portal
    initializeExtensionBridge();

    // NOTE: Progress widget UI is now handled by the React-based workflow-widget.content script
    // This content script only handles message routing and forwarding

    // Listen for messages from background script
    // IMPORTANT: Use sendResponse callback pattern for proper async message handling
    // WebExtension message listeners require either sync return OR sendResponse() + return true
    browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
      console.log(
        `%c📨 [Content Script] Message received: ${message.type}`,
        "color: #667eea; font-weight: bold"
      );

      // Handle the message asynchronously using sendResponse callback
      (async () => {
        try {
          let response: any;

          switch (message.type) {
            case "PING":
              // Respond to ping for content script readiness verification
              console.log(
                `%c🏓 [Content Script] PING received, responding with success`,
                "color: #10b981; font-weight: bold"
              );
              response = {
                success: true,
                timestamp: Date.now(),
                url: window.location.href,
              };
              break;

            case InternalEventType.FORWARD_TO_FRONTEND:
              // Forward events from background to frontend via postMessage
              // This is used by broadcastToFrontend() in background.ts
              console.log(
                `%c📣 [Content Script] Forwarding event to frontend: ${message.payload?.type}`,
                "color: #f59e0b; font-weight: bold"
              );
              window.postMessage(message.payload, window.location.origin);
              response = { success: true };
              break;

            case "PROGRESS_EVENT":
              // Handle progress events from background script
              // This content script handles BOTH:
              // 1. Updating the React widget (if on OEM portal)
              // 2. Forwarding events to frontend app via postMessage

              // Try to detect adapter from progress event if not already set
              if (!currentAdapter && message.data?.oemName) {
                const oemName = message.data.oemName || message.data.adapter;
                if (oemName) {
                  currentAdapter = adapterRegistry.getAdapterByName(
                    oemName.toLowerCase()
                  );
                  if (currentAdapter) {
                    console.log(
                      `[Content Script] Adapter set from progress event: ${currentAdapter.name}`
                    );
                  }
                }
              }

              // 1. Send to widget (if mounted on OEM portal)
              const widgetHandler = getWidgetMessageHandler();
              if (widgetHandler) {
                console.log(
                  `[Content Script] Forwarding ${message.eventType} to widget`
                );
                widgetHandler(message);
              }

              // 2. Forward progress events to frontend via postMessage (using ExternalEventType constants)
              const eventTypeMap: Record<string, string> = {
                stageStarted: ExternalEventType.STAGE_STARTED,
                stageProgress: ExternalEventType.STAGE_PROGRESS,
                stageCompleted: ExternalEventType.STAGE_COMPLETED,
                stageFailed: ExternalEventType.STAGE_FAILED,
                stageRetry: ExternalEventType.STAGE_RETRY,
                stageSkipped: ExternalEventType.STAGE_SKIPPED,
                tabClosed: ExternalEventType.TAB_CLOSED,
                userInputRequired: ExternalEventType.USER_INPUT_REQUIRED,
                userInputCompleted: ExternalEventType.USER_INPUT_COMPLETED,
                workflowStarted: ExternalEventType.WORKFLOW_STARTED,
                workflowCompleted: ExternalEventType.WORKFLOW_COMPLETED,
                workflowFailed: ExternalEventType.WORKFLOW_FAILED,
                workflowCancelled: ExternalEventType.WORKFLOW_CANCELLED,
                otpRequired: ExternalEventType.OTP_REQUIRED,
              };

              const frontendMessageType = eventTypeMap[message.eventType];
              if (frontendMessageType) {
                console.log(
                  `[Content Script] Forwarding ${message.eventType} to frontend as ${frontendMessageType}`
                );
                window.postMessage(
                  {
                    type: frontendMessageType,
                    ...message.data,
                  },
                  window.location.origin
                );
              }
              response = { success: true };
              break;

            case "EXECUTE_WORKFLOW": {
              // Execute full workflow with navigation (Service tab → Claim Entry → Form)
              console.group(
                `%c🚀 [Content Script] Execute Workflow Request`,
                "color: #10b981; font-weight: bold"
              );
              console.log("Adapter:", message.adapter);
              console.log("Has credentials:", !!message.credentials);
              console.log("Has claim data:", !!message.claimData);
              console.log("Correlation ID:", message.correlationId);

              // Get the adapter
              let workflowAdapter = currentAdapter;
              if (!workflowAdapter && message.adapter) {
                workflowAdapter = adapterRegistry.getAdapterByName(message.adapter);
                if (workflowAdapter) {
                  currentAdapter = workflowAdapter;
                }
              }

              if (!workflowAdapter) {
                console.error("No adapter available for workflow execution");
                console.groupEnd();
                response = {
                  success: false,
                  error: "No adapter available for workflow execution",
                };
                break;
              }

              // Check if adapter has execute method (StellantisAdapter)
              if (!('execute' in workflowAdapter) || typeof (workflowAdapter as any).execute !== 'function') {
                console.error("Adapter does not support execute() method");
                console.groupEnd();
                response = {
                  success: false,
                  error: "Adapter does not support full workflow execution",
                };
                break;
              }

              // Create WorkflowEventEmitter that forwards to widget
              const workflowEventEmitter = createWorkflowEventEmitterForWidget(
                message.correlationId || `workflow-${Date.now()}`
              );

              console.log("Starting full workflow execution via adapter.execute()");

              try {
                // Cast to StellantisAdapter which has the execute method
                const stellantisAdapter = workflowAdapter as StellantisAdapter;
                const workflowResult = await stellantisAdapter.execute(
                  message.credentials as OemCredentials,
                  message.claimData as ClaimData,
                  workflowEventEmitter
                );

                console.log("Workflow execution result:", workflowResult);
                console.groupEnd();

                response = {
                  ...workflowResult,
                  adapter: workflowAdapter.name,
                };
              } catch (error) {
                console.error("Workflow execution error:", error);
                console.groupEnd();
                response = {
                  success: false,
                  error: error instanceof Error ? error.message : "Unknown workflow error",
                  adapter: workflowAdapter.name,
                };
              }
              break;
            }

            case "ADAPTER_DETECTED":
              console.log("Content script: Adapter detected:", message.adapter);
              // Update current adapter if needed
              if (message.adapter !== currentAdapter?.name) {
                const newAdapter = adapterRegistry.getAdapterByName(
                  message.adapter
                );
                if (newAdapter) {
                  currentAdapter = newAdapter;
                }
              }
              response = { success: true };
              break;

            case "CHECK_SESSION":
              if (!currentAdapter) {
                response = {
                  success: false,
                  error: "No adapter available",
                };
                break;
              }

              const sessionInfo = await currentAdapter.checkSession();
              response = { success: true, sessionInfo };
              break;

            case "PERFORM_LOGIN":
              console.group(
                `%c🔐 [Content Script] Login Request`,
                "color: #667eea; font-weight: bold"
              );
              console.log(
                "Adapter:",
                currentAdapter?.name || "None (will detect from payload)"
              );
              console.log("OEM Name:", message.payload?.oemName);
              console.log("Has credentials:", !!message.payload?.username);
              console.log("Correlation ID:", message.payload?.correlationId);

              // Generate or use existing correlationId for event tracking
              const loginCorrelationId = message.payload?.correlationId || `login-${Date.now()}`;

              // Create event emitter that forwards to widget
              const widgetEmitter = createWidgetEventEmitter(loginCorrelationId);
              console.log("Created widget event emitter for login flow");

              // Always create a fresh adapter with the event emitter for login
              let loginAdapter = currentAdapter;
              if (message.payload?.oemName) {
                const oemName = message.payload.oemName.toLowerCase();
                // Create new adapter instance WITH event emitter
                loginAdapter = adapterRegistry.getAdapterByName(oemName, widgetEmitter);
                console.log(
                  "Adapter created with event emitter:",
                  loginAdapter?.name || "None"
                );
                if (loginAdapter) {
                  currentAdapter = loginAdapter; // Update current adapter reference
                }
              }

              if (!loginAdapter) {
                console.log("❌ No adapter available");
                console.groupEnd();
                response = {
                  success: false,
                  error: "No adapter available for login",
                };
                break;
              }

              if (!message.payload?.username || !message.payload?.password) {
                console.log("❌ Missing credentials");
                console.groupEnd();
                response = {
                  success: false,
                  error: "Username and password are required for login",
                };
                break;
              }

              console.log("Starting login with adapter:", loginAdapter.name);
              const loginResult = await loginAdapter.login({
                username: message.payload.username,
                password: message.payload.password,
              });

              console.log(
                "Login result:",
                loginResult.success ? "✅ Success" : `❌ ${loginResult.error}`
              );
              console.groupEnd();
              response = {
                success: loginResult.success,
                error: loginResult.error,
                sessionInfo: loginResult.sessionInfo,
                timestamp: loginResult.timestamp,
                action: loginResult.action,
              };
              break;

            default:
              console.warn(
                "Content script: Unknown message type:",
                message.type
              );
              response = { success: false, error: "Unknown message type" };
          }

          sendResponse(response);
        } catch (error) {
          console.error("Content script error:", error);
          sendResponse({
            success: false,
            error: error instanceof Error ? error.message : "Unknown error",
          });
        }
      })();

      // Return true to indicate we will respond asynchronously
      return true;
    });

    /**
     * Send message to background script with retry logic
     * Handles service worker wake-up race conditions
     */
    async function sendMessageWithRetry(
      message: any,
      maxRetries = 3,
      delayMs = 1000
    ): Promise<any> {
      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        // Check context BEFORE each attempt
        if (!browser.runtime?.id) {
          throw new Error(
            "Extension was reloaded. Please refresh this page to reconnect."
          );
        }

        try {
          console.log(
            `[Content Script] Sending message to background (attempt ${attempt}/${maxRetries})`
          );

          const response = await browser.runtime.sendMessage(message);

          if (!response) {
            throw new Error("No response from background script");
          }

          console.log(
            `[Content Script] Received response from background:`,
            response
          );
          return response;
        } catch (error) {
          const errorMsg =
            error instanceof Error ? error.message : "Unknown error";

          // Fail fast on context invalidation
          if (
            errorMsg.includes("Extension context invalidated") ||
            errorMsg.includes("Extension was reloaded")
          ) {
            throw new Error(
              "Extension was reloaded. Please refresh this page to reconnect."
            );
          }

          console.error(`[Content Script] Attempt ${attempt} failed:`, error);

          if (attempt === maxRetries) {
            throw new Error(
              `Background script communication failed after ${maxRetries} attempts: ${errorMsg}`
            );
          }

          // Check context before retry
          if (!browser.runtime?.id) {
            throw new Error(
              "Extension was reloaded. Please refresh this page to reconnect."
            );
          }

          const waitTime = delayMs * attempt;
          console.log(`[Content Script] Retrying in ${waitTime}ms...`);
          await new Promise((resolve) => setTimeout(resolve, waitTime));
        }
      }

      throw new Error("Message retry loop completed without response");
    }

    /**
     * Initialize bridge for frontend communication via postMessage
     */
    function initializeExtensionBridge() {
      // Listen for postMessage from frontend
      window.addEventListener("message", async (event) => {
        // Only handle messages from same origin
        if (event.origin !== window.location.origin) {
          return;
        }

        if (event.data?.type === ExternalEventType.PING) {
          // Respond to extension availability check
          console.log("[Content Script] Received PING, sending PONG");
          window.postMessage(
            {
              type: ExternalEventType.PONG,
              success: true,
              adapter: currentAdapter?.name,
            },
            window.location.origin
          );
        }

        // Handle cancel request from frontend
        if (event.data?.type === ExternalEventType.CANCEL_REQUEST) {
          console.log("[Content Script] Received cancel request:", event.data);

          try {
            const correlationId = event.data.correlationId;
            const reason = event.data.reason || "User cancelled";

            // Forward cancel request to background script to close OEM portal tab
            const backgroundResponse = await sendMessageWithRetry({
              type: ExternalEventType.CANCEL_REQUEST,
              correlationId,
              reason,
            });

            // Send response back to frontend
            window.postMessage(
              {
                type: ExternalEventType.CANCEL_RESPONSE,
                correlationId,
                timestamp: new Date().toISOString(),
                success: backgroundResponse.success || false,
                tabClosed: backgroundResponse.tabClosed || false,
                error: backgroundResponse.error,
              },
              window.location.origin
            );

            console.log(
              "[Content Script] Cancel response sent to frontend:",
              backgroundResponse
            );
          } catch (error) {
            console.error("[Content Script] Cancel request error:", error);
            window.postMessage(
              {
                type: ExternalEventType.CANCEL_RESPONSE,
                correlationId: event.data.correlationId,
                timestamp: new Date().toISOString(),
                success: false,
                tabClosed: false,
                error:
                  error instanceof Error
                    ? error.message
                    : "Cancel request failed",
              },
              window.location.origin
            );
          }
        }

        if (event.data?.type === ExternalEventType.SEND_CLAIM) {
          console.group(
            `%c📤 [Content Script] SEND_CLAIM Request`,
            "color: #667eea; font-weight: bold"
          );
          console.log("[Content Script] SEND_CLAIM received from frontend", {
            correlationId: event.data.correlationId,
            hasPayload: !!event.data.payload,
            timestamp: new Date().toISOString(),
          });
          try {
            // Extract clean unwrapped claim data and correlationId
            const claimData = event.data.payload;
            const correlationId = event.data.correlationId;

            console.log("Claim ID:", claimData?.id || "unknown");
            console.log("Correlation ID:", correlationId);
            console.log("OEM:", claimData?.oemConnection?.name);
            console.log(
              "Has credentials:",
              !!claimData?.oemConnection?.credentials
            );

            // If we're on localhost (frontend), delegate to background script for tab management
            if (
              window.location.hostname === "localhost" ||
              window.location.hostname.includes("dealeredge.io")
            ) {
              console.log("Forwarding to background script...");

              try {
                const backgroundResponse = await sendMessageWithRetry({
                  type: ExternalEventType.SEND_CLAIM,
                  correlationId, // Pass the correlationId from frontend
                  payload: claimData,
                });

                console.log("[Content Script] Background response:", {
                  success: backgroundResponse.success,
                  correlationId: backgroundResponse.correlationId,
                  tabId: backgroundResponse.tabId,
                  error: backgroundResponse.error,
                });

                console.log("✅ Forwarded to background successfully");
                console.log(
                  "[Content Script] SEND_CLAIM_RESPONSE being sent to frontend",
                  {
                    correlationId:
                      correlationId || backgroundResponse.correlationId,
                    success: backgroundResponse.success || false,
                    tabId: backgroundResponse.tabId,
                    action: backgroundResponse.action,
                    hasError: !!backgroundResponse.error,
                  }
                );
                console.groupEnd();

                window.postMessage(
                  {
                    type: ExternalEventType.SEND_CLAIM_RESPONSE,
                    correlationId:
                      correlationId || backgroundResponse.correlationId, // Ensure correlationId is included
                    success: backgroundResponse.success || false,
                    adapter: backgroundResponse.adapter,
                    tabId: backgroundResponse.tabId,
                    action: backgroundResponse.action,
                    ...backgroundResponse.result,
                    error: backgroundResponse.error,
                  },
                  window.location.origin
                );
              } catch (error) {
                console.error(
                  "[Content Script] Background script communication error:",
                  error
                );
                console.groupEnd();

                window.postMessage(
                  {
                    type: ExternalEventType.SEND_CLAIM_RESPONSE,
                    success: false,
                    error:
                      error instanceof Error
                        ? error.message
                        : "Background script communication failed",
                  },
                  window.location.origin
                );
              }

              return;
            }

            // Content script on OEM portal - SEND_CLAIM should not be received here
            // The frontend always forwards to background script which then sends EXECUTE_WORKFLOW
            console.error("Unexpected SEND_CLAIM on OEM portal - should use EXECUTE_WORKFLOW");
            console.groupEnd();

            window.postMessage(
              {
                type: ExternalEventType.SEND_CLAIM_RESPONSE,
                success: false,
                error: "SEND_CLAIM not supported on OEM portal - use EXECUTE_WORKFLOW instead",
              },
              window.location.origin
            );
          } catch (error) {
            console.error("Extension claim submission error:", error);
            console.groupEnd();

            window.postMessage(
              {
                type: ExternalEventType.SEND_CLAIM_RESPONSE,
                success: false,
                error: error instanceof Error ? error.message : "Unknown error",
              },
              window.location.origin
            );
          }
        }
      });

      console.log(`${EXTENSION_CONFIG.LOG_PREFIX} Frontend bridge initialized`);
    }

    console.log("DealerEdge Extension: Content script initialization complete");
  },
});
