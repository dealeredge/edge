import React, { useState, useEffect } from "react";

import {
  Popper,
  Paper,
  List,
  ListItem,
  ListItemText,
  Avatar,
  Typography,
  Stack,
  CircularProgress,
} from "@mui/material";

import { MentionUser } from "@/types";

interface MentionListProps {
  open: boolean;
  anchorEl: HTMLElement | null;
  mentionsLoading: boolean;
  mentionUsers: MentionUser[];
  mentionQuery: string;
  onSelect: (user: MentionUser) => void;
  onKeyDown?: (event: KeyboardEvent) => void;
  cursorPosition?: { x: number; y: number };
}

export const MentionList: React.FC<MentionListProps> = ({
  open,
  anchorEl,
  mentionsLoading,
  mentionUsers,
  mentionQuery,
  onSelect,
  onKeyDown,
  cursorPosition,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [virtualAnchor, setVirtualAnchor] = useState<{
    x: number;
    y: number;
  } | null>(null);

  // Reset selected index when users change
  useEffect(() => {
    setSelectedIndex(0);
  }, [mentionUsers]);

  // Update virtual anchor when cursor position changes
  useEffect(() => {
    if (cursorPosition) {
      setVirtualAnchor(cursorPosition);
    }
  }, [cursorPosition]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!open || mentionUsers.length === 0) return;

      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          setSelectedIndex((prev) =>
            prev < mentionUsers.length - 1 ? prev + 1 : 0
          );
          break;
        case "ArrowUp":
          event.preventDefault();
          setSelectedIndex((prev) =>
            prev > 0 ? prev - 1 : mentionUsers.length - 1
          );
          break;
        case "Enter":
          event.preventDefault();
          if (mentionUsers[selectedIndex]) {
            onSelect(mentionUsers[selectedIndex]);
          }
          break;
        case "Escape":
          event.preventDefault();
          // Let parent handle escape
          break;
      }

      onKeyDown?.(event);
    };

    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [open, mentionUsers, selectedIndex, onSelect, onKeyDown]);

  return (
    <Popper
      open={open}
      anchorEl={
        virtualAnchor
          ? ({
              clientHeight: 0,
              clientWidth: 0,
              getBoundingClientRect: () => ({
                top: virtualAnchor.y,
                left: virtualAnchor.x,
                right: virtualAnchor.x,
                bottom: virtualAnchor.y,
                width: 0,
                height: 0,
                x: virtualAnchor.x,
                y: virtualAnchor.y,
                toJSON: () => {},
              }),
            } as Element)
          : anchorEl
      }
      placement="bottom-start"
      style={{ zIndex: 1300 }}
    >
      <Paper
        elevation={8}
        sx={{
          mt: 1,
          maxHeight: 300,
          overflow: "auto",
          minWidth: 280,
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <List dense disablePadding>
          {mentionsLoading ? (
            <ListItem>
              <ListItemText
                primary={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <CircularProgress size={16} />
                    <Typography variant="caption">Loading users...</Typography>
                  </Stack>
                }
              />
            </ListItem>
          ) : mentionUsers.length === 0 && mentionQuery ? (
            <ListItem>
              <ListItemText
                primary={
                  <Typography variant="caption" color="text.secondary">
                    No users found matching "{mentionQuery}"
                  </Typography>
                }
                secondary={
                  <Typography
                    variant="caption"
                    color="text.disabled"
                    sx={{ fontSize: "10px" }}
                  >
                    Try a different name or contact your administrator
                  </Typography>
                }
              />
            </ListItem>
          ) : mentionUsers.length === 0 ? (
            <ListItem>
              <ListItemText
                primary={
                  <Typography variant="caption" color="text.secondary">
                    Start typing to search for users...
                  </Typography>
                }
              />
            </ListItem>
          ) : (
            mentionUsers.map((user, index) => (
              <ListItem
                key={user.id}
                button
                selected={index === selectedIndex}
                onClick={() => onSelect(user)}
                sx={{
                  cursor: "pointer",
                  "&:hover": { backgroundColor: "action.hover" },
                  "&.Mui-selected": {
                    backgroundColor: "primary.main",
                    color: "primary.contrastText",
                    "&:hover": { backgroundColor: "primary.dark" },
                  },
                }}
              >
                <Avatar
                  sx={{
                    width: 40,
                    height: 40,
                    fontSize: "14px",
                    fontWeight: 600,
                    bgcolor:
                      index === selectedIndex
                        ? "primary.contrastText"
                        : "#00A1C0",
                    color: index === selectedIndex ? "primary.main" : "white",
                    mr: 2, // Add margin right for spacing
                    minWidth: 40, // Ensure minimum width
                    minHeight: 40, // Ensure minimum height
                  }}
                >
                  {user.firstName[0]?.toUpperCase()}
                </Avatar>
                <ListItemText
                  primary={`${user.firstName} ${user.lastName}`}
                  secondary={user.email}
                  primaryTypographyProps={{
                    variant: "body2",
                    sx: {
                      color:
                        index === selectedIndex ? "inherit" : "text.primary",
                    },
                  }}
                  secondaryTypographyProps={{
                    variant: "caption",
                    sx: {
                      color:
                        index === selectedIndex ? "inherit" : "text.secondary",
                    },
                  }}
                />
              </ListItem>
            ))
          )}
        </List>
      </Paper>
    </Popper>
  );
};
