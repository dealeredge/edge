/**
 * Browser Extension Utilities
 * Handles detection and interaction with the DealerEdge browser extension
 */
import { TOKEN_KEY } from "../providers/auth-provider";
import { ExtensionMessageType, } from "../types/extension";
import { WorkflowManager } from "./extension-workflow";
import { logger } from "./logger";
// Extension configuration from environment variables
const EXTENSION_CONFIG = {
    EXTENSION_ID: import.meta.env.VITE_EXTENSION_ID || "dealeredge-claim-assistant",
    EXTENSION_NAME: import.meta.env.VITE_EXTENSION_NAME || "DealerEdge Claim Assistant",
    EXTENSION_VERSION: import.meta.env.VITE_EXTENSION_VERSION || "1.0.0",
    // Store URLs
    CHROME_STORE_URL: import.meta.env.VITE_EXTENSION_CHROME_STORE_URL ||
        "https://chrome.google.com/webstore/detail/dealeredge-extension/extension-id",
    FIREFOX_STORE_URL: import.meta.env.VITE_EXTENSION_FIREFOX_STORE_URL ||
        "https://addons.mozilla.org/en-US/firefox/addon/dealeredge-extension/",
    EDGE_STORE_URL: import.meta.env.VITE_EXTENSION_EDGE_STORE_URL ||
        "https://microsoftedge.microsoft.com/addons/detail/dealeredge-extension/extension-id",
    // Communication timeouts
    PING_TIMEOUT: parseInt(import.meta.env.VITE_EXTENSION_PING_TIMEOUT || "2000"),
    // Note: No global claim timeout - workflow is async and manual cancel only
};
/**
 * Detect the current browser
 */
export const getBrowserType = () => {
    const userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.includes("edg/")) {
        return "edge";
    }
    if (userAgent.includes("firefox")) {
        return "firefox";
    }
    if (userAgent.includes("chrome") && !userAgent.includes("edg/")) {
        return "chrome";
    }
    return "unknown";
};
/**
 * Get the appropriate store URL based on browser
 */
export const getExtensionStoreUrl = () => {
    const browser = getBrowserType();
    switch (browser) {
        case "chrome":
            return EXTENSION_CONFIG.CHROME_STORE_URL;
        case "firefox":
            return EXTENSION_CONFIG.FIREFOX_STORE_URL;
        case "edge":
            return EXTENSION_CONFIG.EDGE_STORE_URL;
        default:
            return EXTENSION_CONFIG.CHROME_STORE_URL; // Default fallback
    }
};
/**
 * Check if the browser extension is installed and available
 */
export const isExtensionAvailable = () => {
    return new Promise((resolve) => {
        // Method 1: Check if extension injected a global object
        if (typeof window !== "undefined" && window.dealerEdgeExtension) {
            logger.debug("Extension detected via global object");
            resolve(true);
            return;
        }
        // Method 2: Try to communicate with extension via postMessage
        const timeoutId = setTimeout(() => {
            logger.debug("Extension not detected - timeout reached");
            resolve(false);
        }, EXTENSION_CONFIG.PING_TIMEOUT);
        const handleMessage = (event) => {
            if (event.data?.type === ExtensionMessageType.PONG) {
                logger.info("Extension detected via postMessage", {
                    metadata: { version: event.data.version },
                });
                clearTimeout(timeoutId);
                window.removeEventListener("message", handleMessage);
                resolve(true);
            }
        };
        window.addEventListener("message", handleMessage);
        logger.debug("Sending ping to extension");
        // Send ping to extension
        const pingMessage = {
            type: ExtensionMessageType.PING,
            timestamp: new Date().toISOString(),
        };
        window.postMessage(pingMessage, "*");
    });
};
/**
 * Setup message listener for workflow stage updates
 * Returns cleanup function to remove listener
 */
