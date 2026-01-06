import { useState, useEffect, useCallback, useRef } from "react";
import { WorkflowStage, STAGE_ORDER } from "../types";
import FloatingWidget from "./components/FloatingWidget";
import { saveWidgetState, clearWidgetState } from "./index";

export type StageStatus = "pending" | "in_progress" | "completed" | "failed" | "skipped";

export interface StageState {
  status: StageStatus;
  message?: string;
}

export interface WorkflowState {
  isVisible: boolean;
  isExpanded: boolean;
  stages: Record<string, StageState>;
  inputRequired: boolean;
  inputMessage?: string;
  correlationId?: string;
}

// Props interface - messages are passed via callback from main content script
// because browser API is not available inside shadow DOM
export interface AppProps {
  onRegisterMessageHandler: (handler: (message: any) => void) => void;
  initialState?: WorkflowState | null; // Persisted state from session storage
}

// Stage labels with required flag - asterisk (*) marks required steps in the UI
export interface StageLabelInfo {
  label: string;
  required: boolean;
}

const STAGE_LABELS: Record<string, StageLabelInfo> = {
  [WorkflowStage.LOGIN]: { label: "Logging in", required: true },
  [WorkflowStage.OTP_VERIFICATION]: { label: "2FA Verification", required: false },
  [WorkflowStage.DEALER_SELECTION]: { label: "Selecting Dealer", required: false },
  [WorkflowStage.FILL_CLAIM_FORM]: { label: "Filling Claim Form", required: true },
  [WorkflowStage.AWAIT_USER_SUBMIT]: { label: "Awaiting Submission", required: true },
};

// Initialize all stages as pending
function getInitialStages(): Record<string, StageState> {
  const stages: Record<string, StageState> = {};
  STAGE_ORDER.forEach((stage) => {
    stages[stage] = { status: "pending" };
  });
  return stages;
}

export default function App({ onRegisterMessageHandler, initialState }: AppProps) {
  // Track if this is the first render to avoid persisting initial state
  const isFirstRender = useRef(true);

  // Widget starts hidden and becomes visible when workflow starts
  // Use persisted state if available, otherwise use defaults
  const [state, setState] = useState<WorkflowState>(() => {
    if (initialState) {
      console.log("[DealerEdge Widget] Restoring persisted state");
      return initialState;
    }
    return {
      isVisible: false, // Hidden by default, shown when workflow starts
      isExpanded: true, // Start expanded when visible (user requirement)
      stages: getInitialStages(),
      inputRequired: false,
    };
  });

  // Persist state changes to session storage
  useEffect(() => {
    // Skip persisting on first render if we loaded from storage
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Only persist when workflow is active (visible)
    if (state.isVisible) {
      saveWidgetState(state);
    }
  }, [state]);

  // Handle stage events from background script
  const handleProgressEvent = useCallback((eventType: string, data: any) => {
    console.log("[DealerEdge Widget] Progress event:", eventType, data);

    setState((prev) => {
      const stageName = data.stage || "unknown";
      const newStages = { ...prev.stages };

      switch (eventType) {
        case "stageStarted":
          newStages[stageName] = {
            status: "in_progress",
            message: data.message,
          };
          return {
            ...prev,
            isVisible: true, // Show widget when stage starts
            stages: newStages,
            inputRequired: false,
          };

        case "stageCompleted":
          newStages[stageName] = { status: "completed", message: data.message };
          return {
            ...prev,
            stages: newStages,
            inputRequired: false,
          };

        case "stageFailed":
          newStages[stageName] = {
            status: "failed",
            message: data.error?.message || data.message,
          };
          return {
            ...prev,
            stages: newStages,
            inputRequired: false,
          };

        case "stageSkipped":
          newStages[stageName] = {
            status: "skipped",
            message: data.message || "Skipped",
          };
          return {
            ...prev,
            stages: newStages,
          };

        case "stageProgress":
          if (newStages[stageName]) {
            newStages[stageName] = {
              ...newStages[stageName],
              message: data.message,
            };
          }
          return { ...prev, stages: newStages };

        case "userInputRequired":
          return {
            ...prev,
            isExpanded: true, // Auto-expand when input is required
            inputRequired: true,
            inputMessage: data.message,
          };

        case "userInputCompleted":
          return {
            ...prev,
            inputRequired: false,
            inputMessage: undefined,
          };

        case "workflowStarted":
          return {
            ...prev,
            isVisible: true, // Show widget when workflow starts
            isExpanded: true, // Start expanded
            correlationId: data.correlationId,
            stages: getInitialStages(), // Reset stages for new workflow
          };

        case "workflowCompleted":
        case "workflowFailed":
        case "workflowCancelled":
          // Clear persisted state since workflow is done
          clearWidgetState();
          // Keep visible for a moment, then hide
          setTimeout(() => {
            setState((s) => ({
              ...s,
              isVisible: false,
              stages: getInitialStages(),
            }));
          }, 5000);
          return prev;

        default:
          return prev;
      }
    });
  }, []);

  // Register message handler with the main content script
  // This is called instead of browser.runtime.onMessage because
  // the browser API is not available inside the shadow DOM
  useEffect(() => {
    const messageHandler = (message: any) => {
      console.log("[DealerEdge Widget] Message received in React:", message);

      if (message.type === "PROGRESS_EVENT") {
        handleProgressEvent(message.eventType, message.data);
      }
    };

    onRegisterMessageHandler(messageHandler);
    console.log(
      "[DealerEdge Widget] Message handler registered with main context"
    );
  }, [onRegisterMessageHandler, handleProgressEvent]);

  // Toggle expand/collapse
  const handleToggleExpand = useCallback(() => {
    setState((prev) => ({ ...prev, isExpanded: !prev.isExpanded }));
  }, []);

  // Don't render if not visible
  if (!state.isVisible) {
    return null;
  }

  return (
    <FloatingWidget
      stages={state.stages}
      stageLabels={STAGE_LABELS}
      stageOrder={STAGE_ORDER}
      isExpanded={state.isExpanded}
      inputRequired={state.inputRequired}
      inputMessage={state.inputMessage}
      onToggleExpand={handleToggleExpand}
    />
  );
}
