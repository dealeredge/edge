import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Typography, Box, Chip, CircularProgress, IconButton, } from "@mui/material";
import { useCustomMutation, useNotification } from "@refinedev/core";
import { styles } from "./styles";
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const CreateDialog = ({ open, onClose, onSuccess, }) => {
    const [inputValue, setInputValue] = useState("");
    const [emails, setEmails] = useState([]);
    const [error, setError] = useState("");
    const { mutate, isLoading } = useCustomMutation();
    const { open: openNotification } = useNotification();
    // Horizontal drag-to-scroll for chips container
    const chipsContainerRef = useRef(null);
    const isDraggingRef = useRef(false);
    const startXRef = useRef(0);
    const scrollLeftRef = useRef(0);
    const handleChipsMouseDown = (e) => {
        const container = chipsContainerRef.current;
        if (!container)
            return;
        isDraggingRef.current = true;
        startXRef.current = e.pageX - container.offsetLeft;
        scrollLeftRef.current = container.scrollLeft;
    };
    const endChipsDrag = () => {
        isDraggingRef.current = false;
    };
    const handleChipsMouseMove = (e) => {
        const container = chipsContainerRef.current;
        if (!container || !isDraggingRef.current)
            return;
        e.preventDefault();
        const x = e.pageX - container.offsetLeft;
        const walk = x - startXRef.current;
        container.scrollLeft = scrollLeftRef.current - walk;
    };
    const handleChipsTouchStart = (e) => {
        const container = chipsContainerRef.current;
        if (!container)
            return;
        const touch = e.touches[0];
        isDraggingRef.current = true;
        startXRef.current = touch.pageX - container.offsetLeft;
        scrollLeftRef.current = container.scrollLeft;
    };
    const handleChipsTouchMove = (e) => {
        const container = chipsContainerRef.current;
        if (!container || !isDraggingRef.current)
            return;
        const touch = e.touches[0];
        const x = touch.pageX - container.offsetLeft;
        const walk = x - startXRef.current;
        container.scrollLeft = scrollLeftRef.current - walk;
    };
    const addEmail = (value) => {
        const email = value.trim();
        if (!email)
            return;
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
    const handleInputChange = (e) => {
        setInputValue(e.target.value);
        setError("");
    };
    const handleInputKeyDown = (e) => {
        if (["Enter", ",", " "].includes(e.key)) {
            e.preventDefault();
            if (inputValue.trim()) {
                addEmail(inputValue);
            }
        }
        else if ((e.key === "Backspace" || e.key === "Delete") && !inputValue) {
            // Remove last chip if input is empty
            if (emails.length > 0) {
                setEmails((prev) => prev.slice(0, -1));
                setError("");
            }
        }
    };
    const handleDelete = (emailToDelete) => {
        setEmails((prev) => prev.filter((email) => email !== emailToDelete));
        setError("");
    };
    const handlePaste = (e) => {
        const paste = e.clipboardData.getData("text");
        const split = paste
            .split(/[\s,]+/)
            .map((e) => e.trim())
            .filter(Boolean);
        let hasInvalid = false;
        split.forEach((email) => {
            if (!emailRegex.test(email)) {
                hasInvalid = true;
            }
            else if (!emails.includes(email)) {
                setEmails((prev) => [...prev, email]);
            }
        });
        if (hasInvalid)
            setError("One or more pasted emails are invalid.");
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
        mutate({
            url: "/users",
            method: "post",
            values: { emails },
        }, {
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
        });
    };
    const handleClose = () => {
        setEmails([]);
        setInputValue("");
        setError("");
        onClose();
    };
    return (_jsxs(Dialog, { open: open, onClose: handleClose, maxWidth: "xs", fullWidth: true, PaperProps: { sx: styles.dialog }, children: [_jsxs(DialogTitle, { sx: styles.dialogTitle, children: ["New user", _jsx(IconButton, { "aria-label": "close", onClick: handleClose, sx: styles.closeButton, children: _jsx(CloseIcon, {}) })] }), _jsxs(DialogContent, { sx: styles.dialogContent, children: [_jsx(Typography, { sx: styles.helpText, children: "Enter one or more email addresses. Each will receive an invitation to create their DealerEdge account and access the platform." }), _jsxs(Box, { sx: styles.inputContainer, children: [emails.length > 0 && (_jsx(Box, { ref: chipsContainerRef, sx: styles.chipsContainer, tabIndex: 0, "aria-label": "email chips list", onMouseDown: handleChipsMouseDown, onMouseLeave: endChipsDrag, onMouseUp: endChipsDrag, onMouseMove: handleChipsMouseMove, onTouchStart: handleChipsTouchStart, onTouchEnd: endChipsDrag, onTouchCancel: endChipsDrag, onTouchMove: handleChipsTouchMove, children: emails.map((email) => (_jsx(Chip, { label: email, onDelete: () => handleDelete(email), sx: styles.chip }, email))) })), _jsx(TextField, { size: "small", variant: "standard", placeholder: emails.length ? "Add more..." : "e.g. john@example.com", value: inputValue, onChange: handleInputChange, onKeyDown: handleInputKeyDown, onPaste: handlePaste, InputProps: { disableUnderline: true }, sx: styles.inputField, disabled: isLoading })] }), error && (_jsx(Typography, { color: "error", variant: "body2", sx: { mt: 0.5 }, children: error }))] }), _jsxs(DialogActions, { sx: styles.dialogActions, children: [_jsx(Button, { onClick: handleClose, disabled: isLoading, children: "Cancel" }), _jsx(Button, { onClick: handleCreate, variant: "contained", disabled: isLoading, children: isLoading ? _jsx(CircularProgress, { size: 20 }) : "Send invites" })] })] }));
};