export const setupWorkflowMessageListener = (workflowManager, correlationId) => {
    const handleMessage = (event) => {
        const message = event.data;
        // Log all TAB_CLOSED messages for debugging
        if (message.type === ExtensionMessageType.TAB_CLOSED) {
            console.log("[setupWorkflowMessageListener] Received TAB_CLOSED message", {
                messageCorrelationId: message.correlationId,
                expectedCorrelationId: correlationId,
                match: message.correlationId === correlationId,
                message,
            });
        }
        // Validate correlation ID
        if (message.correlationId !== correlationId) {
            return;
        }
        console.log("[setupWorkflowMessageListener] Received extension message", {
            correlationId,
            type: message.type,
            stage: message.stage,
        });
        logger.debug("Received extension message", {
            correlationId,
            metadata: { type: message.type },
        });
        // Route message to workflow manager
        switch (message.type) {
            case ExtensionMessageType.STAGE_STARTED:
                workflowManager.handleStageStarted(message);
                break;
            case ExtensionMessageType.STAGE_PROGRESS:
                workflowManager.handleStageProgress(message);
                break;
            case ExtensionMessageType.STAGE_COMPLETED:
                workflowManager.handleStageCompleted(message);
                break;
            case ExtensionMessageType.STAGE_FAILED:
                workflowManager.handleStageFailed(message);
                break;
            case ExtensionMessageType.STAGE_RETRY:
                workflowManager.handleStageRetry(message);
                break;
            case ExtensionMessageType.TAB_CLOSED:
                workflowManager.handleTabClosed(message);
                break;
            // Workflow lifecycle events from extension
            case ExtensionMessageType.WORKFLOW_STARTED:
                workflowManager.handleWorkflowStartedFromExtension(message);
                break;
            case ExtensionMessageType.WORKFLOW_COMPLETED:
                workflowManager.handleWorkflowCompletedFromExtension(message);
                break;
            case ExtensionMessageType.WORKFLOW_FAILED:
                workflowManager.handleWorkflowFailedFromExtension(message);
                break;
            case ExtensionMessageType.OTP_REQUIRED:
                workflowManager.handleOtpRequired(message);
                break;
        }
    };
    window.addEventListener("message", handleMessage);
    // Return cleanup function
    return () => {
        window.removeEventListener("message", handleMessage);
    };
};
/**
 * Send a claim to the extension for processing with workflow tracking
 * Note: No timeout - workflow is async and cancels only on tab close
 */
export const sendClaimToExtension = async (claimData, correlationId) => {
    const cid = correlationId || logger.generateCorrelationId();
    const timer = logger.startTimer();
    try {
        logger.info("Starting claim submission via extension", {
            correlationId: cid,
            metadata: {
                claimId: claimData.id,
                oem: claimData.oemConnection?.name,
            },
        });
        // Check if extension is available first
        const extensionAvailable = await isExtensionAvailable();
        if (!extensionAvailable) {
            logger.error("Extension not available", {
                correlationId: cid,
            });
            throw new Error("Extension not available - please install and activate the DealerEdge extension");
        }
        // Use postMessage communication
        logger.debug("Using postMessage communication method", {
            correlationId: cid,
        });
        return new Promise((resolve, reject) => {
            const handleResponse = (event) => {
                if (event.data?.type === ExtensionMessageType.SEND_CLAIM_RESPONSE &&
                    event.data.correlationId === cid) {
                    const duration = timer.stop();
                    window.removeEventListener("message", handleResponse);
                    if (event.data.success) {
                        logger.info("Claim submission successful", {
                            correlationId: cid,
                            duration,
                            metadata: {
                                confirmationNumber: event.data.data?.oemReferenceNumber,
                                tabId: event.data.tabId,
                            },
                        });
                        resolve({
                            success: true,
                            details: event.data.data,
                            confirmationNumber: event.data.data?.oemReferenceNumber,
                            tabId: event.data.tabId,
                            adapter: event.data.adapter,
                            action: event.data.action,
                        });
                    }
                    else {
                        logger.error("Claim submission failed", {
                            correlationId: cid,
                            duration,
                            metadata: {
                                error: event.data.error,
                            },
                        });
                        reject(new Error(event.data.error?.message || "Unknown extension error"));
                    }
                }
            };
            window.addEventListener("message", handleResponse);
            logger.debug("Posting claim data to extension", { correlationId: cid });
            // Send claim data to extension (unwrapped - extension expects clean claimData)
            const sendClaimMessage = {
                type: ExtensionMessageType.SEND_CLAIM,
                correlationId: cid,
                timestamp: new Date().toISOString(),
                payload: claimData,
            };
            window.postMessage(sendClaimMessage, "*");
        });
    }
    catch (error) {
        const duration = timer.stop();
        logger.error("Error sending claim to extension", {
            correlationId: cid,
            duration,
            metadata: { error },
        });
        return {
            success: false,
            error: error instanceof Error ? error.message : "Unknown error occurred",
        };
    }
};
/**
 * Open the browser's extension store for installation
 */
