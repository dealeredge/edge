import { useMemo } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Fab from "@mui/material/Fab";
import Alert from "@mui/material/Alert";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import WarningIcon from "@mui/icons-material/Warning";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import { WorkflowStage } from "../../types";
import type { StageState, StageLabelInfo } from "../App";
import StageItem from "./StageItem";
import { colors } from "../theme";

interface FloatingWidgetProps {
  stages: Record<string, StageState>;
  stageLabels: Record<string, StageLabelInfo>;
  stageOrder: WorkflowStage[];
  isExpanded: boolean;
  inputRequired: boolean;
  inputMessage?: string;
  onToggleExpand: () => void;
}

export default function FloatingWidget({
  stages,
  stageLabels,
  stageOrder,
  isExpanded,
  inputRequired,
  inputMessage,
  onToggleExpand,
}: FloatingWidgetProps) {
  // Calculate progress stats (completed and skipped both count as done)
  const { completedCount, totalCount, currentStage, hasError, allComplete } =
    useMemo(() => {
      const stageEntries = Object.entries(stages);
      const done = stageEntries.filter(
        ([_, s]) => s.status === "completed" || s.status === "skipped"
      ).length;
      const total = stageOrder.length;
      const inProgress = stageEntries.find(
        ([_, s]) => s.status === "in_progress"
      );
      const failed = stageEntries.some(([_, s]) => s.status === "failed");
      const allDone =
        stageEntries.length > 0 &&
        stageEntries.every(([_, s]) => s.status === "completed" || s.status === "skipped");

      return {
        completedCount: done,
        totalCount: total,
        currentStage: inProgress ? inProgress[0] : null,
        hasError: failed,
        allComplete: allDone,
      };
    }, [stages, stageOrder]);

  // Calculate progress percentage
  const progressPercentage =
    totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  // Get status icon and color
  const getStatusInfo = useMemo(() => {
    if (hasError) {
      return {
        icon: <ErrorIcon sx={{ color: "white", fontSize: 24 }} />,
        color: colors.status.failed.main,
      };
    }
    if (allComplete) {
      return {
        icon: <CheckCircleIcon sx={{ color: "white", fontSize: 24 }} />,
        color: colors.status.completed.main,
      };
    }
    if (inputRequired) {
      return {
        icon: <WarningIcon sx={{ color: "white", fontSize: 24 }} />,
        color: colors.status.warning.main,
      };
    }
    return {
      icon: (
        <AutorenewIcon
          sx={{
            color: "white",
            fontSize: 24,
            animation: "spin 1s linear infinite",
            "@keyframes spin": {
              "0%": { transform: "rotate(0deg)" },
              "100%": { transform: "rotate(360deg)" },
            },
          }}
        />
      ),
      color: colors.primary,
    };
  }, [hasError, allComplete, inputRequired]);

  // Get current stage label for display
  const currentStageLabel = currentStage
    ? stageLabels[currentStage]?.label || "Processing..."
    : allComplete
    ? "Complete"
    : hasError
    ? "Error"
    : "Processing...";

  // Collapsed state - Extended FAB with step name and progress
  if (!isExpanded) {
    return (
      <Box
        sx={{
          position: "fixed",
          bottom: 20,
          right: 20,
          zIndex: 2147483647,
        }}
      >
        <Fab
          variant="extended"
          onClick={onToggleExpand}
          sx={{
            height: 48,
            borderRadius: 24,
            px: 2,
            gap: 1.5,
            backgroundColor: getStatusInfo.color,
            "&:hover": {
              backgroundColor: getStatusInfo.color,
              filter: "brightness(0.9)",
            },
            boxShadow: `0 4px 20px ${getStatusInfo.color}40`,
            animation: inputRequired
              ? "pulse 1.5s ease-in-out infinite"
              : "none",
            "@keyframes pulse": {
              "0%, 100%": { boxShadow: `0 4px 20px ${getStatusInfo.color}40` },
              "50%": {
                boxShadow: `0 4px 30px ${colors.status.warning.main}80`,
              },
            },
          }}
        >
          {getStatusInfo.icon}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              minWidth: 80,
            }}
          >
            <Typography
              sx={{
                color: "white",
                fontSize: "0.75rem",
                fontWeight: 600,
                lineHeight: 1.2,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: 120,
              }}
            >
              {currentStageLabel}
            </Typography>
            <Typography
              sx={{
                color: "white",
                fontSize: "0.625rem",
                fontWeight: 500,
                opacity: 0.9,
                lineHeight: 1,
              }}
            >
              {completedCount}/{totalCount}
            </Typography>
          </Box>
        </Fab>
      </Box>
    );
  }

  // Expanded state - Card
  return (
    <Box
      sx={{
        position: "fixed",
        bottom: 20,
        right: 20,
        zIndex: 2147483647,
      }}
    >
      <Card
        sx={{
          width: 280,
          maxHeight: 480,
          overflow: "hidden",
          animation: "expand 0.2s ease-out",
          "@keyframes expand": {
            from: {
              opacity: 0,
              transform: "scale(0.9) translateY(10px)",
            },
            to: {
              opacity: 1,
              transform: "scale(1) translateY(0)",
            },
          },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            backgroundColor: colors.primary,
            color: "white",
            padding: "12px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box>
            <Typography
              variant="h6"
              sx={{ fontSize: "0.875rem", fontWeight: 600, lineHeight: 1.2 }}
            >
              DealerEdge Assistant
            </Typography>
            <Typography
              variant="body2"
              sx={{ fontSize: "0.75rem", opacity: 0.9, mt: 0.25 }}
            >
              {currentStage
                ? stageLabels[currentStage]?.label || "Processing..."
                : "Processing..."}
            </Typography>
          </Box>
          <IconButton
            onClick={onToggleExpand}
            size="small"
            sx={{
              color: "white",
              backgroundColor: "rgba(255, 255, 255, 0.2)",
              "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.3)",
              },
            }}
          >
            <KeyboardArrowDownIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* Input Required Banner */}
        {inputRequired && (
          <Alert
            severity="warning"
            sx={{
              margin: "12px",
              borderRadius: 1,
              "& .MuiAlert-message": {
                fontSize: "0.8125rem",
              },
            }}
          >
            {inputMessage || "User input required"}
          </Alert>
        )}

        {/* Body */}
        <Box sx={{ padding: "12px 0" }}>
          {/* Progress Header */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 1,
              px: 2,
            }}
          >
            <Typography variant="body2" sx={{ color: colors.text.secondary }}>
              Progress
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                color: hasError ? colors.status.failed.main : colors.primary,
              }}
            >
              {completedCount}/{totalCount} steps
            </Typography>
          </Box>

          {/* Progress Bar */}
          <LinearProgress
            variant="determinate"
            value={progressPercentage}
            sx={{
              mb: 2,
              mx: 2,
              backgroundColor: "#e5e7eb",
              "& .MuiLinearProgress-bar": {
                backgroundColor: hasError
                  ? colors.status.failed.main
                  : colors.primary,
              },
            }}
          />

          {/* Stage List */}
          <Box
            sx={{
              maxHeight: 280,
              overflowY: "auto",
              pl: 2,
              pr: 1,
              "&::-webkit-scrollbar": {
                width: 6,
              },
              "&::-webkit-scrollbar-track": {
                backgroundColor: "#f3f4f6",
                borderRadius: 3,
              },
              "&::-webkit-scrollbar-thumb": {
                backgroundColor: "#d1d5db",
                borderRadius: 3,
                "&:hover": {
                  backgroundColor: "#9ca3af",
                },
              },
            }}
          >
            {stageOrder.map((stage) => (
              <StageItem
                key={stage}
                stage={stage}
                label={stageLabels[stage]?.label || stage}
                required={stageLabels[stage]?.required ?? false}
                state={stages[stage] || { status: "pending" }}
              />
            ))}
          </Box>
        </Box>

        {/* Footer */}
        <Box
          sx={{
            padding: "8px 16px",
            backgroundColor: colors.background.default,
            borderTop: "1px solid #e5e7eb",
            textAlign: "center",
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: colors.text.secondary,
              fontSize: "0.6875rem",
            }}
          >
            Click outside to minimize
          </Typography>
        </Box>
      </Card>
    </Box>
  );
}
