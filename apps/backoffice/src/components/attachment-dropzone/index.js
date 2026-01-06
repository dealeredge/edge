import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { useCallback } from "react";
import { Box, Paper, Typography } from "@mui/material";
import { useCustomMutation, useNotification } from "@refinedev/core";
import { useDropzone } from "react-dropzone";
export const AttachmentDropzone = ({ claimId, attachments, onAttachmentsChange, maxFiles = 10, maxFileSize = 10 * 1024 * 1024, // 10MB
acceptedFileTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
], disabled = false, }) => {
    const { open: openNotification } = useNotification();
    const { mutate: uploadDocument } = useCustomMutation();
    const { mutate: uploadImages } = useCustomMutation();
    const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
        if (rejectedFiles.length > 0) {
            const errorMessages = rejectedFiles.map((rejection) => {
                const errors = rejection.errors
                    .map((error) => error.message)
                    .join(", ");
                return `${rejection.file.name}: ${errors}`;
            });
            openNotification({
                type: "error",
                message: "File Upload Error",
                description: errorMessages.join("\n"),
            });
        }
        if (acceptedFiles.length > 0) {
            const totalFiles = attachments.length + acceptedFiles.length;
            if (totalFiles > maxFiles) {
                openNotification({
                    type: "error",
                    message: "Too Many Files",
                    description: `Maximum ${maxFiles} files allowed. You have ${attachments.length} files and are trying to add ${acceptedFiles.length} more.`,
                });
                return;
            }
            // Add files to the list with pending upload status
            const newAttachments = acceptedFiles.map((file) => ({
                id: `temp-${Date.now()}-${Math.random()}`,
                file,
                originalName: file.name,
                displayName: file.name,
                mimeType: file.type,
                size: file.size,
                uploadProgress: 0,
                uploaded: false,
            }));
            const updatedAttachments = [...attachments, ...newAttachments];
            onAttachmentsChange(updatedAttachments);
            // Upload files
            uploadFiles(newAttachments);
        }
    }, [attachments, maxFiles, onAttachmentsChange, openNotification]);
    const uploadFiles = async (filesToUpload) => {
        // Group files by type
        const imageFiles = filesToUpload.filter((att) => att.mimeType.startsWith("image/") && att.file);
        const documentFiles = filesToUpload.filter((att) => !att.mimeType.startsWith("image/") && att.file);
        // Upload images in batch
        if (imageFiles.length > 0) {
            const formData = new FormData();
            imageFiles.forEach((attachment) => {
                formData.append("images", attachment.file);
            });
            formData.append("displayName", imageFiles[0].displayName); // Use first file's display name as base
            uploadImages({
                url: `/claims/${claimId}/attachments/upload/images`,
                method: "post",
                values: formData,
            }, {
                onSuccess: (data) => {
                    const results = Array.isArray(data.data) ? data.data : [data.data];
                    results.forEach((result, index) => {
                        if (imageFiles[index]) {
                            updateAttachmentStatus(imageFiles[index].id, result, true);
                            openNotification({
                                type: "success",
                                message: "Image Uploaded",
                                description: `${imageFiles[index].originalName} uploaded successfully`,
                            });
                        }
                    });
                    // Trigger refetch of attachments after successful upload
                    setTimeout(() => {
                        window.dispatchEvent(new CustomEvent("attachments-uploaded"));
                    }, 500);
                },
                onError: (error) => {
                    imageFiles.forEach((attachment) => {
                        updateAttachmentStatus(attachment.id, null, false, error.message || "Upload failed");
                    });
                    openNotification({
                        type: "error",
                        message: "Upload Failed",
                        description: `Failed to upload images: ${error.message || "Unknown error"}`,
                    });
                },
            });
        }
        // Upload documents individually
        for (const attachment of documentFiles) {
            if (!attachment.file)
                continue;
            try {
                const formData = new FormData();
                formData.append("document", attachment.file);
                formData.append("displayName", attachment.displayName);
                uploadDocument({
                    url: `/claims/${claimId}/attachments/upload/document`,
                    method: "post",
                    values: formData,
                }, {
                    onSuccess: (data) => {
                        const result = data.data;
                        updateAttachmentStatus(attachment.id, result, true);
                        openNotification({
                            type: "success",
                            message: "Document Uploaded",
                            description: `${attachment.originalName} uploaded successfully`,
                        });
                        // Trigger refetch of attachments after successful upload
                        setTimeout(() => {
                            window.dispatchEvent(new CustomEvent("attachments-uploaded"));
                        }, 500);
                    },
                    onError: (error) => {
                        updateAttachmentStatus(attachment.id, null, false, error.message || "Upload failed");
                        openNotification({
                            type: "error",
                            message: "Upload Failed",
                            description: `Failed to upload ${attachment.originalName}: ${error.message || "Unknown error"}`,
                        });
                    },
                });
            }
            catch (error) {
                updateAttachmentStatus(attachment.id, null, false, error.message || "Upload failed");
            }
        }
    };
    const updateAttachmentStatus = (tempId, serverData, uploaded, error) => {
        const updatedAttachments = attachments.map((att) => {
            if (att.id === tempId) {
                if (uploaded && serverData) {
                    return {
                        ...serverData,
                        uploaded: true,
                        uploadProgress: 100,
                        file: undefined, // Remove file reference after upload
                    };
                }
                else {
                    return {
                        ...att,
                        uploaded: false,
                        error,
                        uploadProgress: 0,
                    };
                }
            }
            return att;
        });
        onAttachmentsChange(updatedAttachments);
    };
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: acceptedFileTypes.reduce((acc, type) => {
            acc[type] = [];
            return acc;
        }, {}),
        maxSize: maxFileSize,
        disabled,
        multiple: true,
    });
    const formatFileSize = (bytes) => {
        if (bytes === 0)
            return "0 Bytes";
        const k = 1024;
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };
    return (_jsxs(Box, { children: [_jsxs(Typography, { variant: "caption", display: "block", sx: { mb: 1, color: "text.secondary" }, children: ["Maximum ", maxFiles, " files, ", formatFileSize(maxFileSize), " each"] }), _jsxs(Paper, { ...getRootProps(), elevation: 0, sx: {
                    p: 2,
                    textAlign: "center",
                    cursor: disabled ? "default" : "pointer",
                    border: "2px dashed",
                    borderColor: isDragActive ? "primary.main" : "grey.300",
                    bgcolor: isDragActive ? "action.hover" : "background.paper",
                    mb: 2,
                    opacity: disabled ? 0.6 : 1,
                    transition: "all 0.2s ease",
                }, children: [_jsx("input", { ...getInputProps() }), _jsx(Typography, { variant: "body2", color: isDragActive ? "primary.main" : "text.secondary", sx: { fontWeight: isDragActive ? 500 : 400 }, children: isDragActive
                            ? "Drop files here"
                            : "Drop files here or click to upload" })] })] }));
};