export const openExtensionStore = () => {
    const storeUrl = getExtensionStoreUrl();
    window.open(storeUrl, "_blank", "noopener,noreferrer");
};
/**
 * Get browser-specific installation instructions
 */
export const getInstallationInstructions = () => {
    const browser = getBrowserType();
    switch (browser) {
        case "chrome":
            return 'Click "Add to Chrome" and then "Add extension" to install the DealerEdge extension.';
        case "firefox":
            return 'Click "Add to Firefox" and then "Add" to install the DealerEdge extension.';
        case "edge":
            return 'Click "Get" and then "Add extension" to install the DealerEdge extension.';
        default:
            return "Follow your browser's instructions to install the DealerEdge extension.";
    }
};
/**
 * Get extension status and information
 */
export const getExtensionStatus = async () => {
    try {
        const isAvailable = await isExtensionAvailable();
        if (!isAvailable) {
            return {
                available: false,
                error: "Extension not detected",
            };
        }
        // Try to get detailed status from extension
        if (typeof window !== "undefined" && window.dealerEdgeExtension) {
            const extensionObj = window.dealerEdgeExtension;
            return {
                available: true,
                version: extensionObj.version,
                adapter: extensionObj.adapter,
            };
        }
        return {
            available: true,
        };
    }
    catch (error) {
        return {
            available: false,
            error: error instanceof Error ? error.message : "Unknown error",
        };
    }
};
/**
 * Get OEM connection configuration for extension
 * Fetches credentials from the backend API for the specified OEM and dealership
 */
