import React, { useState } from "react";

import EditIcon from "@mui/icons-material/Edit";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Switch,
  TextField,
  Typography,
  InputAdornment,
} from "@mui/material";

import {
  useGetIdentity,
  useUpdate,
  useNotification,
  useGo,
  useInvalidate,
} from "@refinedev/core";

import { TOKEN_KEY } from "@/providers/auth-provider";

import { UserIdentity } from "@/types/users";

import { styles } from "./styles";

import { yupResolver } from "@hookform/resolvers/yup";
import { useQueryClient } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";

// Profile form data interface
interface ProfileFormData {
  firstName: string;
  lastName: string;
  phone: string;
  avatar?: string;
  notifications: {
    inApp: boolean;
    email: boolean;
    sms: boolean;
  };
  frequency: {
    instant: boolean;
    daily: boolean;
    weekly: boolean;
  };
}

// Validation schema
const profileSchema = yup.object({
  firstName: yup.string().required("First name is required"),
  lastName: yup.string().required("Last name is required"),
  phone: yup
    .string()
    .matches(/^[\+]?[1-9][\d]{0,15}$/, "Please enter a valid phone number"),
  notifications: yup
    .object({
      inApp: yup.boolean(),
      email: yup.boolean(),
      sms: yup.boolean(),
    })
    .test(
      "at-least-one",
      "At least one notification channel must be enabled",
      function (value) {
        if (!value) return false;
        return value.inApp || value.email || value.sms;
      }
    ),
  frequency: yup
    .object({
      instant: yup.boolean(),
      daily: yup.boolean(),
      weekly: yup.boolean(),
    })
    .test(
      "at-least-one",
      "At least one frequency option must be selected",
      function (value) {
        if (!value) return false;
        return value.instant || value.daily || value.weekly;
      }
    ),
});

