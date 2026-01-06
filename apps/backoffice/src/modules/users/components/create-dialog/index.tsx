import { useState, useRef, KeyboardEvent, ChangeEvent } from "react";

import CloseIcon from "@mui/icons-material/Close";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Chip,
  CircularProgress,
  IconButton,
} from "@mui/material";

import { useCustomMutation, useNotification } from "@refinedev/core";

import { styles } from "./styles";

interface CreateDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const CreateDialog = ({
  open,
  onClose,
  onSuccess,
}: CreateDialogProps) => {
  const [inputValue, setInputValue] = useState("");
  const [emails, setEmails] = useState<string[]>([]);
  const [error, setError] = useState("");
  const { mutate, isLoading } = useCustomMutation();
  const { open: openNotification } = useNotification();

  // Horizontal drag-to-scroll for chips container
  const chipsContainerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  const handleChipsMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = chipsContainerRef.current;
    if (!container) return;
    isDraggingRef.current = true;
    startXRef.current = e.pageX - container.offsetLeft;
    scrollLeftRef.current = container.scrollLeft;
  };

  const endChipsDrag = () => {
    isDraggingRef.current = false;
  };

  const handleChipsMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = chipsContainerRef.current;
    if (!container || !isDraggingRef.current) return;
    e.preventDefault();
    const x = e.pageX - container.offsetLeft;
    const walk = x - startXRef.current;
    container.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleChipsTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const container = chipsContainerRef.current;
    if (!container) return;
    const touch = e.touches[0];
    isDraggingRef.current = true;
    startXRef.current = touch.pageX - container.offsetLeft;
    scrollLeftRef.current = container.scrollLeft;
  };

  const handleChipsTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const container = chipsContainerRef.current;
    if (!container || !isDraggingRef.current) return;
    const touch = e.touches[0];
    const x = touch.pageX - container.offsetLeft;
    const walk = x - startXRef.current;
    container.scrollLeft = scrollLeftRef.current - walk;
  };

  const addEmail = (value: string) => {
    const email = value.trim();
    if (!email) return;
    if (!emailRegex.test(email)) {
      setError(`"${email}" is not a valid email address.`);
      return;
    }
    if (emails.includes(email)) {
      setError(`"${email}" is already added.`);
      return;
    }
    setEmails((prev) => [...prev, email]);
    setInputValue("");
    setError("");
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    setError("");
  };

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (["Enter", ",", " "].includes(e.key)) {
      e.preventDefault();
      if (inputValue.trim()) {
        addEmail(inputValue);
      }
    } else if ((e.key === "Backspace" || e.key === "Delete") && !inputValue) {
      // Remove last chip if input is empty
      if (emails.length > 0) {
        setEmails((prev) => prev.slice(0, -1));
        setError("");
      }
    }
  };

  const handleDelete = (emailToDelete: string) => {
    setEmails((prev) => prev.filter((email) => email !== emailToDelete));
    setError("");
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const paste = e.clipboardData.getData("text");
    const split = paste
      .split(/[\s,]+/)
      .map((e) => e.trim())
      .filter(Boolean);
    let hasInvalid = false;
    split.forEach((email) => {
      if (!emailRegex.test(email)) {
        hasInvalid = true;
      } else if (!emails.includes(email)) {
        setEmails((prev) => [...prev, email]);
      }
    });
    if (hasInvalid) setError("One or more pasted emails are invalid.");
    setInputValue("");
  };

  const handleCreate = () => {
    if (inputValue.trim()) {
      addEmail(inputValue);
      return;
    }
    if (!emails.length) {
      setError("Please enter at least one valid email address.");
      return;
    }
    setError("");
    mutate(
      {
        url: "/users",
        method: "post",
        values: { emails },
      },
      {
        onSuccess: () => {
          openNotification?.({
            type: "success",
            message: `User invitation${emails.length > 1 ? "s" : ""} sent!`,
            description: `Invitation${emails.length > 1 ? "s" : ""} sent to: ${emails.join(", ")}`,
          });
          setEmails([]);
          setInputValue("");
          setError("");
          onSuccess?.();
          onClose();
        },
        onError: (error) => {
          setError(error.message || "An error occurred. Please try again.");
        },
      }
    );
  };

  const handleClose = () => {
    setEmails([]);
    setInputValue("");
    setError("");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{ sx: styles.dialog }}
    >
      <DialogTitle sx={styles.dialogTitle}>
        New user
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={styles.closeButton}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={styles.dialogContent}>
        <Typography sx={styles.helpText}>
          Enter one or more email addresses. Each will receive an invitation to
          create their DealerEdge account and access the platform.
        </Typography>
        <Box sx={styles.inputContainer}>
          {emails.length > 0 && (
            <Box
              ref={chipsContainerRef}
              sx={styles.chipsContainer}
              tabIndex={0}
              aria-label="email chips list"
              onMouseDown={handleChipsMouseDown}
              onMouseLeave={endChipsDrag}
              onMouseUp={endChipsDrag}
              onMouseMove={handleChipsMouseMove}
              onTouchStart={handleChipsTouchStart}
              onTouchEnd={endChipsDrag}
              onTouchCancel={endChipsDrag}
              onTouchMove={handleChipsTouchMove}
            >
              {emails.map((email) => (
                <Chip
                  key={email}
                  label={email}
                  onDelete={() => handleDelete(email)}
                  sx={styles.chip}
                />
              ))}
            </Box>
          )}
          <TextField
            size="small"
            variant="standard"
            placeholder={
              emails.length ? "Add more..." : "e.g. john@example.com"
            }
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleInputKeyDown}
            onPaste={handlePaste}
            InputProps={{ disableUnderline: true }}
            sx={styles.inputField}
            disabled={isLoading}
          />
        </Box>
        {error && (
          <Typography color="error" variant="body2" sx={{ mt: 0.5 }}>
            {error}
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={styles.dialogActions}>
        <Button onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={handleCreate} variant="contained" disabled={isLoading}>
          {isLoading ? <CircularProgress size={20} /> : "Send invites"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