export const getOemConnectionForExtension = async (oemId, oemName, dealershipId, correlationId) => {
    const cid = correlationId || logger.generateCorrelationId();
    const timer = logger.startTimer();
    try {
        logger.debug(`Fetching OEM connection for ${oemName}`, {
            correlationId: cid,
            metadata: { oemId, oemName, dealershipId },
        });
        // Validate oemId
        if (!oemId) {
            logger.error("OEM ID is required", { correlationId: cid });
            return {
                success: false,
                error: "OEM ID is required to fetch credentials. Please ensure the claim has an associated OEM.",
            };
        }
        // Validate dealershipId
        if (!dealershipId) {
            logger.error("Dealership ID is required", { correlationId: cid });
            return {
                success: false,
                error: "Dealership ID is required to fetch OEM credentials. Please ensure the claim has an associated dealership.",
            };
        }
        // Build the API URL with query parameters
        const apiBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:8082/api";
        const url = new URL(`${apiBaseUrl}/oem-connections`);
        // Add filter parameters - use flat params (not filter[...] format) to match backend DTO
        url.searchParams.append("oemId", oemId);
        url.searchParams.append("dealershipId", dealershipId);
        logger.debug("Fetching from API", {
            correlationId: cid,
            metadata: { url: url.toString() },
        });
        // Get auth token using correct key from auth-provider
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) {
            logger.error("Authentication token not found", { correlationId: cid });
            return {
                success: false,
                error: "Authentication required. Please log in again.",
            };
        }
        const response = await fetch(url.toString(), {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });
        if (!response.ok) {
            throw new Error(`API returned ${response.status}: ${response.statusText}`);
        }
        const data = await response.json();
        // Handle different API response structures
        const connections = Array.isArray(data)
            ? data
            : data.data || data.items || [];
        if (!connections || connections.length === 0) {
            logger.warn("No OEM connection found", {
                correlationId: cid,
                metadata: { oemId, oemName, dealershipId },
            });
            return {
                success: false,
                error: `No OEM credentials configured for ${oemName}. Please set up OEM connection in Settings > OEM Connections.`,
            };
        }
        // Get the first matching connection
        const oemConnection = connections[0];
        // Build connection object for extension
        const connection = {
            id: oemConnection.id,
            name: oemName,
            portalUrl: getPortalUrlByOem(oemName),
            loginUrl: getLoginUrlByOem(oemName),
            credentials: {
                username: oemConnection.username,
                password: oemConnection.password,
            },
            enabled: true,
            metadata: oemConnection.metadata || [],
        };
        const duration = timer.stop();
        logger.info(`OEM connection found for ${oemName}`, {
            correlationId: cid,
            duration,
            metadata: { username: oemConnection.username },
        });
        return {
            success: true,
            connection,
        };
    }
    catch (error) {
        const duration = timer.stop();
        logger.error("Error fetching OEM connection", {
            correlationId: cid,
            duration,
            metadata: { error },
        });
        return {
            success: false,
            error: error instanceof Error
                ? error.message
                : "Failed to fetch OEM connection from API",
        };
    }
};
/**
 * Helper function to get portal URL by OEM name
 */
const getPortalUrlByOem = (oemName) => {
    // Stellantis brands portal URL (shared across all Stellantis brands)
    const stellantisPortalUrl = import.meta.env.VITE_OEM_CHRYSLER_PORTAL_URL ||
        "https://dealerconnect.chrysler.com";
    const oemUrls = {
        // Stellantis brands (all use DealerConnect)
        chrysler: stellantisPortalUrl,
        dodge: stellantisPortalUrl,
        dodge_ram: stellantisPortalUrl,
        jeep: stellantisPortalUrl,
        ram: stellantisPortalUrl,
        // Ford
        ford: import.meta.env.VITE_OEM_FORD_PORTAL_URL || "https://www.fordcrm.com",
        // GM brands (all use DealerWorld)
        chevrolet: import.meta.env.VITE_OEM_CHEVROLET_PORTAL_URL ||
            "https://dealerworld.gm.com",
        cadillac: import.meta.env.VITE_OEM_CHEVROLET_PORTAL_URL ||
            "https://dealerworld.gm.com", // Same as Chevrolet (GM)
        // Other OEMs
        kia: import.meta.env.VITE_OEM_KIA_PORTAL_URL || "https://www.kiadealer.com",
        hyundai: import.meta.env.VITE_OEM_HYUNDAI_PORTAL_URL ||
            "https://www.hyundaidealer.com",
        mercedes: import.meta.env.VITE_OEM_MERCEDES_PORTAL_URL ||
            "https://dealer.mercedes-benz.com",
        bmw: import.meta.env.VITE_OEM_BMW_PORTAL_URL || "https://dealer.bmw.com",
    };
    return oemUrls[oemName.toLowerCase()] || "";
};
/**
 * Helper function to get login URL by OEM name
 */