export const ProfileScreen = () => {
  const {
    data: identity,
    isLoading: identityLoading,
    refetch: refetchIdentity,
  } = useGetIdentity<UserIdentity>();
  const { mutate: updateProfile, isLoading: updateLoading } = useUpdate();
  const { open: openNotification } = useNotification();
  const go = useGo();
  const invalidate = useInvalidate();
  const queryClient = useQueryClient();
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
    watch,
    setValue,
    trigger,
  } = useForm<ProfileFormData>({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      phone: "",
      notifications: {
        inApp: true,
        email: false,
        sms: false,
      },
      frequency: {
        instant: true,
        daily: false,
        weekly: false,
      },
    },
  });

  // Watch frequency values to ensure only one is selected
  const frequencyValues = watch("frequency");
  // Watch notification values to enforce at least one is selected
  const notificationValues = watch("notifications");

  // Initialize form only once when component mounts and identity is available
  const [isFormInitialized, setIsFormInitialized] = React.useState(false);

  React.useEffect(() => {
    if (identity && !isFormInitialized) {
      // Only initialize form once when identity first loads
      // Parse the name or use placeholder data
      const [firstName = "Parker", lastName = "Britton"] = (
        identity.name || "Parker Britton"
      ).split(" ");

      // Get notification settings from user data, with defaults if not available
      const settings = identity?.settings;
      const defaultNotifications = {
        inApp: settings?.inAppNotifications ?? true,
        email: settings?.emailNotifications ?? false,
        sms: settings?.smsNotifications ?? false,
      };

      const notificationFrequency =
        settings?.notificationFrequency || "INSTANT";
      const defaultFrequency = {
        instant: notificationFrequency === "INSTANT",
        daily: notificationFrequency === "DAILY",
        weekly: notificationFrequency === "WEEKLY",
      };

      reset({
        firstName,
        lastName,
        phone: identity?.phoneNumber || "",
        notifications: defaultNotifications,
        frequency: defaultFrequency,
      });

      setIsFormInitialized(true);
    }
  }, [identity, reset, isFormInitialized]);

  // Clear avatar preview when identity avatar changes (for navigation)
  React.useEffect(() => {
    if (identity) {
      setAvatarPreview(null);
      setAvatarFile(null);
    }
  }, [identity?.avatar]);

  const handleAvatarChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Upload avatar immediately
      await uploadAvatar(file);
    }
  };

  const uploadAvatar = async (file: File) => {
    try {
      const formData = new FormData();
      formData.append("avatar", file);

      const token = localStorage.getItem(TOKEN_KEY);
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/users/me/avatar`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (response.ok) {
        // Directly refetch identity data to get updated avatar immediately
        await refetchIdentity();

        // Invalidate all identity-related queries to refresh user data everywhere
        queryClient.invalidateQueries({ queryKey: ["useGetIdentity"] });
        queryClient.invalidateQueries({ queryKey: ["getIdentity"] });

        // Also invalidate users resource
        await invalidate({
          resource: "users",
          invalidates: ["all"],
        });

        openNotification?.({
          type: "success",
          message: "Avatar updated successfully",
          description: "Your profile picture has been updated.",
        });

        // Clear the local preview and file state but preserve form data
        setAvatarFile(null);
        setAvatarPreview(null);

        // Form state is now preserved because useEffect won't reset it
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      openNotification?.({
        type: "error",
        message: "Failed to upload avatar",
        description:
          "Please try again or contact support if the problem persists.",
      });

      // Clear preview on error
      setAvatarFile(null);
      setAvatarPreview(null);
    }
  };

  const handleFrequencyChange = (field: keyof ProfileFormData["frequency"]) => {
    return (event: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = event.target.checked;
      const currentValues = watch("frequency");

      // If trying to turn off a frequency, check if it's the only one enabled
      if (!newValue) {
        const enabledFrequencies = Object.entries(currentValues).filter(
          ([key, value]) => value === true
        );

        // If this is the only enabled frequency, prevent turning it off
        if (enabledFrequencies.length === 1 && currentValues[field] === true) {
          openNotification?.({
            type: "warning",
            message: "At least one frequency option required",
            description:
              "You must keep at least one frequency option selected.",
          });
          return; // Don't update the field
        }
      }

      if (newValue) {
        // Reset all frequency options and set only the selected one
        setValue(
          "frequency",
          {
            instant: field === "instant",
            daily: field === "daily",
            weekly: field === "weekly",
          },
          { shouldDirty: true }
        );
      } else {
        // Allow turning off if there are other options enabled
        setValue(
          "frequency",
          {
            ...currentValues,
            [field]: false,
          },
          { shouldDirty: true }
        );
      }
    };
  };

  const handleNotificationChange = (
    field: keyof ProfileFormData["notifications"]
  ) => {
    return (event: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = event.target.checked;
      const currentValues = watch("notifications");

      // If trying to turn off a notification, check if it's the last one enabled
      if (!newValue) {
        const otherChannels = Object.entries(currentValues).filter(
          ([key, value]) => key !== field && value === true
        );

        // If this is the last enabled channel, prevent turning it off
        if (otherChannels.length === 0) {
          openNotification?.({
            type: "warning",
            message: "At least one notification channel required",
            description:
              "You must keep at least one notification channel enabled.",
          });
          return; // Don't update the field
        }
      }

      // Update the notification field
      setValue(
        "notifications",
        {
          ...currentValues,
          [field]: newValue,
        },
        { shouldDirty: true }
      );
    };
  };

  const onSubmit = async (data: ProfileFormData) => {
    try {
      // Prepare consolidated user data for UpdateUserDto (now includes notification settings)
      const updateData = {
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phone,
        // Notification settings are now part of the same DTO
        emailNotifications: data.notifications.email,
        smsNotifications: data.notifications.sms,
        inAppNotifications: data.notifications.inApp,
        notificationFrequency: data.frequency.instant
          ? "INSTANT"
          : data.frequency.daily
            ? "DAILY"
            : "WEEKLY",
        language: "ENGLISH", // Fixed to English as per requirements
      };

      // Single API call to update both user profile and notification settings
      const token = localStorage.getItem(TOKEN_KEY);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      // Update successful
      openNotification?.({
        type: "success",
        message: "Profile updated successfully",
        description: "Your profile and notification settings have been saved.",
      });

      // Refresh identity data to get updated settings
      await refetchIdentity();

      // Invalidate queries to refresh user data everywhere
      queryClient.invalidateQueries({ queryKey: ["useGetIdentity"] });
      queryClient.invalidateQueries({ queryKey: ["getIdentity"] });

      // Mark form as clean after successful save
      reset(data, { keepValues: true });
    } catch (error) {
      console.error("Profile update error:", error);
      openNotification?.({
        type: "error",
        message: "Failed to update profile",
        description:
          "Please try again or contact support if the problem persists.",
      });
    }
  };

  const handleCancel = () => {
    setShowCancelDialog(true);
  };

  const handleConfirmCancel = () => {
    setShowCancelDialog(false);
    go({ to: "/claims", type: "replace" });
  };

  const handleCancelDialog = () => {
    setShowCancelDialog(false);
  };

  if (identityLoading) {
    return (
      <Box sx={styles.loadingContainer}>
        <Typography>Loading profile...</Typography>
      </Box>
    );
  }

  const displayName = `${watch("firstName")} ${watch("lastName")}`;

  return (
    <Box sx={styles.container}>
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Single Card containing all content */}
        <Card sx={styles.card}>
          <CardContent sx={styles.cardContent}>
            {/* Profile Header Section */}
            <Box sx={{ ...styles.profileHeader, alignItems: "center" }}>
              <Box sx={styles.avatarSection}>
                <Avatar
                  src={avatarPreview || identity?.avatar || undefined}
                  sx={styles.avatar}
                >
                  {displayName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </Avatar>
                <input
                  accept="image/*"
                  style={{ display: "none" }}
                  id="avatar-upload"
                  type="file"
                  onChange={handleAvatarChange}
                />
                <label htmlFor="avatar-upload">
                  <IconButton
                    component="span"
                    sx={styles.avatarUploadButton}
                    size="small"
                  >
                    <PhotoCameraIcon fontSize="small" />
                  </IconButton>
                </label>
              </Box>

              <Box sx={styles.profileInfo}>
                <Stack spacing={0.5}>
                  <Typography variant="h5" sx={styles.userName}>
                    {displayName}
                  </Typography>

                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{ fontSize: "0.95rem" }}
                  >
                    {identity?.email || "email@example.com"}
                  </Typography>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {isEditingPhone ? (
                      <Controller
                        name="phone"
                        control={control}
                        render={({ field, fieldState }) => (
                          <TextField
                            {...field}
                            placeholder="Phone number"
                            variant="outlined"
                            size="small"
                            error={!!fieldState.error}
                            helperText={fieldState.error?.message}
                            sx={styles.phoneField}
                            onBlur={() => setIsEditingPhone(false)}
                            autoFocus
                          />
                        )}
                      />
                    ) : (
                      <>
                        <Typography
                          variant="body1"
                          color="text.secondary"
                          sx={{ fontSize: "0.95rem" }}
                        >
                          {watch("phone") || "Phone number"}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => setIsEditingPhone(true)}
                          sx={{ ml: 1 }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </>
                    )}
                  </Box>
                </Stack>
              </Box>
            </Box>

            {/* Notifications Section */}
            <Box sx={styles.section}>
              <Typography variant="h6" sx={styles.sectionTitle}>
                Notifications
              </Typography>
              <Divider sx={{ margin: "16px 0" }} />
              <Stack spacing={2}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    In app notifications
                  </Typography>
                  <Switch
                    checked={notificationValues.inApp}
                    onChange={handleNotificationChange("inApp")}
                    color="primary"
                  />
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    Email
                  </Typography>
                  <Switch
                    checked={notificationValues.email}
                    onChange={handleNotificationChange("email")}
                    color="primary"
                  />
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    SMS
                  </Typography>
                  <Switch
                    checked={notificationValues.sms}
                    onChange={handleNotificationChange("sms")}
                    color="primary"
                  />
                </Box>
              </Stack>
            </Box>

            {/* Select Frequency Section */}
            <Box sx={styles.section}>
              <Typography variant="h6" sx={styles.sectionTitle}>
                Select Frequency
              </Typography>
              <Divider sx={{ margin: "16px 0" }} />
              <Stack spacing={2}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    Instant
                  </Typography>
                  <Switch
                    checked={frequencyValues.instant}
                    onChange={handleFrequencyChange("instant")}
                    color="primary"
                  />
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    Daily
                  </Typography>
                  <Switch
                    checked={frequencyValues.daily}
                    onChange={handleFrequencyChange("daily")}
                    color="primary"
                  />
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    Weekly
                  </Typography>
                  <Switch
                    checked={frequencyValues.weekly}
                    onChange={handleFrequencyChange("weekly")}
                    color="primary"
                  />
                </Box>
              </Stack>
            </Box>
            <Box sx={{ marginBottom: 3 }} />

            {/* Hidden form fields for firstName and lastName */}
            <Box sx={{ display: "none" }}>
              <Controller
                name="firstName"
                control={control}
                render={({ field }) => <TextField {...field} />}
              />
              <Controller
                name="lastName"
                control={control}
                render={({ field }) => <TextField {...field} />}
              />
            </Box>

            {/* Action Buttons - Only show when form is dirty */}
            {isDirty && (
              <Box sx={styles.actionButtons}>
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={handleCancel}
                  disabled={updateLoading}
                  sx={styles.cancelButton}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={updateLoading}
                  sx={styles.saveButton}
                >
                  {updateLoading ? "Saving..." : "Save Profile"}
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Cancel Confirmation Dialog */}
        <Dialog
          open={showCancelDialog}
          onClose={handleCancelDialog}
          aria-labelledby="cancel-dialog-title"
          aria-describedby="cancel-dialog-description"
        >
          <DialogTitle id="cancel-dialog-title">
            Cancel Profile Changes?
          </DialogTitle>
          <DialogContent>
            <DialogContentText id="cancel-dialog-description">
              Are you sure you want to cancel? Any unsaved changes will be lost
              and you will be redirected to the claims list.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCancelDialog} color="primary">
              Stay
            </Button>
            <Button
              onClick={handleConfirmCancel}
              variant="contained"
              sx={{
                backgroundColor: "#d32f2f",
                color: "white",
                "&:hover": {
                  backgroundColor: "#b71c1c",
                },
              }}
            >
              Yes, Cancel
            </Button>
          </DialogActions>
        </Dialog>
      </form>
    </Box>
  );
};

export default ProfileScreen;
