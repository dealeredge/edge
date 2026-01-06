import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from "react";
import { AttachFile as AttachFileIcon, Download as DownloadIcon, Visibility as VisibilityIcon, Description as DescriptionIcon, Image as ImageIcon, PictureAsPdf as PdfIcon, MoreVert as MoreVertIcon, } from "@mui/icons-material";
import { Box, Typography, Paper, List, ListItem, ListItemIcon, ListItemText, ListItemSecondaryAction, IconButton, Menu, MenuItem, } from "@mui/material";
export const AttachmentsTab = ({ claim }) => {
    // Get attachments directly from claim object
    const attachments = Array.isArray(claim?.attachments)
        ? claim.attachments
        : [];
    const [menuAnchorEl, setMenuAnchorEl] = useState(null);
    const [selectedAttachment, setSelectedAttachment] = useState(null);
    const handleMenuOpen = (event, attachment) => {
        setMenuAnchorEl(event.currentTarget);
        setSelectedAttachment(attachment);
    };
    const handleMenuClose = () => {
        setMenuAnchorEl(null);
        setSelectedAttachment(null);
    };
    const handleDownload = () => {
        if (selectedAttachment?.url) {
            const link = document.createElement("a");
            link.href = selectedAttachment.url;
            link.download = selectedAttachment.displayName;
            link.target = "_blank";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
        handleMenuClose();
    };
    const handlePreview = () => {
        if (selectedAttachment?.url) {
            window.open(selectedAttachment.url, "_blank");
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
    return (_jsxs(Box, { children: [attachments.length === 0 ? (_jsxs(Paper, { sx: { p: 4, textAlign: "center", boxShadow: "none" }, children: [_jsx(AttachFileIcon, { sx: { fontSize: 64, color: "grey.400", mb: 2 } }), _jsx(Typography, { variant: "h6", gutterBottom: true, children: "No attachments yet" }), _jsx(Typography, { variant: "body2", color: "text.secondary", children: "No files have been attached to this claim" })] })) : (_jsxs(Box, { children: [_jsxs(Typography, { variant: "subtitle1", sx: { mb: 1, fontWeight: 600 }, children: ["Files (", attachments.length, ")"] }), _jsx(List, { sx: {
                            bgcolor: "background.paper",
                            borderRadius: 1,
                            border: "1px solid",
                            borderColor: "divider",
                            maxHeight: 400,
                            overflow: "auto",
                        }, children: attachments.map((attachment, index) => (_jsxs(React.Fragment, { children: [_jsxs(ListItem, { children: [_jsx(ListItemIcon, { children: getFileIcon(attachment.mimeType) }), _jsx(ListItemText, { primary: _jsx(Typography, { variant: "subtitle2", sx: {
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis",
                                                    whiteSpace: "nowrap",
                                                    minWidth: 0,
                                                }, children: attachment.displayName }), secondary: _jsxs(Typography, { variant: "body2", color: "text.secondary", children: [formatFileSize(attachment.size), attachment.uploadedAt &&
                                                        ` • Uploaded ${formatDate(attachment.uploadedAt)}`] }) }), _jsx(ListItemSecondaryAction, { children: _jsx(IconButton, { size: "small", onClick: (event) => handleMenuOpen(event, attachment), children: _jsx(MoreVertIcon, {}) }) })] }), index < attachments.length - 1 && (_jsx(Box, { sx: {
                                        borderBottom: "1px solid",
                                        borderColor: "divider",
                                        mx: 2,
                                    } }))] }, attachment.id))) })] })), _jsxs(Menu, { anchorEl: menuAnchorEl, open: Boolean(menuAnchorEl), onClose: handleMenuClose, anchorOrigin: {
                    vertical: "bottom",
                    horizontal: "right",
                }, transformOrigin: {
                    vertical: "top",
                    horizontal: "right",
                }, children: [_jsxs(MenuItem, { onClick: handlePreview, children: [_jsx(VisibilityIcon, { sx: { mr: 1 } }), "Preview"] }), _jsxs(MenuItem, { onClick: handleDownload, children: [_jsx(DownloadIcon, { sx: { mr: 1 } }), "Download"] })] })] }));
};