const getLoginUrlByOem = (oemName) => {
    // Stellantis brands login URL (shared across all Stellantis brands)
    const stellantisLoginUrl = import.meta.env.VITE_OEM_CHRYSLER_LOGIN_URL ||
        "https://dealerconnect.chrysler.com/portal/Controller/Portal";
    const loginUrls = {
        // Stellantis brands (all use DealerConnect)
        chrysler: stellantisLoginUrl,
        dodge: stellantisLoginUrl,
        dodge_ram: stellantisLoginUrl,
        jeep: stellantisLoginUrl,
        ram: stellantisLoginUrl,
        // Ford
        ford: import.meta.env.VITE_OEM_FORD_LOGIN_URL ||
            "https://www.fordcrm.com/login",
        // GM brands (all use DealerWorld)
        chevrolet: import.meta.env.VITE_OEM_CHEVROLET_LOGIN_URL ||
            "https://dealerworld.gm.com/login",
        cadillac: import.meta.env.VITE_OEM_CHEVROLET_LOGIN_URL ||
            "https://dealerworld.gm.com/login", // Same as Chevrolet (GM)
        // Other OEMs
        kia: import.meta.env.VITE_OEM_KIA_LOGIN_URL ||
            "https://www.kiadealer.com/login",
        hyundai: import.meta.env.VITE_OEM_HYUNDAI_LOGIN_URL ||
            "https://www.hyundaidealer.com/login",
        mercedes: import.meta.env.VITE_OEM_MERCEDES_LOGIN_URL ||
            "https://dealer.mercedes-benz.com/login",
        bmw: import.meta.env.VITE_OEM_BMW_LOGIN_URL || "https://dealer.bmw.com/login",
    };
    return loginUrls[oemName.toLowerCase()] || "";
};
/**
 * Check extension status with retry mechanism
 */
export const checkExtensionWithRetry = async (maxRetries = 3, delay = 1000) => {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        const isAvailable = await isExtensionAvailable();
        if (isAvailable) {
            return true;
        }
        // Wait before retrying (except on last attempt)
        if (attempt < maxRetries) {
            await new Promise((resolve) => setTimeout(resolve, delay));
        }
    }
    return false;
};
/**
 * Cancel workflow by sending a cancel request to the extension
 * This will close the OEM portal tab and stop the workflow
 */
export const cancelWorkflow = async (correlationId, reason = "User cancelled") => {
    const timer = logger.startTimer();
    try {
        logger.info("Sending cancel request to extension", {
            correlationId,
            metadata: { reason },
        });
        return new Promise((resolve) => {
            const timeout = setTimeout(() => {
                window.removeEventListener("message", handleResponse);
                logger.warn("Cancel request timed out", { correlationId });
                resolve({
                    success: false,
                    tabClosed: false,
                    error: "Cancel request timed out",
                });
            }, 5000);
            const handleResponse = (event) => {
                if (event.data?.type === ExtensionMessageType.CANCEL_RESPONSE &&
                    event.data.correlationId === correlationId) {
                    const duration = timer.stop();
                    clearTimeout(timeout);
                    window.removeEventListener("message", handleResponse);
                    logger.info("Cancel response received", {
                        correlationId,
                        duration,
                        metadata: {
                            success: event.data.success,
                            tabClosed: event.data.tabClosed,
                        },
                    });
                    resolve({
                        success: event.data.success,
                        tabClosed: event.data.tabClosed,
                        error: event.data.error,
                    });
                }
            };
            window.addEventListener("message", handleResponse);
            // Send cancel request to extension
            const cancelMessage = {
                type: ExtensionMessageType.CANCEL_REQUEST,
                correlationId,
                timestamp: new Date().toISOString(),
                reason,
            };
            window.postMessage(cancelMessage, "*");
        });
    }
    catch (error) {
        const duration = timer.stop();
        logger.error("Error sending cancel request", {
            correlationId,
            duration,
            metadata: { error },
        });
        return {
            success: false,
            tabClosed: false,
            error: error instanceof Error ? error.message : "Unknown error",
        };
    }
};
/**
 * Send claim with OEM connection data and workflow management
 * Returns a Promise that:
 * - Resolves with WorkflowSuccessResult when workflow completes successfully
 * - Rejects with WorkflowCancelledError when user cancels (Cancel button or tab/window close)
 * - Rejects with WorkflowFailedError when workflow fails due to an error
 *
 * @param claimData - The claim data to submit
 * @param onWorkflowStarted - Callback to receive workflow manager when workflow starts (for UI progress)
 */
