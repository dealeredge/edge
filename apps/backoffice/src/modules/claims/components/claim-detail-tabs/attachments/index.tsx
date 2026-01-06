import React, { useState } from "react";

import {
  AttachFile as AttachFileIcon,
  Download as DownloadIcon,
  Visibility as VisibilityIcon,
  Description as DescriptionIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  MoreVert as MoreVertIcon,
} from "@mui/icons-material";
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Menu,
  MenuItem,
} from "@mui/material";

interface ClaimAttachment {
  id: string;
  originalName: string;
  displayName: string;
  mimeType: string;
  size: number;
  url: string;
  uploadedAt?: string;
  uploadedBy?: string;
}

interface AttachmentsTabProps {
  claim: any;
}

export const AttachmentsTab: React.FC<AttachmentsTabProps> = ({ claim }) => {
  // Get attachments directly from claim object
  const attachments: ClaimAttachment[] = Array.isArray(claim?.attachments)
    ? claim.attachments
    : [];

  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedAttachment, setSelectedAttachment] =
    useState<ClaimAttachment | null>(null);

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    attachment: ClaimAttachment
  ) => {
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

  return (
    <Box>
      {/* Attachments List */}
      {attachments.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center", boxShadow: "none" }}>
          <AttachFileIcon sx={{ fontSize: 64, color: "grey.400", mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No attachments yet
          </Typography>
          <Typography variant="body2" color="text.secondary">
            No files have been attached to this claim
          </Typography>
        </Paper>
      ) : (
        <Box>
          <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
            Files ({attachments.length})
          </Typography>
          <List
            sx={{
              bgcolor: "background.paper",
              borderRadius: 1,
              border: "1px solid",
              borderColor: "divider",
              maxHeight: 400,
              overflow: "auto",
            }}
          >
            {attachments.map((attachment, index) => (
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
                        {attachment.uploadedAt &&
                          ` • Uploaded ${formatDate(attachment.uploadedAt)}`}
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
                {index < attachments.length - 1 && (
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
      </Menu>
    </Box>
  );
};
