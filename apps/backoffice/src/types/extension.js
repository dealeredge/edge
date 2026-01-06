/**
 * Type definitions for DealerEdge Extension workflow and communication
 */
/**
 * Workflow stages for claim submission process
 */
export var WorkflowStage;
(function (WorkflowStage) {
    WorkflowStage["LOGIN"] = "LOGIN";
    WorkflowStage["OTP_VERIFICATION"] = "OTP_VERIFICATION";
    WorkflowStage["DEALER_SELECTION"] = "DEALER_SELECTION";
    WorkflowStage["NAVIGATE_TO_CLAIMS"] = "NAVIGATE_TO_CLAIMS";
    WorkflowStage["CREATE_NEW_CLAIM"] = "CREATE_NEW_CLAIM";
    WorkflowStage["FILL_CLAIM_FORM"] = "FILL_CLAIM_FORM";
    WorkflowStage["AWAIT_USER_SUBMIT"] = "AWAIT_USER_SUBMIT";
})(WorkflowStage || (WorkflowStage = {}));
/**
 * Stage status
 */
export var StageStatus;
(function (StageStatus) {
    StageStatus["PENDING"] = "PENDING";
    StageStatus["IN_PROGRESS"] = "IN_PROGRESS";
    StageStatus["COMPLETED"] = "COMPLETED";
    StageStatus["FAILED"] = "FAILED";
    StageStatus["RETRYING"] = "RETRYING";
})(StageStatus || (StageStatus = {}));
/**
 * Error categories for proper handling
 */
export var ErrorCategory;
(function (ErrorCategory) {
    ErrorCategory["RETRYABLE"] = "RETRYABLE";
    ErrorCategory["FATAL"] = "FATAL";
    ErrorCategory["USER_ACTION_REQUIRED"] = "USER_ACTION_REQUIRED";
    ErrorCategory["USER_CANCELLED"] = "USER_CANCELLED";
})(ErrorCategory || (ErrorCategory = {}));
/**
 * Message types for extension communication
 */
export var ExtensionMessageType;
(function (ExtensionMessageType) {
    // Detection messages
    ExtensionMessageType["PING"] = "DEALEREDGE_EXTENSION_PING";
    ExtensionMessageType["PONG"] = "DEALEREDGE_EXTENSION_PONG";
    // Claim submission messages
    ExtensionMessageType["SEND_CLAIM"] = "DEALEREDGE_EXTENSION_SEND_CLAIM";
    ExtensionMessageType["SEND_CLAIM_RESPONSE"] = "DEALEREDGE_EXTENSION_SEND_CLAIM_RESPONSE";
    // Stage progress messages
    ExtensionMessageType["STAGE_STARTED"] = "DEALEREDGE_EXTENSION_STAGE_STARTED";
    ExtensionMessageType["STAGE_PROGRESS"] = "DEALEREDGE_EXTENSION_STAGE_PROGRESS";
    ExtensionMessageType["STAGE_COMPLETED"] = "DEALEREDGE_EXTENSION_STAGE_COMPLETED";
    ExtensionMessageType["STAGE_FAILED"] = "DEALEREDGE_EXTENSION_STAGE_FAILED";
    ExtensionMessageType["STAGE_RETRY"] = "DEALEREDGE_EXTENSION_STAGE_RETRY";
    // Workflow lifecycle messages
    ExtensionMessageType["WORKFLOW_STARTED"] = "DEALEREDGE_EXTENSION_WORKFLOW_STARTED";
    ExtensionMessageType["WORKFLOW_COMPLETED"] = "DEALEREDGE_EXTENSION_WORKFLOW_COMPLETED";
    ExtensionMessageType["WORKFLOW_FAILED"] = "DEALEREDGE_EXTENSION_WORKFLOW_FAILED";
    ExtensionMessageType["WORKFLOW_CANCELLED"] = "DEALEREDGE_EXTENSION_WORKFLOW_CANCELLED";
    // OTP events
    ExtensionMessageType["OTP_REQUIRED"] = "DEALEREDGE_EXTENSION_OTP_REQUIRED";
    ExtensionMessageType["OTP_SUBMITTED"] = "DEALEREDGE_EXTENSION_OTP_SUBMITTED";
    // User input events
    ExtensionMessageType["USER_INPUT_REQUIRED"] = "DEALEREDGE_EXTENSION_USER_INPUT_REQUIRED";
    ExtensionMessageType["USER_INPUT_COMPLETED"] = "DEALEREDGE_EXTENSION_USER_INPUT_COMPLETED";
    // Cancellation messages
    ExtensionMessageType["TAB_CLOSED"] = "DEALEREDGE_EXTENSION_TAB_CLOSED";
    ExtensionMessageType["CANCEL_REQUEST"] = "DEALEREDGE_EXTENSION_CANCEL_REQUEST";
    ExtensionMessageType["CANCEL_RESPONSE"] = "DEALEREDGE_EXTENSION_CANCEL_RESPONSE";
    // Error/connection events
    ExtensionMessageType["ERROR"] = "DEALEREDGE_EXTENSION_ERROR";
    ExtensionMessageType["CONNECTION_LOST"] = "DEALEREDGE_EXTENSION_CONNECTION_LOST";
    ExtensionMessageType["CONNECTION_RESTORED"] = "DEALEREDGE_EXTENSION_CONNECTION_RESTORED";
})(ExtensionMessageType || (ExtensionMessageType = {}));
/**
 * Type guard to check if an error is a WorkflowError
 */
export function isWorkflowError(error) {
    return (typeof error === "object" &&
        error !== null &&
        "type" in error &&
        (error.type === "user_cancelled" || error.type === "error"));
}
/**
 * Type guard to check if an error is a WorkflowCancelledError
 */
export function isWorkflowCancelledError(error) {
    return (typeof error === "object" &&
        error !== null &&
        "type" in error &&
        error.type === "user_cancelled");
}
/**
 * Type guard to check if an error is a WorkflowFailedError
 */
export function isWorkflowFailedError(error) {
    return (typeof error === "object" &&
        error !== null &&
        "type" in error &&
        error.type === "error");
}