export const sendClaimWithOemConnection = async (claimData, onWorkflowStarted) => {
    const correlationId = logger.generateCorrelationId();
    const timer = logger.startTimer();
    // Extract OEM ID, name and dealership ID from claim data
    const oemId = claimData.oem?.id;
    const oemName = claimData.oem?.name;
    const dealershipId = claimData.dealership?.id;
    logger.info("Starting claim submission workflow", {
        correlationId,
        metadata: {
            claimId: claimData.id,
            oemId,
            oemName,
            dealershipId,
        },
    });
    // Validate required data
    if (!oemId) {
        logger.error("OEM ID is required", { correlationId });
        const error = {
            type: "error",
            message: "OEM ID is required. Please ensure the claim has an associated OEM.",
        };
        throw error;
    }
    if (!oemName) {
        logger.error("OEM name is required", { correlationId });
        const error = {
            type: "error",
            message: "OEM name is required. Please ensure the claim has an associated OEM.",
        };
        throw error;
    }
    if (!dealershipId) {
        logger.error("Dealership ID is required", { correlationId });
        const error = {
            type: "error",
            message: "Dealership ID is required. Please ensure the claim has an associated dealership.",
        };
        throw error;
    }
    // Get OEM connection configuration with credentials from backend (uses oemId for exact match)
    const oemConnectionResult = await getOemConnectionForExtension(oemId, oemName, dealershipId, correlationId);
    if (!oemConnectionResult.success || !oemConnectionResult.connection) {
        logger.error("Failed to get OEM connection", {
            correlationId,
            metadata: { error: oemConnectionResult.error },
        });
        const error = {
            type: "error",
            message: oemConnectionResult.error || "Failed to get OEM connection configuration",
        };
        throw error;
    }
    // Transform claim data to extension format with OEM connection info (including credentials)
    const extensionClaimData = {
        id: claimData.id,
        r0Number: claimData.r0Number || claimData.repairOrder?.orderNumber,
        vin: claimData.vin || claimData.vehicle?.vin,
        model: claimData.model || claimData.vehicle?.model,
        year: claimData.year || claimData.vehicle?.year,
        make: claimData.make || claimData.oem?.name,
        amount: claimData.amount || claimData.totalAmount,
        dealership: claimData.dealership?.name || claimData.dealership,
        repairOrder: claimData.repairOrder,
        oemConnection: oemConnectionResult.connection,
        timestamp: new Date().toISOString(),
    };
    // Extract claim metadata for humanized overlay display
    const claimMetadata = {
        roNumber: claimData.r0Number || claimData.repairOrder?.orderNumber,
        vin: claimData.vin || claimData.vehicle?.vin,
        year: claimData.year || claimData.vehicle?.year,
        make: claimData.make || claimData.oem?.name,
        model: claimData.model || claimData.vehicle?.model,
    };
    // Create workflow manager for tracking progress
    const workflowManager = new WorkflowManager(correlationId, claimData.id, oemName, claimMetadata);
    // Setup message listener for workflow stage updates
    const cleanupMessageListener = setupWorkflowMessageListener(workflowManager, correlationId);
    // Log raw data before sending
    logger.debug("Sending claim to extension", {
        correlationId,
        metadata: { extensionClaimData },
    });
    // Create a Promise that waits for the workflow to complete
    return new Promise((resolve, reject) => {
        let hasSettled = false;
        // Cleanup function to remove all listeners
        const cleanup = () => {
            if (hasSettled)
                return;
            hasSettled = true;
            workflowManager.off("workflowCompleted", handleCompleted);
            workflowManager.off("workflowError", handleError);
            workflowManager.off("workflowCancelled", handleCancelled);
            cleanupMessageListener();
        };
        // Handle successful workflow completion
        const handleCompleted = (data) => {
            if (hasSettled)
                return;
            const duration = timer.stop();
            logger.info("Claim submission workflow completed successfully", {
                correlationId,
                duration,
                metadata: { success: data.success },
            });
            cleanup();
            const state = workflowManager.getState();
            resolve({
                success: true,
                tabId: state.tabId,
                oemReferenceNumber: undefined, // Will be populated from workflow state if available
            });
        };
        // Handle workflow error
        const handleError = (data) => {
            if (hasSettled)
                return;
            const duration = timer.stop();
            logger.error("Claim submission workflow failed", {
                correlationId,
                duration,
                metadata: { error: data.error },
            });
            cleanup();
            const error = {
                type: "error",
                message: data.error?.message || "Workflow failed",
                stage: data.error?.stage,
                category: data.error?.category,
                retryable: data.error?.retryable,
            };
            reject(error);
        };
        // Handle workflow cancellation (user cancelled via Cancel button or closed tab/window)
        const handleCancelled = (message) => {
            if (hasSettled)
                return;
            const duration = timer.stop();
            logger.warn("Claim submission workflow cancelled", {
                correlationId,
                duration,
                metadata: { reason: message.reason },
            });
            cleanup();
            const error = {
                type: "user_cancelled",
                reason: message.reason,
            };
            reject(error);
        };
        // Subscribe to workflow events
        workflowManager.on("workflowCompleted", handleCompleted);
        workflowManager.on("workflowError", handleError);
        workflowManager.on("workflowCancelled", handleCancelled);
        // Notify caller IMMEDIATELY that workflow has started (for UI to show progress overlay)
        // This happens BEFORE we wait for extension response, so overlay appears right away
        if (onWorkflowStarted) {
            console.log("[sendClaimWithOemConnection] Calling onWorkflowStarted IMMEDIATELY", {
                correlationId,
                claimId: claimData.id,
            });
            onWorkflowStarted({
                workflowManager,
                tabId: undefined, // Not known yet, will be updated when extension responds
                windowId: undefined,
            });
        }
        // Send to extension and start workflow (async - don't block overlay display)
        console.log("[sendClaimWithOemConnection] About to send claim to extension", {
            correlationId,
            claimId: claimData.id,
            oemName: oemName,
        });
        sendClaimToExtension(extensionClaimData, correlationId)
            .then((result) => {
            console.log("[sendClaimWithOemConnection] Extension response received", {
                correlationId,
                success: result.success,
                hasTabId: !!result.tabId,
                tabId: result.tabId,
                action: result.action,
                error: result.error,
            });
            // Start workflow with tabId from extension response
            if (result.tabId) {
                console.log("[sendClaimWithOemConnection] Starting workflow with tabId", {
                    correlationId,
                    tabId: result.tabId,
                });
                workflowManager.start(result.tabId);
                logger.debug("Workflow started with tabId", {
                    correlationId,
                    metadata: { tabId: result.tabId },
                });
            }
            else {
                console.log("[sendClaimWithOemConnection] Starting workflow without tabId", { correlationId });
                workflowManager.start();
                logger.warn("Workflow started without tabId", { correlationId });
            }
        })
            .catch((error) => {
            // Extension communication failed before workflow could start
            if (hasSettled)
                return;
            const duration = timer.stop();
            logger.error("Failed to send claim to extension", {
                correlationId,
                duration,
                metadata: { error },
            });
            cleanup();
            const workflowError = {
                type: "error",
                message: error instanceof Error ? error.message : "Failed to communicate with extension",
            };
            reject(workflowError);
        });
    });
};
/**
 * @deprecated Use sendClaimWithOemConnection instead, which returns a Promise that properly resolves/rejects.
 * This function is kept for backward compatibility.
 */
