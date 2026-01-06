import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";

import { NotificationProvider } from "@refinedev/core";

import { UndoableNotification } from "./notification";

import { toast } from "react-toastify";

const NotificationContent = ({
  type,
  message,
}: {
  type: "success" | "error" | "info" | "warning";
  message: string;
}) => {
  return (
    <Box sx={{ width: "100%", minWidth: "300px" }}>
      <Alert
        variant="standard"
        severity={type}
        sx={{
          width: "100%",
          "& .MuiAlert-message": {
            width: "100%",
            textAlign: "right",
          },
          "& .MuiAlert-icon": {
            padding: "7px 0",
          },
        }}
      >
        {message}
      </Alert>
    </Box>
  );
};

export const toastNotificationProvider: NotificationProvider = {
  open: ({ message, key, type, cancelMutation, undoableTimeout }) => {
    const toastType = type === "progress" ? "info" : type;
    const toastId = key || String(Date.now());

    if (type === "progress") {
      if (toast.isActive(toastId)) {
        toast.update(toastId, {
          progress: undoableTimeout && (undoableTimeout / 10) * 2,
          render: (
            <UndoableNotification
              message={message}
              cancelMutation={cancelMutation}
            />
          ),
          type: "default",
          className: "progress-toast",
          position: "bottom-right",
        });
      } else {
        toast(
          <UndoableNotification
            message={message}
            cancelMutation={cancelMutation}
          />,
          {
            toastId,
            updateId: toastId,
            closeOnClick: false,
            closeButton: false,
            autoClose: false,
            progress: undoableTimeout && (undoableTimeout / 10) * 2,
            className: "progress-toast",
            position: "bottom-right",
          }
        );
      }
    } else {
      const content = (
        <NotificationContent type={toastType} message={message} />
      );

      if (toast.isActive(toastId)) {
        toast.update(toastId, {
          render: content,
          type: toastType,
          className: `${toastType}-toast`,
          position: "bottom-right",
        });
      } else {
        toast(content, {
          toastId,
          type: toastType,
          position: "bottom-right",
          autoClose: 3000,
          hideProgressBar: true,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          className: `${toastType}-toast`,
        });
      }
    }
  },
  close: (key) => {
    if (key) {
      toast.dismiss(key);
    }
  },
};
