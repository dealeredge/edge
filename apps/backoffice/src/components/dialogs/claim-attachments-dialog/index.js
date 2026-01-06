import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useState, useEffect } from "react";
import { Close as CloseIcon, AttachFile as AttachFileIcon, Download as DownloadIcon, Visibility as VisibilityIcon, Description as DescriptionIcon, Image as ImageIcon, PictureAsPdf as PdfIcon, MoreVert as MoreVertIcon, Delete as DeleteIcon, } from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, IconButton, List, ListItem, ListItemIcon, ListItemText, ListItemSecondaryAction, Chip, Menu, MenuItem, } from "@mui/material";
import { useCustom, useCustomMutation, useNotification } from "@refinedev/core";
import { AttachmentDropzone, } from "@/components/attachment-dropzone";
import { TOKEN_KEY } from "@/providers/auth-provider";
export const ClaimAttachmentsDialog = ({ open, onClose, claimId, claimNumber, }) => {
    const [attachments, setAttachments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [menuAnchorEl, setMenuAnchorEl] = useState(null);
    const [selectedAttachment, setSelectedAttachment] = useState(null);
    const { open: openNotification } = useNotification();
    const { mutate: deleteAttachment, isLoading: isDeleting } = useCustomMutation();
    const { refetch: fetchAttachments } = useCustom({
        url: `/claims/${claimId}/attachments`,
        method: "get",
        queryOptions: {
            enabled: false,
        },
    });
    useEffect(() => {
        if (open && claimId) {
            loadAttachments();
        }
    }, [open, claimId]);
    useEffect(() => {
        const handleAttachmentsUploaded = () => {
            loadAttachments();
        };
        window.addEventListener("attachments-uploaded", handleAttachmentsUploaded);
        return () => window.removeEventListener("attachments-uploaded", handleAttachmentsUploaded);
    }, []);
    const loadAttachments = async () => {
        try {
            setLoading(true);
            const response = await fetchAttachments();
            if (response.data?.data) {
                const formattedAttachments = response.data.data.map((att) => ({
                    ...att,
                    uploaded: true,
                }));
                setAttachments(formattedAttachments);
            }
        }
        catch (error) {
            openNotification({
                type: "error",
                message: "Load Failed",
                description: error.message || "Failed to load attachments",
            });
        }
        finally {
            setLoading(false);
        }
    };
    const handleAttachmentsChange = (newAttachments) => {
        setAttachments(newAttachments);
    };
    const handleMenuOpen = (event, attachment) => {
        setMenuAnchorEl(event.currentTarget);
        setSelectedAttachment(attachment);
    };
    const handleMenuClose = () => {
        setMenuAnchorEl(null);
        setSelectedAttachment(null);
    };
    const handlePreview = async () => {
        if (selectedAttachment?.id) {
            try {
                // Get secure download URL from the API
                const response = await fetch(`${import.meta.env.VITE_API_URL}/claims/${claimId}/attachments/${selectedAttachment.id}/download`, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
                    },
                });
                if (response.ok) {
                    const data = await response.json();
                    window.open(data.url, "_blank");
                }
                else {
                    openNotification({
                        type: "error",
                        message: "Preview Failed",
                        description: "Failed to generate secure download URL",
                    });
                }
            }
            catch (error) {
                openNotification({
                    type: "error",
                    message: "Preview Failed",
                    description: "Failed to preview file",
                });
            }
        }
        handleMenuClose();
    };
    const handleDownload = async () => {
        if (selectedAttachment?.id) {
            try {
                // Get secure download URL from the API
                const response = await fetch(`${import.meta.env.VITE_API_URL}/claims/${claimId}/attachments/${selectedAttachment.id}/download`, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
                    },
                });
                if (response.ok) {
                    const data = await response.json();
                    const link = document.createElement("a");
                    link.href = data.url;
                    link.download = selectedAttachment.displayName;
                    link.target = "_blank";
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                }
                else {
                    openNotification({
                        type: "error",
                        message: "Download Failed",
                        description: "Failed to generate secure download URL",
                    });
                }
            }
            catch (error) {
                openNotification({
                    type: "error",
                    message: "Download Failed",
                    description: "Failed to download file",
                });
            }
        }
        handleMenuClose();
    };
    const handleRemove = () => {
        if (selectedAttachment && selectedAttachment.id) {
            deleteAttachment({
                url: `/claims/${claimId}/attachments/${selectedAttachment.id}`,
                method: "delete",
            }, {
                onSuccess: () => {
                    // Remove from local state
                    const updatedAttachments = attachments.filter((att) => att.id !== selectedAttachment.id);
                    setAttachments(updatedAttachments);
                    openNotification({
                        type: "success",
                        message: "File Removed",
                        description: `${selectedAttachment.displayName} has been removed`,
                    });
                },
                onError: (error) => {
                    openNotification({
                        type: "error",
                        message: "Delete Failed",
                        description: `Failed to remove ${selectedAttachment.displayName}: ${error.message || "Unknown error"}`,
                    });
                },
            });
        }
        handleMenuClose();
    };
    const getFileIcon = (mimeType) => {
        if (mimeType.startsWith("image/")) {
            return _jsx(ImageIcon, { color: "primary" });
        }
        else if (mimeType === "application/pdf") {
            return _jsx(PdfIcon, { color: "error" });
        }
        else {
            return _jsx(DescriptionIcon, { color: "action" });
        }
    };
    const formatFileSize = (bytes) => {
        if (bytes === 0)
            return "0 Bytes";
        const k = 1024;
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };
    const hasUnsavedFiles = attachments.some((att) => !att.uploaded && !att.error);
    const handleSave = () => {
        // Close the dialog - all files are uploaded automatically
        onClose();
    };
    const handleCancel = () => {
        onClose();
    };
    return (_jsxs(Dialog, { open: open, onClose: onClose, maxWidth: "sm", fullWidth: true, PaperProps: {
            sx: {
                borderRadius: 1,
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
            },
        }, children: [_jsxs(DialogTitle, { sx: {
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    pb: 1.5,
                    px: 2,
                }, children: [_jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1.5 }, children: [_jsx(AttachFileIcon, { color: "primary", sx: { fontSize: 24 } }), _jsx(Typography, { variant: "h6", component: "span", children: "Manage Attachments" })] }), _jsx(IconButton, { "aria-label": "close", onClick: onClose, sx: {
                            color: "text.secondary",
                            "&:hover": {
                                color: "text.primary",
                            },
                        }, children: _jsx(CloseIcon, {}) })] }), _jsxs(DialogContent, { sx: { px: 2, py: 2 }, children: [_jsxs(Typography, { variant: "body1", sx: { mb: 3, fontSize: "1rem", lineHeight: 1.6 }, children: ["Upload and manage files for", " ", claimNumber && (_jsxs(_Fragment, { children: ["claim ", _jsxs("strong", { children: ["RO #", claimNumber] }), ".", " "] })), "Supported formats: PDF, DOC, DOCX, TXT, and images (JPG, PNG, GIF, WEBP)."] }), _jsx(Box, { sx: { mb: 3 }, children: _jsx(AttachmentDropzone, { claimId: claimId, attachments: attachments, onAttachmentsChange: handleAttachmentsChange, maxFiles: 20 }) }), attachments.some((att) => !att.uploaded && !att.error) && (_jsxs(Box, { sx: { mb: 3 }, children: [_jsxs(Typography, { variant: "subtitle1", sx: { mb: 1, fontWeight: 600 }, children: ["Uploading (", attachments.filter((att) => !att.uploaded && !att.error).length, ")"] }), _jsx(List, { sx: {
                                    bgcolor: "background.paper",
                                    borderRadius: 1,
                                    border: "1px solid",
                                    borderColor: "divider",
                                    maxHeight: 200,
                                    overflow: "auto",
                                }, children: attachments
                                    .filter((att) => !att.uploaded && !att.error)
                                    .map((attachment, index, filteredAttachments) => (_jsxs(React.Fragment, { children: [_jsxs(ListItem, { children: [_jsx(ListItemIcon, { children: getFileIcon(attachment.mimeType) }), _jsx(ListItemText, { primary: _jsxs(Box, { sx: {
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: 1,
                                                        }, children: [_jsx(Typography, { variant: "subtitle2", sx: {
                                                                    overflow: "hidden",
                                                                    textOverflow: "ellipsis",
                                                                    whiteSpace: "nowrap",
                                                                    minWidth: 0,
                                                                    flex: 1,
                                                                }, children: attachment.displayName }), _jsx(Chip, { label: "Uploading...", size: "small", color: "info", icon: _jsx(Box, { sx: {
                                                                        fontSize: 12,
                                                                        animation: "spin 1s linear infinite",
                                                                        "@keyframes spin": {
                                                                            "0%": { transform: "rotate(0deg)" },
                                                                            "100%": { transform: "rotate(360deg)" },
                                                                        },
                                                                    }, children: "\u27F3" }) })] }), secondary: _jsx(Typography, { variant: "body2", color: "text.secondary", children: formatFileSize(attachment.size) }) })] }), index < filteredAttachments.length - 1 && (_jsx(Box, { sx: {
                                                borderBottom: "1px solid",
                                                borderColor: "divider",
                                                mx: 2,
                                            } }))] }, attachment.id))) })] })), attachments.some((att) => att.uploaded) && (_jsxs(Box, { sx: { mt: 2 }, children: [_jsxs(Typography, { variant: "subtitle1", sx: { mb: 1, fontWeight: 600 }, children: ["Files (", attachments.filter((att) => att.uploaded).length, ")"] }), _jsx(List, { sx: {
                                    bgcolor: "background.paper",
                                    borderRadius: 1,
                                    border: "1px solid",
                                    borderColor: "divider",
                                    maxHeight: 300,
                                    overflow: "auto",
                                }, children: attachments
                                    .filter((att) => att.uploaded)
                                    .reverse()
                                    .map((attachment, index, filteredAttachments) => (_jsxs(React.Fragment, { children: [_jsxs(ListItem, { children: [_jsx(ListItemIcon, { children: getFileIcon(attachment.mimeType) }), _jsx(ListItemText, { primary: _jsx(Typography, { variant: "subtitle2", sx: {
                                                            overflow: "hidden",
                                                            textOverflow: "ellipsis",
                                                            whiteSpace: "nowrap",
                                                            minWidth: 0,
                                                        }, children: attachment.displayName }), secondary: _jsx(Typography, { variant: "body2", color: "text.secondary", children: formatFileSize(attachment.size) }) }), _jsx(ListItemSecondaryAction, { children: _jsx(IconButton, { size: "small", onClick: (event) => handleMenuOpen(event, attachment), children: _jsx(MoreVertIcon, {}) }) })] }), index < filteredAttachments.length - 1 && (_jsx(Box, { sx: {
                                                borderBottom: "1px solid",
                                                borderColor: "divider",
                                                mx: 2,
                                            } }))] }, attachment.id))) })] }))] }), _jsxs(DialogActions, { sx: {
                    px: 2,
                    py: 1.5,
                    gap: 1,
                    justifyContent: "flex-end",
                }, children: [_jsx(Button, { onClick: handleCancel, color: "inherit", children: "Cancel" }), _jsx(Button, { variant: "contained", onClick: handleSave, startIcon: _jsx(AttachFileIcon, {}), disabled: hasUnsavedFiles, children: hasUnsavedFiles ? "Uploading..." : "Done" })] }), _jsxs(Menu, { anchorEl: menuAnchorEl, open: Boolean(menuAnchorEl), onClose: handleMenuClose, anchorOrigin: {
                    vertical: "bottom",
                    horizontal: "right",
                }, transformOrigin: {
                    vertical: "top",
                    horizontal: "right",
                }, children: [_jsxs(MenuItem, { onClick: handlePreview, children: [_jsx(VisibilityIcon, { sx: { mr: 1 } }), "Preview"] }), _jsxs(MenuItem, { onClick: handleDownload, children: [_jsx(DownloadIcon, { sx: { mr: 1 } }), "Download"] }), _jsxs(MenuItem, { onClick: handleRemove, disabled: isDeleting, children: [_jsx(DeleteIcon, { sx: { mr: 1 } }), isDeleting ? "Removing..." : "Remove"] })] })] }));
};