export const sendClaimWithOemConnectionLegacy = async (claimData) => {
    const correlationId = logger.generateCorrelationId();
    const timer = logger.startTimer();
    try {
        // Extract OEM ID, name and dealership ID from claim data
        const oemId = claimData.oem?.id;
        const oemName = claimData.oem?.name;
        const dealershipId = claimData.dealership?.id;
        logger.info("Starting claim submission workflow (legacy)", {
            correlationId,
            metadata: {
                claimId: claimData.id,
                oemId,
                oemName,
                dealershipId,
            },
        });
        // Validate required data
        if (!oemId) {
            logger.error("OEM ID is required", { correlationId });
            throw new Error("OEM ID is required. Please ensure the claim has an associated OEM.");
        }
        if (!oemName) {
            logger.error("OEM name is required", { correlationId });
            throw new Error("OEM name is required. Please ensure the claim has an associated OEM.");
        }
        if (!dealershipId) {
            logger.error("Dealership ID is required", { correlationId });
            throw new Error("Dealership ID is required. Please ensure the claim has an associated dealership.");
        }
        // Get OEM connection configuration with credentials from backend (uses oemId for exact match)
        const oemConnectionResult = await getOemConnectionForExtension(oemId, oemName, dealershipId, correlationId);
        if (!oemConnectionResult.success || !oemConnectionResult.connection) {
            logger.error("Failed to get OEM connection", {
                correlationId,
                metadata: { error: oemConnectionResult.error },
            });
            throw new Error(oemConnectionResult.error ||
                "Failed to get OEM connection configuration");
        }
        // Transform claim data to extension format with OEM connection info (including credentials)
        const extensionClaimData = {
            id: claimData.id,
            r0Number: claimData.r0Number || claimData.repairOrder?.orderNumber,
            vin: claimData.vin || claimData.vehicle?.vin,
            model: claimData.model || claimData.vehicle?.model,
            year: claimData.year || claimData.vehicle?.year,
            make: claimData.make || claimData.oem?.name,
            amount: claimData.amount || claimData.totalAmount,
            dealership: claimData.dealership?.name || claimData.dealership,
            repairOrder: claimData.repairOrder,
            oemConnection: oemConnectionResult.connection,
            timestamp: new Date().toISOString(),
        };
        // Extract claim metadata for humanized overlay display
        const claimMetadata = {
            roNumber: claimData.r0Number || claimData.repairOrder?.orderNumber,
            vin: claimData.vin || claimData.vehicle?.vin,
            year: claimData.year || claimData.vehicle?.year,
            make: claimData.make || claimData.oem?.name,
            model: claimData.model || claimData.vehicle?.model,
        };
        // Create workflow manager for tracking progress
        const workflowManager = new WorkflowManager(correlationId, claimData.id, oemName, claimMetadata);
        // Setup message listener for workflow stage updates
        // Note: Cleanup is handled by the UI component (ExtensionProgressOverlay) when it unmounts
        setupWorkflowMessageListener(workflowManager, correlationId);
        // Log raw data before sending
        logger.debug("Sending claim to extension", {
            correlationId,
            metadata: { extensionClaimData },
        });
        // Send to extension
        const result = await sendClaimToExtension(extensionClaimData, correlationId);
        // Start workflow with tabId from extension response
        if (result.tabId) {
            workflowManager.start(result.tabId);
            logger.debug("Workflow started with tabId", {
                correlationId,
                metadata: { tabId: result.tabId },
            });
        }
        else {
            workflowManager.start();
            logger.warn("Workflow started without tabId", { correlationId });
        }
        const duration = timer.stop();
        logger.info("Claim submission initiated (legacy)", {
            correlationId,
            duration,
            metadata: {
                claimId: claimData.id,
                oem: oemName,
                dealership: dealershipId,
                success: result.success,
            },
        });
        // Attach workflow manager to result for UI to use
        return {
            ...result,
            workflowManager,
        };
    }
    catch (error) {
        const duration = timer.stop();
        logger.error("Error sending claim with OEM connection (legacy)", {
            correlationId,
            duration,
            metadata: { error },
        });
        return {
            success: false,
            error: error instanceof Error ? error.message : "Unknown error occurred",
        };
    }
};
