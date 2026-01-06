import React from "react";

import { Send as SendIcon } from "@mui/icons-material";
import {
  Box,
  Stack,
  Avatar,
  TextField,
  IconButton,
  CircularProgress,
} from "@mui/material";

import { MentionList } from "./MentionList";

import { MentionUser } from "@/types";

interface CommentInputProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  creating: boolean;
  mentionUsers: MentionUser[];
  mentionsLoading: boolean;
  showMentions: boolean;
  mentionQuery: string;
  onMentionSelect: (user: MentionUser) => void;
  onEscapeMentions?: () => void;
  textFieldRef: React.RefObject<HTMLInputElement>;
  placeholder?: string;
  avatarSize?: number;
  minRows?: number;
  showAvatar?: boolean;
  avatarLetter?: string;
}

export const CommentInput: React.FC<CommentInputProps> = ({
  value,
  onChange,
  onSubmit,
  creating,
  mentionUsers,
  mentionsLoading,
  showMentions,
  mentionQuery,
  onMentionSelect,
  onEscapeMentions,
  textFieldRef,
  placeholder = "Add a comment. Use @ to mention someone.",
  avatarSize = 32,
  minRows = 3,
  showAvatar = true,
  avatarLetter = "U",
}) => {
  // Get cursor position for mention list positioning
  const getCursorPosition = (): { x: number; y: number } | undefined => {
    if (!textFieldRef.current) return undefined;

    // Find the actual textarea element inside the Material-UI TextField
    const textfield = textFieldRef.current;
    const textarea = textfield.querySelector("textarea") as HTMLTextAreaElement;

    if (!textarea) return undefined;

    const cursorPos = textarea.selectionStart || 0;
    const textBeforeCursor = value.substring(0, cursorPos);
    const lastAtIndex = textBeforeCursor.lastIndexOf("@");

    if (lastAtIndex === -1) return undefined;

    // Get textarea position
    const rect = textarea.getBoundingClientRect();

    // For now, use a simple approach - position the dropdown below the textarea
    // This is more reliable than complex cursor positioning
    return {
      x: rect.left + 20, // Small offset from left edge
      y: rect.bottom + 5, // Just below the textarea
    };
  };
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !showMentions) {
      e.preventDefault();
      onSubmit();
    } else if (e.key === "Escape" && showMentions) {
      e.preventDefault();
      onEscapeMentions?.();
    }
  };

  return (
    <Stack direction="row" spacing={2} alignItems="flex-start" sx={{ mb: 1 }}>
      {showAvatar && (
        <Avatar
          sx={{
            width: 40,
            height: 40,
            fontSize: "14px",
            fontWeight: 600,
            bgcolor: "#00A1C0",
          }}
        >
          {avatarLetter}
        </Avatar>
      )}
      <Box sx={{ flex: 1, position: "relative", pl: showAvatar ? 0 : 6 }}>
        <TextField
          ref={textFieldRef}
          fullWidth
          multiline
          minRows={minRows}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onSelect={(e) => {
            // Handle cursor position changes to update mention detection
            const target = e.target as HTMLInputElement;
            if (target.value && onChange) {
              onChange(target.value);
            }
          }}
          onClick={(e) => {
            // Handle click position changes to update mention detection
            const target = e.target as HTMLInputElement;
            if (target.value && onChange) {
              onChange(target.value);
            }
          }}
          disabled={creating}
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: "8px",
              fontSize: "14px",
              "& fieldset": {
                borderColor: (theme) =>
                  theme.palette.mode === "dark"
                    ? "rgba(255, 255, 255, 0.23)"
                    : "rgba(0, 0, 0, 0.23)",
              },
              "&:hover fieldset": {
                borderColor: "#00A1C0",
              },
              "&.Mui-focused fieldset": {
                borderColor: "#00A1C0",
                borderWidth: "2px",
              },
            },
          }}
          InputProps={{
            endAdornment: creating ? (
              <CircularProgress size={20} />
            ) : value.trim() ? (
              <IconButton
                onClick={onSubmit}
                size="small"
                sx={{ color: "#00A1C0" }}
              >
                <SendIcon fontSize="small" />
              </IconButton>
            ) : null,
          }}
        />
        <MentionList
          open={showMentions}
          anchorEl={textFieldRef.current}
          mentionsLoading={mentionsLoading}
          mentionUsers={mentionUsers}
          mentionQuery={mentionQuery}
          onSelect={onMentionSelect}
          cursorPosition={showMentions ? getCursorPosition() : undefined}
        />
      </Box>
    </Stack>
  );
};
