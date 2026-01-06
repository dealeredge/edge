import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Send as SendIcon } from "@mui/icons-material";
import { Box, Stack, Avatar, TextField, IconButton, CircularProgress, } from "@mui/material";
import { MentionList } from "./MentionList";
export const CommentInput = ({ value, onChange, onSubmit, creating, mentionUsers, mentionsLoading, showMentions, mentionQuery, onMentionSelect, onEscapeMentions, textFieldRef, placeholder = "Add a comment. Use @ to mention someone.", avatarSize = 32, minRows = 3, showAvatar = true, avatarLetter = "U", }) => {
    // Get cursor position for mention list positioning
    const getCursorPosition = () => {
        if (!textFieldRef.current)
            return undefined;
        // Find the actual textarea element inside the Material-UI TextField
        const textfield = textFieldRef.current;
        const textarea = textfield.querySelector("textarea");
        if (!textarea)
            return undefined;
        const cursorPos = textarea.selectionStart || 0;
        const textBeforeCursor = value.substring(0, cursorPos);
        const lastAtIndex = textBeforeCursor.lastIndexOf("@");
        if (lastAtIndex === -1)
            return undefined;
        // Get textarea position
        const rect = textarea.getBoundingClientRect();
        // For now, use a simple approach - position the dropdown below the textarea
        // This is more reliable than complex cursor positioning
        return {
            x: rect.left + 20, // Small offset from left edge
            y: rect.bottom + 5, // Just below the textarea
        };
    };
    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey && !showMentions) {
            e.preventDefault();
            onSubmit();
        }
        else if (e.key === "Escape" && showMentions) {
            e.preventDefault();
            onEscapeMentions?.();
        }
    };
    return (_jsxs(Stack, { direction: "row", spacing: 2, alignItems: "flex-start", sx: { mb: 1 }, children: [showAvatar && (_jsx(Avatar, { sx: {
                    width: 40,
                    height: 40,
                    fontSize: "14px",
                    fontWeight: 600,
                    bgcolor: "#00A1C0",
                }, children: avatarLetter })), _jsxs(Box, { sx: { flex: 1, position: "relative", pl: showAvatar ? 0 : 6 }, children: [_jsx(TextField, { ref: textFieldRef, fullWidth: true, multiline: true, minRows: minRows, placeholder: placeholder, value: value, onChange: (e) => onChange(e.target.value), onKeyDown: handleKeyDown, onSelect: (e) => {
                            // Handle cursor position changes to update mention detection
                            const target = e.target;
                            if (target.value && onChange) {
                                onChange(target.value);
                            }
                        }, onClick: (e) => {
                            // Handle click position changes to update mention detection
                            const target = e.target;
                            if (target.value && onChange) {
                                onChange(target.value);
                            }
                        }, disabled: creating, variant: "outlined", sx: {
                            "& .MuiOutlinedInput-root": {
                                borderRadius: "8px",
                                fontSize: "14px",
                                "& fieldset": {
                                    borderColor: (theme) => theme.palette.mode === "dark"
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
                        }, InputProps: {
                            endAdornment: creating ? (_jsx(CircularProgress, { size: 20 })) : value.trim() ? (_jsx(IconButton, { onClick: onSubmit, size: "small", sx: { color: "#00A1C0" }, children: _jsx(SendIcon, { fontSize: "small" }) })) : null,
                        } }), _jsx(MentionList, { open: showMentions, anchorEl: textFieldRef.current, mentionsLoading: mentionsLoading, mentionUsers: mentionUsers, mentionQuery: mentionQuery, onSelect: onMentionSelect, cursorPosition: showMentions ? getCursorPosition() : undefined })] })] }));
};
