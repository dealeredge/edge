import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useState } from "react";
import EditIcon from "@mui/icons-material/Edit";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import { Avatar, Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Divider, IconButton, Stack, Switch, TextField, Typography, } from "@mui/material";
import { useGetIdentity, useUpdate, useNotification, useGo, useInvalidate, } from "@refinedev/core";
import { TOKEN_KEY } from "@/providers/auth-provider";
import { styles } from "./styles";
import { yupResolver } from "@hookform/resolvers/yup";
import { useQueryClient } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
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
        .test("at-least-one", "At least one notification channel must be enabled", function (value) {
        if (!value)
            return false;
        return value.inApp || value.email || value.sms;
    }),
    frequency: yup
        .object({
        instant: yup.boolean(),
        daily: yup.boolean(),
        weekly: yup.boolean(),
    })
        .test("at-least-one", "At least one frequency option must be selected", function (value) {
        if (!value)
            return false;
        return value.instant || value.daily || value.weekly;
    }),
});
export const ProfileScreen = () => {
    const { data: identity, isLoading: identityLoading, refetch: refetchIdentity, } = useGetIdentity();
    const { mutate: updateProfile, isLoading: updateLoading } = useUpdate();
    const { open: openNotification } = useNotification();
    const go = useGo();
    const invalidate = useInvalidate();
    const queryClient = useQueryClient();
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [isEditingPhone, setIsEditingPhone] = useState(false);
    const [showCancelDialog, setShowCancelDialog] = useState(false);
    const { control, handleSubmit, formState: { errors, isDirty }, reset, watch, setValue, trigger, } = useForm({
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
            const [firstName = "Parker", lastName = "Britton"] = (identity.name || "Parker Britton").split(" ");
            // Get notification settings from user data, with defaults if not available
            const settings = identity?.settings;
            const defaultNotifications = {
                inApp: settings?.inAppNotifications ?? true,
                email: settings?.emailNotifications ?? false,
                sms: settings?.smsNotifications ?? false,
            };
            const notificationFrequency = settings?.notificationFrequency || "INSTANT";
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
    const handleAvatarChange = async (event) => {
        const file = event.target.files?.[0];
        if (file) {
            setAvatarFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result);
            };
            reader.readAsDataURL(file);
            // Upload avatar immediately
            await uploadAvatar(file);
        }
    };
    const uploadAvatar = async (file) => {
        try {
            const formData = new FormData();
            formData.append("avatar", file);
            const token = localStorage.getItem(TOKEN_KEY);
            const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me/avatar`, {
                method: "POST",
                credentials: "include",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });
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
            }
            else {
                throw new Error("Upload failed");
            }
        }
        catch (error) {
            openNotification?.({
                type: "error",
                message: "Failed to upload avatar",
                description: "Please try again or contact support if the problem persists.",
            });
            // Clear preview on error
            setAvatarFile(null);
            setAvatarPreview(null);
        }
    };
    const handleFrequencyChange = (field) => {
        return (event) => {
            const newValue = event.target.checked;
            const currentValues = watch("frequency");
            // If trying to turn off a frequency, check if it's the only one enabled
            if (!newValue) {
                const enabledFrequencies = Object.entries(currentValues).filter(([key, value]) => value === true);
                // If this is the only enabled frequency, prevent turning it off
                if (enabledFrequencies.length === 1 && currentValues[field] === true) {
                    openNotification?.({
                        type: "warning",
                        message: "At least one frequency option required",
                        description: "You must keep at least one frequency option selected.",
                    });
                    return; // Don't update the field
                }
            }
            if (newValue) {
                // Reset all frequency options and set only the selected one
                setValue("frequency", {
                    instant: field === "instant",
                    daily: field === "daily",
                    weekly: field === "weekly",
                }, { shouldDirty: true });
            }
            else {
                // Allow turning off if there are other options enabled
                setValue("frequency", {
                    ...currentValues,
                    [field]: false,
                }, { shouldDirty: true });
            }
        };
    };
    const handleNotificationChange = (field) => {
        return (event) => {
            const newValue = event.target.checked;
            const currentValues = watch("notifications");
            // If trying to turn off a notification, check if it's the last one enabled
            if (!newValue) {
                const otherChannels = Object.entries(currentValues).filter(([key, value]) => key !== field && value === true);
                // If this is the last enabled channel, prevent turning it off
                if (otherChannels.length === 0) {
                    openNotification?.({
                        type: "warning",
                        message: "At least one notification channel required",
                        description: "You must keep at least one notification channel enabled.",
                    });
                    return; // Don't update the field
                }
            }
            // Update the notification field
            setValue("notifications", {
                ...currentValues,
                [field]: newValue,
            }, { shouldDirty: true });
        };
    };
    const onSubmit = async (data) => {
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
        }
        catch (error) {
            console.error("Profile update error:", error);
            openNotification?.({
                type: "error",
                message: "Failed to update profile",
                description: "Please try again or contact support if the problem persists.",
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
        return (_jsx(Box, { sx: styles.loadingContainer, children: _jsx(Typography, { children: "Loading profile..." }) }));
    }
    const displayName = `${watch("firstName")} ${watch("lastName")}`;
    return (_jsx(Box, { sx: styles.container, children: _jsxs("form", { onSubmit: handleSubmit(onSubmit), children: [_jsx(Card, { sx: styles.card, children: _jsxs(CardContent, { sx: styles.cardContent, children: [_jsxs(Box, { sx: { ...styles.profileHeader, alignItems: "center" }, children: [_jsxs(Box, { sx: styles.avatarSection, children: [_jsx(Avatar, { src: avatarPreview || identity?.avatar || undefined, sx: styles.avatar, children: displayName
                                                    .split(" ")
                                                    .map((n) => n[0])
                                                    .join("") }), _jsx("input", { accept: "image/*", style: { display: "none" }, id: "avatar-upload", type: "file", onChange: handleAvatarChange }), _jsx("label", { htmlFor: "avatar-upload", children: _jsx(IconButton, { component: "span", sx: styles.avatarUploadButton, size: "small", children: _jsx(PhotoCameraIcon, { fontSize: "small" }) }) })] }), _jsx(Box, { sx: styles.profileInfo, children: _jsxs(Stack, { spacing: 0.5, children: [_jsx(Typography, { variant: "h5", sx: styles.userName, children: displayName }), _jsx(Typography, { variant: "body1", color: "text.secondary", sx: { fontSize: "0.95rem" }, children: identity?.email || "email@example.com" }), _jsx(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: isEditingPhone ? (_jsx(Controller, { name: "phone", control: control, render: ({ field, fieldState }) => (_jsx(TextField, { ...field, placeholder: "Phone number", variant: "outlined", size: "small", error: !!fieldState.error, helperText: fieldState.error?.message, sx: styles.phoneField, onBlur: () => setIsEditingPhone(false), autoFocus: true })) })) : (_jsxs(_Fragment, { children: [_jsx(Typography, { variant: "body1", color: "text.secondary", sx: { fontSize: "0.95rem" }, children: watch("phone") || "Phone number" }), _jsx(IconButton, { size: "small", onClick: () => setIsEditingPhone(true), sx: { ml: 1 }, children: _jsx(EditIcon, { fontSize: "small" }) })] })) })] }) })] }), _jsxs(Box, { sx: styles.section, children: [_jsx(Typography, { variant: "h6", sx: styles.sectionTitle, children: "Notifications" }), _jsx(Divider, { sx: { margin: "16px 0" } }), _jsxs(Stack, { spacing: 2, children: [_jsxs(Box, { sx: {
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                }, children: [_jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: "In app notifications" }), _jsx(Switch, { checked: notificationValues.inApp, onChange: handleNotificationChange("inApp"), color: "primary" })] }), _jsxs(Box, { sx: {
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                }, children: [_jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: "Email" }), _jsx(Switch, { checked: notificationValues.email, onChange: handleNotificationChange("email"), color: "primary" })] }), _jsxs(Box, { sx: {
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                }, children: [_jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: "SMS" }), _jsx(Switch, { checked: notificationValues.sms, onChange: handleNotificationChange("sms"), color: "primary" })] })] })] }), _jsxs(Box, { sx: styles.section, children: [_jsx(Typography, { variant: "h6", sx: styles.sectionTitle, children: "Select Frequency" }), _jsx(Divider, { sx: { margin: "16px 0" } }), _jsxs(Stack, { spacing: 2, children: [_jsxs(Box, { sx: {
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                }, children: [_jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: "Instant" }), _jsx(Switch, { checked: frequencyValues.instant, onChange: handleFrequencyChange("instant"), color: "primary" })] }), _jsxs(Box, { sx: {
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                }, children: [_jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: "Daily" }), _jsx(Switch, { checked: frequencyValues.daily, onChange: handleFrequencyChange("daily"), color: "primary" })] }), _jsxs(Box, { sx: {
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                }, children: [_jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: "Weekly" }), _jsx(Switch, { checked: frequencyValues.weekly, onChange: handleFrequencyChange("weekly"), color: "primary" })] })] })] }), _jsx(Box, { sx: { marginBottom: 3 } }), _jsxs(Box, { sx: { display: "none" }, children: [_jsx(Controller, { name: "firstName", control: control, render: ({ field }) => _jsx(TextField, { ...field }) }), _jsx(Controller, { name: "lastName", control: control, render: ({ field }) => _jsx(TextField, { ...field }) })] }), isDirty && (_jsxs(Box, { sx: styles.actionButtons, children: [_jsx(Button, { variant: "outlined", color: "secondary", onClick: handleCancel, disabled: updateLoading, sx: styles.cancelButton, children: "Cancel" }), _jsx(Button, { type: "submit", variant: "contained", color: "primary", disabled: updateLoading, sx: styles.saveButton, children: updateLoading ? "Saving..." : "Save Profile" })] }))] }) }), _jsxs(Dialog, { open: showCancelDialog, onClose: handleCancelDialog, "aria-labelledby": "cancel-dialog-title", "aria-describedby": "cancel-dialog-description", children: [_jsx(DialogTitle, { id: "cancel-dialog-title", children: "Cancel Profile Changes?" }), _jsx(DialogContent, { children: _jsx(DialogContentText, { id: "cancel-dialog-description", children: "Are you sure you want to cancel? Any unsaved changes will be lost and you will be redirected to the claims list." }) }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: handleCancelDialog, color: "primary", children: "Stay" }), _jsx(Button, { onClick: handleConfirmCancel, variant: "contained", sx: {
                                        backgroundColor: "#d32f2f",
                                        color: "white",
                                        "&:hover": {
                                            backgroundColor: "#b71c1c",
                                        },
                                    }, children: "Yes, Cancel" })] })] })] }) }));
};
export default ProfileScreen;
