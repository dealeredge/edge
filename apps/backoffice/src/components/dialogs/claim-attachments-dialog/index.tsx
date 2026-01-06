import React, { useState, useEffect } from "react";

import {
  Close as CloseIcon,
  AttachFile as AttachFileIcon,
  Download as DownloadIcon,
  Visibility as VisibilityIcon,
  Description as DescriptionIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  MoreVert as MoreVertIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Tooltip,
  Chip,
  Menu,
  MenuItem,
} from "@mui/material";

import { useCustom, useCustomMutation, useNotification } from "@refinedev/core";

import {
  AttachmentDropzone,
  AttachmentFile,
} from "@/components/attachment-dropzone";

import { TOKEN_KEY } from "@/providers/auth-provider";

interface ClaimAttachmentsDialogProps {
  open: boolean;
  onClose: () => void;
  claimId: string;
  claimNumber?: string;
}

export const ClaimAttachmentsDialog: React.FC<ClaimAttachmentsDialogProps> = ({
  open,
  onClose,
  claimId,
  claimNumber,
}) => {
  const [attachments, setAttachments] = useState<AttachmentFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedAttachment, setSelectedAttachment] =
    useState<AttachmentFile | null>(null);
  const { open: openNotification } = useNotification();

  const { mutate: deleteAttachment, isLoading: isDeleting } =
    useCustomMutation();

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
    return () =>
      window.removeEventListener(
        "attachments-uploaded",
        handleAttachmentsUploaded
      );
  }, []);

  const loadAttachments = async () => {
    try {
      setLoading(true);
      const response = await fetchAttachments();
      if (response.data?.data) {
        const formattedAttachments = response.data.data.map((att: any) => ({
          ...att,
          uploaded: true,
        }));
        setAttachments(formattedAttachments);
      }
    } catch (error: any) {
      openNotification({
        type: "error",
        message: "Load Failed",
        description: error.message || "Failed to load attachments",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAttachmentsChange = (newAttachments: AttachmentFile[]) => {
    setAttachments(newAttachments);
  };

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    attachment: AttachmentFile
  ) => {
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
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/claims/${claimId}/attachments/${selectedAttachment.id}/download`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          window.open(data.url, "_blank");
        } else {
          openNotification({
            type: "error",
            message: "Preview Failed",
            description: "Failed to generate secure download URL",
          });
        }
      } catch (error) {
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
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/claims/${claimId}/attachments/${selectedAttachment.id}/download`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          const link = document.createElement("a");
          link.href = data.url;
          link.download = selectedAttachment.displayName;
          link.target = "_blank";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else {
          openNotification({
            type: "error",
            message: "Download Failed",
            description: "Failed to generate secure download URL",
          });
        }
      } catch (error) {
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
      deleteAttachment(
        {
          url: `/claims/${claimId}/attachments/${selectedAttachment.id}`,
          method: "delete",
        },
        {
          onSuccess: () => {
            // Remove from local state
            const updatedAttachments = attachments.filter(
              (att) => att.id !== selectedAttachment.id
            );
            setAttachments(updatedAttachments);

            openNotification({
              type: "success",
              message: "File Removed",
              description: `${selectedAttachment.displayName} has been removed`,
            });
          },
          onError: (error: any) => {
            openNotification({
              type: "error",
              message: "Delete Failed",
              description: `Failed to remove ${selectedAttachment.displayName}: ${error.message || "Unknown error"}`,
            });
          },
        }
      );
    }
    handleMenuClose();
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith("image/")) {
      return <ImageIcon color="primary" />;
    } else if (mimeType === "application/pdf") {
      return <PdfIcon color="error" />;
    } else {
      return <DescriptionIcon color="action" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const hasUnsavedFiles = attachments.some(
    (att) => !att.uploaded && !att.error
  );

  const handleSave = () => {
    // Close the dialog - all files are uploaded automatically
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 1,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          pb: 1.5,
          px: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <AttachFileIcon color="primary" sx={{ fontSize: 24 }} />
          <Typography variant="h6" component="span">
            Manage Attachments
          </Typography>
        </Box>
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            color: "text.secondary",
            "&:hover": {
              color: "text.primary",
            },
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: 2, py: 2 }}>
        <Typography
          variant="body1"
          sx={{ mb: 3, fontSize: "1rem", lineHeight: 1.6 }}
        >
          Upload and manage files for{" "}
          {claimNumber && (
            <>
              claim <strong>RO #{claimNumber}</strong>.{" "}
            </>
          )}
          Supported formats: PDF, DOC, DOCX, TXT, and images (JPG, PNG, GIF,
          WEBP).
        </Typography>

        {/* Upload Section */}
        <Box sx={{ mb: 3 }}>
          <AttachmentDropzone
            claimId={claimId}
            attachments={attachments}
            onAttachmentsChange={handleAttachmentsChange}
            maxFiles={20}
          />
        </Box>

        {/* Uploading Items - Show currently uploading files */}
        {attachments.some((att) => !att.uploaded && !att.error) && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              Uploading (
              {attachments.filter((att) => !att.uploaded && !att.error).length})
            </Typography>
            <List
              sx={{
                bgcolor: "background.paper",
                borderRadius: 1,
                border: "1px solid",
                borderColor: "divider",
                maxHeight: 200,
                overflow: "auto",
              }}
            >
              {attachments
                .filter((att) => !att.uploaded && !att.error)
                .map((attachment, index, filteredAttachments) => (
                  <React.Fragment key={attachment.id}>
                    <ListItem>
                      <ListItemIcon>
                        {getFileIcon(attachment.mimeType)}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <Typography
                              variant="subtitle2"
                              sx={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                minWidth: 0,
                                flex: 1,
                              }}
                            >
                              {attachment.displayName}
                            </Typography>
                            <Chip
                              label="Uploading..."
                              size="small"
                              color="info"
                              icon={
                                <Box
                                  sx={{
                                    fontSize: 12,
                                    animation: "spin 1s linear infinite",
                                    "@keyframes spin": {
                                      "0%": { transform: "rotate(0deg)" },
                                      "100%": { transform: "rotate(360deg)" },
                                    },
                                  }}
                                >
                                  ⟳
                                </Box>
                              }
                            />
                          </Box>
                        }
                        secondary={
                          <Typography variant="body2" color="text.secondary">
                            {formatFileSize(attachment.size)}
                          </Typography>
                        }
                      />
                    </ListItem>
                    {index < filteredAttachments.length - 1 && (
                      <Box
                        sx={{
                          borderBottom: "1px solid",
                          borderColor: "divider",
                          mx: 2,
                        }}
                      />
                    )}
                  </React.Fragment>
                ))}
            </List>
          </Box>
        )}

        {/* Fixed File List - Show uploaded files */}
        {attachments.some((att) => att.uploaded) && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              Files ({attachments.filter((att) => att.uploaded).length})
            </Typography>
            <List
              sx={{
                bgcolor: "background.paper",
                borderRadius: 1,
                border: "1px solid",
                borderColor: "divider",
                maxHeight: 300,
                overflow: "auto",
              }}
            >
              {attachments
                .filter((att) => att.uploaded)
                .reverse()
                .map((attachment, index, filteredAttachments) => (
                  <React.Fragment key={attachment.id}>
                    <ListItem>
                      <ListItemIcon>
                        {getFileIcon(attachment.mimeType)}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Typography
                            variant="subtitle2"
                            sx={{
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                              minWidth: 0,
                            }}
                          >
                            {attachment.displayName}
                          </Typography>
                        }
                        secondary={
                          <Typography variant="body2" color="text.secondary">
                            {formatFileSize(attachment.size)}
                          </Typography>
                        }
                      />
                      <ListItemSecondaryAction>
                        <IconButton
                          size="small"
                          onClick={(event) => handleMenuOpen(event, attachment)}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                    {index < filteredAttachments.length - 1 && (
                      <Box
                        sx={{
                          borderBottom: "1px solid",
                          borderColor: "divider",
                          mx: 2,
                        }}
                      />
                    )}
                  </React.Fragment>
                ))}
            </List>
          </Box>
        )}
      </DialogContent>

      <DialogActions
        sx={{
          px: 2,
          py: 1.5,
          gap: 1,
          justifyContent: "flex-end",
        }}
      >
        <Button onClick={handleCancel} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          startIcon={<AttachFileIcon />}
          disabled={hasUnsavedFiles}
        >
          {hasUnsavedFiles ? "Uploading..." : "Done"}
        </Button>
      </DialogActions>

      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        <MenuItem onClick={handlePreview}>
          <VisibilityIcon sx={{ mr: 1 }} />
          Preview
        </MenuItem>
        <MenuItem onClick={handleDownload}>
          <DownloadIcon sx={{ mr: 1 }} />
          Download
        </MenuItem>
        <MenuItem onClick={handleRemove} disabled={isDeleting}>
          <DeleteIcon sx={{ mr: 1 }} />
          {isDeleting ? "Removing..." : "Remove"}
        </MenuItem>
      </Menu>
    </Dialog>
  );
};
